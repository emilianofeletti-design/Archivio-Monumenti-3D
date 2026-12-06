import * as THREE from 'three';

export type SculptureMaterialKind = 'marble' | 'bronze' | 'limestone' | 'copper';

export interface SculptureBackPhotoSource {
  width: number;
  height: number;
  insideMask: Uint8Array;
  lum: Float32Array;
  /** Clean background-keyed & 20-pass edge-dilated RGBA pixels (length = width * height * 4) */
  rgbPixels: Uint8ClampedArray;
}

export interface SculptureVolumeSource {
  width: number;
  height: number;
  /** 1 = inside sculpture silhouette, 0 = outside background */
  insideMask: Uint8Array;
  /** Normalized photographic shading luminance [0..1] for fine 3D carving relief */
  lum: Float32Array;
  /** Sampled average RGB [0..255] of foreground sculpture pixels for seamless rear drapery */
  avgRgb: [number, number, number];
  kind: SculptureMaterialKind;
  /** Listeners invoked if atlas image finishes loading asynchronously */
  listeners: Array<() => void>;
  /** Optional dedicated 180-deg rear studio photograph mapped contour-aligned onto back shell */
  backPhoto?: SculptureBackPhotoSource;
}

export interface VolumetricSculptureOptions {
  /** Target world width in meters */
  width: number;
  /** Target world height in meters */
  height: number;
  /** Target total front-to-back sculptural depth in meters */
  depth: number;
  /** Horizontal sculpting grid resolution (default 48) */
  cols?: number;
  /** Vertical sculpting grid resolution (default 84) */
  rows?: number;
  /** Fraction of depth projecting forward (+Z), default 0.56 */
  frontRatio?: number;
  /** Fine photographic luminance carving relief amplitude relative to depth, default 0.24 */
  reliefStrength?: number;
  /** Whether to sculpt gentle vertical drapery folds across the rear shell, default true */
  draperyBack?: boolean;
  /** Use photographic sculpted texture on both shells (for symmetrical profile sculptures like dolphins, crucifixes, stars), default false */
  mirrorBackTexture?: boolean;
  /** Optional custom rear material override */
  backMaterialOverride?: THREE.Material;
}

interface CachedSculptureAsset {
  geometry: THREE.BufferGeometry;
  frontMat: THREE.MeshStandardMaterial;
  backMat: THREE.MeshStandardMaterial;
  backMap?: THREE.CanvasTexture;
  backNormalMap?: THREE.CanvasTexture;
}

/**
 * Per-monument cache and lifecycle manager for true 3D watertight volumetric sculptures.
 * Reuses unit-normalized BufferGeometries & materials across repeated statues (e.g. 28 Kings,
 * 8 Pantheon Aediculae, 4 Fountain Masks/Dolphins) and disposes everything cleanly on unload.
 */
export class Sculpture3DCache {
  private entries = new Map<string, CachedSculptureAsset>();
  private extraMaterials: THREE.Material[] = [];

  getOrCreate(
    reliefMat: THREE.Material,
    cols: number,
    rows: number,
    frontRatio: number,
    reliefStrength: number,
    draperyBack: boolean
  ): CachedSculptureAsset | null {
    const src = getSculptureVolumeSource(reliefMat);
    if (!src) return null;

    const key = `${reliefMat.uuid}:${cols}x${rows}:${frontRatio.toFixed(2)}:${reliefStrength.toFixed(2)}:${draperyBack ? 1 : 0}`;
    const existing = this.entries.get(key);
    if (existing) return existing;

    const geometry = new THREE.BufferGeometry();
    populateVolumetricSculptureGeometry(geometry, src, {
      cols,
      rows,
      frontRatio,
      reliefStrength,
      draperyBack,
    });

    const stdMat = reliefMat as THREE.MeshStandardMaterial;
    const frontMat = stdMat.clone();
    // Solid watertight geometry defines the exact 3D silhouette: disable alphaTest & GPU displacement
    frontMat.alphaTest = 0;
    frontMat.transparent = false;
    frontMat.displacementMap = null;
    frontMat.displacementScale = 0;
    frontMat.displacementBias = 0;
    frontMat.side = THREE.FrontSide;
    frontMat.normalScale = new THREE.Vector2(1.22, 1.22);
    frontMat.needsUpdate = true;

    const backBundle = createHarmonizedBackMaterial(stdMat, src, draperyBack);

    // If front or back atlas finishes loading asynchronously after first build, rebuild geometry & rear textures in place
    src.listeners.push(() => {
      populateVolumetricSculptureGeometry(geometry, src, {
        cols,
        rows,
        frontRatio,
        reliefStrength,
        draperyBack,
      });
      paintHarmonizedBackTextures(
        stdMat,
        src,
        draperyBack,
        backBundle.backMap,
        backBundle.backNormalMap,
        backBundle.backMat
      );
    });

    const asset: CachedSculptureAsset = {
      geometry,
      frontMat,
      backMat: backBundle.backMat,
      backMap: backBundle.backMap,
      backNormalMap: backBundle.backNormalMap,
    };
    this.entries.set(key, asset);
    return asset;
  }

  trackMaterial(mat: THREE.Material): void {
    this.extraMaterials.push(mat);
  }

  dispose(): void {
    for (const asset of this.entries.values()) {
      asset.geometry.dispose();
      asset.frontMat.dispose();
      asset.backMat.dispose();
      asset.backMap?.dispose();
      asset.backNormalMap?.dispose();
    }
    this.entries.clear();
    for (const m of this.extraMaterials) {
      m.dispose();
    }
    this.extraMaterials = [];
  }
}

