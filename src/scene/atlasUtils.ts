import * as THREE from 'three';
import { resolveAssetUrl } from '../utils/assetUrl';
import {
  attachSculptureBackPhoto,
  attachSculptureVolumeSource,
  type SculptureMaterialKind,
} from './sculpted3D';

interface CachedAtlasEntry {
  img: HTMLImageElement;
  loaded: boolean;
  failed: boolean;
  callbacks: Array<(img: HTMLImageElement) => void>;
  promise: Promise<HTMLImageElement | null>;
}

const sharedAtlasCache = new Map<string, CachedAtlasEntry>();

export function ensureAtlasImagePromise(url: string): Promise<HTMLImageElement | null> {
  const existing = sharedAtlasCache.get(url);
  if (existing) return existing.promise;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  const entry: CachedAtlasEntry = {
    img,
    loaded: false,
    failed: false,
    callbacks: [],
    promise: Promise.resolve(null),
  };

  entry.promise = new Promise<HTMLImageElement | null>((resolve) => {
    const finish = (ok: boolean) => {
      entry.loaded = ok;
      entry.failed = !ok;
      if (ok) {
        for (const cb of entry.callbacks) cb(img);
      }
      entry.callbacks = [];
      resolve(ok ? img : null);
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => finish(true))
          .catch(() => finish(true));
      } else {
        finish(true);
      }
    };
    img.onerror = () => finish(false);
    img.src = resolveAssetUrl(url);
  });

  sharedAtlasCache.set(url, entry);
  return entry.promise;
}

export function getCachedAtlasImage(url: string): HTMLImageElement | null {
  const entry = sharedAtlasCache.get(url);
  if (entry && entry.loaded && !entry.failed) {
    return entry.img;
  }
  return null;
}

export function loadCachedAtlasImage(url: string, onReady: (img: HTMLImageElement) => void): void {
  const readyImg = getCachedAtlasImage(url);
  if (readyImg) {
    onReady(readyImg);
    return;
  }
  const existing = sharedAtlasCache.get(url);
  if (existing && !existing.failed) {
    existing.callbacks.push(onReady);
    return;
  }
  void ensureAtlasImagePromise(url).then((img) => {
    if (img) onReady(img);
  });
}

export async function preloadAtlasUrls(
  urls: readonly string[],
  onProgress?: (loaded: number, total: number) => void
): Promise<void> {
  const total = urls.length;
  let loaded = 0;
  onProgress?.(0, total);
  await Promise.all(
    urls.map(async (url) => {
      await ensureAtlasImagePromise(url);
      loaded += 1;
      onProgress?.(loaded, total);
    })
  );
}

