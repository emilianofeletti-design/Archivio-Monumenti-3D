import * as THREE from 'three';

export type SculptureMaterialKind = 'marble' | 'bronze' | 'limestone' | 'copper';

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

    const backMat = createHarmonizedBackMaterial(src);

    // If atlas loads asynchronously after first build, rebuild the shared geometry & rear tint in place
    src.listeners.push(() => {
      populateVolumetricSculptureGeometry(geometry, src, {
        cols,
        rows,
        frontRatio,
        reliefStrength,
        draperyBack,
      });
      syncBackMaterialColor(backMat, src);
    });

    const asset: CachedSculptureAsset = { geometry, frontMat, backMat };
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
  const prev = mat.userData.sculptureVolume as SculptureVolumeSource | undefined;
  if (prev) {
    prev.width = src.width;
    prev.height = src.height;
    prev.insideMask = src.insideMask;
    prev.lum = src.lum;
    prev.avgRgb = src.avgRgb;
    prev.kind = src.kind;
    for (const cb of prev.listeners) {
      cb();
    }
  } else {
    mat.userData.sculptureVolume = src;
  }
}

export function getSculptureVolumeSource(
  mat: THREE.Material
): SculptureVolumeSource | undefined {
  return mat.userData.sculptureVolume as SculptureVolumeSource | undefined;
}

function syncBackMaterialColor(
  backMat: THREE.MeshStandardMaterial,
  src: SculptureVolumeSource
): void {
  const [r, g, b] = src.avgRgb;
  // Slightly brighten sampled midtone so rear drapery matches lit front sculpture tone naturally
  const boost = src.kind === 'bronze' ? 1.04 : src.kind === 'copper' ? 1.08 : 1.06;
  backMat.color.setRGB(
    Math.min(1, (r / 255) * boost),
    Math.min(1, (g / 255) * boost),
    Math.min(1, (b / 255) * boost),
    THREE.SRGBColorSpace
  );
  backMat.needsUpdate = true;
}

function createHarmonizedBackMaterial(
  src: SculptureVolumeSource
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    roughness:
      src.kind === 'bronze'
        ? 0.3
        : src.kind === 'marble'
          ? 0.36
          : src.kind === 'copper'
            ? 0.58
            : 0.82,
    metalness:
      src.kind === 'bronze' ? 0.8 : src.kind === 'copper' ? 0.44 : 0.04,
    side: THREE.FrontSide,
  });
  syncBackMaterialColor(mat, src);
  return mat;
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
        // Blend global circular inflation with local row-radius inflation so both torsos AND limbs are plump
        const normGlobal = s / globalMaxDist;
        const normLocal = Math.min(1, s / rowRef);
        const circularProfile =
          Math.pow(normGlobal, 0.54) * 0.62 +
          Math.pow(normLocal, 0.52) * Math.min(1, rowRef / globalMaxDist + 0.28) * 0.38;

        // Smooth edge taper for photographic carving relief so edges never pinch
        const edgeFade = Math.min(1, s / 1.75);
        const lumCentered = lumSmooth[gi] - 0.44;
        const carvedDetail = lumCentered * reliefStrength * edgeFade;

        zF = Math.max(0.008 * edgeFade, circularProfile * frontRatio + carvedDetail);

        const uRaw = (cx - 1) * invCols;
        const vRaw = 1 - (cy - 1) * invRows;
        const backFolds = draperyBack
          ? (Math.sin(uRaw * Math.PI * 7.0 + vRaw * 1.3) * 0.032 +
              Math.cos(uRaw * Math.PI * 13.0 - vRaw * 2.1) * 0.014) *
            edgeFade
          : 0;
        zB = -Math.max(0.008 * edgeFade, circularProfile * backRatio + backFolds);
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