export function attachSculptureVolumeSource(
  mat: THREE.Material,
  src: SculptureVolumeSource
): void {
  const pendingBack = mat.userData.pendingSculptureBackPhoto as SculptureBackPhotoSource | undefined;
  const prev = mat.userData.sculptureVolume as SculptureVolumeSource | undefined;
  if (prev) {
    prev.width = src.width;
    prev.height = src.height;
    prev.insideMask = src.insideMask;
    prev.lum = src.lum;
    prev.avgRgb = src.avgRgb;
    prev.kind = src.kind;
    if (src.backPhoto) {
      prev.backPhoto = src.backPhoto;
    } else if (!prev.backPhoto && pendingBack) {
      prev.backPhoto = pendingBack;
    }
    for (const cb of prev.listeners) {
      cb();
    }
  } else {
    if (!src.backPhoto && pendingBack) {
      src.backPhoto = pendingBack;
    }
    mat.userData.sculptureVolume = src;
  }
}

export function attachSculptureBackPhoto(
  mat: THREE.Material,
  backPhoto: SculptureBackPhotoSource
): void {
  mat.userData.pendingSculptureBackPhoto = backPhoto;
  const prev = mat.userData.sculptureVolume as SculptureVolumeSource | undefined;
  if (prev) {
    prev.backPhoto = backPhoto;
    for (const cb of prev.listeners) {
      cb();
    }
  }
}

export function getSculptureVolumeSource(
  mat: THREE.Material
): SculptureVolumeSource | undefined {
  return mat.userData.sculptureVolume as SculptureVolumeSource | undefined;
}

interface ContourSpanSummary {
  leftX: Int32Array;
  rightX: Int32Array;
  topY: number;
  botY: number;
}

function summarizeMaskSpans(mask: Uint8Array, w: number, h: number): ContourSpanSummary {
  const leftX = new Int32Array(h).fill(-1);
  const rightX = new Int32Array(h).fill(-1);
  let topY = h;
  let botY = -1;
  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    let lx = -1;
    let rx = -1;
    for (let x = 0; x < w; x++) {
      if (mask[rowOff + x] > 0) {
        if (lx < 0) lx = x;
        rx = x;
      }
    }
    leftX[y] = lx;
    rightX[y] = rx;
    if (lx >= 0) {
      if (y < topY) topY = y;
      if (y > botY) botY = y;
    }
  }
  return { leftX, rightX, topY, botY };
}

function getNearestValidSpan(
  summary: ContourSpanSummary,
  y: number,
  fallbackW: number
): [number, number] {
  const h = summary.leftX.length;
  const yc = Math.max(0, Math.min(h - 1, y));
  if (summary.leftX[yc] >= 0) {
    return [summary.leftX[yc], summary.rightX[yc]];
  }
  if (summary.botY < summary.topY) {
    return [0, fallbackW - 1];
  }
  if (yc < summary.topY) {
    return [summary.leftX[summary.topY], summary.rightX[summary.topY]];
  }
  if (yc > summary.botY) {
    return [summary.leftX[summary.botY], summary.rightX[summary.botY]];
  }
  for (let d = 1; d < 16; d++) {
    if (yc - d >= 0 && summary.leftX[yc - d] >= 0) {
      return [summary.leftX[yc - d], summary.rightX[yc - d]];
    }
    if (yc + d < h && summary.leftX[yc + d] >= 0) {
      return [summary.leftX[yc + d], summary.rightX[yc + d]];
    }
  }
  return [0, fallbackW - 1];
}

/**
 * Generates the rear shell texture & Sobel normal map.
 * - When a dedicated 180° rear studio photo (`src.backPhoto`) is attached, warps it contour-aligned
 *   onto the front silhouette with exact left-right parity (`tBack = 1 - t`), crown-to-feet alignment,
 *   seamless edge feathering into front rim pixels at z = 0, and real Sobel normal carving from back luminance.
 * - Otherwise falls back to harmonized chromatic wrapping + sculpted classical drapery folds.
 */