export function configureTexture<T extends THREE.Texture>(
  tex: T,
  anisotropy: number,
  isColor = true,
  repeatX = 1,
  repeatY = 1,
  clamp = false
): T {
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Computes a tangent-space Sobel normal map from a grayscale height canvas.
 */
export function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  clamp = false
): THREE.DataTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const ctx = heightCanvas.getContext('2d')!;
  const src = ctx.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h * 4);

  const sample = (x: number, y: number): number => {
    const wx = clamp ? Math.max(0, Math.min(w - 1, x)) : ((x % w) + w) % w;
    const wy = clamp ? Math.max(0, Math.min(h - 1, y)) : ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dZ = 1.0;
      const invLen = 1 / Math.hypot(dX, dY, dZ);

      const idx = (y * w + x) * 4;
      out[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round((dZ * invLen * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(out, w, h, THREE.RGBAFormat);
  return configureTexture(tex, anisotropy, false, repeatX, repeatY, clamp);
}

export interface ArchitecturalReliefOptions {
  width?: number;
  height?: number;
  repeatX?: number;
  repeatY?: number;
  tileable?: boolean;
  keyOutDarkHoles?: boolean;
  borderKeyOnly?: boolean;
  normalStrength?: number;
  displacementScale?: number;
  displacementBias?: number;
  roughness?: number;
  metalness?: number;
  side?: THREE.Side;
  darkBgLumMax?: number;
  darkBgChromaLumMax?: number;
  darkBgChromaMax?: number;
  edgeFringeLumMax?: number;
  fallbackColor?: string;
}

/**
 * Builds an ultra-high-fidelity PBR architectural relief material from a normalized crop
 * of a preloaded orthographic photographic atlas:
 * - Crisp sRGB albedo map
 * - Tangent-space Sobel normal map derived from photographic luminance relief
 * - Optional displacement height map
 * - Optional adaptive dark-background BFS/global alpha keying + 6-pass RGB edge color dilation
 *   (zero black/gray mipmap halos around cutouts, capitals, candelabra, or openwork grilles).
 */
export function createArchitecturalReliefMaterial(
  url: string,
  crop: [number, number, number, number],
  options: ArchitecturalReliefOptions,
  anisotropy: number,
  trackTex: <T extends THREE.Texture>(t: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T
): THREE.MeshStandardMaterial {
  const w = options.width ?? 512;
  const h = options.height ?? 512;
  const repX = options.repeatX ?? 1;
  const repY = options.repeatY ?? 1;
  const normalStrength = options.normalStrength ?? 2.6;
  const useDisplacement = (options.displacementScale ?? 0) > 0;
  const clamp = !options.tileable;

  const colCan = document.createElement('canvas');
  colCan.width = w;
  colCan.height = h;
  const colCtx = colCan.getContext('2d')!;

  const normCan = document.createElement('canvas');
  normCan.width = w;
  normCan.height = h;
  const normCtx = normCan.getContext('2d')!;

  const dispCan = useDisplacement ? document.createElement('canvas') : null;
  if (dispCan) {
    dispCan.width = w;
    dispCan.height = h;
  }
  const dispCtx = dispCan ? dispCan.getContext('2d')! : null;

  let lastInsideMask: Uint8Array | null = null;
  let lastLumArr: Float32Array | null = null;
  let lastAvgRgb: [number, number, number] = [212, 198, 176];

  const paintFromImage = (img: HTMLImageElement) => {
    const sx = Math.round(crop[0] * img.naturalWidth);
    const sy = Math.round(crop[1] * img.naturalHeight);
    const sw = Math.max(1, Math.round(crop[2] * img.naturalWidth));
    const sh = Math.max(1, Math.round(crop[3] * img.naturalHeight));

    colCtx.clearRect(0, 0, w, h);
    colCtx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    const imgData = colCtx.getImageData(0, 0, w, h);
    const data = imgData.data;

    const darkBgLumMax = options.darkBgLumMax ?? 0.17;
    const darkBgChromaLumMax = options.darkBgChromaLumMax ?? 0.34;
    const darkBgChromaMax = options.darkBgChromaMax ?? 0.08;
    const edgeFringeLumMax = options.edgeFringeLumMax ?? 0.42;

    if (options.keyOutDarkHoles) {
      const isDarkBg = (px: number, py: number) => {
        const idx = (py * w + px) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
        const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
        return lum < darkBgLumMax || (lum < darkBgChromaLumMax && chroma < darkBgChromaMax);
      };

      const isEdgeFringe = (px: number, py: number) => {
        const idx = (py * w + px) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
        const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
        return lum < edgeFringeLumMax && chroma < Math.max(0.1, darkBgChromaMax + 0.015);
      };

      const bgMask = new Uint8Array(w * h);

      if (options.borderKeyOnly) {
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;
        const enqueue = (px: number, py: number) => {
          const i = py * w + px;
          if (bgMask[i] === 0 && isDarkBg(px, py)) {
            bgMask[i] = 1;
            queue[tail++] = i;
          }
        };
        for (let x = 0; x < w; x++) {
          enqueue(x, 0);
          enqueue(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          enqueue(0, y);
          enqueue(w - 1, y);
        }
        while (head < tail) {
          const cur = queue[head++];
          const cx = cur % w;
          const cy = (cur - cx) / w;
          if (cx > 0) enqueue(cx - 1, cy);
          if (cx < w - 1) enqueue(cx + 1, cy);
          if (cy > 0) enqueue(cx, cy - 1);
          if (cy < h - 1) enqueue(cx, cy + 1);
        }
      } else {
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (isDarkBg(x, y)) {
              bgMask[y * w + x] = 1;
            }
          }
        }
      }

      // 3-pass dark edge fringe erosion to strip dark JPEG anti-aliased charcoal halos cleanly
      for (let erodePass = 0; erodePass < 3; erodePass++) {
        const fringeMask = new Uint8Array(w * h);
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = y * w + x;
            if (bgMask[i] === 0 && isEdgeFringe(x, y)) {
              const touchesBg =
                (x > 0 && bgMask[i - 1] === 1) ||
                (x < w - 1 && bgMask[i + 1] === 1) ||
                (y > 0 && bgMask[i - w] === 1) ||
                (y < h - 1 && bgMask[i + w] === 1);
              if (touchesBg) fringeMask[i] = 1;
            }
          }
        }
        for (let i = 0; i < w * h; i++) {
          if (fringeMask[i] === 1) bgMask[i] = 1;
        }
      }

      // Compute exact foreground mask & clean average RGB BEFORE dilation
      const inside = new Uint8Array(w * h);
      let rAvgSum = 0;
      let gAvgSum = 0;
      let bAvgSum = 0;
      let fgCount = 0;
      for (let i = 0; i < w * h; i++) {
        if (bgMask[i] === 1) {
          data[i * 4 + 3] = 0;
        } else {
          inside[i] = 1;
          const idx = i * 4;
          rAvgSum += data[idx];
          gAvgSum += data[idx + 1];
          bAvgSum += data[idx + 2];
          fgCount++;
        }
      }
      lastInsideMask = inside;
      if (fgCount > 0) {
        lastAvgRgb = [
          Math.round(rAvgSum / fgCount),
          Math.round(gAvgSum / fgCount),
          Math.round(bAvgSum / fgCount),
        ];
      }

      // 20-pass RGB edge color dilation into transparent pixels + avgRgb fill on far background
      // Guarantees ZERO black/charcoal pixels exist anywhere in the RGB channels (zero dark rims!)
      const valid = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) {
        valid[i] = bgMask[i] === 0 ? 1 : 0;
      }
      for (let pass = 0; pass < 20; pass++) {
        const nextValid = new Uint8Array(valid);
        let changed = false;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = y * w + x;
            if (valid[i] === 1) continue;
            let rSum = 0;
            let gSum = 0;
            let bSum = 0;
            let count = 0;
            if (x > 0 && valid[i - 1] === 1) {
              const ni = (i - 1) * 4;
              rSum += data[ni];
              gSum += data[ni + 1];
              bSum += data[ni + 2];
              count++;
            }
            if (x < w - 1 && valid[i + 1] === 1) {
              const ni = (i + 1) * 4;
              rSum += data[ni];
              gSum += data[ni + 1];
              bSum += data[ni + 2];
              count++;
            }
            if (y > 0 && valid[i - w] === 1) {
              const ni = (i - w) * 4;
              rSum += data[ni];
              gSum += data[ni + 1];
              bSum += data[ni + 2];
              count++;
            }
            if (y < h - 1 && valid[i + w] === 1) {
              const ni = (i + w) * 4;
              rSum += data[ni];
              gSum += data[ni + 1];
              bSum += data[ni + 2];
              count++;
            }
            if (count > 0) {
              const idx = i * 4;
              data[idx] = Math.round(rSum / count);
              data[idx + 1] = Math.round(gSum / count);
              data[idx + 2] = Math.round(bSum / count);
              nextValid[i] = 1;
              changed = true;
            }
          }
        }
        valid.set(nextValid);
        if (!changed) break;
      }
      for (let i = 0; i < w * h; i++) {
        if (valid[i] === 0) {
          const idx = i * 4;
          data[idx] = lastAvgRgb[0];
          data[idx + 1] = lastAvgRgb[1];
          data[idx + 2] = lastAvgRgb[2];
        }
      }

      colCtx.putImageData(imgData, 0, 0);
    }

    // Build luminance height field from CLEAN DILATED RGB (no alpha black-cliff at silhouette!)
    const lumArr = new Float32Array(w * h);
    const dispImg = dispCtx ? dispCtx.createImageData(w, h) : null;
    for (let i = 0; i < w * h; i++) {
      const idx = i * 4;
      const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
      lumArr[i] = lum;
      if (dispImg) {
        const a = data[idx + 3] / 255;
        const bVal = Math.round(lum * a * 255);
        dispImg.data[idx] = bVal;
        dispImg.data[idx + 1] = bVal;
        dispImg.data[idx + 2] = bVal;
        dispImg.data[idx + 3] = 255;
      }
    }
    if (dispCtx && dispImg) {
      dispCtx.putImageData(dispImg, 0, 0);
    }
    lastLumArr = lumArr;

    const normImg = normCtx.createImageData(w, h);
    const sampleLum = (px: number, py: number) => {
      const cx = clamp ? Math.max(0, Math.min(w - 1, px)) : ((px % w) + w) % w;
      const cy = clamp ? Math.max(0, Math.min(h - 1, py)) : ((py % h) + h) % h;
      return lumArr[cy * w + cx];
    };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const tl = sampleLum(x - 1, y - 1);
        const t = sampleLum(x, y - 1);
        const tr = sampleLum(x + 1, y - 1);
        const l = sampleLum(x - 1, y);
        const r = sampleLum(x + 1, y);
        const bl = sampleLum(x - 1, y + 1);
        const b = sampleLum(x, y + 1);
        const br = sampleLum(x + 1, y + 1);
        const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * normalStrength * 0.42;
        const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * normalStrength * 0.42;
        const inv = 1 / Math.hypot(dX, dY, 1);
        const idx = (y * w + x) * 4;
        normImg.data[idx] = Math.round((-dX * inv * 0.5 + 0.5) * 255);
        normImg.data[idx + 1] = Math.round((-dY * inv * 0.5 + 0.5) * 255);
        normImg.data[idx + 2] = Math.round((inv * 0.5 + 0.5) * 255);
        normImg.data[idx + 3] = 255;
      }
    }
    normCtx.putImageData(normImg, 0, 0);
  };

  const preloaded = getCachedAtlasImage(url);
  if (preloaded) {
    paintFromImage(preloaded);
  } else {
    colCtx.fillStyle = options.fallbackColor ?? '#cbbba0';
    colCtx.fillRect(0, 0, w, h);
    normCtx.fillStyle = 'rgb(128,128,255)';
    normCtx.fillRect(0, 0, w, h);
    if (dispCtx) {
      dispCtx.fillStyle = '#808080';
      dispCtx.fillRect(0, 0, w, h);
    }
  }

  const mapTex = trackTex(
    configureTexture(new THREE.CanvasTexture(colCan), anisotropy, true, repX, repY, clamp)
  );
  const normalTex = trackTex(
    configureTexture(new THREE.CanvasTexture(normCan), anisotropy, false, repX, repY, clamp)
  );
  const dispTex = dispCan
    ? trackTex(
        configureTexture(new THREE.CanvasTexture(dispCan), anisotropy, false, repX, repY, clamp)
      )
    : undefined;

  const mat = trackMat(
    new THREE.MeshStandardMaterial({
      map: mapTex,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(1.45, 1.45),
      ...(dispTex
        ? {
            displacementMap: dispTex,
            displacementScale: options.displacementScale,
            displacementBias: options.displacementBias ?? -(options.displacementScale ?? 0) * 0.4,
          }
        : {}),
      ...(options.keyOutDarkHoles ? { alphaTest: 0.35 } : {}),
      roughness: options.roughness ?? 0.72,
      metalness: options.metalness ?? 0.06,
      side: options.side ?? THREE.FrontSide,
    })
  );

  const inferredKind: SculptureMaterialKind =
    (options.metalness ?? 0.06) > 0.45
      ? 'bronze'
      : (options.roughness ?? 0.72) < 0.5
        ? 'marble'
        : 'limestone';

  if (options.keyOutDarkHoles) {
    attachSculptureVolumeSource(mat, {
      width: w,
      height: h,
      insideMask: lastInsideMask ?? new Uint8Array(w * h),
      lum: lastLumArr ?? new Float32Array(w * h),
      avgRgb: lastAvgRgb,
      kind: inferredKind,
      listeners: [],
    });
  }

  if (!preloaded) {
    loadCachedAtlasImage(url, (img) => {
      paintFromImage(img);
      mapTex.needsUpdate = true;
      normalTex.needsUpdate = true;
      if (dispTex) dispTex.needsUpdate = true;
      if (options.keyOutDarkHoles && lastInsideMask && lastLumArr) {
        attachSculptureVolumeSource(mat, {
          width: w,
          height: h,
          insideMask: lastInsideMask,
          lum: lastLumArr,
          avgRgb: lastAvgRgb,
          kind: inferredKind,
          listeners: [],
        });
      }
    });
  }

  return mat;
}