function paintHarmonizedBackTextures(
  frontStdMat: THREE.MeshStandardMaterial,
  src: SculptureVolumeSource,
  draperyBack: boolean,
  backMap: THREE.CanvasTexture,
  backNormalMap: THREE.CanvasTexture,
  backMat: THREE.MeshStandardMaterial
): void {
  const w = Math.max(8, src.width);
  const h = Math.max(8, src.height);
  const colCan = backMap.image as HTMLCanvasElement;
  const normCan = backNormalMap.image as HTMLCanvasElement;
  if (colCan.width !== w || colCan.height !== h) {
    colCan.width = w;
    colCan.height = h;
    normCan.width = w;
    normCan.height = h;
  }

  const colCtx = colCan.getContext('2d')!;
  const normCtx = normCan.getContext('2d')!;

  // Sample dilated RGB pixels directly from frontStdMat.map (guaranteed clean interior pigments!)
  let frontPixels: Uint8ClampedArray | null = null;
  const fImg = frontStdMat.map?.image as CanvasImageSource | undefined;
  if (fImg) {
    try {
      const sampleCan = document.createElement('canvas');
      sampleCan.width = w;
      sampleCan.height = h;
      const sCtx = sampleCan.getContext('2d')!;
      sCtx.drawImage(fImg, 0, 0, w, h);
      frontPixels = sCtx.getImageData(0, 0, w, h).data;
    } catch {
      frontPixels = null;
    }
  }

  const [avgR, avgG, avgB] = src.avgRgb;
  const mask = src.insideMask;
  const frontSummary = summarizeMaskSpans(mask, w, h);
  const rowLeftX = frontSummary.leftX;
  const rowRightX = frontSummary.rightX;

  const leftRgb = new Float32Array(h * 3);
  const rightRgb = new Float32Array(h * 3);
  const midCloakRgb = new Float32Array(h * 3);

  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    const lx = rowLeftX[y];
    const rx = rowRightX[y];

    if (lx >= 0 && rx >= lx && frontPixels) {
      const span = rx - lx + 1;
      const inset = Math.min(8, Math.max(1, Math.floor(span * 0.08)));
      const slx = Math.min(rx, lx + inset);
      const srx = Math.max(lx, rx - inset);
      const clx = Math.min(rx, lx + Math.max(inset, Math.floor(span * 0.16)));
      const crx = Math.max(lx, rx - Math.max(inset, Math.floor(span * 0.16)));

      const iL = (rowOff + slx) * 4;
      const iR = (rowOff + srx) * 4;
      const iCL = (rowOff + clx) * 4;
      const iCR = (rowOff + crx) * 4;

      leftRgb[y * 3] = frontPixels[iL];
      leftRgb[y * 3 + 1] = frontPixels[iL + 1];
      leftRgb[y * 3 + 2] = frontPixels[iL + 2];

      rightRgb[y * 3] = frontPixels[iR];
      rightRgb[y * 3 + 1] = frontPixels[iR + 1];
      rightRgb[y * 3 + 2] = frontPixels[iR + 2];

      midCloakRgb[y * 3] = (frontPixels[iCL] + frontPixels[iCR]) * 0.5;
      midCloakRgb[y * 3 + 1] = (frontPixels[iCL + 1] + frontPixels[iCR + 1]) * 0.5;
      midCloakRgb[y * 3 + 2] = (frontPixels[iCL + 2] + frontPixels[iCR + 2]) * 0.5;
    } else {
      leftRgb[y * 3] = avgR;
      leftRgb[y * 3 + 1] = avgG;
      leftRgb[y * 3 + 2] = avgB;
      rightRgb[y * 3] = avgR;
      rightRgb[y * 3 + 1] = avgG;
      rightRgb[y * 3 + 2] = avgB;
      midCloakRgb[y * 3] = avgR;
      midCloakRgb[y * 3 + 1] = avgG;
      midCloakRgb[y * 3 + 2] = avgB;
    }
  }

  // Smooth rim colors gently vertically (±3px) to remove per-row pixel jitter while keeping crisp hood/cloak transitions
  const smoothRgb = (arr: Float32Array) => {
    const tmp = new Float32Array(arr);
    for (let y = 0; y < h; y++) {
      let rS = 0;
      let gS = 0;
      let bS = 0;
      let wS = 0;
      for (let dy = -3; dy <= 3; dy++) {
        const yy = Math.max(0, Math.min(h - 1, y + dy));
        if (rowLeftX[yy] < 0) continue;
        const weight = 4 - Math.abs(dy);
        rS += tmp[yy * 3] * weight;
        gS += tmp[yy * 3 + 1] * weight;
        bS += tmp[yy * 3 + 2] * weight;
        wS += weight;
      }
      if (wS > 0) {
        arr[y * 3] = rS / wS;
        arr[y * 3 + 1] = gS / wS;
        arr[y * 3 + 2] = bS / wS;
      }
    }
  };
  smoothRgb(leftRgb);
  smoothRgb(rightRgb);
  smoothRgb(midCloakRgb);

  const outImg = colCtx.createImageData(w, h);
  const out = outImg.data;
  const backHeight = new Float32Array(w * h);

  // Check for true 180-deg rear photographic texture
  const bp = src.backPhoto;
  const bpSummary = bp ? summarizeMaskSpans(bp.insideMask, bp.width, bp.height) : null;
  const useRealBackPhoto = Boolean(
    bp &&
      bpSummary &&
      bpSummary.botY > bpSummary.topY + 4 &&
      frontSummary.botY > frontSummary.topY + 4
  );

  // Fast deterministic spatial noise for natural stone/bronze chisel micro-grain
  const hashGrain = (x: number, y: number): number => {
    const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return n - Math.floor(n) - 0.5;
  };

  for (let y = 0; y < h; y++) {
    const v = 1 - y / Math.max(1, h - 1);
    const [lx, rx] = getNearestValidSpan(frontSummary, y, w);
    const span = Math.max(1, rx - lx);

    const lR = leftRgb[y * 3];
    const lG = leftRgb[y * 3 + 1];
    const lB = leftRgb[y * 3 + 2];
    const rR = rightRgb[y * 3];
    const rG = rightRgb[y * 3 + 1];
    const rB = rightRgb[y * 3 + 2];
    const mR = midCloakRgb[y * 3];
    const mG = midCloakRgb[y * 3 + 1];
    const mB = midCloakRgb[y * 3 + 2];

    // Precompute vertical mapping into real rear photograph if active
    let by0 = 0;
    let by1 = 0;
    let bty = 0;
    let bxL0 = 0;
    let bxSpan0 = 1;
    let bxL1 = 0;
    let bxSpan1 = 1;
    if (useRealBackPhoto && bp && bpSummary) {
      const fSpanY = Math.max(1, frontSummary.botY - frontSummary.topY);
      const vFrac = Math.max(0, Math.min(1, (y - frontSummary.topY) / fSpanY));
      const bSpanY = bpSummary.botY - bpSummary.topY;
      const byF = bpSummary.topY + vFrac * bSpanY;
      by0 = Math.max(0, Math.min(bp.height - 1, Math.floor(byF)));
      by1 = Math.max(0, Math.min(bp.height - 1, by0 + 1));
      bty = byF - by0;
      const s0 = getNearestValidSpan(bpSummary, by0, bp.width);
      const s1 = getNearestValidSpan(bpSummary, by1, bp.width);
      bxL0 = s0[0];
      bxSpan0 = Math.max(1, s0[1] - s0[0]);
      bxL1 = s1[0];
      bxSpan1 = Math.max(1, s1[1] - s1[0]);
    }

    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const idx = i * 4;
      const t = Math.max(0, Math.min(1, (x - lx) / span));
      const seamFade = Math.sin(t * Math.PI);

      if (useRealBackPhoto && bp) {
        // True 180° anatomical parity: screen left (t = 0) of front mesh = screen right (tBack = 1) of rear photo
        const tBack = 1 - t;
        const bxF0 = Math.max(0, Math.min(bp.width - 1, bxL0 + tBack * bxSpan0));
        const bxF1 = Math.max(0, Math.min(bp.width - 1, bxL1 + tBack * bxSpan1));

        const x00 = Math.floor(bxF0);
        const x10 = Math.min(bp.width - 1, x00 + 1);
        const tx0 = bxF0 - x00;

        const x01 = Math.floor(bxF1);
        const x11 = Math.min(bp.width - 1, x01 + 1);
        const tx1 = bxF1 - x01;

        const p00 = (by0 * bp.width + x00) * 4;
        const p10 = (by0 * bp.width + x10) * 4;
        const p01 = (by1 * bp.width + x01) * 4;
        const p11 = (by1 * bp.width + x11) * 4;

        const w00 = (1 - tx0) * (1 - bty);
        const w10 = tx0 * (1 - bty);
        const w01 = (1 - tx1) * bty;
        const w11 = tx1 * bty;

        const bR = bp.rgbPixels[p00] * w00 + bp.rgbPixels[p10] * w10 + bp.rgbPixels[p01] * w01 + bp.rgbPixels[p11] * w11;
        const bG = bp.rgbPixels[p00 + 1] * w00 + bp.rgbPixels[p10 + 1] * w10 + bp.rgbPixels[p01 + 1] * w01 + bp.rgbPixels[p11 + 1] * w11;
        const bB = bp.rgbPixels[p00 + 2] * w00 + bp.rgbPixels[p10 + 2] * w10 + bp.rgbPixels[p01 + 2] * w01 + bp.rgbPixels[p11 + 2] * w11;
        const bLum =
          bp.lum[by0 * bp.width + x00] * w00 +
          bp.lum[by0 * bp.width + x10] * w10 +
          bp.lum[by1 * bp.width + x01] * w01 +
          bp.lum[by1 * bp.width + x11] * w11;

        // Smooth feather across outer 6.5% rim ensures exact pigment continuity at z = 0 while preserving 100% pure back photography inside
        const edgeDist = Math.min(t, 1 - t);
        const rimT = Math.min(1, edgeDist / 0.065);
        const photoWeight = rimT * rimT * (3 - 2 * rimT);
        const rimR = t < 0.5 ? lR : rR;
        const rimG = t < 0.5 ? lG : rG;
        const rimB = t < 0.5 ? lB : rB;

        const finalR = rimR * (1 - photoWeight) + bR * photoWeight;
        const finalG = rimG * (1 - photoWeight) + bG * photoWeight;
        const finalB = rimB * (1 - photoWeight) + bB * photoWeight;

        out[idx] = Math.max(0, Math.min(255, Math.round(finalR)));
        out[idx + 1] = Math.max(0, Math.min(255, Math.round(finalG)));
        out[idx + 2] = Math.max(0, Math.min(255, Math.round(finalB)));
        out[idx + 3] = 255;

        backHeight[i] = 0.5 + (bLum - 0.46) * 0.9 * (0.2 + 0.8 * Math.min(1, seamFade * 3.0));
      } else {
        // Harmonized chromatic wrapping + sculpted vertical drapery fallback
        const smoothT = t * t * (3 - 2 * t);
        let baseR = lR + (rR - lR) * smoothT;
        let baseG = lG + (rG - lG) * smoothT;
        let baseB = lB + (rB - lB) * smoothT;
        const cloakMix = 0.28 * seamFade;
        baseR = baseR * (1 - cloakMix) + mR * cloakMix;
        baseG = baseG * (1 - cloakMix) + mG * cloakMix;
        baseB = baseB * (1 - cloakMix) + mB * cloakMix;

        let relief = 0;
        if (draperyBack) {
          if (v < 0.085) {
            relief = hashGrain(x * 0.5, y * 0.5) * 0.05;
          } else if (v > 0.78) {
            const tc = t - 0.5;
            relief =
              0.38 * Math.sin(tc * Math.PI * 11.0 + v * 3.2) +
              0.22 * Math.cos(tc * Math.PI * 18.0 - v * 4.5);
          } else {
            const tc = t - 0.5;
            const vTaper = Math.sin(((v - 0.08) / 0.72) * Math.PI);
            relief =
              (0.58 * Math.sin(tc * Math.PI * 5.2 + v * 1.4) +
                0.28 * Math.cos(tc * Math.PI * 9.5 - v * 2.2) +
                0.14 * Math.sin(tc * Math.PI * 14.0 + v * 0.9)) *
              (0.55 + 0.45 * vTaper);
          }
        }

        const grain = hashGrain(x, y) * 0.06;
        const shadeMul = 1.0 + (relief * 0.14 + grain) * seamFade;
        const liftMul = (src.kind === 'bronze' ? 1.02 : 1.04) * shadeMul;

        out[idx] = Math.max(0, Math.min(255, Math.round(baseR * liftMul)));
        out[idx + 1] = Math.max(0, Math.min(255, Math.round(baseG * liftMul)));
        out[idx + 2] = Math.max(0, Math.min(255, Math.round(baseB * liftMul)));
        out[idx + 3] = 255;

        backHeight[i] = 0.5 + (relief * 0.34 + grain * 0.5) * seamFade;
      }
    }
  }

  colCtx.putImageData(outImg, 0, 0);

  // Sobel normal map aligned smoothly to flat (128, 128, 255) along the seam contour
  const normImg = normCtx.createImageData(w, h);
  const sampleH = (px: number, py: number) =>
    backHeight[Math.max(0, Math.min(h - 1, py)) * w + Math.max(0, Math.min(w - 1, px))];

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dX = (sampleH(x + 1, y) - sampleH(x - 1, y)) * 2.4;
      const dY = (sampleH(x, y + 1) - sampleH(x, y - 1)) * 2.4;
      const inv = 1 / Math.hypot(dX, dY, 1);
      const idx = (y * w + x) * 4;
      normImg.data[idx] = Math.round((-dX * inv * 0.5 + 0.5) * 255);
      normImg.data[idx + 1] = Math.round((-dY * inv * 0.5 + 0.5) * 255);
      normImg.data[idx + 2] = Math.round((inv * 0.5 + 0.5) * 255);
      normImg.data[idx + 3] = 255;
    }
  }
  normCtx.putImageData(normImg, 0, 0);

  backMap.needsUpdate = true;
  backNormalMap.needsUpdate = true;
  backMat.roughness = frontStdMat.roughness;
  backMat.metalness = frontStdMat.metalness;
  backMat.color.setHex(0xffffff);
  backMat.needsUpdate = true;
}

function createHarmonizedBackMaterial(
  frontStdMat: THREE.MeshStandardMaterial,
  src: SculptureVolumeSource,
  draperyBack: boolean
): {
  backMat: THREE.MeshStandardMaterial;
  backMap: THREE.CanvasTexture;
  backNormalMap: THREE.CanvasTexture;
} {
  const colCan = document.createElement('canvas');
  colCan.width = Math.max(8, src.width);
  colCan.height = Math.max(8, src.height);
  const normCan = document.createElement('canvas');
  normCan.width = colCan.width;
  normCan.height = colCan.height;

  const anisotropy = frontStdMat.map?.anisotropy ?? 4;
  const backMap = new THREE.CanvasTexture(colCan);
  backMap.wrapS = THREE.ClampToEdgeWrapping;
  backMap.wrapT = THREE.ClampToEdgeWrapping;
  backMap.colorSpace = THREE.SRGBColorSpace;
  backMap.anisotropy = anisotropy;

  const backNormalMap = new THREE.CanvasTexture(normCan);
  backNormalMap.wrapS = THREE.ClampToEdgeWrapping;
  backNormalMap.wrapT = THREE.ClampToEdgeWrapping;
  backNormalMap.anisotropy = anisotropy;

  const backMat = new THREE.MeshStandardMaterial({
    map: backMap,
    normalMap: backNormalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughness: frontStdMat.roughness,
    metalness: frontStdMat.metalness,
    side: THREE.FrontSide,
  });

  paintHarmonizedBackTextures(frontStdMat, src, draperyBack, backMap, backNormalMap, backMat);
  return { backMat, backMap, backNormalMap };
}