function processStudioSculptureImage(
  img: HTMLImageElement,
  crop: [number, number, number, number],
  materialKind: SculptureMaterialKind,
  colCan: HTMLCanvasElement,
  colCtx: CanvasRenderingContext2D,
  w: number,
  h: number,
  backdropTone: 'dark' | 'light',
  dispCtx?: CanvasRenderingContext2D | null,
  normCtx?: CanvasRenderingContext2D | null
): {
  insideMask: Uint8Array;
  lumArr: Float32Array;
  avgRgb: [number, number, number];
  rgbPixels: Uint8ClampedArray;
} {
  const sx = Math.round(crop[0] * img.naturalWidth);
  const sy = Math.round(crop[1] * img.naturalHeight);
  const sw = Math.max(1, Math.round(crop[2] * img.naturalWidth));
  const sh = Math.max(1, Math.round(crop[3] * img.naturalHeight));

  colCtx.clearRect(0, 0, w, h);
  colCtx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  const imgData = colCtx.getImageData(0, 0, w, h);
  const data = imgData.data;

  let bgRSum = 0;
  let bgGSum = 0;
  let bgBSum = 0;
  let bgCount = 0;
  const isLightBgMode = backdropTone === 'light';
  const isCopper = materialKind === 'copper';

  const sampleBorder = (px: number, py: number) => {
    const idx = (py * w + px) * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
    const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    if (isLightBgMode) {
      if (lum > 0.72 && chroma < 0.11) {
        bgRSum += r;
        bgGSum += g;
        bgBSum += b;
        bgCount++;
      }
    } else {
      if (lum < 0.48 && chroma < 0.07) {
        bgRSum += r;
        bgGSum += g;
        bgBSum += b;
        bgCount++;
      }
    }
  };
  for (let x = 0; x < w; x += 2) {
    sampleBorder(x, 0);
    sampleBorder(x, 1);
  }
  for (let y = 0; y < Math.floor(h * 0.7); y += 2) {
    sampleBorder(0, y);
    sampleBorder(w - 1, y);
  }
  const bgR = bgCount > 8 ? bgRSum / bgCount : isLightBgMode ? 234 : 24;
  const bgG = bgCount > 8 ? bgGSum / bgCount : isLightBgMode ? 230 : 25;
  const bgB = bgCount > 8 ? bgBSum / bgCount : isLightBgMode ? 222 : 27;
  const bgLum = (bgR * 0.299 + bgG * 0.587 + bgB * 0.114) / 255;
  const isDarkSculpture = isCopper || materialKind === 'bronze';
  const slateLumCutoff = isDarkSculpture ? Math.min(0.18, bgLum + 0.05) : Math.max(0.28, bgLum + 0.09);

  const isBgPixel = (px: number, py: number): boolean => {
    const idx = (py * w + px) * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
    const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
    if (isLightBgMode) {
      if (lum > 0.94 && chroma < 0.05) return true;
      if (dist < 28 && lum > Math.max(0.75, bgLum - 0.12) && chroma < 0.10) return true;
      return false;
    }
    if (lum < 0.125 && chroma < 0.035) return true;
    if (
      dist < (isDarkSculpture ? 24 : 36) &&
      chroma < (isDarkSculpture ? 0.035 : 0.048) &&
      Math.abs(r - b) < (isDarkSculpture ? 7 : 10)
    ) {
      return true;
    }
    if (!isDarkSculpture && lum < slateLumCutoff && chroma < 0.038 && Math.abs(r - b) < 7) {
      return true;
    }
    return false;
  };

  const isFringe = (px: number, py: number): boolean => {
    const idx = (py * w + px) * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
    const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
    if (isLightBgMode) {
      return dist < 38 && lum > Math.max(0.70, bgLum - 0.18) && chroma < 0.12;
    }
    if (isDarkSculpture) {
      return dist < 30 && chroma < 0.042 && Math.abs(r - b) < 8 && lum < bgLum + 0.07;
    }
    return (
      (dist < 46 && chroma < 0.055 && Math.abs(r - b) < 10) ||
      (lum < Math.max(0.32, bgLum + 0.11) && chroma < 0.045 && Math.abs(r - b) < 8)
    );
  };

  const bgMask = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;
  const enqueue = (px: number, py: number) => {
    const i = py * w + px;
    if (bgMask[i] === 0 && isBgPixel(px, py)) {
      bgMask[i] = 1;
      queue[tail++] = i;
    }
  };
  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }
  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % w;
    const cy = (cur - cx) / w;
    if (cx > 0) enqueue(cx - 1, cy);
    if (cx < w - 1) enqueue(cx + 1, cy);
    if (cy > 0) enqueue(cx, cy - 1);
    if (cy < h - 1) enqueue(cx, cy + 1);
  }

  // Strict enclosed pocket cleanup ONLY for light-colored stone/marble (never punch holes inside dark bronze/wood polychrome statues!)
  if (!isDarkSculpture) {
    const isStrictInteriorBg = (px: number, py: number) => {
      const idx = (py * w + px) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
      const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
      const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
      if (isLightBgMode) {
        return dist < 28 && chroma < 0.08 && lum > Math.max(0.78, bgLum - 0.10);
      }
      return dist < 18 && chroma < 0.032 && Math.abs(r - b) < 6 && lum < bgLum + 0.04;
    };
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const i = y * w + x;
        if (bgMask[i] === 1) continue;
        if (
          isStrictInteriorBg(x, y) &&
          isStrictInteriorBg(x - 1, y) &&
          isStrictInteriorBg(x + 1, y) &&
          isStrictInteriorBg(x, y - 1) &&
          isStrictInteriorBg(x, y + 1)
        ) {
          bgMask[i] = 1;
        }
      }
    }
  }

  // Edge fringe erosion to strip anti-aliased backdrop rims completely
  const erodePasses = isLightBgMode || isDarkSculpture ? 1 : 2;
  for (let erodePass = 0; erodePass < erodePasses; erodePass++) {
    const fringeMask = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (bgMask[i] === 0 && isFringe(x, y)) {
          const touchesBg =
            (x > 0 && bgMask[i - 1] === 1) ||
            (x < w - 1 && bgMask[i + 1] === 1) ||
            (y > 0 && bgMask[i - w] === 1) ||
            (y < h - 1 && bgMask[i + w] === 1);
          if (touchesBg) fringeMask[i] = 1;
        }
      }
    }
    for (let i = 0; i < w * h; i++) {
      if (fringeMask[i] === 1) bgMask[i] = 1;
    }
  }

  const lumArr = new Float32Array(w * h);
  const dispImg = dispCtx ? dispCtx.createImageData(w, h) : null;
  for (let y = 0; y < h; y++) {
    const ny = y / (h - 1);
    const vArch = Math.sin(Math.min(1, Math.max(0, ny)) * Math.PI);
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const idx = i * 4;
      const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
      lumArr[i] = lum;
      if (bgMask[i] === 1) {
        data[idx + 3] = 0;
        if (dispImg) {
          dispImg.data[idx] = 0;
          dispImg.data[idx + 1] = 0;
          dispImg.data[idx + 2] = 0;
          dispImg.data[idx + 3] = 255;
        }
      } else {
        const nearBg =
          (x > 0 && bgMask[i - 1] === 1) ||
          (x < w - 1 && bgMask[i + 1] === 1) ||
          (y > 0 && bgMask[i - w] === 1) ||
          (y < h - 1 && bgMask[i + w] === 1);
        data[idx + 3] = nearBg ? 215 : 255;
        if (dispImg) {
          const nx = x / (w - 1);
          const uArch = Math.sin(nx * Math.PI);
          const dome = Math.pow(uArch, 0.65) * (0.25 + 0.75 * Math.pow(vArch, 0.35));
          const hVal = Math.min(1, Math.max(0, dome * 0.45 + lum * 0.58)) * (nearBg ? 0.45 : 1);
          const hByte = Math.round(hVal * 255);
          dispImg.data[idx] = hByte;
          dispImg.data[idx + 1] = hByte;
          dispImg.data[idx + 2] = hByte;
          dispImg.data[idx + 3] = 255;
        }
      }
    }
  }

  const insideMask = new Uint8Array(w * h);
  let fgRSum = 0;
  let fgGSum = 0;
  let fgBSum = 0;
  let fgCount = 0;
  for (let i = 0; i < w * h; i++) {
    if (bgMask[i] === 0) {
      insideMask[i] = 1;
      const idx = i * 4;
      fgRSum += data[idx];
      fgGSum += data[idx + 1];
      fgBSum += data[idx + 2];
      fgCount++;
    }
  }
  const avgRgb: [number, number, number] =
    fgCount > 0
      ? [Math.round(fgRSum / fgCount), Math.round(fgGSum / fgCount), Math.round(fgBSum / fgCount)]
      : materialKind === 'bronze'
        ? [196, 158, 78]
        : materialKind === 'copper'
          ? [98, 134, 114]
          : materialKind === 'marble'
            ? [232, 224, 212]
            : [206, 194, 174];

  // Seed RGB edge dilation strictly from clean interior pixels
  const valid = new Uint8Array(w * h);
  const minCleanSeedLum =
    materialKind === 'marble'
      ? 0.34
      : materialKind === 'limestone'
        ? 0.28
        : materialKind === 'copper'
          ? 0.16
          : 0.14;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (bgMask[i] === 1) continue;
      const touchesBg =
        (x > 0 && bgMask[i - 1] === 1) ||
        (x < w - 1 && bgMask[i + 1] === 1) ||
        (y > 0 && bgMask[i - w] === 1) ||
        (y < h - 1 && bgMask[i + w] === 1);
      const idx = i * 4;
      const chroma =
        (Math.max(data[idx], data[idx + 1], data[idx + 2]) -
          Math.min(data[idx], data[idx + 1], data[idx + 2])) /
        255;
      if (isLightBgMode) {
        valid[i] = touchesBg && lumArr[i] > 0.76 && chroma < 0.11 ? 0 : 1;
      } else {
        valid[i] = touchesBg && lumArr[i] < minCleanSeedLum ? 0 : 1;
      }
    }
  }

  for (let pass = 0; pass < 20; pass++) {
    const nextValid = new Uint8Array(valid);
    let changed = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (valid[i] === 1) continue;
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let count = 0;
        if (x > 0 && valid[i - 1] === 1) {
          const ni = (i - 1) * 4;
          rSum += data[ni];
          gSum += data[ni + 1];
          bSum += data[ni + 2];
          count++;
        }
        if (x < w - 1 && valid[i + 1] === 1) {
          const ni = (i + 1) * 4;
          rSum += data[ni];
          gSum += data[ni + 1];
          bSum += data[ni + 2];
          count++;
        }
        if (y > 0 && valid[i - w] === 1) {
          const ni = (i - w) * 4;
          rSum += data[ni];
          gSum += data[ni + 1];
          bSum += data[ni + 2];
          count++;
        }
        if (y < h - 1 && valid[i + w] === 1) {
          const ni = (i + w) * 4;
          rSum += data[ni];
          gSum += data[ni + 1];
          bSum += data[ni + 2];
          count++;
        }
        if (count > 0) {
          const idx = i * 4;
          data[idx] = Math.round(rSum / count);
          data[idx + 1] = Math.round(gSum / count);
          data[idx + 2] = Math.round(bSum / count);
          nextValid[i] = 1;
          changed = true;
        }
      }
    }
    valid.set(nextValid);
    if (!changed) break;
  }

  for (let i = 0; i < w * h; i++) {
    if (valid[i] === 0) {
      const idx = i * 4;
      data[idx] = avgRgb[0];
      data[idx + 1] = avgRgb[1];
      data[idx + 2] = avgRgb[2];
    }
  }

  colCtx.putImageData(imgData, 0, 0);
  if (dispCtx && dispImg) {
    dispCtx.putImageData(dispImg, 0, 0);
  }

  if (normCtx) {
    const dilatedLum = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const idx = i * 4;
      dilatedLum[i] = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
    }
    const normImg = normCtx.createImageData(w, h);
    const sampleH = (px: number, py: number) => {
      const cx = Math.max(0, Math.min(w - 1, px));
      const cy = Math.max(0, Math.min(h - 1, py));
      return dilatedLum[cy * w + cx];
    };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dX = (sampleH(x + 1, y) - sampleH(x - 1, y)) * 2.6;
        const dY = (sampleH(x, y + 1) - sampleH(x, y - 1)) * 2.6;
        const inv = 1 / Math.hypot(dX, dY, 1);
        const idx = (y * w + x) * 4;
        normImg.data[idx] = Math.round((-dX * inv * 0.5 + 0.5) * 255);
        normImg.data[idx + 1] = Math.round((-dY * inv * 0.5 + 0.5) * 255);
        normImg.data[idx + 2] = Math.round((inv * 0.5 + 0.5) * 255);
        normImg.data[idx + 3] = 255;
      }
    }
    normCtx.putImageData(normImg, 0, 0);
  }

  // Ensure offscreen RGB pixels remain cleanly populated after putImageData
  void colCan;
  return { insideMask, lumArr, avgRgb, rgbPixels: new Uint8ClampedArray(data) };
}