/**
 * Builds a TRUE 3D WATERTIGHT VOLUMETRIC SCULPTURE BufferGeometry (unit-normalized:
 * x in [-0.5, 0.5], y in [0, 1] bottom-centered, z in [-backRatio, +frontRatio])
 * directly from a sculpture's silhouette mask & photographic shading luminance:
 *
 * 1. Supersampled silhouette + luminance grid with 1-cell zero halo for watertight closure
 * 2. Two-pass Chamfer Euclidean Signed Distance Field (SDF) + 2-pass Gaussian contour smoothing
 * 3. Smooth sub-linear circular/ellipsoidal cross-section inflation (plump, genuinely round 3D volume
 *    for heads, torsos, outstretched arms, drapery, lambs, masks, and dolphin tails)
 * 4. Fine geometric photographic relief carving on the front shell + classical vertical drapery on the back
 * 5. Gradient-based sub-pixel contour snapping at SDF = 0 so the front and back shells share the exact
 *    silhouette rim with zero staircasing, zero alpha-cutout edges, and 360-degree wrapped smooth normals.
 */
function populateVolumetricSculptureGeometry(
  geometry: THREE.BufferGeometry,
  src: SculptureVolumeSource,
  cfg: {
    cols: number;
    rows: number;
    frontRatio: number;
    reliefStrength: number;
    draperyBack: boolean;
  }
): void {
  const { cols, rows, frontRatio, reliefStrength, draperyBack } = cfg;
  const backRatio = Math.max(0.25, 1.0 - frontRatio);

  // Add a 1-cell outer margin on all 4 sides so the contour is guaranteed closed & watertight
  const gw = cols + 2;
  const gh = rows + 2;
  const total = gw * gh;

  const occ = new Float32Array(total);
  const lumGrid = new Float32Array(total);

  const srcW = src.width;
  const srcH = src.height;
  const insideMask = src.insideMask;
  const srcLum = src.lum;

  // Step 1: Supersampled silhouette & luminance sampling into inner [1..cols] x [1..rows]
  for (let r = 0; r < rows; r++) {
    const sy0 = Math.floor((r / rows) * srcH);
    const sy1 = Math.max(sy0 + 1, Math.floor(((r + 1) / rows) * srcH));
    for (let c = 0; c < cols; c++) {
      const sx0 = Math.floor((c / cols) * srcW);
      const sx1 = Math.max(sx0 + 1, Math.floor(((c + 1) / cols) * srcW));

      let sumIn = 0;
      let sumLum = 0;
      let inCount = 0;
      let pixCount = 0;

      for (let py = sy0; py < sy1; py++) {
        const rowOff = py * srcW;
        for (let px = sx0; px < sx1; px++) {
          const idx = rowOff + px;
          const v = insideMask[idx];
          sumIn += v;
          if (v > 0) {
            sumLum += srcLum[idx];
            inCount++;
          }
          pixCount++;
        }
      }

      const avgIn = pixCount > 0 ? sumIn / pixCount : 0;
      const gi = (r + 1) * gw + (c + 1);
      occ[gi] = avgIn;
      lumGrid[gi] = inCount > 0 ? sumLum / inCount : 0.48;
    }
  }

  // Step 2: Two-pass Chamfer Euclidean Distance Transform (inside & outside)
  const INF = 1e4;
  const distIn = new Float32Array(total);
  const distOut = new Float32Array(total);

  let anyInside = false;
  for (let i = 0; i < total; i++) {
    // Tight area occupancy prevents outward bloat into studio backdrop pixels
    const inside = occ[i] >= 0.52;
    if (inside) anyInside = true;
    distIn[i] = inside ? INF : 0;
    distOut[i] = inside ? 0 : INF;
  }

  // Fallback elliptical silhouette if source mask is somehow empty
  if (!anyInside) {
    for (let r = 1; r <= rows; r++) {
      const ny = ((r - 1) / Math.max(1, rows - 1)) * 2 - 1;
      for (let c = 1; c <= cols; c++) {
        const nx = ((c - 1) / Math.max(1, cols - 1)) * 2 - 1;
        const inside = nx * nx * 1.45 + ny * ny * 1.08 <= 0.85;
        const gi = r * gw + c;
        distIn[gi] = inside ? INF : 0;
        distOut[gi] = inside ? 0 : INF;
        lumGrid[gi] = 0.55;
      }
    }
  }

  const runChamfer = (arr: Float32Array) => {
    const SQRT2 = 1.41421356;
    // Forward sweep
    for (let y = 1; y < gh - 1; y++) {
      const row = y * gw;
      for (let x = 1; x < gw - 1; x++) {
        const i = row + x;
        let d = arr[i];
        if (d === 0) continue;
        const dL = arr[i - 1] + 1;
        const dU = arr[i - gw] + 1;
        const dUL = arr[i - gw - 1] + SQRT2;
        const dUR = arr[i - gw + 1] + SQRT2;
        if (dL < d) d = dL;
        if (dU < d) d = dU;
        if (dUL < d) d = dUL;
        if (dUR < d) d = dUR;
        arr[i] = d;
      }
    }
    // Backward sweep
    for (let y = gh - 2; y >= 1; y--) {
      const row = y * gw;
      for (let x = gw - 2; x >= 1; x--) {
        const i = row + x;
        let d = arr[i];
        if (d === 0) continue;
        const dR = arr[i + 1] + 1;
        const dD = arr[i + gw] + 1;
        const dDR = arr[i + gw + 1] + SQRT2;
        const dDL = arr[i + gw - 1] + SQRT2;
        if (dR < d) d = dR;
        if (dD < d) d = dD;
        if (dDR < d) d = dDR;
        if (dDL < d) d = dDL;
        arr[i] = d;
      }
    }
  };

  // Preserve full rounded foot/robe thickness right down to the grounded pedestal at the bottom row
  // by mirroring row `rows` into row `rows + 1` during distIn, then gently rounding the very bottom edge
  const bottomTouches = new Uint8Array(gw);
  for (let x = 1; x < gw - 1; x++) {
    if (distIn[rows * gw + x] > 0) {
      bottomTouches[x] = 1;
      distIn[(rows + 1) * gw + x] = INF;
    }
  }

  runChamfer(distIn);
  runChamfer(distOut);

  // Reset bottom halo back to outside so the bottom edge seals watertight cleanly against the pedestal
  for (let x = 0; x < gw; x++) {
    distIn[(rows + 1) * gw + x] = 0;
    if (bottomTouches[x]) {
      distOut[(rows + 1) * gw + x] = 0.65;
    }
  }

  const sdf = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    // Subtle inward contour tighten (-0.18 cells) keeps silhouette strictly inside clean marble/gold surface
    sdf[i] = distIn[i] - distOut[i] - 0.18;
  }

  // Step 3: 2-pass 3x3 Gaussian blur on SDF (silky smooth organic silhouette!) & 1-pass on luminance
  const sdfBuf = new Float32Array(total);
  const smoothField = (field: Float32Array, tmp: Float32Array, passes: number) => {
    for (let p = 0; p < passes; p++) {
      tmp.set(field);
      for (let y = 1; y < gh - 1; y++) {
        const row = y * gw;
        for (let x = 1; x < gw - 1; x++) {
          const i = row + x;
          field[i] =
            (tmp[i] * 4 +
              (tmp[i - 1] + tmp[i + 1] + tmp[i - gw] + tmp[i + gw]) * 2 +
              (tmp[i - gw - 1] + tmp[i - gw + 1] + tmp[i + gw - 1] + tmp[i + gw + 1])) /
            16;
        }
      }
    }
  };

  smoothField(sdf, sdfBuf, 2);
  // Keep outer border strictly negative so contour stays inside the grid
  for (let x = 0; x < gw; x++) {
    sdf[x] = Math.min(sdf[x], -0.6);
    sdf[(gh - 1) * gw + x] = Math.min(sdf[(gh - 1) * gw + x], -0.6);
  }
  for (let y = 0; y < gh; y++) {
    sdf[y * gw] = Math.min(sdf[y * gw], -0.6);
    sdf[y * gw + (gw - 1)] = Math.min(sdf[y * gw + (gw - 1)], -0.6);
  }

  const lumSmooth = new Float32Array(lumGrid);
  smoothField(lumSmooth, sdfBuf, 1);

  // Measure global max SDF and row-wise max SDF for true round anatomical thickness
  let globalMaxDist = 1.0;
  const rowMaxDist = new Float32Array(gh);
  for (let y = 0; y < gh; y++) {
    let rMax = 0;
    const row = y * gw;
    for (let x = 0; x < gw; x++) {
      const v = sdf[row + x];
      if (v > rMax) rMax = v;
      if (v > globalMaxDist) globalMaxDist = v;
    }
    rowMaxDist[y] = rMax;
  }

  // Smooth rowMaxDist vertically so transitions from head -> neck -> shoulders -> torso are organic
  const rowMaxSmooth = new Float32Array(rowMaxDist);
  for (let p = 0; p < 3; p++) {
    for (let y = 1; y < gh - 1; y++) {
      rowMaxSmooth[y] =
        rowMaxDist[y - 1] * 0.25 + rowMaxDist[y] * 0.5 + rowMaxDist[y + 1] * 0.25;
    }
    rowMaxDist.set(rowMaxSmooth);
  }

  // Step 4: Determine active quads (at least 1 corner inside sdf > 0) and active vertices
  const quadActive = new Uint8Array((gw - 1) * (gh - 1));
  const vertUsed = new Uint8Array(total);
  let activeQuadCount = 0;

  for (let y = 0; y < gh - 1; y++) {
    for (let x = 0; x < gw - 1; x++) {
      const i00 = y * gw + x;
      const i10 = i00 + 1;
      const i01 = i00 + gw;
      const i11 = i01 + 1;
      if (sdf[i00] > 0 || sdf[i10] > 0 || sdf[i01] > 0 || sdf[i11] > 0) {
        quadActive[y * (gw - 1) + x] = 1;
        vertUsed[i00] = 1;
        vertUsed[i10] = 1;
        vertUsed[i01] = 1;
        vertUsed[i11] = 1;
        activeQuadCount++;
      }
    }
  }

  // Step 5: Compute snapped (x, y, u, v) + (zFront, zBack) for every used grid vertex
  const frontIdx = new Int32Array(total).fill(-1);
  const backIdx = new Int32Array(total).fill(-1);
  const isBoundary = new Uint8Array(total);

  const positions: number[] = [];
  const uvs: number[] = [];
  const boundaryNormalsX: number[] = [];
  const boundaryNormalsY: number[] = [];

  const invCols = 1 / Math.max(1, cols - 1);
  const invRows = 1 / Math.max(1, rows - 1);

  // Precompute contour spans if a dedicated 180-deg rear photo is attached for physical zB carving
  const bp = src.backPhoto;
  const frontSpanSummary = bp ? summarizeMaskSpans(insideMask, srcW, srcH) : null;
  const bpSpanSummary = bp ? summarizeMaskSpans(bp.insideMask, bp.width, bp.height) : null;
  const useRealBackRelief = Boolean(
    bp &&
      frontSpanSummary &&
      bpSpanSummary &&
      frontSpanSummary.botY > frontSpanSummary.topY + 4 &&
      bpSpanSummary.botY > bpSpanSummary.topY + 4
  );

  for (let y = 0; y < gh; y++) {
    const rowRef = Math.max(1.8, rowMaxDist[y]);
    for (let x = 0; x < gw; x++) {
      const gi = y * gw + x;
      if (!vertUsed[gi]) continue;

      const s = sdf[gi];
      // Compute SDF gradient (points INWARD toward statue core)
      const gx =
        x > 0 && x < gw - 1 ? (sdf[gi + 1] - sdf[gi - 1]) * 0.5 : 0;
      const gy =
        y > 0 && y < gh - 1 ? (sdf[gi + gw] - sdf[gi - gw]) * 0.5 : 0;
      const gLen = Math.hypot(gx, gy);

      let cx = x;
      let cy = y;
      let zF = 0;
      let zB = 0;

      if (s <= 0) {
        // Snap boundary vertex smoothly onto the zero-level silhouette contour (sdf = 0)
        isBoundary[gi] = 1;
        if (gLen > 0.05) {
          const step = Math.min(0.92, -s / Math.max(0.32, gLen));
          cx += (gx / gLen) * step;
          cy += (gy / gLen) * step;
        }
        zF = 0;
        zB = 0;
      } else {
        // Blend global circular inflation with local row-radius inflation so torsos, robes, and heads stay plump from every 360-deg angle
        const normGlobal = s / globalMaxDist;
        const normLocal = Math.min(1, s / rowRef);
        const circularProfile =
          Math.pow(normGlobal, 0.48) * 0.6 +
          Math.pow(normLocal, 0.46) * Math.min(1, rowRef / globalMaxDist + 0.3) * 0.4;

        // Smooth edge taper for photographic carving relief so edges never pinch
        const edgeFade = Math.min(1, s / 1.75);
        const lumCentered = lumSmooth[gi] - 0.44;
        const carvedDetail = lumCentered * reliefStrength * edgeFade;

        zF = Math.max(0.008 * edgeFade, circularProfile * frontRatio + carvedDetail);

        const uRaw = (cx - 1) * invCols;
        const vRaw = 1 - (cy - 1) * invRows;
        let backRelief = 0;
        if (useRealBackRelief && bp && frontSpanSummary && bpSpanSummary) {
          const fy = Math.max(0, Math.min(srcH - 1, Math.round((1 - vRaw) * (srcH - 1))));
          const fx = Math.max(0, Math.min(srcW - 1, uRaw * (srcW - 1)));
          const [flx, frx] = getNearestValidSpan(frontSpanSummary, fy, srcW);
          const tFront = Math.max(0, Math.min(1, (fx - flx) / Math.max(1, frx - flx)));
          const vFrac = Math.max(
            0,
            Math.min(1, (fy - frontSpanSummary.topY) / Math.max(1, frontSpanSummary.botY - frontSpanSummary.topY))
          );
          const by = Math.max(
            0,
            Math.min(
              bp.height - 1,
              Math.round(bpSpanSummary.topY + vFrac * (bpSpanSummary.botY - bpSpanSummary.topY))
            )
          );
          const [blx, brx] = getNearestValidSpan(bpSpanSummary, by, bp.width);
          const bx = Math.max(0, Math.min(bp.width - 1, Math.round(blx + (1 - tFront) * Math.max(1, brx - blx))));
          const bpLumCentered = bp.lum[by * bp.width + bx] - 0.45;
          backRelief = bpLumCentered * reliefStrength * 0.85 * edgeFade;
        } else if (draperyBack && vRaw > 0.085) {
          backRelief =
            (Math.sin((uRaw - 0.5) * Math.PI * 5.2 + vRaw * 1.4) * 0.032 +
              Math.cos((uRaw - 0.5) * Math.PI * 9.5 - vRaw * 2.2) * 0.014) *
            edgeFade;
        }
        zB = -Math.max(0.008 * edgeFade, circularProfile * backRatio + backRelief);
      }

      // Map snapped grid coords [1..cols] x [1..rows] to unit sculpture space:
      // x in [-0.5, +0.5], y in [0, 1] (bottom-centered!)
      const uPos = Math.max(0.001, Math.min(0.999, (cx - 1) * invCols));
      const vPos = Math.max(0.001, Math.min(0.999, 1 - (cy - 1) * invRows));
      const px = uPos - 0.5;
      const py = vPos;

      // Pull texture UVs slightly inward near the contour so rim vertices always sample pure interior stone/gold
      let uvCx = cx;
      let uvCy = cy;
      if (s < 1.25 && gLen > 0.05) {
        const uvInset = (1.25 - Math.max(0, s)) * 0.58;
        uvCx += (gx / gLen) * uvInset;
        uvCy += (gy / gLen) * uvInset;
      }
      const u = Math.max(0.002, Math.min(0.998, (uvCx - 1) * invCols));
      const v = Math.max(0.002, Math.min(0.998, 1 - (uvCy - 1) * invRows));

      // Front vertex
      const fi = positions.length / 3;
      frontIdx[gi] = fi;
      positions.push(px, py, zF);
      uvs.push(u, v);

      if (isBoundary[gi]) {
        // Boundary vertex is SHARED between front and back shells for 100% watertight seal
        backIdx[gi] = fi;
        // Outward silhouette tangent normal (-gx, +gy because image Y is inverted vs world Y)
        if (gLen > 0.05) {
          boundaryNormalsX.push(fi, -gx / gLen);
          boundaryNormalsY.push(fi, gy / gLen);
        }
      } else {
        // Dedicated rear vertex with matching (px, py) and negative zB
        const bi = positions.length / 3;
        backIdx[gi] = bi;
        positions.push(px, py, zB);
        uvs.push(u, v);
      }
    }
  }

  // Step 6: Emit Front Shell (Group 0) and Back Shell (Group 1) triangle indices
  const frontIndices: number[] = [];
  const backIndices: number[] = [];

  for (let y = 0; y < gh - 1; y++) {
    for (let x = 0; x < gw - 1; x++) {
      if (!quadActive[y * (gw - 1) + x]) continue;
      const i00 = y * gw + x;
      const i10 = i00 + 1;
      const i01 = i00 + gw;
      const i11 = i01 + 1;

      // Note: y increases downward in image space -> py(i01) < py(i00)
      // Counter-clockwise when looking at +Z face: (top-left, bottom-left, bottom-right) & (top-left, bottom-right, top-right)
      const f00 = frontIdx[i00];
      const f10 = frontIdx[i10];
      const f01 = frontIdx[i01];
      const f11 = frontIdx[i11];
      frontIndices.push(f00, f01, f11, f00, f11, f10);

      // Counter-clockwise when looking at -Z rear face (reversed winding)
      const b00 = backIdx[i00];
      const b10 = backIdx[i10];
      const b01 = backIdx[i01];
      const b11 = backIdx[i11];
      backIndices.push(b00, b11, b01, b00, b10, b11);
    }
  }

  const allIndices = new Uint32Array(frontIndices.length + backIndices.length);
  allIndices.set(frontIndices, 0);
  allIndices.set(backIndices, frontIndices.length);

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(new THREE.BufferAttribute(allIndices, 1));
  geometry.clearGroups();
  geometry.addGroup(0, frontIndices.length, 0);
  geometry.addGroup(frontIndices.length, backIndices.length, 1);

  geometry.computeVertexNormals();

  // Gently blend outward rim normals along the shared silhouette contour so lighting wraps seamlessly 360 deg
  const normAttr = geometry.attributes.normal as THREE.BufferAttribute;
  for (let k = 0; k < boundaryNormalsX.length; k += 2) {
    const vi = boundaryNormalsX[k];
    const ox = boundaryNormalsX[k + 1];
    const oy = boundaryNormalsY[k + 1];
    const nx = normAttr.getX(vi) * 0.35 + ox * 0.65;
    const ny = normAttr.getY(vi) * 0.35 + oy * 0.65;
    const nz = normAttr.getZ(vi) * 0.25;
    const inv = 1 / Math.max(1e-5, Math.hypot(nx, ny, nz));
    normAttr.setXYZ(vi, nx * inv, ny * inv, nz * inv);
  }
  normAttr.needsUpdate = true;

  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  // Ensure unused variable lint happiness
  if (activeQuadCount < 0) {
    geometry.computeBoundingSphere();
  }
}

/**
 * Creates a grounded, bottom-centered (y = 0 at feet/base) TRUE 3D WATERTIGHT VOLUMETRIC SCULPTURE mesh
 * from any atlas relief material registered with `attachSculptureVolumeSource`.
 * Falls back cleanly to a subtle curved relief plane only if no volume source is present.
 */
export function createVolumetricSculptureMesh(
  reliefMat: THREE.Material,
  opts: VolumetricSculptureOptions,
  cache: Sculpture3DCache
): THREE.Mesh {
  const cols = opts.cols ?? 48;
  const rows = opts.rows ?? 84;
  const frontRatio = opts.frontRatio ?? 0.56;
  const reliefStrength = opts.reliefStrength ?? 0.24;
  const draperyBack = opts.draperyBack ?? true;

  const asset = cache.getOrCreate(
    reliefMat,
    cols,
    rows,
    frontRatio,
    reliefStrength,
    draperyBack
  );

  if (!asset) {
    const fallbackGeo = new THREE.PlaneGeometry(opts.width, opts.height, 16, 28);
    fallbackGeo.translate(0, opts.height * 0.5, 0);
    const mesh = new THREE.Mesh(fallbackGeo, reliefMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  const mats: THREE.Material[] = [
    asset.frontMat,
    opts.backMaterialOverride ?? (opts.mirrorBackTexture ? asset.frontMat : asset.backMat),
  ];
  const mesh = new THREE.Mesh(asset.geometry, mats);
  mesh.scale.set(opts.width, opts.height, opts.depth);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