/**
 * Attaches a dedicated 180° rear studio photograph atlas panel to an existing sculpture front
 * material so freestanding 3D statues display real back clothing, hair, wings, armor, and Sobel relief.
 */
export function attachSculptureBackAtlas(
  frontMat: THREE.Material,
  url: string,
  crop: [number, number, number, number],
  materialKind: SculptureMaterialKind,
  resolution: [number, number] = [256, 512],
  backdropTone: 'dark' | 'light' = 'dark'
): void {
  frontMat.userData.sculptureBackUrl = url;
  const [w, h] = resolution;

  const applyFromImage = (img: HTMLImageElement) => {
    const colCan = document.createElement('canvas');
    colCan.width = w;
    colCan.height = h;
    const colCtx = colCan.getContext('2d')!;
    const res = processStudioSculptureImage(
      img,
      crop,
      materialKind,
      colCan,
      colCtx,
      w,
      h,
      backdropTone
    );
    attachSculptureBackPhoto(frontMat, {
      width: w,
      height: h,
      insideMask: res.insideMask,
      lum: res.lumArr,
      rgbPixels: res.rgbPixels,
    });
  };

  const preloaded = getCachedAtlasImage(url);
  if (preloaded) {
    applyFromImage(preloaded);
  } else {
    loadCachedAtlasImage(url, applyFromImage);
  }
}

/**
 * Builds an adaptive border-keyed + RGB edge-dilated 3D sculpted statue relief material
 * (white Carrara marble, gilded bronze, or weathered stone) from an isolated studio figure.
 */
export function createSculptureReliefMaterial(
  url: string,
  crop: [number, number, number, number],
  materialKind: 'marble' | 'bronze' | 'limestone',
  anisotropy: number,
  trackTex: <T extends THREE.Texture>(t: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
  resolution: [number, number] = [256, 512],
  backdropTone: 'dark' | 'light' = 'dark'
): THREE.MeshStandardMaterial {
  const [w, h] = resolution;

  const colCan = document.createElement('canvas');
  colCan.width = w;
  colCan.height = h;
  const colCtx = colCan.getContext('2d')!;

  const dispCan = document.createElement('canvas');
  dispCan.width = w;
  dispCan.height = h;
  const dispCtx = dispCan.getContext('2d')!;

  const normCan = document.createElement('canvas');
  normCan.width = w;
  normCan.height = h;
  const normCtx = normCan.getContext('2d')!;

  let lastInsideMask: Uint8Array = new Uint8Array(w * h);
  let lastLumArr: Float32Array = new Float32Array(w * h);
  let lastAvgRgb: [number, number, number] =
    materialKind === 'bronze' ? [196, 158, 78] : materialKind === 'marble' ? [232, 224, 212] : [206, 194, 174];

  const paintStatue = (img: HTMLImageElement) => {
    const res = processStudioSculptureImage(
      img,
      crop,
      materialKind,
      colCan,
      colCtx,
      w,
      h,
      backdropTone,
      dispCtx,
      normCtx
    );
    lastInsideMask = res.insideMask;
    lastLumArr = res.lumArr;
    lastAvgRgb = res.avgRgb;
  };

  const preloaded = getCachedAtlasImage(url);
  if (preloaded) {
    paintStatue(preloaded);
  } else {
    colCtx.fillStyle = materialKind === 'bronze' ? '#c8a24a' : '#efeae0';
    colCtx.fillRect(0, 0, w, h);
    dispCtx.fillStyle = '#808080';
    dispCtx.fillRect(0, 0, w, h);
    normCtx.fillStyle = 'rgb(128,128,255)';
    normCtx.fillRect(0, 0, w, h);
  }

  const mapTex = trackTex(configureTexture(new THREE.CanvasTexture(colCan), anisotropy, true, 1, 1, true));
  const dispTex = trackTex(configureTexture(new THREE.CanvasTexture(dispCan), anisotropy, false, 1, 1, true));
  const normTex = trackTex(configureTexture(new THREE.CanvasTexture(normCan), anisotropy, false, 1, 1, true));

  const mat = trackMat(
    new THREE.MeshStandardMaterial({
      map: mapTex,
      normalMap: normTex,
      normalScale: new THREE.Vector2(1.8, 1.8),
      displacementMap: dispTex,
      displacementScale: 0.22,
      displacementBias: -0.05,
      alphaTest: 0.34,
      roughness: materialKind === 'bronze' ? 0.32 : materialKind === 'marble' ? 0.34 : 0.78,
      metalness: materialKind === 'bronze' ? 0.78 : 0.04,
      side: THREE.DoubleSide,
    })
  );

  attachSculptureVolumeSource(mat, {
    width: w,
    height: h,
    insideMask: lastInsideMask,
    lum: lastLumArr,
    avgRgb: lastAvgRgb,
    kind: materialKind,
    listeners: [],
  });

  if (!preloaded) {
    loadCachedAtlasImage(url, (img) => {
      paintStatue(img);
      mapTex.needsUpdate = true;
      dispTex.needsUpdate = true;
      normTex.needsUpdate = true;
      attachSculptureVolumeSource(mat, {
        width: w,
        height: h,
        insideMask: lastInsideMask,
        lum: lastLumArr,
        avgRgb: lastAvgRgb,
        kind: materialKind,
        listeners: [],
      });
    });
  }

  return mat;
}
