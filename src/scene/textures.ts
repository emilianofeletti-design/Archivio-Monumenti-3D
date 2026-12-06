import * as THREE from 'three';
import { resolveAssetUrl } from '../utils/assetUrl';
import { attachSculptureBackAtlas, preloadAtlasUrls } from './atlasUtils';
import { attachSculptureVolumeSource } from './sculpted3D';

export type StatueMaterialKey =
  | 'beauDieu'
  | 'viergeTrumeau'
  | 'saintMarcel'
  | 'saintDenis'
  | 'ecclesia'
  | 'synagoga'
  | 'sainteGenevieve'
  | 'saintPierre'
  | 'viergeDeParis'
  | 'angeCeroferaire'
  | 'jeanneDArc'
  | 'kingDavid'
  | 'kingSalomon'
  | 'kingEzechias'
  | 'kingJosaphat'
  | 'pietaCoustou'
  | 'louisXIII'
  | 'louisXIV'
  | 'thomasSpire'
  | 'copperApostle'
  | 'leStryge'
  | 'wingedLion';

export interface MaterialLibrary {
  stoneMat: THREE.MeshStandardMaterial;
  stoneDetailMat: THREE.MeshStandardMaterial;
  traceryStoneMat: THREE.MeshStandardMaterial;
  interiorStoneMat: THREE.MeshStandardMaterial;
  vaultMat: THREE.MeshStandardMaterial;
  tympanumMat: THREE.MeshStandardMaterial;
  tympanumVirginMat: THREE.MeshStandardMaterial;
  tympanumStAnneMat: THREE.MeshStandardMaterial;
  tympanumStEtienneMat: THREE.MeshStandardMaterial;
  tympanumCloitreMat: THREE.MeshStandardMaterial;
  porteRougeMat: THREE.MeshStandardMaterial;
  northChoirReliefsMat: THREE.MeshStandardMaterial;
  portalSoubassementMat: THREE.MeshStandardMaterial;
  studentSoubassementMat: THREE.MeshStandardMaterial;
  gothicGableMat: THREE.MeshStandardMaterial;
  transeptGableMat: THREE.MeshStandardMaterial;
  blindArcadeMat: THREE.MeshStandardMaterial;
  balustradeQuatrefoilMat: THREE.MeshStandardMaterial;
  foliateFriezeMat: THREE.MeshStandardMaterial;
  clotureChoeurMat: THREE.MeshStandardMaterial;
  statueMats: Record<StatueMaterialKey, THREE.MeshStandardMaterial>;
  portalDoorMat: THREE.MeshStandardMaterial;
  portalDoorExtLeftMat: THREE.MeshStandardMaterial;
  portalDoorExtRightMat: THREE.MeshStandardMaterial;
  portalDoorIntLeftMat: THREE.MeshStandardMaterial;
  portalDoorIntRightMat: THREE.MeshStandardMaterial;
  portalDoorDoubleExtMat: THREE.MeshStandardMaterial;
  portalDoorDoubleIntMat: THREE.MeshStandardMaterial;
  porteRougeIntMat: THREE.MeshStandardMaterial;
  navePewBackMat: THREE.MeshStandardMaterial;
  navePewEndMat: THREE.MeshStandardMaterial;
  naveOakWoodMat: THREE.MeshStandardMaterial;
  organCaseworkMat: THREE.MeshStandardMaterial;
  organClockMat: THREE.MeshStandardMaterial;
  organPipeShadeMat: THREE.MeshStandardMaterial;
  organFinialAngelMat: THREE.MeshStandardMaterial;
  coronaChandelierMat: THREE.MeshStandardMaterial;
  pointZeroMat: THREE.MeshStandardMaterial;
  leadMat: THREE.MeshStandardMaterial;
  spireLeadMat: THREE.MeshStandardMaterial;
  roofCrestingMat: THREE.MeshStandardMaterial;
  roofLucarneMat: THREE.MeshStandardMaterial;
  croixChevetMat: THREE.MeshStandardMaterial;
  coqDore2024Mat: THREE.MeshStandardMaterial;
  spireBaseDrumMat: THREE.MeshStandardMaterial;
  spireStage1Mat: THREE.MeshStandardMaterial;
  spireDrumStage2Mat: THREE.MeshStandardMaterial;
  spireShinglesMat: THREE.MeshStandardMaterial;
  bardetBronzeMat: THREE.MeshStandardMaterial;
  bardetClothMat: THREE.MeshStandardMaterial;
  bardetCrucifixMat: THREE.MeshStandardMaterial;
  bardetCrestMat: THREE.MeshStandardMaterial;
  baroqueAltarFrontMat: THREE.MeshStandardMaterial;
  baroqueAltarCartoucheMat: THREE.MeshStandardMaterial;
  languedocMarbleMat: THREE.MeshStandardMaterial;
  gloryCrossReliefMat: THREE.MeshStandardMaterial;
  choirStallsBoiserieMat: THREE.MeshStandardMaterial;
  sanctuaryGrilleMat: THREE.MeshStandardMaterial;
  interiorCapitalMat: THREE.MeshStandardMaterial;
  interiorFriezeMat: THREE.MeshStandardMaterial;
  interiorTribuneBayMat: THREE.MeshStandardMaterial;
  interiorBlindArcadeMat: THREE.MeshStandardMaterial;
  clusteredPierMat: THREE.MeshStandardMaterial;
  vaultKeystoneMat: THREE.MeshStandardMaterial;
  copperPatinaMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshPhysicalMaterial;
  darkWoodMat: THREE.MeshStandardMaterial;
  bronzeMat: THREE.MeshStandardMaterial;
  louverMat: THREE.MeshStandardMaterial;
  altarMarbleMat: THREE.MeshPhysicalMaterial;
  redMarbleMat: THREE.MeshPhysicalMaterial;
  organPipeMat: THREE.MeshPhysicalMaterial;
  candleGlowMat: THREE.MeshStandardMaterial;
  floorMat: THREE.MeshStandardMaterial;
  parvisMat: THREE.MeshStandardMaterial;
  westRoseMat: THREE.MeshStandardMaterial;
  northRoseMat: THREE.MeshStandardMaterial;
  southRoseMat: THREE.MeshStandardMaterial;
  northClaireVoieMat: THREE.MeshStandardMaterial;
  southClaireVoieMat: THREE.MeshStandardMaterial;
  lancetMat: THREE.MeshStandardMaterial;
  choirLancetMat: THREE.MeshStandardMaterial;
  parisFacadeMat: THREE.MeshStandardMaterial;
  parisRoofMat: THREE.MeshStandardMaterial;
  roseLightPoolNorthMat: THREE.MeshBasicMaterial;
  roseLightPoolSouthMat: THREE.MeshBasicMaterial;
  barkMat: THREE.MeshStandardMaterial;
  leafMats: THREE.MeshStandardMaterial[];
  willowMat: THREE.MeshStandardMaterial;
  grassMat: THREE.MeshStandardMaterial;
  gravelMat: THREE.MeshStandardMaterial;
  hedgeMat: THREE.MeshStandardMaterial;
  waterNormalTex: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function configureTexture<T extends THREE.Texture>(
  tex: T,
  anisotropy: number,
  isColor = true,
  repeatX = 1,
  repeatY = 1
): T {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  // Explicitly enforce trilinear mipmapped filtering (crucial for DataTexture normal maps,
  // which otherwise default to NearestFilter with generateMipmaps = false and shimmer wildly)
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
 * Generates a Tangent-Space Normal Map from a grayscale height canvas using a 3x3 Sobel filter.
 */
function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.DataTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const ctx = heightCanvas.getContext('2d')!;
  const src = ctx.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h * 4);

  const sample = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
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
  return configureTexture(tex, anisotropy, false, repeatX, repeatY);
}

/**
 * Multi-layered Parisian Lutetian Limestone PBR set (Albedo + Sobel Normal + Roughness)
 */
function createLimestonePBRSet(
  baseR: number,
  baseG: number,
  baseB: number,
  contrast: number,
  weathering: number,
  anisotropy: number,
  repeatX = 2,
  repeatY = 2
): {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hCtx = hCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  // Soft limestone mortar bed (lower contrast prevents high-frequency moiré at distance)
  ctx.fillStyle = `rgb(${Math.max(0, baseR - 28)},${Math.max(0, baseG - 27)},${Math.max(0, baseB - 25)})`;
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#5a5a5a';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e8e8e8';
  rCtx.fillRect(0, 0, size, size);

  const rows = 10;
  const rowH = size / rows;
  const cols = 5;
  const colW = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let col = -1; col <= cols; col++) {
      const s = r * 43 + col * 29 + baseR;
      const v = seededRand(s);
      const warmShift = (seededRand(s + 91) - 0.5) * 10;
      const delta = Math.floor((v - 0.5) * contrast * 0.85);
      const rr = Math.min(255, Math.max(0, baseR + delta + warmShift));
      const gg = Math.min(255, Math.max(0, baseG + delta + warmShift * 0.65));
      const bb = Math.min(255, Math.max(0, baseB + delta - 3));

      const bx = col * colW + offset + 2.5;
      const by = r * rowH + 2.5;
      const bw = colW - 5;
      const bh = rowH - 5;

      const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
      grad.addColorStop(
        0,
        `rgb(${Math.min(255, rr + 5)},${Math.min(255, gg + 4)},${Math.min(255, bb + 4)})`
      );
      grad.addColorStop(
        1,
        `rgb(${Math.max(0, rr - 6)},${Math.max(0, gg - 6)},${Math.max(0, bb - 7)})`
      );
      ctx.fillStyle = grad;
      ctx.fillRect(bx, by, bw, bh);

      // Softly chamfered ashlar height profile (smooth bevel avoids sharp normal-map aliasing)
      const hv = Math.floor(182 + (v - 0.5) * 26);
      const hEdge = Math.max(96, hv - 32);
      hCtx.fillStyle = `rgb(${hEdge},${hEdge},${hEdge})`;
      hCtx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);

      const rv = Math.floor(204 + (seededRand(s + 17) - 0.5) * 28);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(bx, by, bw, bh);
    }
  }

  if (weathering > 0) {
    for (let i = 0; i < 42; i++) {
      const wx = seededRand(i * 11.3 + baseR) * size;
      const ww = 8 + seededRand(i * 7.7) * 28;
      const grad = ctx.createLinearGradient(wx, 0, wx, size);
      const a = 0.045 * weathering;
      grad.addColorStop(0, `rgba(62, 54, 42, ${a})`);
      grad.addColorStop(0.55, `rgba(78, 69, 54, ${a * 0.45})`);
      grad.addColorStop(1, 'rgba(62, 54, 42, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(wx, 0, ww, size);
    }
  }

  // Broad, low-frequency limestone mineral grain (avoids 1-2px sparkle aliasing on movement)
  for (let i = 0; i < 1400; i++) {
    const x = seededRand(i * 3.17 + 5) * size;
    const y = seededRand(i * 5.73 + 9) * size;
    const rad = 2.5 + seededRand(i * 11.1 + 3) * 5.5;
    const bright = seededRand(i * 7.31 + 13) > 0.5;
    ctx.fillStyle = bright ? 'rgba(255,252,240,0.045)' : 'rgba(62,52,40,0.05)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
    hCtx.fillStyle = bright ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
    hCtx.beginPath();
    hCtx.arc(x, y, rad, 0, Math.PI * 2);
    hCtx.fill();
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(c), anisotropy, true, repeatX, repeatY),
    normalMap: heightCanvasToNormalTexture(hCanvas, 1.15, anisotropy, repeatX, repeatY),
    roughnessMap: configureTexture(
      new THREE.CanvasTexture(rCanvas),
      anisotropy,
      false,
      repeatX,
      repeatY
    ),
  };
}

/**
 * Medieval Oak Portal Doors with Forged Biscornette Wrought-Iron Scrollwork Hinges
 */
function createBiscornetteDoorPBRSet(anisotropy: number): {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.CanvasTexture;
  metalnessMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const hCan = document.createElement('canvas');
  hCan.width = w;
  hCan.height = h;
  const hCtx = hCan.getContext('2d')!;

  const rCan = document.createElement('canvas');
  rCan.width = w;
  rCan.height = h;
  const rCtx = rCan.getContext('2d')!;

  const mCan = document.createElement('canvas');
  mCan.width = w;
  mCan.height = h;
  const mCtx = mCan.getContext('2d')!;

  const planks = 10;
  const pw = w / planks;
  for (let i = 0; i < planks; i++) {
    const shade = 50 + Math.floor(seededRand(i * 19 + 3) * 20);
    ctx.fillStyle = `rgb(${shade + 22},${shade + 5},${Math.max(12, shade - 14)})`;
    ctx.fillRect(i * pw, 0, pw, h);

    hCtx.fillStyle = '#707070';
    hCtx.fillRect(i * pw + 2, 0, pw - 4, h);
    hCtx.fillStyle = '#202020';
    hCtx.fillRect(i * pw, 0, 2.5, h);

    rCtx.fillStyle = '#c8c8c8';
    rCtx.fillRect(i * pw, 0, pw, h);
    mCtx.fillStyle = '#080808';
    mCtx.fillRect(i * pw, 0, pw, h);

    for (let g = 0; g < 18; g++) {
      const gx = i * pw + 3 + seededRand(i * 31 + g) * (pw - 6);
      ctx.fillStyle = g % 2 === 0 ? 'rgba(28, 16, 8, 0.22)' : 'rgba(110, 78, 48, 0.14)';
      ctx.fillRect(gx, 0, 1.5, h);
    }
  }

  const drawScrollBand = (yCenter: number) => {
    const drawOn = (target: CanvasRenderingContext2D, strokeColor: string, widthScale: number) => {
      target.strokeStyle = strokeColor;
      target.fillStyle = strokeColor;
      target.lineCap = 'round';

      target.lineWidth = 10 * widthScale;
      target.beginPath();
      target.moveTo(14, yCenter);
      target.lineTo(w - 14, yCenter);
      target.stroke();

      const hubs = [86, 198, 314, 426];
      hubs.forEach((hx) => {
        [-1, 1].forEach((dirY) => {
          target.lineWidth = 6 * widthScale;
          target.beginPath();
          target.moveTo(hx, yCenter);
          target.bezierCurveTo(
            hx - 24,
            yCenter + dirY * 26,
            hx - 48,
            yCenter + dirY * 56,
            hx - 18,
            yCenter + dirY * 62
          );
          target.stroke();

          target.beginPath();
          target.moveTo(hx, yCenter);
          target.bezierCurveTo(
            hx + 24,
            yCenter + dirY * 26,
            hx + 48,
            yCenter + dirY * 56,
            hx + 18,
            yCenter + dirY * 62
          );
          target.stroke();

          target.lineWidth = 4.5 * widthScale;
          target.beginPath();
          target.arc(hx - 22, yCenter + dirY * 46, 11, 0, Math.PI * 1.75);
          target.stroke();
          target.beginPath();
          target.arc(hx + 22, yCenter + dirY * 46, 11, Math.PI, Math.PI * 2.75);
          target.stroke();

          target.beginPath();
          target.arc(hx, yCenter + dirY * 32, 6, 0, Math.PI * 2);
          target.fill();
        });
      });
    };

    drawOn(ctx, '#1b1d21', 1.0);
    drawOn(ctx, '#3a3d42', 0.45);
    drawOn(hCtx, '#f0f0f0', 1.05);
    drawOn(rCtx, '#585858', 1.0);
    drawOn(mCtx, '#e8e8e8', 1.0);
  };

  [96, 256, 416].forEach(drawScrollBand);

  return {
    map: configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1),
    normalMap: heightCanvasToNormalTexture(hCan, 3.0, anisotropy, 1, 1),
    roughnessMap: configureTexture(new THREE.CanvasTexture(rCan), anisotropy, false, 1, 1),
    metalnessMap: configureTexture(new THREE.CanvasTexture(mCan), anisotropy, false, 1, 1),
  };
}

/**
 * Carved Gothic Portal Tympanum Relief Texture
 */
function createSculpturalReliefPBRSet(
  url: string,
  crop: [number, number, number, number],
  variant: 'last-judgment' | 'virgin' | 'st-anne' | 'cloture',
  anisotropy: number
): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const hCan = document.createElement('canvas');
  hCan.width = 512;
  hCan.height = 512;
  const hCtx = hCan.getContext('2d')!;

  const nCan = document.createElement('canvas');
  nCan.width = 512;
  nCan.height = 512;
  const nCtx = nCan.getContext('2d')!;

  const renderFromImage = (img: HTMLImageElement) => {
    const sx = Math.round(crop[0] * img.naturalWidth);
    const sy = Math.round(crop[1] * img.naturalHeight);
    const sw = Math.round(crop[2] * img.naturalWidth);
    const sh = Math.round(crop[3] * img.naturalHeight);
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);

    hCtx.clearRect(0, 0, 512, 512);
    hCtx.drawImage(img, sx, sy, sw, sh, 0, 0, 512, 512);
    const src = hCtx.getImageData(0, 0, 512, 512).data;
    const dst = nCtx.createImageData(512, 512);
    const lum = (px: number, py: number) => {
      const cx = Math.max(0, Math.min(511, px));
      const cy = Math.max(0, Math.min(511, py));
      const idx = (cy * 512 + cx) * 4;
      return (src[idx] * 0.299 + src[idx + 1] * 0.587 + src[idx + 2] * 0.114) / 255;
    };
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 512; x++) {
        const dX = (lum(x + 1, y) - lum(x - 1, y)) * 2.8;
        const dY = (lum(x, y + 1) - lum(x, y - 1)) * 2.8;
        const inv = 1 / Math.hypot(dX, dY, 1);
        const idx = (y * 512 + x) * 4;
        dst.data[idx] = Math.round((-dX * inv * 0.5 + 0.5) * 255);
        dst.data[idx + 1] = Math.round((-dY * inv * 0.5 + 0.5) * 255);
        dst.data[idx + 2] = Math.round((inv * 0.5 + 0.5) * 255);
        dst.data[idx + 3] = 255;
      }
    }
    nCtx.putImageData(dst, 0, 0);
  };

  const preloaded = getCachedAtlasImage(url);
  if (preloaded) {
    renderFromImage(preloaded);
    const mapTex = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
    const normalTex = configureTexture(new THREE.CanvasTexture(nCan), anisotropy, false, 1, 1);
    return { map: mapTex, normalMap: normalTex };
  }

  ctx.fillStyle = variant === 'cloture' ? '#7a5c3c' : '#cfc3ae';
  ctx.fillRect(0, 0, size, size);
  [340, 650, 960].forEach((by) => {
    ctx.fillStyle = variant === 'cloture' ? '#c89e46' : '#a89b85';
    ctx.fillRect(0, by, size, 28);
    ctx.fillStyle = '#e5dac6';
    ctx.fillRect(0, by + 4, size, 8);
  });
  nCtx.fillStyle = 'rgb(128,128,255)';
  nCtx.fillRect(0, 0, 512, 512);

  const mapTex = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
  const normalTex = configureTexture(new THREE.CanvasTexture(nCan), anisotropy, false, 1, 1);

  loadCachedAtlasImage(url, (img) => {
    renderFromImage(img);
    mapTex.needsUpdate = true;
    normalTex.needsUpdate = true;
  });

  return {
    map: mapTex,
    normalMap: normalTex,
  };
}

const SCENE_TEXTURE_ASSET_URLS: readonly string[] = [
  '/src/assets/images/ortho_west_rose_1796424658137.jpg',
  '/src/assets/images/ortho_north_rose_1796424658354.jpg',
  '/src/assets/images/ortho_south_rose_1796424662646.jpg',
  '/src/assets/images/ortho_north_claire_voie_1796424694254.jpg',
  '/src/assets/images/ortho_south_claire_voie_1796424696525.jpg',
  '/src/assets/images/ortho_choir_lancets_1796424662678.jpg',
  '/src/assets/images/ortho_nave_le_chevallier_1796424697663.jpg',
  '/src/assets/images/ortho_tympanum_last_judgment_1796425758231.jpg',
  '/src/assets/images/ortho_tympanum_virgin_st_anne_1796425761201.jpg',
  '/src/assets/images/statue_galerie_des_rois_cloture_1796425765353.jpg',
  '/src/assets/images/atlas_trumeau_statues_1796451127888.jpg',
  '/src/assets/images/atlas_buttress_jamb_statues_1796451132171.jpg',
  '/src/assets/images/atlas_vierge_de_paris_jeanne_1796451137535.jpg',
  '/src/assets/images/atlas_kings_of_judah_1796451139799.jpg',
  '/src/assets/images/atlas_pieta_coustou_kings_1796451142529.jpg',
  '/src/assets/images/atlas_spire_copper_statues_1796451145296.jpg',
  '/src/assets/images/atlas_transept_tympanums_porte_rouge_1796452490278.jpg',
  '/src/assets/images/atlas_north_choir_bas_reliefs_soubassement_1796452494946.jpg',
  '/src/assets/images/atlas_gothic_gables_blind_tracery_1796452499199.jpg',
  '/src/assets/images/atlas_balustrades_friezes_masonry_1796452498820.jpg',
  '/src/assets/images/atlas_altar_bardet_liturgical_1796461874402.jpg',
  '/src/assets/images/atlas_baroque_altar_glory_cross_1796461878262.jpg',
  '/src/assets/images/atlas_choir_stalls_sanctuary_grilles_1796461878514.jpg',
  '/src/assets/images/atlas_interior_limestone_capitals_1796463304689.jpg',
  '/src/assets/images/atlas_interior_tribune_gallery_1796463305534.jpg',
  '/src/assets/images/atlas_interior_vaults_pier_ribs_1796463305780.jpg',
  '/src/assets/images/atlas_portal_doors_interior_exterior_1796464146362.jpg',
  '/src/assets/images/atlas_nave_oak_pews_seating_1796464146755.jpg',
  '/src/assets/images/atlas_grand_orgue_louis_xv_1796464923936.jpg',
  '/src/assets/images/atlas_chandeliers_point_zero_1796464923966.jpg',
  '/src/assets/images/notredame_spire_back_1796563123353.jpg',
  '/src/assets/images/notredame_choir_back_1796563124627.jpg',
  '/src/assets/images/notredame_kings_back_1796563160904.jpg',
];

const NOTRE_DAME_BACK_ATLAS_URLS: readonly string[] = [
  '/src/assets/images/notredame_spire_back_1796563123353.jpg',
  '/src/assets/images/notredame_choir_back_1796563124627.jpg',
  '/src/assets/images/notredame_kings_back_1796563160904.jpg',
];

const atlasImageCache = new Map<
  string,
  {
    img: HTMLImageElement;
    loaded: boolean;
    failed: boolean;
    callbacks: Array<(img: HTMLImageElement) => void>;
    promise: Promise<HTMLImageElement | null>;
  }
>();

function getCachedAtlasImage(url: string): HTMLImageElement | null {
  const cached = atlasImageCache.get(url);
  return cached && cached.loaded && !cached.failed ? cached.img : null;
}

function ensureAtlasImagePromise(url: string): Promise<HTMLImageElement | null> {
  const cached = atlasImageCache.get(url);
  if (cached) return cached.promise;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  const callbacks: Array<(img: HTMLImageElement) => void> = [];

  let resolvePromise!: (val: HTMLImageElement | null) => void;
  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    resolvePromise = resolve;
  });

  const entry = { img, loaded: false, failed: false, callbacks, promise };
  atlasImageCache.set(url, entry);

  const finalizeLoaded = () => {
    if (entry.loaded || entry.failed) return;
    entry.loaded = true;
    const pending = entry.callbacks.splice(0);
    pending.forEach((cb) => cb(img));
    resolvePromise(img);
  };

  img.onload = () => {
    if (typeof img.decode === 'function') {
      img.decode().then(finalizeLoaded, finalizeLoaded);
    } else {
      finalizeLoaded();
    }
  };
  img.onerror = () => {
    entry.failed = true;
    entry.callbacks.length = 0;
    resolvePromise(null);
  };
  img.src = resolveAssetUrl(url);

  return promise;
}

function loadCachedAtlasImage(url: string, onReady: (img: HTMLImageElement) => void) {
  const readyImg = getCachedAtlasImage(url);
  if (readyImg) {
    onReady(readyImg);
    return;
  }
  const existing = atlasImageCache.get(url);
  if (existing && !existing.failed) {
    existing.callbacks.push(onReady);
    return;
  }
  void ensureAtlasImagePromise(url).then((img) => {
    if (img) onReady(img);
  });
}

/**
 * Preloads and decodes every photographic atlas and orthographic stained-glass asset in parallel
 * so createMaterialLibrary() constructs 100% final-quality textures in a single pass
 * without rendering rough placeholder layers or triggering duplicate GPU uploads.
 */
export async function preloadSceneTextureAssets(
  onProgress?: (loaded: number, total: number) => void
): Promise<void> {
  const total = SCENE_TEXTURE_ASSET_URLS.length;
  let loaded = 0;
  onProgress?.(0, total);

  await Promise.all([
    ...SCENE_TEXTURE_ASSET_URLS.map(async (url) => {
      await ensureAtlasImagePromise(url);
      loaded += 1;
      onProgress?.(loaded, total);
    }),
    preloadAtlasUrls(NOTRE_DAME_BACK_ATLAS_URLS),
  ]);
}

/**
 * Creates a High-Relief 3D Sculpted Statue Material from an orthographic sculptural atlas panel:
 * - Scanline border-inward keying removes the uniform dark charcoal niche backdrop cleanly
 *   while preserving 100% of dark internal eye pupils, mouth creases, and deep drapery shadows.
 * - Generates a tangent-space Sobel normal map (`normalMap`) + smooth anatomical/drapery height
 *   field (`displacementMap`) so the subdivided curved 3D sculpture mesh physically extrudes
 *   every facial expression, beard curl, crown, hand gesture, and fold (`plis`) in 3D space.
 */
function createStatueReliefMaterial(
  url: string,
  crop: [number, number, number, number],
  materialKind: 'limestone' | 'marble' | 'copper',
  anisotropy: number,
  trackTex: <T extends THREE.Texture>(t: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
  resolution?: [number, number]
): THREE.MeshStandardMaterial {
  const w = resolution ? resolution[0] : 256;
  const h = resolution ? resolution[1] : 512;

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

  let lastInsideMask = new Uint8Array(w * h);
  let lastLumArr = new Float32Array(w * h);
  let lastAvgRgb: [number, number, number] =
    materialKind === 'copper'
      ? [98, 134, 114]
      : materialKind === 'marble'
        ? [236, 228, 214]
        : [206, 194, 174];

  const paintStatueFromImage = (img: HTMLImageElement) => {
    const sx = Math.round(crop[0] * img.naturalWidth);
    const sy = Math.round(crop[1] * img.naturalHeight);
    const sw = Math.round(crop[2] * img.naturalWidth);
    const sh = Math.round(crop[3] * img.naturalHeight);

    colCtx.clearRect(0, 0, w, h);
    colCtx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    const imgData = colCtx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Adaptive studio backdrop sampling from the outer top/left/right border pixels
    // Handles both pure charcoal (#0a0b0e) AND textured medium slate-gray (#454948) studio sheets
    let bgRSum = 0;
    let bgGSum = 0;
    let bgBSum = 0;
    let bgCount = 0;
    const sampleBorder = (px: number, py: number) => {
      const idx = (py * w + px) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
      const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
      if (lum < 0.48 && chroma < 0.07) {
        bgRSum += r;
        bgGSum += g;
        bgBSum += b;
        bgCount++;
      }
    };
    for (let x = 0; x < w; x += 2) {
      sampleBorder(x, 0);
      sampleBorder(x, 1);
      sampleBorder(x, 2);
    }
    for (let y = 0; y < Math.floor(h * 0.7); y += 2) {
      sampleBorder(0, y);
      sampleBorder(1, y);
      sampleBorder(w - 1, y);
      sampleBorder(w - 2, y);
    }
    const bgR = bgCount > 10 ? bgRSum / bgCount : 18;
    const bgG = bgCount > 10 ? bgGSum / bgCount : 20;
    const bgB = bgCount > 10 ? bgBSum / bgCount : 22;
    const bgLum = (bgR * 0.299 + bgG * 0.587 + bgB * 0.114) / 255;
    const slateLumCutoff = materialKind === 'copper' ? 0.26 : Math.max(0.42, bgLum + 0.16);

    const isBgPixel = (px: number, py: number): boolean => {
      const idx = (py * w + px) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
      const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
      const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
      if (lum < 0.17) return true;
      if (dist < 56 && chroma < 0.085 && (materialKind === 'copper' ? lum < 0.27 : r - b < 15)) {
        return true;
      }
      if (materialKind !== 'copper' && lum < slateLumCutoff && chroma < 0.062 && r - b < 12) {
        return true;
      }
      return false;
    };

    const isFringePixel = (px: number, py: number): boolean => {
      const idx = (py * w + px) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
      const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
      const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
      return (
        (dist < 70 && chroma < 0.105 && (materialKind === 'copper' || r - b < 17)) ||
        (lum < Math.max(0.49, bgLum + 0.21) && chroma < 0.078 && (materialKind === 'copper' || r - b < 15))
      );
    };

    // 4-connected BFS flood-fill from all 4 borders cleanly keys around outstretched arms,
    // crowns, and drapery overhangs while preserving warm sculpted crevices.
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

    // Enclosed interior pocket cleanup (e.g., gray backdrop trapped between Pietà arms or lily & veil)
    // Requires 4-neighbor match so tiny eye pupils or fine linear creases are never punched out.
    const isStrictInteriorBg = (px: number, py: number): boolean => {
      const idx = (py * w + px) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
      const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
      const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
      if (materialKind === 'copper') {
        return lum < 0.12 && chroma < 0.04;
      }
      return (
        (dist < 48 && chroma < 0.068 && r - b < 11 && lum < Math.max(0.43, bgLum + 0.15)) ||
        (lum < 0.19 && chroma < 0.05)
      );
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

    // 3-pass dark/gray edge fringe erosion adjacent to keyed background (2 passes for copper)
    const erodePasses = materialKind === 'copper' ? 2 : 3;
    for (let erodePass = 0; erodePass < erodePasses; erodePass++) {
      const fringeMask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (bgMask[i] === 0 && isFringePixel(x, y)) {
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
    const heightArr = new Float32Array(w * h);
    const dispImg = dispCtx.createImageData(w, h);

    for (let y = 0; y < h; y++) {
      const ny = y / (h - 1);
      const vArch = Math.sin(Math.min(1, Math.max(0, ny)) * Math.PI);
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const idx = i * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
        lumArr[i] = lum;

        if (bgMask[i] === 1) {
          data[idx + 3] = 0;
          heightArr[i] = 0;
          dispImg.data[idx] = 0;
          dispImg.data[idx + 1] = 0;
          dispImg.data[idx + 2] = 0;
          dispImg.data[idx + 3] = 255;
        } else {
          const nearBg =
            (x > 0 && bgMask[i - 1] === 1) ||
            (x < w - 1 && bgMask[i + 1] === 1) ||
            (y > 0 && bgMask[i - w] === 1) ||
            (y < h - 1 && bgMask[i + w] === 1);
          data[idx + 3] = nearBg ? 210 : 255;

          const nx = x / (w - 1);
          const uArch = Math.sin(nx * Math.PI);
          const dome = Math.pow(uArch, 0.65) * (0.25 + 0.75 * Math.pow(vArch, 0.35));
          const hVal = Math.min(1, Math.max(0, dome * 0.48 + lum * 0.56)) * (nearBg ? 0.45 : 1.0);
          heightArr[i] = hVal;
          const hByte = Math.round(hVal * 255);
          dispImg.data[idx] = hByte;
          dispImg.data[idx + 1] = hByte;
          dispImg.data[idx + 2] = hByte;
          dispImg.data[idx + 3] = 255;
        }
      }
    }

    // Capture exact foreground silhouette mask & sampled average material albedo for true 3D volumetric mesh
    const inside = new Uint8Array(w * h);
    let fgRSum = 0;
    let fgGSum = 0;
    let fgBSum = 0;
    let fgCount = 0;
    for (let i = 0; i < w * h; i++) {
      if (bgMask[i] === 0) {
        inside[i] = 1;
        const idx = i * 4;
        fgRSum += data[idx];
        fgGSum += data[idx + 1];
        fgBSum += data[idx + 2];
        fgCount++;
      }
    }
    lastInsideMask = inside;
    lastLumArr = lumArr;
    if (fgCount > 0) {
      lastAvgRgb = [
        Math.round(fgRSum / fgCount),
        Math.round(fgGSum / fgCount),
        Math.round(fgBSum / fgCount),
      ];
    }

    // Seed RGB edge dilation strictly from clean interior pixels (strip darkened border AA bleed!)
    const valid = new Uint8Array(w * h);
    const minCleanSeedLum = materialKind === 'marble' ? 0.34 : materialKind === 'limestone' ? 0.28 : 0.16;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (bgMask[i] === 1) continue;
        const touchesBg =
          (x > 0 && bgMask[i - 1] === 1) ||
          (x < w - 1 && bgMask[i + 1] === 1) ||
          (y > 0 && bgMask[i - w] === 1) ||
          (y < h - 1 && bgMask[i + w] === 1);
        valid[i] = touchesBg && lumArr[i] < minCleanSeedLum ? 0 : 1;
      }
    }

    // 20-pass RGB edge color dilation + avgRgb fill guarantees ZERO dark pixels anywhere in RGB channels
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
    dispCtx.putImageData(dispImg, 0, 0);

    // Compute clean Sobel normal map strictly from DILATED RGB luminance (zero black-cliff edge normals!)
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
  };

  const preloaded = getCachedAtlasImage(url);
  if (preloaded) {
    paintStatueFromImage(preloaded);
  } else {
    const baseFill =
      materialKind === 'copper' ? '#58826e' : materialKind === 'marble' ? '#f3eee4' : '#d2c5ae';
    colCtx.clearRect(0, 0, w, h);
    colCtx.fillStyle = baseFill;
    colCtx.beginPath();
    colCtx.ellipse(w * 0.5, h * 0.54, w * 0.34, h * 0.43, 0, 0, Math.PI * 2);
    colCtx.fill();

    dispCtx.fillStyle = '#000000';
    dispCtx.fillRect(0, 0, w, h);
    dispCtx.fillStyle = '#a0a0a0';
    dispCtx.beginPath();
    dispCtx.ellipse(w * 0.5, h * 0.54, w * 0.32, h * 0.41, 0, 0, Math.PI * 2);
    dispCtx.fill();

    normCtx.fillStyle = 'rgb(128,128,255)';
    normCtx.fillRect(0, 0, w, h);
  }

  const configureClampTex = (can: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(can);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = anisotropy;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.needsUpdate = true;
    return trackTex(tex);
  };

  const mapTex = configureClampTex(colCan, true);
  const dispTex = configureClampTex(dispCan, false);
  const normalTex = configureClampTex(normCan, false);

  const mat = trackMat(
    new THREE.MeshStandardMaterial({
      map: mapTex,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(1.9, 1.9),
      displacementMap: dispTex,
      displacementScale: 0.24,
      displacementBias: -0.06,
      alphaTest: 0.32,
      roughness:
        materialKind === 'marble' ? 0.34 : materialKind === 'copper' ? 0.62 : 0.84,
      metalness: materialKind === 'copper' ? 0.42 : 0.04,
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
      paintStatueFromImage(img);
      mapTex.needsUpdate = true;
      dispTex.needsUpdate = true;
      normalTex.needsUpdate = true;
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


/**
 * Creates a PBR Normal-Mapped (& optionally Alpha-Cutout or Horizontally Repeating)
 * Exterior Wall Architectural Relief Material from an orthographic limestone sheet.
 * - Used for Portail Saint-Étienne, Portail du Cloître, La Porte Rouge, the 14th-century
 *   North Choir Bas-Reliefs, Portal Soubassement Medallions, Rayonnant Crocketed Gables,
 *   Blind Arcade Wall Panels, Openwork Quatrefoil Balustrades, and Carved Foliate Friezes.
 */
function createExteriorArchitecturalReliefMaterial(
  url: string,
  crop: [number, number, number, number],
  options: {
    width?: number;
    height?: number;
    repeatX?: number;
    repeatY?: number;
    tileable?: boolean;
    keyOutDarkHoles?: boolean;
    borderKeyOnly?: boolean;
    normalStrength?: number;
    displacementScale?: number;
    darkBgLumMax?: number;
    darkBgChromaLumMax?: number;
    darkBgChromaMax?: number;
    edgeFringeLumMax?: number;
  },
  anisotropy: number,
  trackTex: <T extends THREE.Texture>(t: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T
): THREE.MeshStandardMaterial {
  const w = options.width ?? 512;
  const h = options.height ?? 512;
  const repX = options.repeatX ?? 1;
  const repY = options.repeatY ?? 1;
  const normalStrength = options.normalStrength ?? 2.8;
  const useDisplacement = (options.displacementScale ?? 0) > 0;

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
  let lastAvgRgb: [number, number, number] = [202, 184, 152];

  const paintReliefFromImage = (img: HTMLImageElement) => {
    const sx = Math.round(crop[0] * img.naturalWidth);
    const sy = Math.round(crop[1] * img.naturalHeight);
    const sw = Math.round(crop[2] * img.naturalWidth);
    const sh = Math.round(crop[3] * img.naturalHeight);

    colCtx.clearRect(0, 0, w, h);
    colCtx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    const imgData = colCtx.getImageData(0, 0, w, h);
    const data = imgData.data;

    const darkBgLumMax = options.darkBgLumMax ?? 0.16;
    const darkBgChromaLumMax = options.darkBgChromaLumMax ?? 0.34;
    const darkBgChromaMax = options.darkBgChromaMax ?? 0.085;
    const edgeFringeLumMax = options.edgeFringeLumMax ?? 0.42;

    if (options.keyOutDarkHoles) {
      // Absolute chroma check prevents near-black JPEG noise (e.g. RGB(2,1,0)) from failing HSV saturation tests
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
        // True 4-connected BFS flood-fill from all 4 borders cleanly cuts around crockets, finials, and gables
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

      // Erode 3 passes of dark JPEG compression anti-aliasing fringe adjacent to keyed background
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
              if (touchesBg) {
                fringeMask[i] = 1;
              }
            }
          }
        }
        for (let i = 0; i < w * h; i++) {
          if (fringeMask[i] === 1) bgMask[i] = 1;
        }
      }

      const inside = new Uint8Array(w * h);
      let fgRSum = 0;
      let fgGSum = 0;
      let fgBSum = 0;
      let fgCount = 0;
      for (let i = 0; i < w * h; i++) {
        if (bgMask[i] === 1) {
          data[i * 4 + 3] = 0;
        } else {
          inside[i] = 1;
          const idx = i * 4;
          fgRSum += data[idx];
          fgGSum += data[idx + 1];
          fgBSum += data[idx + 2];
          fgCount++;
        }
      }
      lastInsideMask = inside;
      if (fgCount > 0) {
        lastAvgRgb = [
          Math.round(fgRSum / fgCount),
          Math.round(fgGSum / fgCount),
          Math.round(fgBSum / fgCount),
        ];
      }

      // 20-pass RGB Edge Color Dilation + avgRgb fill so ZERO black halos exist anywhere in RGB channels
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

      const lumBuf = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const idx = i * 4;
        lumBuf[i] = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
      }
      lastLumArr = lumBuf;
    }

    const lumAt = (px: number, py: number) => {
      const cx = Math.max(0, Math.min(w - 1, px));
      const cy = Math.max(0, Math.min(h - 1, py));
      const idx = (cy * w + cx) * 4;
      return (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
    };

    const normImg = normCtx.createImageData(w, h);
    const dispImg = dispCtx ? dispCtx.createImageData(w, h) : null;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dX = (lumAt(x + 1, y) - lumAt(x - 1, y)) * normalStrength;
        const dY = (lumAt(x, y + 1) - lumAt(x, y - 1)) * normalStrength;
        const inv = 1 / Math.hypot(dX, dY, 1);
        const idx = (y * w + x) * 4;
        normImg.data[idx] = Math.round((-dX * inv * 0.5 + 0.5) * 255);
        normImg.data[idx + 1] = Math.round((-dY * inv * 0.5 + 0.5) * 255);
        normImg.data[idx + 2] = Math.round((inv * 0.5 + 0.5) * 255);
        normImg.data[idx + 3] = 255;

        if (dispImg) {
          const alphaFrac = data[idx + 3] / 255;
          const hByte = Math.round(lumAt(x, y) * alphaFrac * 255);
          dispImg.data[idx] = hByte;
          dispImg.data[idx + 1] = hByte;
          dispImg.data[idx + 2] = hByte;
          dispImg.data[idx + 3] = 255;
        }
      }
    }
    normCtx.putImageData(normImg, 0, 0);
    if (dispCtx && dispImg) {
      dispCtx.putImageData(dispImg, 0, 0);
    }
  };

  const preloaded = getCachedAtlasImage(url);
  if (preloaded) {
    paintReliefFromImage(preloaded);
  } else {
    colCtx.fillStyle = '#cfc2ac';
    colCtx.fillRect(0, 0, w, h);
    colCtx.strokeStyle = '#9d8f78';
    colCtx.lineWidth = 4;
    colCtx.strokeRect(6, 6, w - 12, h - 12);

    normCtx.fillStyle = 'rgb(128,128,255)';
    normCtx.fillRect(0, 0, w, h);
    if (dispCtx) {
      dispCtx.fillStyle = '#808080';
      dispCtx.fillRect(0, 0, w, h);
    }
  }

  const wrapMode = options.tileable
    ? THREE.RepeatWrapping
    : repX > 1 || repY > 1
      ? THREE.MirroredRepeatWrapping
      : THREE.ClampToEdgeWrapping;

  const configureArchTex = (can: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(can);
    tex.wrapS = wrapMode;
    tex.wrapT = wrapMode;
    tex.repeat.set(repX, repY);
    tex.anisotropy = anisotropy;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.needsUpdate = true;
    return trackTex(tex);
  };

  const mapTex = configureArchTex(colCan, true);
  const normalTex = configureArchTex(normCan, false);
  const dispTex = dispCan ? configureArchTex(dispCan, false) : undefined;

  const mat = trackMat(
    new THREE.MeshStandardMaterial({
      map: mapTex,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(1.65, 1.65),
      ...(dispTex
        ? {
            displacementMap: dispTex,
            displacementScale: options.displacementScale,
            displacementBias: -(options.displacementScale ?? 0) * 0.25,
          }
        : {}),
      alphaTest: options.keyOutDarkHoles ? 0.35 : 0,
      roughness: 0.84,
      metalness: 0.04,
      side: options.keyOutDarkHoles ? THREE.DoubleSide : THREE.FrontSide,
    })
  );

  if (options.keyOutDarkHoles) {
    attachSculptureVolumeSource(mat, {
      width: w,
      height: h,
      insideMask: lastInsideMask ?? new Uint8Array(w * h),
      lum: lastLumArr ?? new Float32Array(w * h),
      avgRgb: lastAvgRgb,
      kind: 'bronze',
      listeners: [],
    });
  }

  if (!preloaded) {
    loadCachedAtlasImage(url, (img) => {
      paintReliefFromImage(img);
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
          kind: 'bronze',
          listeners: [],
        });
      }
    });
  }

  return mat;
}

/**
 * Soldered Lead-Came (Plombs) & Hand-Blown Antique Glass Ripple Normal Map
 * Gives close-up 3D specular micro-relief to every stained-glass medallion and lancet window.
 */
function createStainedGlassLeadNormalTexture(anisotropy: number): THREE.DataTexture {
  const size = 256;
  const hCan = document.createElement('canvas');
  hCan.width = size;
  hCan.height = size;
  const hCtx = hCan.getContext('2d')!;
  hCtx.fillStyle = '#7c7c7c';
  hCtx.fillRect(0, 0, size, size);

  // Subtle hand-blown antique glass bubbles & ripples
  for (let i = 0; i < 420; i++) {
    const x = seededRand(i * 3.17) * size;
    const y = seededRand(i * 7.43) * size;
    const r = 3 + seededRand(i * 5.11) * 11;
    hCtx.fillStyle = i % 2 === 0 ? 'rgba(165,165,165,0.16)' : 'rgba(65,65,65,0.16)';
    hCtx.beginPath();
    hCtx.arc(x, y, r, 0, Math.PI * 2);
    hCtx.fill();
  }

  // Raised soldered lead cames (plombs) forming medieval diamond & medallion lattice
  hCtx.strokeStyle = '#f2f2f2';
  hCtx.lineWidth = 2.4;
  for (let i = -size; i < size * 2; i += 32) {
    hCtx.beginPath();
    hCtx.moveTo(i, 0);
    hCtx.lineTo(i + size, size);
    hCtx.moveTo(i + size, 0);
    hCtx.lineTo(i, size);
    hCtx.stroke();
  }
  for (let y = 32; y < size; y += 64) {
    for (let x = 32; x < size; x += 64) {
      hCtx.beginPath();
      hCtx.arc(x, y, 22, 0, Math.PI * 2);
      hCtx.stroke();
    }
  }

  return heightCanvasToNormalTexture(hCan, 1.35, anisotropy, 4, 4);
}

/**
 * Standing-Seam Oxidized Lead Roof PBR Set
 */
function createLeadRoofPBRSet(
  anisotropy: number,
  photoAtlasUrl?: string
): {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.CanvasTexture;
  hasPhotoBlend: boolean;
} {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const hCan = document.createElement('canvas');
  hCan.width = size;
  hCan.height = size;
  const hCtx = hCan.getContext('2d')!;

  const rCan = document.createElement('canvas');
  rCan.width = size;
  rCan.height = size;
  const rCtx = rCan.getContext('2d')!;

  ctx.fillStyle = '#4e5964';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#707070';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#868686';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1200; i++) {
    const x = seededRand(i * 4.3) * size;
    const y = seededRand(i * 8.1) * size;
    const rad = 2 + seededRand(i * 2.1) * 7;
    const light = seededRand(i * 6.7) > 0.5;
    ctx.fillStyle = light ? 'rgba(148, 162, 174, 0.08)' : 'rgba(28, 34, 42, 0.09)';
    ctx.fillRect(x, y, rad, rad);
    rCtx.fillStyle = light ? 'rgba(180,180,180,0.14)' : 'rgba(70,70,70,0.14)';
    rCtx.fillRect(x, y, rad, rad);
  }

  for (let x = 0; x < size; x += 16) {
    ctx.fillStyle = 'rgba(220,232,242,0.16)';
    ctx.fillRect(x, 0, 2, size);
    ctx.fillStyle = 'rgba(14,19,27,0.44)';
    ctx.fillRect(x + 2, 0, 2, size);

    hCtx.fillStyle = '#f4f4f4';
    hCtx.fillRect(x, 0, 3, size);
    hCtx.fillStyle = '#303030';
    hCtx.fillRect(x + 3, 0, 1.5, size);
  }

  for (let y = 0; y < size; y += 32) {
    ctx.fillStyle = 'rgba(20,26,34,0.28)';
    ctx.fillRect(0, y, size, 1.5);
    hCtx.fillStyle = '#404040';
    hCtx.fillRect(0, y, size, 2);
  }

  const preloadedLead = photoAtlasUrl ? getCachedAtlasImage(photoAtlasUrl) : null;
  if (preloadedLead) {
    const sx = Math.round(0.05 * preloadedLead.naturalWidth);
    const sy = Math.round(0.52 * preloadedLead.naturalHeight);
    const sw = Math.round(0.82 * preloadedLead.naturalWidth);
    const sh = Math.round(0.46 * preloadedLead.naturalHeight);
    ctx.save();
    ctx.globalAlpha = 0.78;
    ctx.drawImage(preloadedLead, sx, sy, sw, sh, 0, 0, size, size);
    ctx.restore();

    const map = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 4, 2);
    map.wrapS = THREE.MirroredRepeatWrapping;
    map.wrapT = THREE.MirroredRepeatWrapping;

    const normalMap = heightCanvasToNormalTexture(c, 2.35, anisotropy, 4, 2);
    normalMap.wrapS = THREE.MirroredRepeatWrapping;
    normalMap.wrapT = THREE.MirroredRepeatWrapping;

    return {
      map,
      normalMap,
      roughnessMap: configureTexture(new THREE.CanvasTexture(rCan), anisotropy, false, 4, 2),
      hasPhotoBlend: true,
    };
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 4, 2),
    normalMap: heightCanvasToNormalTexture(hCan, 1.25, anisotropy, 4, 2),
    roughnessMap: configureTexture(new THREE.CanvasTexture(rCan), anisotropy, false, 4, 2),
    hasPhotoBlend: false,
  };
}

/**
 * Mottled Verdigris Copper Patina Texture
 */
function createCopperPatinaTexture(anisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const rCan = document.createElement('canvas');
  rCan.width = size;
  rCan.height = size;
  const rCtx = rCan.getContext('2d')!;

  ctx.fillStyle = '#4d6b5e';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#828282';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 950; i++) {
    const x = seededRand(i * 2.9 + 1) * size;
    const y = seededRand(i * 6.3 + 2) * size;
    const r = 3 + seededRand(i * 9.1) * 14;
    const choice = seededRand(i * 4.7);
    if (choice < 0.42) {
      ctx.fillStyle = 'rgba(116, 152, 136, 0.13)';
      rCtx.fillStyle = 'rgba(175, 175, 175, 0.18)';
    } else if (choice < 0.78) {
      ctx.fillStyle = 'rgba(42, 58, 52, 0.16)';
      rCtx.fillStyle = 'rgba(88, 88, 88, 0.18)';
    } else {
      ctx.fillStyle = 'rgba(90, 72, 52, 0.16)';
      rCtx.fillStyle = 'rgba(60, 60, 60, 0.22)';
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    rCtx.beginPath();
    rCtx.arc(x, y, r, 0, Math.PI * 2);
    rCtx.fill();
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 2, 2),
    roughnessMap: configureTexture(new THREE.CanvasTexture(rCan), anisotropy, false, 2, 2),
  };
}

/**
 * Polished Veined Marble Cathedral Floor
 */
function createMarbleFloorPBRSet(anisotropy: number): {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const hCan = document.createElement('canvas');
  hCan.width = size;
  hCan.height = size;
  const hCtx = hCan.getContext('2d')!;

  const rCan = document.createElement('canvas');
  rCan.width = size;
  rCan.height = size;
  const rCtx = rCan.getContext('2d')!;

  const step = 128;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const dark = (x / step + y / step) % 2 === 0;
      ctx.fillStyle = dark ? '#3c3936' : '#e5ded0';
      ctx.fillRect(x, y, step, step);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 2, y + 2, step - 4, step - 4);
      ctx.clip();
      ctx.strokeStyle = dark ? 'rgba(180, 174, 162, 0.16)' : 'rgba(128, 118, 102, 0.16)';
      ctx.lineWidth = 1.6;
      for (let v = 0; v < 4; v++) {
        const s = x * 7 + y * 13 + v * 41;
        ctx.beginPath();
        ctx.moveTo(x + seededRand(s) * step, y);
        ctx.bezierCurveTo(
          x + seededRand(s + 1) * step,
          y + step * 0.33,
          x + seededRand(s + 2) * step,
          y + step * 0.66,
          x + seededRand(s + 3) * step,
          y + step
        );
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = 'rgba(42, 38, 34, 0.42)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, step, step);

      hCtx.fillStyle = '#dcdcdc';
      hCtx.fillRect(x + 2, y + 2, step - 4, step - 4);
      hCtx.strokeStyle = '#383838';
      hCtx.lineWidth = 3;
      hCtx.strokeRect(x, y, step, step);

      rCtx.fillStyle = dark ? '#444444' : '#585858';
      rCtx.fillRect(x + 2, y + 2, step - 4, step - 4);
      rCtx.strokeStyle = '#e8e8e8';
      rCtx.lineWidth = 3;
      rCtx.strokeRect(x, y, step, step);
    }
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 20, 44),
    normalMap: heightCanvasToNormalTexture(hCan, 1.4, anisotropy, 20, 44),
    roughnessMap: configureTexture(new THREE.CanvasTexture(rCan), anisotropy, false, 20, 44),
  };
}

/**
 * Parisian Cobblestones (Pavés) PBR Set
 */
function createParvisPBRSet(anisotropy: number): {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const hCan = document.createElement('canvas');
  hCan.width = size;
  hCan.height = size;
  const hCtx = hCan.getContext('2d')!;

  const rCan = document.createElement('canvas');
  rCan.width = size;
  rCan.height = size;
  const rCtx = rCan.getContext('2d')!;

  ctx.fillStyle = '#756f66';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#525252';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e8e8e8';
  rCtx.fillRect(0, 0, size, size);

  let idx = 0;
  for (let y = 0; y < size; y += 32) {
    const shift = ((y / 32) % 2) * 16;
    for (let x = -32; x < size; x += 32) {
      idx++;
      const v = seededRand(idx * 1.73);
      const shade = 132 + Math.floor(v * 26);
      const warm = Math.floor((seededRand(idx * 3.1) - 0.5) * 12);
      ctx.fillStyle = `rgb(${shade + warm},${shade - 3 + warm * 0.5},${shade - 9})`;
      ctx.fillRect(x + shift + 2.5, y + 2.5, 27, 27);

      const hv = Math.floor(172 + v * 36);
      const hEdge = Math.max(95, hv - 34);
      hCtx.fillStyle = `rgb(${hEdge},${hEdge},${hEdge})`;
      hCtx.fillRect(x + shift + 2, y + 2, 28, 28);
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(x + shift + 5, y + 5, 22, 22);

      const rv = Math.floor(192 + (1 - v) * 38);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + shift + 2.5, y + 2.5, 27, 27);
    }
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 12, 12),
    normalMap: heightCanvasToNormalTexture(hCan, 1.15, anisotropy, 12, 12),
    roughnessMap: configureTexture(new THREE.CanvasTexture(rCan), anisotropy, false, 12, 12),
  };
}

/**
 * Natural Furrowed Parisian Plane/Chestnut Tree Bark PBR Set
 */
function createTreeBarkPBRSet(anisotropy: number): {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
} {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const hCan = document.createElement('canvas');
  hCan.width = size;
  hCan.height = size;
  const hCtx = hCan.getContext('2d')!;

  ctx.fillStyle = '#4e3f32';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  // Mottled Parisian plane-tree olive/taupe bark scales
  for (let i = 0; i < 110; i++) {
    const px = seededRand(i * 5.3 + 2) * size;
    const py = seededRand(i * 9.7 + 4) * size;
    const pw = 10 + seededRand(i * 3.1) * 26;
    const ph = 18 + seededRand(i * 7.1) * 44;
    const palette = ['#645443', '#7a6c56', '#3d3024', '#5b5642'];
    ctx.fillStyle = palette[i % palette.length];
    ctx.globalAlpha = 0.52;
    ctx.beginPath();
    ctx.ellipse(px, py, pw / 2, ph / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Deep vertical bark furrows
  for (let x = 0; x < size; x += 6) {
    const jitter = (seededRand(x * 13.7) - 0.5) * 4;
    ctx.strokeStyle = 'rgba(28, 20, 14, 0.42)';
    ctx.lineWidth = 1.8 + seededRand(x * 4.1) * 2.2;
    ctx.beginPath();
    ctx.moveTo(x + jitter, 0);
    ctx.bezierCurveTo(x - jitter, size * 0.35, x + jitter * 1.5, size * 0.7, x + jitter, size);
    ctx.stroke();

    hCtx.strokeStyle = '#262626';
    hCtx.lineWidth = 2.6;
    hCtx.beginPath();
    hCtx.moveTo(x + jitter, 0);
    hCtx.bezierCurveTo(x - jitter, size * 0.35, x + jitter * 1.5, size * 0.7, x + jitter, size);
    hCtx.stroke();
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 3),
    normalMap: heightCanvasToNormalTexture(hCan, 2.8, anisotropy, 1, 3),
  };
}

/**
 * Painted Organic Botanical Leaf Cluster Texture (Alpha-Tested Sprig Card)
 */
function createLeafClusterTexture(
  baseColors: [string, string, string],
  anisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Fine dark inner woody twigs
  ctx.strokeStyle = '#4a3a28';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(128, 224);
  ctx.lineTo(128, 84);
  ctx.moveTo(128, 165);
  ctx.lineTo(66, 118);
  ctx.moveTo(128, 152);
  ctx.lineTo(192, 108);
  ctx.stroke();

  // 64 individually painted overlapping leaves arranged in natural organic cluster
  for (let i = 0; i < 68; i++) {
    const angle = seededRand(i * 11.1 + 1) * Math.PI * 2;
    const dist = Math.sqrt(seededRand(i * 17.3 + 2)) * 96;
    const lx = 128 + Math.cos(angle) * dist;
    const ly = 124 + Math.sin(angle) * dist * 0.94;
    const rot = angle + (seededRand(i * 7.9) - 0.5) * 0.9;
    const lw = 14 + seededRand(i * 3.7) * 14;
    const lh = 22 + seededRand(i * 5.3) * 18;

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);

    // Leaf color with sunlit top / shaded lower bias
    const shadeIdx = ly < 110 ? 0 : ly < 165 ? 1 : 2;
    ctx.fillStyle = baseColors[shadeIdx];
    ctx.beginPath();
    ctx.moveTo(0, -lh * 0.55);
    ctx.quadraticCurveTo(lw * 0.65, -lh * 0.1, 0, lh * 0.55);
    ctx.quadraticCurveTo(-lw * 0.65, -lh * 0.1, 0, -lh * 0.55);
    ctx.closePath();
    ctx.fill();

    // Subtle midrib vein
    ctx.strokeStyle = 'rgba(255, 250, 210, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -lh * 0.4);
    ctx.lineTo(0, lh * 0.4);
    ctx.stroke();

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Drooping Weeping Willow Frond Alpha Texture
 */
function createWillowFrondTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const strands = [26, 52, 76, 102];
  strands.forEach((sx, si) => {
    ctx.strokeStyle = '#5c6b39';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(sx, 6);
    ctx.quadraticCurveTo(sx + (si % 2 === 0 ? 8 : -8), 130, sx, 248);
    ctx.stroke();

    for (let y = 14; y < 244; y += 10) {
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(sx + side * 4, y);
        ctx.rotate(side * 0.45);
        ctx.fillStyle = y < 110 ? '#74964c' : '#527337';
        ctx.beginPath();
        ctx.ellipse(0, 0, 2.8, 9.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Lush Parisian Park Lawn Turf PBR Set
 */
function createGrassPBRSet(anisotropy: number): {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
} {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const hCan = document.createElement('canvas');
  hCan.width = size;
  hCan.height = size;
  const hCtx = hCan.getContext('2d')!;

  ctx.fillStyle = '#3f6234';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#707070';
  hCtx.fillRect(0, 0, size, size);

  // Natural lawn mottling
  for (let i = 0; i < 65; i++) {
    const x = seededRand(i * 4.7) * size;
    const y = seededRand(i * 8.3) * size;
    const r = 14 + seededRand(i * 2.9) * 34;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(84, 120, 56, 0.22)' : 'rgba(42, 68, 34, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine grass blades
  for (let i = 0; i < 3600; i++) {
    const x = seededRand(i * 3.31) * size;
    const y = seededRand(i * 6.17) * size;
    const bright = seededRand(i * 9.41);
    ctx.fillStyle =
      bright > 0.65 ? '#668f48' : bright > 0.3 ? '#4a703a' : '#314e28';
    ctx.fillRect(x, y, 1.5, 4.5);
    hCtx.fillStyle = bright > 0.5 ? '#c4c4c4' : '#404040';
    hCtx.fillRect(x, y, 1.5, 4);
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 12, 12),
    normalMap: heightCanvasToNormalTexture(hCan, 1.3, anisotropy, 12, 12),
  };
}

/**
 * Parisian Stabilized Gravel Park Path Texture (Allée en gravier)
 */
function createGravelTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c8beaa';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3400; i++) {
    const x = seededRand(i * 2.13) * size;
    const y = seededRand(i * 5.89) * size;
    const v = 165 + Math.floor(seededRand(i * 7.77) * 58);
    ctx.fillStyle = `rgb(${v},${v - 8},${v - 20})`;
    ctx.fillRect(x, y, 2, 2);
  }
  return configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 4, 24);
}

/**
 * Trimmed Boxwood Hedge Foliage Texture
 */
function createHedgeTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#284524';
  ctx.fillRect(0, 0, size, size);

  const greens = ['#375d2e', '#49753c', '#254020', '#598744'];
  for (let i = 0; i < 1400; i++) {
    const x = seededRand(i * 4.1) * size;
    const y = seededRand(i * 7.3) * size;
    const r = 2.5 + seededRand(i * 2.7) * 4.5;
    ctx.fillStyle = greens[i % greens.length];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 6, 2);
}

/**
 * Helper to draw circular Latin inscriptions in medieval Lombardic/Roman capitals around an oculus
 */
function drawCircularInscription(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  text: string,
  fontSize: number,
  color = '#fff2be'
) {
  ctx.save();
  ctx.font = `700 ${fontSize}px "Cinzel", Georgia, serif`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const step = (Math.PI * 2) / text.length;
  for (let i = 0; i < text.length; i++) {
    const angle = -Math.PI / 2 + i * step;
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(text[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();
}


/**
 * Draws the central Sovereign Medallion:
 * - West & North Rose: Virgin Mary in Majesty holding the Christ Child (Vierge en Majesté)
 * - South Rose: Christ in Majesty / Pantocrator blessing (Christ en Gloire)
 */
function drawCentralSovereignMedallion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  variant: 'west' | 'north' | 'south'
) {
  ctx.save();

  // Radiant ruby/cobalt field behind throne
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
  if (variant === 'south') {
    g.addColorStop(0, '#f5b82e');
    g.addColorStop(0.45, '#c91b32');
    g.addColorStop(1, '#183ca8');
  } else {
    g.addColorStop(0, '#f5be35');
    g.addColorStop(0.45, '#c81e36');
    g.addColorStop(1, '#1638a8');
  }
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();

  // Gothic Throne & Golden Aureole Mandorla
  ctx.strokeStyle = '#ffd54f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, radius * 0.52, radius * 0.72, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (variant === 'south') {
    // SOUTH ROSE: Christ in Majesty (Pantocrator) Enthroned & Blessing, flanked by Alpha/Omega & Candlesticks
    // Royal Ruby Mantle & Golden Tunic
    ctx.beginPath();
    ctx.ellipse(cx, cy + radius * 0.26, radius * 0.42, radius * 0.44, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#c4182e';
    ctx.fill();
    ctx.strokeStyle = '#141210';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, cy + radius * 0.22, radius * 0.24, radius * 0.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f5c23b';
    ctx.fill();

    // Cruciform Halo of Christ
    ctx.beginPath();
    ctx.arc(cx, cy - radius * 0.24, radius * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd54f';
    ctx.fill();
    ctx.strokeStyle = '#c4182e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - radius * 0.24, cy - radius * 0.24);
    ctx.lineTo(cx + radius * 0.24, cy - radius * 0.24);
    ctx.moveTo(cx, cy - radius * 0.48);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    // Face of Christ with beard
    ctx.beginPath();
    ctx.arc(cx, cy - radius * 0.24, radius * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = '#f6dcc0';
    ctx.fill();
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Book of Life in Left Hand ("EGO SUM LUX") & Blessing Right Hand
    ctx.fillStyle = '#fff5d4';
    ctx.fillRect(cx - radius * 0.34, cy - radius * 0.02, radius * 0.24, radius * 0.28);
    ctx.strokeRect(cx - radius * 0.34, cy - radius * 0.02, radius * 0.24, radius * 0.28);

    drawCircularInscription(
      ctx,
      cx,
      cy,
      radius * 0.84,
      '+ CHRISTUS VINCIT · CHRISTUS REGNAT · IMPERAT ',
      9.5,
      '#fff5cc'
    );
  } else {
    // WEST & NORTH ROSES: Virgin Mary in Majesty holding the Christ Child (Vierge à l'Enfant)
    // Marian Ultramarine Blue Mantle over Ruby Tunic
    ctx.beginPath();
    ctx.ellipse(cx, cy + radius * 0.26, radius * 0.42, radius * 0.44, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1742bd';
    ctx.fill();
    ctx.strokeStyle = '#141210';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, cy + radius * 0.24, radius * 0.22, radius * 0.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#c91e36';
    ctx.fill();

    // Virgin's Golden Halo & Royal Crown
    ctx.beginPath();
    ctx.arc(cx, cy - radius * 0.26, radius * 0.23, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd54f';
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy - radius * 0.26, radius * 0.13, 0, Math.PI * 2);
    ctx.fillStyle = '#fae1c3';
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(cx - radius * 0.14, cy - radius * 0.44, radius * 0.28, radius * 0.08);

    // Christ Child seated on Virgin's knee with cruciform golden halo
    ctx.beginPath();
    ctx.arc(cx - radius * 0.1, cy + radius * 0.02, radius * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd54f';
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx - radius * 0.1, cy + radius * 0.02, radius * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = '#fae1c3';
    ctx.fill();

    drawCircularInscription(
      ctx,
      cx,
      cy,
      radius * 0.84,
      variant === 'north'
        ? '+ AVE MARIA · GRATIA PLENA · DOMINUS TECUM '
        : '+ SANCTA MARIA · MATER DEI · VIRGO PERPETUA ',
      9.5,
      '#fff5cc'
    );
  }

  // Heavy Stone & Lead Oculus Ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#141210';
  ctx.stroke();

  ctx.restore();
}

/**
 * Helper to load a dedicated orthographic stained-glass image asset onto a canvas texture
 * and execute an optional post-draw epigraphic overlay callback before triggering GPU mipmap upload.
 */
function loadOrthographicStainedGlassImage(
  url: string,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tex: THREE.CanvasTexture,
  onAfterDraw?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
) {
  loadCachedAtlasImage(url, (img) => {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    if (onAfterDraw) {
      onAfterDraw(ctx, w, h);
    }
    tex.needsUpdate = true;
  });
}

/**
 * Stamps crisp, historically accurate Latin banderole labels onto the medallions of an orthographic Rose Window
 * so that even when zooming in closely, every Prophet, King, Virtue, Zodiac sign, Apostle, and Martyr
 * carries a legible medieval Latin inscription alongside the photorealistic stained glass.
 */
function stampRoseEpigraphyOverlay(
  ctx: CanvasRenderingContext2D,
  size: number,
  variant: 'west' | 'north' | 'south'
) {
  const cx = size / 2;
  const cy = size / 2;

  const drawPillLabel = (px: number, py: number, text: string, fontSize: number, pillW: number) => {
    const pillH = fontSize + 4;
    ctx.save();
    ctx.fillStyle = 'rgba(14, 11, 9, 0.82)';
    ctx.fillRect(px - pillW / 2, py - pillH / 2, pillW, pillH);
    ctx.strokeStyle = 'rgba(245, 202, 76, 0.85)';
    ctx.lineWidth = 1.1;
    ctx.strokeRect(px - pillW / 2, py - pillH / 2, pillW, pillH);
    ctx.font = `700 ${fontSize}px "Cinzel", Georgia, serif`;
    ctx.fillStyle = '#fff3c4';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, px, py + 0.5);
    ctx.restore();
  };

  if (variant === 'west') {
    drawCircularInscription(
      ctx,
      cx,
      cy,
      68,
      '+ SANCTA MARIA · MATER DEI · VIRGO PERPETUA ',
      8.5,
      '#fff4c2'
    );
    const ring1 = [
      'OSEE', 'JOEL', 'AMOS', 'ABDIAS', 'JONAS', 'MICHEAS',
      'NAHUM', 'HABACUC', 'SOPHONIAS', 'AGGEUS', 'ZACHARIAS', 'MALACHIAS',
    ];
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 12) * Math.PI * 2;
      drawPillLabel(
        cx + Math.cos(a) * 166,
        cy + Math.sin(a) * 166 + 24,
        ring1[i],
        7.5,
        46
      );
    }
    const ring2 = [
      'FIDES', 'SPES', 'CARITAS', 'PRUDENTIA', 'IUSTITIA', 'FORTITUDO',
      'TEMPERANTIA', 'HUMILITAS', 'PATIENTIA', 'CASTITAS', 'OBEDIENTIA', 'CONCORDIA',
      'AQUARIUS', 'PISCES', 'ARIES', 'TAURUS', 'GEMINI', 'CANCER',
      'LEO', 'VIRGO', 'LIBRA', 'SCORPIUS', 'SAGITTARIUS', 'CAPRICORNUS',
    ];
    for (let i = 0; i < 24; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 24) * Math.PI * 2;
      drawPillLabel(
        cx + Math.cos(a) * 358,
        cy + Math.sin(a) * 358 + 26,
        ring2[i],
        7.5,
        54
      );
    }
    // Outer ring of the 12 Labors of the Months & 12 Vices conquered by Virtues
    const ring3 = [
      'IANUARIUS', 'SUPERBIA', 'FEBRUARIUS', 'AVARITIA', 'MARTIUS', 'LUXURIA',
      'APRILIS', 'IRA', 'MAIUS', 'GULA', 'IUNIUS', 'INVIDIA',
      'IULIUS', 'ACEDIA', 'AUGUSTUS', 'IDOLATRIA', 'SEPTEMBER', 'DISCORDIA',
      'OCTOBER', 'IMPATIENTIA', 'NOVEMBER', 'INCONSTANTIA', 'DECEMBER', ' IGNORANTIA',
    ];
    for (let i = 0; i < 24; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 24) * Math.PI * 2;
      drawPillLabel(
        cx + Math.cos(a) * 452,
        cy + Math.sin(a) * 452 + 18,
        ring3[i],
        6.4,
        48
      );
    }
  } else if (variant === 'north') {
    drawCircularInscription(
      ctx,
      cx,
      cy,
      66,
      '+ AVE MARIA · GRATIA PLENA · DOMINUS TECUM ',
      8.5,
      '#fff4c2'
    );
    const ring1 = [
      'ISAIA', 'HIEREMIAS', 'EZECHIEL', 'DANIEL', 'MOYSES', 'ELIAS', 'ELISEUS', 'SAMUEL',
      'NATHAN', 'GAD', 'AHIAS', 'SEMAIAS', 'AZARIAS', 'HANANI', 'JEHU', 'AMOS',
    ];
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 16) * Math.PI * 2;
      drawPillLabel(
        cx + Math.cos(a) * 206,
        cy + Math.sin(a) * 206 + 20,
        ring1[i],
        6.8,
        42
      );
    }
    // All 32 Kings of Judah & Patriarchs in the second concentric ring
    const ring2 = [
      'REX DAVID', 'SALOMON', 'ROBOAM', 'ABIA', 'ASA', 'JOSAPHAT', 'JORAM', 'OCHOZIAS',
      'JOAS', 'AMASIAS', 'OZIAS', 'JOATHAM', 'ACHAZ', 'EZECHIAS', 'MANASSES', 'JOSIAS',
      'ABRAHAM', 'ISAAC', 'JACOB', 'JUDA', 'PHARES', 'ESROM', 'ARAM', 'AMINADAB',
      'NAASSON', 'SALMON', 'BOOZ', 'OBED', 'JESSE', 'ZOROBABEL', 'ABIUD', 'ELIACIM',
    ];
    for (let i = 0; i < 32; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 32) * Math.PI * 2;
      drawPillLabel(
        cx + Math.cos(a) * 356,
        cy + Math.sin(a) * 356 + 18,
        ring2[i],
        6.0,
        42
      );
    }
    // Outer ring of High Priests & Judges of Israel
    const ring3 = [
      'AARON', 'ELEAZAR', 'PHINEES', 'HELI', 'SADOC', 'ACHIMAAS', 'AZARIAS', 'JOHANAN',
      'JADDUA', 'ONIAS', 'SIMON', 'MELCHISEDEC', 'GEDEON', 'SAMSON', 'DEBORA', 'JOSUE',
    ];
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 16) * Math.PI * 2;
      drawPillLabel(
        cx + Math.cos(a) * 452,
        cy + Math.sin(a) * 452 + 16,
        ring3[i],
        6.2,
        46
      );
    }
  } else {
    drawCircularInscription(
      ctx,
      cx,
      cy,
      68,
      '+ CHRISTUS VINCIT · CHRISTUS REGNAT · IMPERAT ',
      8.5,
      '#fff4c2'
    );
    const ring1 = [
      'S. PETRUS', 'S. PAULUS', 'S. ANDREAS', 'S. JACOBUS', 'S. IOANNES', 'S. THOMAS',
      'S. PHILIPPUS', 'S. BARTHOL.', 'S. MATTHAEUS', 'S. SIMON', 'S. THADDAEUS', 'S. MATTHIAS',
    ];
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 12) * Math.PI * 2;
      drawPillLabel(
        cx + Math.cos(a) * 195,
        cy + Math.sin(a) * 195 + 24,
        ring1[i],
        7.2,
        52
      );
    }
    const ring2 = [
      'S. STEPHANUS', 'S. LAURENTIUS', 'S. VINCENTIUS', 'S. DIONYSIUS', 'S. RUSTICUS', 'S. ELEUTHERIUS',
      'S. GENOVEFA', 'S. AGNES', 'S. CAECILIA', 'S. AGATHA', 'S. LUCIA', 'S. CATHARINA',
      'S. MARGARITA', 'S. MARTINUS', 'S. GERMANUS', 'S. MARCELLUS', 'S. NICHOLAUS', 'S. AMBROSIUS',
      'S. AUGUSTINUS', 'S. GREGORIUS', 'S. HIERONYMUS', 'S. BENEDICTUS', 'S. MICHAEL', 'S. GABRIEL',
    ];
    for (let i = 0; i < 24; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 24) * Math.PI * 2;
      drawPillLabel(
        cx + Math.cos(a) * 352,
        cy + Math.sin(a) * 352 + 22,
        ring2[i],
        6.5,
        50
      );
    }
    // Outer ring of Angels, Wise Virgins & Miracles of St. Matthew
    const ring3 = [
      'ANGELUS DEI', 'VIRGO PRUDENS', 'SERAPHIM', 'CHERUBIM', 'S. MATTHAEUS', 'LAMPAS ARDENS',
      'ANGELUS PACIS', 'VIRGO SAPIENS', 'THRONI', 'DOMINATIONES', 'EVANGELISTA', 'SPONSUS VENIT',
      'ARCHANGELUS', 'VIRGO FIDELIS', 'VIRTUTES', 'POTESTATES', 'APOSTOLUS', 'OLEUM SANCTUM',
      'ANGELUS LUCIS', 'VIRGO ELECTA', 'PRINCIPATUS', 'LAUS DEO', 'MIRACULUM', 'GLORIA IN EXC.',
    ];
    for (let i = 0; i < 24; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 24) * Math.PI * 2;
      drawPillLabel(
        cx + Math.cos(a) * 452,
        cy + Math.sin(a) * 452 + 16,
        ring3[i],
        6.0,
        48
      );
    }
  }
}

/**
 * 1024x1024 Historically Faithful Rayonnant Stained-Glass Rose Window Texture
 * Uses the dedicated orthographic full-bleed stained-glass texture sheets for each rose:
 * - West Rose (1225): ortho_west_rose_1796424658137.jpg
 * - North Rose (1250, Jean de Chelles): ortho_north_rose_1796424658354.jpg
 * - South Rose (1260, Pierre de Montreuil): ortho_south_rose_1796424662646.jpg
 */
function createRoseWindowTexture(
  variant: 'west' | 'north' | 'south',
  anisotropy: number
): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const orthoUrls: Record<'west' | 'north' | 'south', string> = {
    west: '/src/assets/images/ortho_west_rose_1796424658137.jpg',
    north: '/src/assets/images/ortho_north_rose_1796424658354.jpg',
    south: '/src/assets/images/ortho_south_rose_1796424662646.jpg',
  };
  const url = orthoUrls[variant];
  const preloaded = getCachedAtlasImage(url);

  if (preloaded) {
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(preloaded, 0, 0, size, size);
    stampRoseEpigraphyOverlay(ctx, size, variant);
    return configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
  }

  ctx.fillStyle = '#07090f';
  ctx.fillRect(0, 0, size, size);

  const palettes: Record<'west' | 'north' | 'south', string[]> = {
    west: ['#1845c2', '#c81e36', '#f2b830', '#1d76d2', '#7024a6', '#d9412b'],
    north: ['#1534a8', '#5822ad', '#1868db', '#b81d42', '#eab638', '#158294'],
    south: ['#c91a32', '#f0a224', '#1b47c4', '#e03628', '#7c209c', '#f7d24c'],
  };
  const pal = palettes[variant];

  const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 496);
  bgGrad.addColorStop(0, pal[1]);
  bgGrad.addColorStop(0.25, pal[0]);
  bgGrad.addColorStop(0.55, variant === 'south' ? pal[1] : pal[0]);
  bgGrad.addColorStop(0.82, pal[4]);
  bgGrad.addColorStop(1, '#0d1224');

  ctx.beginPath();
  ctx.arc(cx, cy, 494, 0, Math.PI * 2);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  for (let r = 88; r < 486; r += 20) {
    const segs = Math.floor((r * Math.PI * 2) / 22);
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2;
      const a1 = ((s + 1) / segs) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 16, a0, a1);
      ctx.arc(cx, cy, r, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = pal[(s + Math.floor(r / 20)) % pal.length];
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#110f0e';
      ctx.stroke();
    }
  }
  drawCentralSovereignMedallion(ctx, cx, cy, 74, variant);
  stampRoseEpigraphyOverlay(ctx, size, variant);

  const tex = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);

  loadOrthographicStainedGlassImage(url, ctx, size, size, tex, (targetCtx, w) => {
    stampRoseEpigraphyOverlay(targetCtx, w, variant);
  });

  return tex;
}

/**
 * NORTH TRANSEPT CLAIRE-VOIE (Pointed Lancets below the North Rose, c. 1250):
 */
function createNorthClaireVoieTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 576;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const count = 8;
  const lw = w / count;
  const kingNames = [
    'REX DAVID', 'SALOMON', 'ROBOAM', 'ABIA',
    'ASA', 'JOSAPHAT', 'LUDOVICUS REX', 'BLANCA REGINA',
  ];

  const drawOverlay = (targetCtx: CanvasRenderingContext2D, cw: number, ch: number) => {
    for (let i = 0; i < count; i++) {
      const lx = ((i + 0.5) / count) * cw;
      const sy = ch * 0.78;
      const isFrance = i % 2 === 0;
      targetCtx.save();
      targetCtx.beginPath();
      targetCtx.moveTo(lx - 15, sy - 14);
      targetCtx.lineTo(lx + 15, sy - 14);
      targetCtx.lineTo(lx + 15, sy + 2);
      targetCtx.quadraticCurveTo(lx, sy + 18, lx, sy + 18);
      targetCtx.quadraticCurveTo(lx, sy + 18, lx - 15, sy + 2);
      targetCtx.closePath();
      targetCtx.fillStyle = isFrance ? '#1438a6' : '#b8182e';
      targetCtx.fill();
      targetCtx.lineWidth = 1.6;
      targetCtx.strokeStyle = '#f5ca48';
      targetCtx.stroke();

      targetCtx.fillStyle = '#ffd858';
      [
        [lx - 6, sy - 5],
        [lx + 6, sy - 5],
        [lx, sy + 5],
      ].forEach(([gx, gy]) => {
        if (isFrance) {
          targetCtx.beginPath();
          targetCtx.ellipse(gx, gy, 2.2, 4.8, 0, 0, Math.PI * 2);
          targetCtx.fill();
          targetCtx.fillRect(gx - 4, gy - 1, 8, 1.8);
        } else {
          targetCtx.fillRect(gx - 3.5, gy - 3.5, 7, 7);
          targetCtx.fillRect(gx - 4, gy - 5.5, 2, 2);
          targetCtx.fillRect(gx - 1, gy - 5.5, 2, 2);
          targetCtx.fillRect(gx + 2, gy - 5.5, 2, 2);
        }
      });

      const boxW = cw * 0.105;
      const boxY = ch * 0.895;
      const boxH = ch * 0.052;
      targetCtx.fillStyle = 'rgba(18, 13, 10, 0.88)';
      targetCtx.fillRect(lx - boxW / 2, boxY, boxW, boxH);
      targetCtx.strokeStyle = '#f2c64c';
      targetCtx.lineWidth = 1.3;
      targetCtx.strokeRect(lx - boxW / 2, boxY, boxW, boxH);
      targetCtx.font = '700 9px "Cinzel", Georgia, serif';
      targetCtx.fillStyle = '#fff2be';
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';
      targetCtx.fillText(kingNames[i], lx, boxY + boxH * 0.52);
      targetCtx.restore();
    }
  };

  const url = '/src/assets/images/ortho_north_claire_voie_1796424694254.jpg';
  const preloaded = getCachedAtlasImage(url);
  if (preloaded) {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(preloaded, 0, 0, w, h);
    drawOverlay(ctx, w, h);
    return configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
  }

  ctx.fillStyle = '#0c101b';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < count; i++) {
    const x0 = i * lw;
    const cx = x0 + lw / 2;
    ctx.fillStyle = i % 2 === 0 ? '#1638a8' : '#b81d38';
    ctx.fillRect(x0 + 6, 12, lw - 12, h - 24);
    ctx.fillStyle = '#1b1612';
    ctx.fillRect(x0 + 8, h - 54, lw - 16, 32);
    ctx.strokeStyle = '#f2c955';
    ctx.strokeRect(x0 + 8, h - 54, lw - 16, 32);
    ctx.font = '700 11px "Cinzel", Georgia, serif';
    ctx.fillStyle = '#fff2be';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(kingNames[i], cx, h - 38);
  }

  const tex = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
  loadOrthographicStainedGlassImage(url, ctx, w, h, tex, drawOverlay);
  return tex;
}

/**
 * SOUTH TRANSEPT CLAIRE-VOIE (Pointed Lancets below the South Rose, 1260 / Alfred Gérente 1861):
 */
function createSouthClaireVoieTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 576;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const count = 8;
  const lw = w / count;
  const topInscriptions = [
    'S. PETRUS', 'S. PAULUS',
    'ISAIA · S. MATTHAEUS', 'HIEREMIAS · S. MARCUS', 'EZECHIEL · S. LUCAS', 'DANIEL · S. IOANNES',
    'S. ANDREAS', 'S. JACOBUS',
  ];
  const subInscriptions = [
    'PRINCEPS APOST.', 'DOCTOR GENTIUM',
    'PROPHETA · EVANG.', 'PROPHETA · EVANG.', 'PROPHETA · EVANG.', 'PROPHETA · EVANG.',
    'APOSTOLUS CHRISTI', 'APOSTOLUS CHRISTI',
  ];

  const drawOverlay = (targetCtx: CanvasRenderingContext2D, cw: number, ch: number) => {
    const lancetCenters = [83, 194, 320, 442, 560, 676, 830, 944].map((x) => (x / 1024) * cw);
    const prophetScrolls = [
      'CLAVES REGNI',
      'GLADIUS SPIRITUS',
      'ECCE VIRGO CONCIPIET',
      'VERBA HIEREMIAE',
      'VIDI VISIONEM DEI',
      'ASPICIEBAM IN VISU',
      'CRUX SANCTA',
      'PEREGRINUS DEI',
    ];
    const boxW = cw * 0.092;
    const boxY = ch * 0.886;
    const boxH = ch * 0.064;

    lancetCenters.forEach((lx, idx) => {
      const scrollW = cw * 0.084;
      const scrollY = ch * 0.56;
      targetCtx.fillStyle = 'rgba(24, 18, 12, 0.82)';
      targetCtx.fillRect(lx - scrollW / 2, scrollY, scrollW, 13);
      targetCtx.strokeStyle = '#f5ca48';
      targetCtx.lineWidth = 1.1;
      targetCtx.strokeRect(lx - scrollW / 2, scrollY, scrollW, 13);
      targetCtx.font = '700 6.5px "Cinzel", Georgia, serif';
      targetCtx.fillStyle = '#fff4c8';
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';
      targetCtx.fillText(prophetScrolls[idx], lx, scrollY + 6.5);

      targetCtx.fillStyle = '#1b140d';
      targetCtx.fillRect(lx - boxW / 2, boxY, boxW, boxH);
      targetCtx.strokeStyle = '#e5b842';
      targetCtx.lineWidth = 1.5;
      targetCtx.strokeRect(lx - boxW / 2, boxY, boxW, boxH);

      targetCtx.font = '700 8.5px "Cinzel", Georgia, serif';
      targetCtx.fillStyle = '#fff0be';
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';
      targetCtx.fillText(subInscriptions[idx], lx, boxY + boxH * 0.36);
      targetCtx.font = '600 7.5px "Cinzel", Georgia, serif';
      targetCtx.fillStyle = '#f2c44e';
      targetCtx.fillText('ECCLESIA PARISIENSIS', lx, boxY + boxH * 0.72);
    });
  };

  const url = '/src/assets/images/ortho_south_claire_voie_1796424696525.jpg';
  const preloaded = getCachedAtlasImage(url);
  if (preloaded) {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(preloaded, 0, 0, w, h);
    drawOverlay(ctx, w, h);
    return configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
  }

  ctx.fillStyle = '#0c101b';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < count; i++) {
    const x0 = i * lw;
    const cx = x0 + lw / 2;
    ctx.fillStyle = i % 2 === 0 ? '#1842b8' : '#b81d38';
    ctx.fillRect(x0 + 6, 12, lw - 12, h - 24);
    ctx.fillStyle = '#221810';
    ctx.fillRect(x0 + 8, h - 68, lw - 16, 48);
    ctx.strokeStyle = '#f5c84c';
    ctx.strokeRect(x0 + 8, h - 68, lw - 16, 48);
    ctx.font = '700 10px "Cinzel", Georgia, serif';
    ctx.fillStyle = '#fff2be';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(topInscriptions[i], cx, h - 52);
    ctx.fillStyle = '#f5c84c';
    ctx.fillText(subInscriptions[i], cx, h - 32);
  }

  const tex = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
  loadOrthographicStainedGlassImage(url, ctx, w, h, tex, drawOverlay);
  return tex;
}

/**
 * 19th-Century Figurative Choir & Apse Stained-Glass Window (Viollet-le-Duc, Steinheil, Gérente, 1855–1868):
 */
function createChoirFigurativeLancetTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 768;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const drawOverlay = (targetCtx: CanvasRenderingContext2D, cw: number, ch: number) => {
    drawCircularInscription(
      targetCtx,
      cw * 0.5,
      ch * 0.215,
      cw * 0.115,
      '+ SANCTUS · SANCTUS · SANCTUS · DOMINUS DEUS + ',
      8.0,
      '#fff3c2'
    );
  };

  const url = '/src/assets/images/ortho_choir_lancets_1796424662678.jpg';
  const preloaded = getCachedAtlasImage(url);
  if (preloaded) {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(preloaded, 0, 0, w, h);
    drawOverlay(ctx, w, h);
    return configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
  }

  ctx.fillStyle = '#0b1020';
  ctx.fillRect(0, 0, w, h);
  const lw = w / 3;
  ['S. DYONISIUS', 'MARIA VIRGO', 'S. LUDOVICUS'].forEach((label, idx) => {
    const x0 = idx * lw;
    ctx.fillStyle = idx === 1 ? '#b81b34' : '#163ba8';
    ctx.fillRect(x0 + 12, 180, lw - 24, h - 200);
    ctx.fillStyle = '#1f1710';
    ctx.fillRect(x0 + 20, h - 120, lw - 40, 64);
    ctx.strokeStyle = '#f5c84c';
    ctx.strokeRect(x0 + 20, h - 120, lw - 40, 64);
    ctx.font = '700 14px "Cinzel", Georgia, serif';
    ctx.fillStyle = '#fff2be';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x0 + lw / 2, h - 88);
  });

  const tex = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
  loadOrthographicStainedGlassImage(url, ctx, w, h, tex, drawOverlay);
  return tex;
}

/**
 * 1965–1966 Jacques Le Chevallier Non-Figurative Nave Clerestory Stained-Glass Window:
 */
function createNaveLeChevallierLancetTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 768;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const url = '/src/assets/images/ortho_nave_le_chevallier_1796424697663.jpg';
  const preloaded = getCachedAtlasImage(url);
  if (preloaded) {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(preloaded, 0, 0, w, h);
    return configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
  }

  ctx.fillStyle = '#0c1226';
  ctx.fillRect(0, 0, w, h);
  const pal = [
    '#1538a8',
    '#1e62d4',
    '#c91c35',
    '#f2b62c',
    '#1945ba',
    '#e03a28',
    '#187d68',
    '#6624a4',
    '#f7d452',
  ];

  const cellW = 32;
  const cellH = 38;
  for (let y = 160; y < h - 48; y += cellH) {
    for (let x = 24; x < w - 24; x += cellW) {
      const s = x * 13 + y * 29;
      ctx.fillStyle = pal[Math.floor(seededRand(s) * pal.length)];
      ctx.fillRect(x, y, cellW, cellH);
      ctx.strokeStyle = '#121010';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x, y, cellW, cellH);
    }
  }

  const tex = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
  loadOrthographicStainedGlassImage(url, ctx, w, h, tex);
  return tex;
}

/**
 * 512x512 Detailed Parisian Haussmannian Facade Texture
 */
function createHaussmannFacadeTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d5cab8';
  ctx.fillRect(0, 0, size, size);

  // Ashlar limestone joints
  for (let y = 0; y < size; y += 24) {
    ctx.fillStyle = 'rgba(110, 100, 86, 0.14)';
    ctx.fillRect(0, y, size, 1.5);
  }

  const floors = 5;
  const floorH = size / floors;
  for (let f = 0; f < floors; f++) {
    const y = f * floorH;
    // Molded stone stringcourse cornice
    ctx.fillStyle = '#b4a895';
    ctx.fillRect(0, y, size, 6);
    ctx.fillStyle = '#e7decb';
    ctx.fillRect(0, y + 6, size, 3);

    for (let w = 0; w < 6; w++) {
      const wx = 20 + w * 82;
      const wy = y + 18;
      const ww = 42;
      const wh = floorH - 30;

      if (f === floors - 1) {
        // Ground-floor Parisian shopfront / arched stone portal
        ctx.fillStyle = w % 3 === 0 ? '#2b3d35' : '#3d2f27';
        ctx.fillRect(wx - 6, wy - 4, ww + 12, wh + 14);
        ctx.fillStyle = '#d4b47c';
        ctx.fillRect(wx - 6, wy - 4, ww + 12, 6);
      } else {
        // Tall Haussmann French windows with cream mullions & shutters
        ctx.fillStyle = '#293342';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.strokeStyle = '#ece3d3';
        ctx.lineWidth = 3;
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.beginPath();
        ctx.moveTo(wx + ww / 2, wy);
        ctx.lineTo(wx + ww / 2, wy + wh);
        ctx.moveTo(wx, wy + wh * 0.45);
        ctx.lineTo(wx + ww, wy + wh * 0.45);
        ctx.stroke();

        // Decorative wrought-iron balcony railing on 2nd & 4th floors
        if (f === 1 || f === 3) {
          ctx.fillStyle = '#1e2127';
          ctx.fillRect(wx - 8, wy + wh - 16, ww + 16, 4);
          ctx.fillRect(wx - 8, wy + wh - 4, ww + 16, 4);
          for (let rx = wx - 6; rx <= wx + ww + 6; rx += 7) {
            ctx.fillRect(rx, wy + wh - 16, 2, 14);
          }
        }
      }
    }
  }
  return configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
}

/**
 * Tileable Rippling Water Normal Texture for the Seine River
 */
function createWaterNormalTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const hCan = document.createElement('canvas');
  hCan.width = size;
  hCan.height = size;
  const ctx = hCan.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const wave =
        Math.sin(u * 4 + v * 2) * 0.35 +
        Math.cos(u * 7 - v * 5) * 0.25 +
        Math.sin(v * 9 + u * 3) * 0.2 +
        Math.cos(u * 12 + v * 11) * 0.1;
      const val = Math.round((wave * 0.5 + 0.5) * 255);
      const idx = (y * size + x) * 4;
      img.data[idx] = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const nCan = document.createElement('canvas');
  nCan.width = size;
  nCan.height = size;
  const nCtx = nCan.getContext('2d')!;
  const nImg = nCtx.createImageData(size, size);

  const sample = (px: number, py: number) => {
    const wx = ((px % size) + size) % size;
    const wy = ((py % size) + size) % size;
    return img.data[(wy * size + wx) * 4] / 255;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dX = (sample(x + 1, y) - sample(x - 1, y)) * 2.2;
      const dY = (sample(x, y + 1) - sample(x, y - 1)) * 2.2;
      const inv = 1 / Math.hypot(dX, dY, 1);
      const idx = (y * size + x) * 4;
      nImg.data[idx] = Math.round((-dX * inv * 0.5 + 0.5) * 255);
      nImg.data[idx + 1] = Math.round((-dY * inv * 0.5 + 0.5) * 255);
      nImg.data[idx + 2] = Math.round((inv * 0.5 + 0.5) * 255);
      nImg.data[idx + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);

  return configureTexture(new THREE.CanvasTexture(nCan), anisotropy, false, 14, 42);
}

function createRoseLightPoolTexture(colors: [string, string, string]): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 122);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.42, colors[1]);
  g.addColorStop(0.75, colors[2]);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMaterialLibrary(anisotropy: number): MaterialLibrary {
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const extStone = createLimestonePBRSet(222, 210, 189, 26, 1.0, anisotropy, 2, 2);
  trackTex(extStone.map);
  trackTex(extStone.normalMap);
  trackTex(extStone.roughnessMap);

  const carvedStone = createLimestonePBRSet(192, 179, 158, 30, 1.25, anisotropy, 2, 2);
  trackTex(carvedStone.map);
  trackTex(carvedStone.normalMap);
  trackTex(carvedStone.roughnessMap);

  const restoredInteriorStone = createLimestonePBRSet(236, 227, 209, 16, 0.25, anisotropy, 2, 2);
  trackTex(restoredInteriorStone.map);
  trackTex(restoredInteriorStone.normalMap);
  trackTex(restoredInteriorStone.roughnessMap);

  const interiorLimestoneCapitalsUrl =
    '/src/assets/images/atlas_interior_limestone_capitals_1796463304689.jpg';
  const blendInteriorAshlarPhoto = (img: HTMLImageElement) => {
    const mapCan = restoredInteriorStone.map.image as HTMLCanvasElement;
    const ctx = mapCan.getContext('2d');
    if (ctx) {
      const sx = Math.round(0.042 * img.naturalWidth);
      const sy = Math.round(0.032 * img.naturalHeight);
      const sw = Math.round(0.935 * img.naturalWidth);
      const sh = Math.round(0.492 * img.naturalHeight);
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, mapCan.width, mapCan.height);
      ctx.restore();
      restoredInteriorStone.map.wrapS = THREE.MirroredRepeatWrapping;
      restoredInteriorStone.map.wrapT = THREE.MirroredRepeatWrapping;
      restoredInteriorStone.map.needsUpdate = true;
    }
  };
  const preloadedIntAshlar = getCachedAtlasImage(interiorLimestoneCapitalsUrl);
  if (preloadedIntAshlar) {
    blendInteriorAshlarPhoto(preloadedIntAshlar);
    restoredInteriorStone.normalMap = trackTex(
      heightCanvasToNormalTexture(
        restoredInteriorStone.map.image as HTMLCanvasElement,
        1.65,
        anisotropy,
        2,
        2
      )
    );
    restoredInteriorStone.normalMap.wrapS = THREE.MirroredRepeatWrapping;
    restoredInteriorStone.normalMap.wrapT = THREE.MirroredRepeatWrapping;
  } else {
    loadCachedAtlasImage(interiorLimestoneCapitalsUrl, blendInteriorAshlarPhoto);
  }

  const biscornette = createBiscornetteDoorPBRSet(anisotropy);
  trackTex(biscornette.map);
  trackTex(biscornette.normalMap);
  trackTex(biscornette.roughnessMap);
  trackTex(biscornette.metalnessMap);

  const tympanumLastJudgment = createSculpturalReliefPBRSet(
    '/src/assets/images/ortho_tympanum_last_judgment_1796425758231.jpg',
    [0.04, 0.04, 0.92, 0.88],
    'last-judgment',
    anisotropy
  );
  trackTex(tympanumLastJudgment.map);
  trackTex(tympanumLastJudgment.normalMap);

  const tympanumVirgin = createSculpturalReliefPBRSet(
    '/src/assets/images/ortho_tympanum_virgin_st_anne_1796425761201.jpg',
    [0.02, 0.03, 0.45, 0.58],
    'virgin',
    anisotropy
  );
  trackTex(tympanumVirgin.map);
  trackTex(tympanumVirgin.normalMap);

  const tympanumStAnne = createSculpturalReliefPBRSet(
    '/src/assets/images/ortho_tympanum_virgin_st_anne_1796425761201.jpg',
    [0.52, 0.02, 0.46, 0.54],
    'st-anne',
    anisotropy
  );
  trackTex(tympanumStAnne.map);
  trackTex(tympanumStAnne.normalMap);

  const clotureRelief = createSculpturalReliefPBRSet(
    '/src/assets/images/statue_galerie_des_rois_cloture_1796425765353.jpg',
    [0.51, 0.14, 0.48, 0.84],
    'cloture',
    anisotropy
  );
  trackTex(clotureRelief.map);
  trackTex(clotureRelief.normalMap);

  const glassLeadNormalTex = trackTex(createStainedGlassLeadNormalTexture(anisotropy));

  const leadSet = createLeadRoofPBRSet(anisotropy);
  trackTex(leadSet.map);
  trackTex(leadSet.normalMap);
  trackTex(leadSet.roughnessMap);

  const copperSet = createCopperPatinaTexture(anisotropy);
  trackTex(copperSet.map);
  trackTex(copperSet.roughnessMap);

  const marbleSet = createMarbleFloorPBRSet(anisotropy);
  trackTex(marbleSet.map);
  trackTex(marbleSet.normalMap);
  trackTex(marbleSet.roughnessMap);

  const parvisSet = createParvisPBRSet(anisotropy);
  trackTex(parvisSet.map);
  trackTex(parvisSet.normalMap);
  trackTex(parvisSet.roughnessMap);

  const barkSet = createTreeBarkPBRSet(anisotropy);
  trackTex(barkSet.map);
  trackTex(barkSet.normalMap);

  const grassSet = createGrassPBRSet(anisotropy);
  trackTex(grassSet.map);
  trackTex(grassSet.normalMap);

  const gravelTex = trackTex(createGravelTexture(anisotropy));
  const hedgeTex = trackTex(createHedgeTexture(anisotropy));
  const willowTex = trackTex(createWillowFrondTexture(anisotropy));

  const leafTextures = [
    trackTex(createLeafClusterTexture(['#5f8c3f', '#446d30', '#2b4a21'], anisotropy)),
    trackTex(createLeafClusterTexture(['#6f9946', '#4e7835', '#325224'], anisotropy)),
    trackTex(createLeafClusterTexture(['#547e3c', '#3c622c', '#26421d'], anisotropy)),
  ];

  const westRoseTex = trackTex(createRoseWindowTexture('west', anisotropy));
  const northRoseTex = trackTex(createRoseWindowTexture('north', anisotropy));
  const southRoseTex = trackTex(createRoseWindowTexture('south', anisotropy));
  const northClaireVoieTex = trackTex(createNorthClaireVoieTexture(anisotropy));
  const southClaireVoieTex = trackTex(createSouthClaireVoieTexture(anisotropy));
  const lancetTex = trackTex(createNaveLeChevallierLancetTexture(anisotropy));
  const choirLancetTex = trackTex(createChoirFigurativeLancetTexture(anisotropy));
  const parisFacadeTex = trackTex(createHaussmannFacadeTexture(anisotropy));
  const waterNormalTex = trackTex(createWaterNormalTexture(anisotropy));

  const northPoolTex = trackTex(
    createRoseLightPoolTexture([
      'rgba(100, 155, 255, 0.34)',
      'rgba(128, 76, 232, 0.18)',
      'rgba(220, 62, 108, 0.08)',
    ])
  );
  const southPoolTex = trackTex(
    createRoseLightPoolTexture([
      'rgba(255, 178, 72, 0.36)',
      'rgba(235, 62, 82, 0.2)',
      'rgba(78, 124, 245, 0.09)',
    ])
  );

  const stoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: extStone.map,
      normalMap: extStone.normalMap,
      normalScale: new THREE.Vector2(0.48, 0.48),
      roughnessMap: extStone.roughnessMap,
      roughness: 1.0,
      metalness: 0.02,
    })
  );

  const stoneDetailMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: carvedStone.map,
      normalMap: carvedStone.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: carvedStone.roughnessMap,
      roughness: 1.0,
      metalness: 0.03,
    })
  );

  const traceryStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: carvedStone.map,
      normalMap: carvedStone.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      color: 0x3b352e,
      roughness: 0.88,
      metalness: 0.08,
    })
  );

  const interiorStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: restoredInteriorStone.map,
      normalMap: restoredInteriorStone.normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: restoredInteriorStone.roughnessMap,
      roughness: 0.94,
      metalness: 0.02,
    })
  );

  const vaultMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: restoredInteriorStone.map,
      color: 0xeee6d6,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.BackSide,
    })
  );

  const tympanumMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: tympanumLastJudgment.map,
      normalMap: tympanumLastJudgment.normalMap,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughness: 0.84,
      metalness: 0.04,
    })
  );

  const tympanumVirginMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: tympanumVirgin.map,
      normalMap: tympanumVirgin.normalMap,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughness: 0.84,
      metalness: 0.04,
    })
  );

  const tympanumStAnneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: tympanumStAnne.map,
      normalMap: tympanumStAnne.normalMap,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughness: 0.84,
      metalness: 0.04,
    })
  );

  const clotureChoeurMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: clotureRelief.map,
      normalMap: clotureRelief.normalMap,
      normalScale: new THREE.Vector2(1.5, 1.5),
      roughness: 0.65,
      metalness: 0.18,
    })
  );

  const portalDoorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: biscornette.map,
      normalMap: biscornette.normalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughnessMap: biscornette.roughnessMap,
      roughness: 1.0,
      metalnessMap: biscornette.metalnessMap,
      metalness: 0.9,
    })
  );

  const leadMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: leadSet.map,
      normalMap: leadSet.normalMap,
      normalScale: leadSet.hasPhotoBlend
        ? new THREE.Vector2(1.25, 1.25)
        : new THREE.Vector2(0.52, 0.52),
      roughnessMap: leadSet.roughnessMap,
      roughness: 0.88,
      metalness: 0.54,
    })
  );

  const spireLeadMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: leadSet.map,
      normalMap: leadSet.normalMap,
      normalScale: new THREE.Vector2(0.52, 0.52),
      color: 0x6f7d8b,
      roughness: 0.5,
      metalness: 0.5,
    })
  );

  const copperPatinaMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: copperSet.map,
      roughnessMap: copperSet.roughnessMap,
      roughness: 0.9,
      metalness: 0.56,
    })
  );

  const goldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf0c864,
      roughness: 0.18,
      metalness: 0.96,
      clearcoat: 0.55,
      emissive: 0x3b2600,
      emissiveIntensity: 0.28,
    })
  );

  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b311d,
      roughness: 0.72,
      metalness: 0.06,
    })
  );

  const bronzeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7c5a37,
      roughness: 0.3,
      metalness: 0.86,
    })
  );

  const louverMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b342d,
      roughness: 0.86,
      metalness: 0.14,
    })
  );

  const altarMarbleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf6f1e8,
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.4,
    })
  );

  const redMarbleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x6b2320,
      roughness: 0.26,
      metalness: 0.06,
      clearcoat: 0.45,
    })
  );

  const organPipeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbe0e6,
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.35,
    })
  );

  const candleGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffebc0,
      emissive: 0xffb347,
      emissiveIntensity: 2.4,
      roughness: 0.35,
    })
  );

  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: marbleSet.map,
      normalMap: marbleSet.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: marbleSet.roughnessMap,
      roughness: 0.95,
      metalness: 0.08,
    })
  );

  const parvisMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: parvisSet.map,
      normalMap: parvisSet.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: parvisSet.roughnessMap,
      roughness: 1.0,
      metalness: 0.02,
    })
  );

  const westRoseMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: westRoseTex,
      normalMap: glassLeadNormalTex,
      normalScale: new THREE.Vector2(0.35, 0.35),
      emissive: 0xffffff,
      emissiveMap: westRoseTex,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      side: THREE.DoubleSide,
    })
  );

  const northRoseMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: northRoseTex,
      normalMap: glassLeadNormalTex,
      normalScale: new THREE.Vector2(0.35, 0.35),
      emissive: 0xffffff,
      emissiveMap: northRoseTex,
      emissiveIntensity: 0.92,
      roughness: 0.18,
      side: THREE.DoubleSide,
    })
  );

  const southRoseMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: southRoseTex,
      normalMap: glassLeadNormalTex,
      normalScale: new THREE.Vector2(0.35, 0.35),
      emissive: 0xffffff,
      emissiveMap: southRoseTex,
      emissiveIntensity: 0.92,
      roughness: 0.18,
      side: THREE.DoubleSide,
    })
  );

  const northClaireVoieMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: northClaireVoieTex,
      normalMap: glassLeadNormalTex,
      normalScale: new THREE.Vector2(0.32, 0.32),
      emissive: 0xffffff,
      emissiveMap: northClaireVoieTex,
      emissiveIntensity: 0.88,
      roughness: 0.2,
      side: THREE.DoubleSide,
    })
  );

  const southClaireVoieMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: southClaireVoieTex,
      normalMap: glassLeadNormalTex,
      normalScale: new THREE.Vector2(0.32, 0.32),
      emissive: 0xffffff,
      emissiveMap: southClaireVoieTex,
      emissiveIntensity: 0.88,
      roughness: 0.2,
      side: THREE.DoubleSide,
    })
  );

  const lancetMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: lancetTex,
      normalMap: glassLeadNormalTex,
      normalScale: new THREE.Vector2(0.3, 0.3),
      emissive: 0xffffff,
      emissiveMap: lancetTex,
      emissiveIntensity: 0.68,
      roughness: 0.22,
      side: THREE.DoubleSide,
    })
  );

  const choirLancetMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: choirLancetTex,
      normalMap: glassLeadNormalTex,
      normalScale: new THREE.Vector2(0.3, 0.3),
      emissive: 0xffffff,
      emissiveMap: choirLancetTex,
      emissiveIntensity: 0.72,
      roughness: 0.22,
      side: THREE.DoubleSide,
    })
  );

  const parisFacadeMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: parisFacadeTex,
      roughness: 0.84,
      metalness: 0.04,
    })
  );

  const parisRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x45505e,
      roughness: 0.56,
      metalness: 0.3,
    })
  );

  const roseLightPoolNorthMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: northPoolTex,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );

  const roseLightPoolSouthMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: southPoolTex,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );

  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: barkSet.map,
      normalMap: barkSet.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.92,
      metalness: 0.02,
    })
  );

  const leafMats = leafTextures.map((tex) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        alphaTest: 0.48,
        side: THREE.DoubleSide,
        roughness: 0.78,
        metalness: 0.02,
      })
    )
  );

  const willowMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: willowTex,
      alphaTest: 0.44,
      side: THREE.DoubleSide,
      roughness: 0.8,
      metalness: 0.02,
    })
  );

  const grassMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: grassSet.map,
      normalMap: grassSet.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.94,
      metalness: 0.0,
    })
  );

  const gravelMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: gravelTex,
      roughness: 0.95,
      metalness: 0.0,
    })
  );

  const hedgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: hedgeTex,
      roughness: 0.88,
      metalness: 0.02,
    })
  );

  const trumeauAtlasUrl = '/src/assets/images/atlas_trumeau_statues_1796451127888.jpg';
  const buttressJambAtlasUrl = '/src/assets/images/atlas_buttress_jamb_statues_1796451132171.jpg';
  const viergeParisAtlasUrl = '/src/assets/images/atlas_vierge_de_paris_jeanne_1796451137535.jpg';
  const kingsJudahAtlasUrl = '/src/assets/images/atlas_kings_of_judah_1796451139799.jpg';
  const pietaCoustouAtlasUrl = '/src/assets/images/atlas_pieta_coustou_kings_1796451142529.jpg';
  const spireCopperAtlasUrl = '/src/assets/images/atlas_spire_copper_statues_1796451145296.jpg';

  const statueMats: Record<StatueMaterialKey, THREE.MeshStandardMaterial> = {
    beauDieu: createStatueReliefMaterial(
      trumeauAtlasUrl,
      [0.01, 0.02, 0.23, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    viergeTrumeau: createStatueReliefMaterial(
      trumeauAtlasUrl,
      [0.26, 0.02, 0.23, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    saintMarcel: createStatueReliefMaterial(
      trumeauAtlasUrl,
      [0.51, 0.02, 0.23, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    saintDenis: createStatueReliefMaterial(
      trumeauAtlasUrl,
      [0.76, 0.02, 0.23, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    ecclesia: createStatueReliefMaterial(
      buttressJambAtlasUrl,
      [0.02, 0.02, 0.23, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    synagoga: createStatueReliefMaterial(
      buttressJambAtlasUrl,
      [0.27, 0.02, 0.23, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    sainteGenevieve: createStatueReliefMaterial(
      buttressJambAtlasUrl,
      [0.51, 0.02, 0.23, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    saintPierre: createStatueReliefMaterial(
      buttressJambAtlasUrl,
      [0.75, 0.02, 0.23, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    viergeDeParis: createStatueReliefMaterial(
      viergeParisAtlasUrl,
      [0.02, 0.02, 0.3, 0.96],
      'marble',
      anisotropy,
      trackTex,
      trackMat,
      [384, 512]
    ),
    angeCeroferaire: createStatueReliefMaterial(
      viergeParisAtlasUrl,
      [0.34, 0.02, 0.32, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    jeanneDArc: createStatueReliefMaterial(
      viergeParisAtlasUrl,
      [0.68, 0.02, 0.3, 0.96],
      'marble',
      anisotropy,
      trackTex,
      trackMat
    ),
    kingDavid: createStatueReliefMaterial(
      kingsJudahAtlasUrl,
      [0.02, 0.02, 0.23, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    kingSalomon: createStatueReliefMaterial(
      kingsJudahAtlasUrl,
      [0.27, 0.02, 0.23, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    kingEzechias: createStatueReliefMaterial(
      kingsJudahAtlasUrl,
      [0.51, 0.02, 0.23, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    kingJosaphat: createStatueReliefMaterial(
      kingsJudahAtlasUrl,
      [0.76, 0.02, 0.23, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    pietaCoustou: createStatueReliefMaterial(
      pietaCoustouAtlasUrl,
      [0.01, 0.04, 0.35, 0.94],
      'marble',
      anisotropy,
      trackTex,
      trackMat,
      [512, 512]
    ),
    louisXIII: createStatueReliefMaterial(
      pietaCoustouAtlasUrl,
      [0.37, 0.04, 0.29, 0.94],
      'marble',
      anisotropy,
      trackTex,
      trackMat,
      [384, 512]
    ),
    louisXIV: createStatueReliefMaterial(
      pietaCoustouAtlasUrl,
      [0.68, 0.04, 0.31, 0.94],
      'marble',
      anisotropy,
      trackTex,
      trackMat,
      [384, 512]
    ),
    thomasSpire: createStatueReliefMaterial(
      spireCopperAtlasUrl,
      [0.01, 0.02, 0.24, 0.96],
      'copper',
      anisotropy,
      trackTex,
      trackMat
    ),
    copperApostle: createStatueReliefMaterial(
      spireCopperAtlasUrl,
      [0.26, 0.02, 0.23, 0.96],
      'copper',
      anisotropy,
      trackTex,
      trackMat
    ),
    leStryge: createStatueReliefMaterial(
      spireCopperAtlasUrl,
      [0.5, 0.02, 0.24, 0.96],
      'limestone',
      anisotropy,
      trackTex,
      trackMat
    ),
    wingedLion: createStatueReliefMaterial(
      spireCopperAtlasUrl,
      [0.74, 0.02, 0.25, 0.96],
      'copper',
      anisotropy,
      trackTex,
      trackMat
    ),
  };

  // Dedicated 180-deg rear studio photographs for all freestanding 360-visible Notre-Dame statues
  const spireBackAtlasUrl = '/src/assets/images/notredame_spire_back_1796563123353.jpg';
  const choirBackAtlasUrl = '/src/assets/images/notredame_choir_back_1796563124627.jpg';
  const kingsBackAtlasUrl = '/src/assets/images/notredame_kings_back_1796563160904.jpg';

  attachSculptureBackAtlas(statueMats.viergeDeParis, choirBackAtlasUrl, [0.002, 0.042, 0.264, 0.956], 'marble', [384, 512], 'dark');
  attachSculptureBackAtlas(statueMats.angeCeroferaire, choirBackAtlasUrl, [0.276, 0.076, 0.224, 0.922], 'limestone', [256, 512], 'dark');
  attachSculptureBackAtlas(statueMats.jeanneDArc, choirBackAtlasUrl, [0.510, 0.032, 0.171, 0.967], 'marble', [256, 512], 'dark');
  attachSculptureBackAtlas(statueMats.pietaCoustou, choirBackAtlasUrl, [0.692, 0.079, 0.308, 0.912], 'marble', [512, 512], 'dark');

  attachSculptureBackAtlas(statueMats.louisXIII, kingsBackAtlasUrl, [0.002, 0.034, 0.243, 0.964], 'marble', [384, 512], 'dark');
  attachSculptureBackAtlas(statueMats.louisXIV, kingsBackAtlasUrl, [0.255, 0.039, 0.239, 0.959], 'marble', [384, 512], 'dark');
  attachSculptureBackAtlas(statueMats.saintDenis, kingsBackAtlasUrl, [0.505, 0.034, 0.239, 0.964], 'limestone', [256, 512], 'dark');

  attachSculptureBackAtlas(statueMats.thomasSpire, spireBackAtlasUrl, [0.034, 0.084, 0.225, 0.870], 'copper', [256, 512], 'dark');
  attachSculptureBackAtlas(statueMats.copperApostle, spireBackAtlasUrl, [0.270, 0.081, 0.225, 0.873], 'copper', [256, 512], 'dark');
  attachSculptureBackAtlas(statueMats.leStryge, spireBackAtlasUrl, [0.505, 0.110, 0.225, 0.844], 'limestone', [256, 512], 'dark');
  attachSculptureBackAtlas(statueMats.wingedLion, spireBackAtlasUrl, [0.741, 0.157, 0.259, 0.797], 'copper', [256, 512], 'dark');

  // Exterior Wall Sculptural & Architectural Relief Materials
  const transeptTympanumsAtlasUrl =
    '/src/assets/images/atlas_transept_tympanums_porte_rouge_1796452490278.jpg';
  const northChoirReliefsAtlasUrl =
    '/src/assets/images/atlas_north_choir_bas_reliefs_soubassement_1796452494946.jpg';
  const gablesTraceryAtlasUrl =
    '/src/assets/images/atlas_gothic_gables_blind_tracery_1796452499199.jpg';
  const balustradesFriezesAtlasUrl =
    '/src/assets/images/atlas_balustrades_friezes_masonry_1796452498820.jpg';

  // Blend authentic photographic Parisian Lutetian Limestone ashlar masonry into extStone
  loadCachedAtlasImage(balustradesFriezesAtlasUrl, (img) => {
    const mapCan = extStone.map.image as HTMLCanvasElement;
    const ctx = mapCan.getContext('2d');
    if (ctx) {
      const sx = 0;
      const sy = Math.round(0.685 * img.naturalHeight);
      const sw = img.naturalWidth;
      const sh = Math.round(0.305 * img.naturalHeight);
      ctx.save();
      ctx.globalAlpha = 0.62;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, mapCan.width, mapCan.height);
      ctx.restore();
      extStone.map.wrapS = THREE.MirroredRepeatWrapping;
      extStone.map.wrapT = THREE.MirroredRepeatWrapping;
      extStone.map.needsUpdate = true;
    }
  });

  const tympanumStEtienneMat = createExteriorArchitecturalReliefMaterial(
    transeptTympanumsAtlasUrl,
    [0.01, 0.03, 0.31, 0.89],
    { width: 512, height: 512, normalStrength: 2.9 },
    anisotropy,
    trackTex,
    trackMat
  );

  const tympanumCloitreMat = createExteriorArchitecturalReliefMaterial(
    transeptTympanumsAtlasUrl,
    [0.34, 0.03, 0.32, 0.89],
    { width: 512, height: 512, normalStrength: 2.9 },
    anisotropy,
    trackTex,
    trackMat
  );

  const porteRougeMat = createExteriorArchitecturalReliefMaterial(
    transeptTympanumsAtlasUrl,
    [0.67, 0.03, 0.32, 0.89],
    { width: 512, height: 640, normalStrength: 2.9 },
    anisotropy,
    trackTex,
    trackMat
  );

  const northChoirReliefsMat = createExteriorArchitecturalReliefMaterial(
    northChoirReliefsAtlasUrl,
    [0.01, 0.02, 0.98, 0.49],
    { width: 1024, height: 384, normalStrength: 3.0 },
    anisotropy,
    trackTex,
    trackMat
  );

  const portalSoubassementMat = createExteriorArchitecturalReliefMaterial(
    northChoirReliefsAtlasUrl,
    [0.02, 0.54, 0.47, 0.44],
    { width: 512, height: 384, normalStrength: 2.9 },
    anisotropy,
    trackTex,
    trackMat
  );

  const studentSoubassementMat = createExteriorArchitecturalReliefMaterial(
    northChoirReliefsAtlasUrl,
    [0.51, 0.54, 0.47, 0.44],
    { width: 512, height: 384, normalStrength: 2.9 },
    anisotropy,
    trackTex,
    trackMat
  );

  const gothicGableMat = createExteriorArchitecturalReliefMaterial(
    gablesTraceryAtlasUrl,
    [0.02, 0.05, 0.3, 0.8],
    {
      width: 512,
      height: 512,
      keyOutDarkHoles: true,
      borderKeyOnly: true,
      normalStrength: 2.9,
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const blindArcadeMat = createExteriorArchitecturalReliefMaterial(
    gablesTraceryAtlasUrl,
    [0.368, 0.238, 0.268, 0.602],
    { width: 512, height: 512, tileable: true, normalStrength: 2.9 },
    anisotropy,
    trackTex,
    trackMat
  );

  const transeptGableMat = createExteriorArchitecturalReliefMaterial(
    gablesTraceryAtlasUrl,
    [0.67, 0.03, 0.31, 0.84],
    {
      width: 512,
      height: 512,
      keyOutDarkHoles: true,
      borderKeyOnly: true,
      normalStrength: 2.9,
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const balustradeQuatrefoilMat = createExteriorArchitecturalReliefMaterial(
    balustradesFriezesAtlasUrl,
    [0.0, 0.024, 1.0, 0.292],
    {
      width: 1024,
      height: 256,
      repeatX: 3,
      repeatY: 1,
      keyOutDarkHoles: true,
      normalStrength: 2.8,
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const foliateFriezeMat = createExteriorArchitecturalReliefMaterial(
    balustradesFriezesAtlasUrl,
    [0.0, 0.35, 1.0, 0.304],
    {
      width: 1024,
      height: 256,
      repeatX: 4,
      repeatY: 1,
      normalStrength: 3.0,
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Procedural PBR Viollet-le-Duc Repoussé Lead Spire Tracery, Dormers, Cresting & Scalloped Shingles
  const makeSpireLeadPBR = (
    variant: 'drum' | 'arcade' | 'shingles' | 'crest' | 'gold',
    w = 512,
    h = 512
  ): THREE.MeshStandardMaterial => {
    const colCan = document.createElement('canvas');
    colCan.width = w;
    colCan.height = h;
    const ctx = colCan.getContext('2d')!;
    const hCan = document.createElement('canvas');
    hCan.width = w;
    hCan.height = h;
    const hCtx = hCan.getContext('2d')!;

    if (variant === 'gold') {
      ctx.fillStyle = '#d4a644';
      ctx.fillRect(0, 0, w, h);
      hCtx.fillStyle = '#929292';
      hCtx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = '#4e5b68';
      ctx.fillRect(0, 0, w, h);
      hCtx.fillStyle = '#6c6c6c';
      hCtx.fillRect(0, 0, w, h);
    }

    for (let i = 0; i < 900; i++) {
      const px = seededRand(i * 3.7) * w;
      const py = seededRand(i * 6.9) * h;
      const rad = 2 + seededRand(i * 2.3) * 8;
      ctx.fillStyle =
        variant === 'gold'
          ? 'rgba(255,232,165,0.12)'
          : seededRand(i * 9.1) > 0.5
            ? 'rgba(148,164,178,0.08)'
            : 'rgba(24,30,38,0.1)';
      ctx.fillRect(px, py, rad, rad);
    }

    if (variant === 'shingles') {
      const cols = 8;
      const rows = 14;
      const cw = w / cols;
      const ch = h / rows;
      for (let r = -1; r <= rows; r++) {
        const offsetX = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols + 1; c++) {
          const cx = c * cw + offsetX;
          const cy = r * ch;
          ctx.fillStyle = r % 2 === 0 ? '#556370' : '#4a5764';
          ctx.beginPath();
          ctx.moveTo(cx, cy + ch * 0.15);
          ctx.lineTo(cx + cw * 0.5, cy);
          ctx.lineTo(cx + cw, cy + ch * 0.15);
          ctx.lineTo(cx + cw * 0.5, cy + ch);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(18,22,28,0.68)';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          hCtx.fillStyle = '#a8a8a8';
          hCtx.beginPath();
          hCtx.moveTo(cx, cy + ch * 0.15);
          hCtx.lineTo(cx + cw * 0.5, cy);
          hCtx.lineTo(cx + cw, cy + ch * 0.15);
          hCtx.lineTo(cx + cw * 0.5, cy + ch);
          hCtx.closePath();
          hCtx.fill();
          hCtx.strokeStyle = '#383838';
          hCtx.lineWidth = 2.5;
          hCtx.stroke();
        }
      }
    } else if (variant === 'arcade' || variant === 'drum') {
      const bays = variant === 'arcade' ? 2 : 3;
      const bw = w / bays;
      // Dark shadowed recessed belfry openings framed by sculpted lead tracery & quatrefoils
      for (let b = 0; b < bays; b++) {
        const bx = b * bw;
        ctx.fillStyle = '#242b33';
        hCtx.fillStyle = '#2c2c2c';
        const mx = bx + bw * 0.5;
        const topY = h * 0.12;
        const botY = h * 0.92;
        [ctx, hCtx].forEach((c2d) => {
          c2d.beginPath();
          c2d.moveTo(bx + bw * 0.16, botY);
          c2d.lineTo(bx + bw * 0.16, h * 0.42);
          c2d.quadraticCurveTo(bx + bw * 0.18, h * 0.18, mx, topY);
          c2d.quadraticCurveTo(bx + bw * 0.82, h * 0.18, bx + bw * 0.84, h * 0.42);
          c2d.lineTo(bx + bw * 0.84, botY);
          c2d.closePath();
          c2d.fill();
        });
        // Tracery mullion & arch mold
        ctx.strokeStyle = '#6f7e8c';
        ctx.lineWidth = 6;
        hCtx.strokeStyle = '#dcdcdc';
        hCtx.lineWidth = 6;
        [ctx, hCtx].forEach((c2d) => {
          c2d.stroke();
          c2d.beginPath();
          c2d.moveTo(mx, h * 0.25);
          c2d.lineTo(mx, botY);
          c2d.stroke();
          c2d.beginPath();
          c2d.arc(mx, h * 0.26, bw * 0.14, 0, Math.PI * 2);
          c2d.stroke();
        });
      }
    }

    const mapTex = configureTexture(new THREE.CanvasTexture(colCan), anisotropy, true, 1, 1);
    const normalTex = heightCanvasToNormalTexture(hCan, 2.2, anisotropy, 1, 1);
    trackTex(mapTex);
    trackTex(normalTex);

    return trackMat(
      new THREE.MeshStandardMaterial({
        map: mapTex,
        normalMap: normalTex,
        normalScale: new THREE.Vector2(1.25, 1.25),
        metalness: variant === 'gold' ? 0.88 : 0.52,
        roughness: variant === 'gold' ? 0.24 : 0.46,
      })
    );
  };

  const roofCrestingMat = makeSpireLeadPBR('crest', 256, 256);
  const roofLucarneMat = makeSpireLeadPBR('drum', 256, 384);
  const croixChevetMat = makeSpireLeadPBR('gold', 256, 256);
  const coqDore2024Mat = makeSpireLeadPBR('gold', 256, 256);

  const spireBaseDrumMat = makeSpireLeadPBR('drum', 512, 512);
  const spireStage1Mat = makeSpireLeadPBR('arcade', 512, 768);
  const spireDrumStage2Mat = makeSpireLeadPBR('arcade', 512, 512);
  const spireShinglesMat = makeSpireLeadPBR('shingles', 384, 512);

  // High-Fidelity Sanctuary, 2024 Bardet High Altar, 1723 Baroque Vœu de Louis XIII,
  // Couturier Croix Glorieuse, Carved Oak Choir Stalls & Wrought-Iron Sanctuary Grilles
  const bardetAltarAtlasUrl =
    '/src/assets/images/atlas_altar_bardet_liturgical_1796461874402.jpg';
  const baroqueAltarCrossAtlasUrl =
    '/src/assets/images/atlas_baroque_altar_glory_cross_1796461878262.jpg';
  const choirStallsGrillesAtlasUrl =
    '/src/assets/images/atlas_choir_stalls_sanctuary_grilles_1796461878514.jpg';

  const bardetBronzeMat = createExteriorArchitecturalReliefMaterial(
    bardetAltarAtlasUrl,
    [0.278, 0.515, 0.088, 0.245],
    {
      width: 512,
      height: 512,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 2.2,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  bardetBronzeMat.metalness = 0.84;
  bardetBronzeMat.roughness = 0.34;
  bardetBronzeMat.normalScale.set(1.1, 1.1);

  const bardetClothMat = createExteriorArchitecturalReliefMaterial(
    bardetAltarAtlasUrl,
    [0.048, 0.378, 0.398, 0.052],
    {
      width: 512,
      height: 128,
      normalStrength: 1.4,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  bardetClothMat.roughness = 0.88;
  bardetClothMat.metalness = 0.0;
  bardetClothMat.normalScale.set(0.65, 0.65);

  const bardetCrucifixMat = createExteriorArchitecturalReliefMaterial(
    bardetAltarAtlasUrl,
    [0.876, 0.442, 0.094, 0.374],
    {
      width: 384,
      height: 768,
      keyOutDarkHoles: true,
      borderKeyOnly: false,
      normalStrength: 3.1,
      displacementScale: 0.05,
      darkBgLumMax: 0.11,
      darkBgChromaLumMax: 0.18,
      darkBgChromaMax: 0.055,
      edgeFringeLumMax: 0.22,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  bardetCrucifixMat.metalness = 0.86;
  bardetCrucifixMat.roughness = 0.28;

  const bardetCrestMat = createExteriorArchitecturalReliefMaterial(
    bardetAltarAtlasUrl,
    [0.674, 0.506, 0.042, 0.078],
    {
      width: 256,
      height: 256,
      normalStrength: 3.0,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  bardetCrestMat.metalness = 0.88;
  bardetCrestMat.roughness = 0.26;

  const baroqueAltarFrontMat = createExteriorArchitecturalReliefMaterial(
    baroqueAltarCrossAtlasUrl,
    [0.032, 0.545, 0.418, 0.415],
    {
      width: 1024,
      height: 640,
      normalStrength: 2.9,
      displacementScale: 0.06,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  baroqueAltarFrontMat.roughness = 0.26;
  baroqueAltarFrontMat.metalness = 0.14;
  baroqueAltarFrontMat.normalScale.set(1.8, 1.8);

  const baroqueAltarCartoucheMat = createExteriorArchitecturalReliefMaterial(
    baroqueAltarCrossAtlasUrl,
    [0.052, 0.354, 0.378, 0.24],
    {
      width: 1024,
      height: 512,
      keyOutDarkHoles: true,
      borderKeyOnly: false,
      normalStrength: 3.2,
      displacementScale: 0.11,
      darkBgLumMax: 0.14,
      darkBgChromaLumMax: 0.28,
      darkBgChromaMax: 0.075,
      edgeFringeLumMax: 0.34,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  baroqueAltarCartoucheMat.roughness = 0.26;
  baroqueAltarCartoucheMat.metalness = 0.52;
  baroqueAltarCartoucheMat.normalScale.set(1.9, 1.9);

  const languedocMarbleMat = createExteriorArchitecturalReliefMaterial(
    baroqueAltarCrossAtlasUrl,
    [0.142, 0.654, 0.2, 0.16],
    {
      width: 512,
      height: 512,
      tileable: true,
      normalStrength: 1.5,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  languedocMarbleMat.roughness = 0.22;
  languedocMarbleMat.metalness = 0.06;
  languedocMarbleMat.normalScale.set(0.65, 0.65);

  const gloryCrossReliefMat = createExteriorArchitecturalReliefMaterial(
    baroqueAltarCrossAtlasUrl,
    [0.498, 0.042, 0.352, 0.922],
    {
      width: 768,
      height: 1024,
      keyOutDarkHoles: true,
      borderKeyOnly: false,
      normalStrength: 3.2,
      displacementScale: 0.16,
      darkBgLumMax: 0.14,
      darkBgChromaLumMax: 0.28,
      darkBgChromaMax: 0.075,
      edgeFringeLumMax: 0.34,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  gloryCrossReliefMat.metalness = 0.9;
  gloryCrossReliefMat.roughness = 0.22;
  gloryCrossReliefMat.emissive = new THREE.Color(0x4a3104);
  gloryCrossReliefMat.emissiveIntensity = 0.32;
  gloryCrossReliefMat.normalScale.set(2.0, 2.0);

  const choirStallsBoiserieMat = createExteriorArchitecturalReliefMaterial(
    choirStallsGrillesAtlasUrl,
    [0.0, 0.0, 1.0, 0.488],
    {
      width: 1024,
      height: 512,
      tileable: true,
      repeatX: 4,
      repeatY: 1,
      normalStrength: 3.1,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  choirStallsBoiserieMat.roughness = 0.52;
  choirStallsBoiserieMat.metalness = 0.12;
  choirStallsBoiserieMat.normalScale.set(1.9, 1.9);

  const sanctuaryGrilleMat = createExteriorArchitecturalReliefMaterial(
    choirStallsGrillesAtlasUrl,
    [0.0, 0.518, 1.0, 0.482],
    {
      width: 1024,
      height: 512,
      tileable: true,
      repeatX: 1,
      repeatY: 1,
      keyOutDarkHoles: true,
      normalStrength: 2.9,
      darkBgLumMax: 0.072,
      darkBgChromaLumMax: 0.085,
      darkBgChromaMax: 0.03,
      edgeFringeLumMax: 0.088,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  sanctuaryGrilleMat.metalness = 0.78;
  sanctuaryGrilleMat.roughness = 0.34;
  sanctuaryGrilleMat.normalScale.set(1.6, 1.6);

  // High-Fidelity 2024 Restored Interior Walls, Gothic Tribune Galleries, Crocket Capitals,
  // Carved Foliate Stringcourses, Blind Dado Arcading, Clustered Piers & Gilded Vault Keystones
  const interiorTribuneAtlasUrl =
    '/src/assets/images/atlas_interior_tribune_gallery_1796463305534.jpg';
  const interiorVaultsPiersAtlasUrl =
    '/src/assets/images/atlas_interior_vaults_pier_ribs_1796463305780.jpg';

  const interiorCapitalMat = createExteriorArchitecturalReliefMaterial(
    interiorLimestoneCapitalsUrl,
    [0.044, 0.612, 0.445, 0.338],
    {
      width: 768,
      height: 384,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 3.1,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  interiorCapitalMat.roughness = 0.82;
  interiorCapitalMat.metalness = 0.03;
  interiorCapitalMat.normalScale.set(1.85, 1.85);

  const interiorFriezeMat = createExteriorArchitecturalReliefMaterial(
    interiorLimestoneCapitalsUrl,
    [0.525, 0.602, 0.452, 0.348],
    {
      width: 768,
      height: 256,
      tileable: true,
      repeatX: 3,
      repeatY: 1,
      normalStrength: 3.0,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  interiorFriezeMat.roughness = 0.84;
  interiorFriezeMat.metalness = 0.03;
  interiorFriezeMat.normalScale.set(1.75, 1.75);

  const interiorTribuneBayMat = createExteriorArchitecturalReliefMaterial(
    interiorTribuneAtlasUrl,
    [0.004, 0.004, 0.49, 0.992],
    {
      width: 768,
      height: 1024,
      normalStrength: 2.8,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  interiorTribuneBayMat.roughness = 0.82;
  interiorTribuneBayMat.metalness = 0.02;
  interiorTribuneBayMat.side = THREE.DoubleSide;
  interiorTribuneBayMat.normalScale.set(1.55, 1.55);

  const interiorBlindArcadeMat = createExteriorArchitecturalReliefMaterial(
    interiorTribuneAtlasUrl,
    [0.506, 0.258, 0.49, 0.736],
    {
      width: 768,
      height: 768,
      tileable: true,
      repeatX: 1,
      repeatY: 1,
      normalStrength: 2.9,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  interiorBlindArcadeMat.roughness = 0.84;
  interiorBlindArcadeMat.metalness = 0.02;
  interiorBlindArcadeMat.normalScale.set(1.65, 1.65);

  const clusteredPierMat = createExteriorArchitecturalReliefMaterial(
    interiorVaultsPiersAtlasUrl,
    [0.002, 0.002, 0.492, 0.996],
    {
      width: 512,
      height: 1024,
      tileable: true,
      repeatX: 3,
      repeatY: 5,
      normalStrength: 3.0,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  clusteredPierMat.roughness = 0.82;
  clusteredPierMat.metalness = 0.03;
  clusteredPierMat.normalScale.set(1.75, 1.75);

  const vaultKeystoneMat = createExteriorArchitecturalReliefMaterial(
    interiorVaultsPiersAtlasUrl,
    [0.515, 0.062, 0.468, 0.876],
    {
      width: 512,
      height: 512,
      keyOutDarkHoles: true,
      borderKeyOnly: true,
      normalStrength: 3.2,
      darkBgLumMax: 0.14,
      darkBgChromaLumMax: 0.24,
      darkBgChromaMax: 0.065,
      edgeFringeLumMax: 0.3,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  vaultKeystoneMat.metalness = 0.34;
  vaultKeystoneMat.roughness = 0.5;
  vaultKeystoneMat.normalScale.set(1.9, 1.9);

  // =========================================================================
  // ULTRA-HIGH-FIDELITY PORTAL DOORS (EXTERIOR BISCORNETTE & INTERIOR COFFERED OAK)
  // & SOLID FRENCH OAK NAVE PEWS (CHÊNE DE FRANCE) FROM ORTHOGRAPHIC PHOTOGRAPHY
  // =========================================================================
  const portalDoorsAtlasUrl =
    '/src/assets/images/atlas_portal_doors_interior_exterior_1796464146362.jpg';
  const navePewsAtlasUrl =
    '/src/assets/images/atlas_nave_oak_pews_seating_1796464146755.jpg';

  const portalDoorExtLeftMat = createExteriorArchitecturalReliefMaterial(
    portalDoorsAtlasUrl,
    [0.043, 0.042, 0.205, 0.922],
    { width: 512, height: 1024, normalStrength: 3.1 },
    anisotropy,
    trackTex,
    trackMat
  );
  portalDoorExtLeftMat.roughness = 0.62;
  portalDoorExtLeftMat.metalness = 0.26;
  portalDoorExtLeftMat.normalScale.set(1.85, 1.85);

  const portalDoorExtRightMat = createExteriorArchitecturalReliefMaterial(
    portalDoorsAtlasUrl,
    [0.252, 0.042, 0.208, 0.922],
    { width: 512, height: 1024, normalStrength: 3.1 },
    anisotropy,
    trackTex,
    trackMat
  );
  portalDoorExtRightMat.roughness = 0.62;
  portalDoorExtRightMat.metalness = 0.26;
  portalDoorExtRightMat.normalScale.set(1.85, 1.85);

  const portalDoorIntLeftMat = createExteriorArchitecturalReliefMaterial(
    portalDoorsAtlasUrl,
    [0.536, 0.042, 0.208, 0.92],
    { width: 512, height: 1024, normalStrength: 3.0 },
    anisotropy,
    trackTex,
    trackMat
  );
  portalDoorIntLeftMat.roughness = 0.56;
  portalDoorIntLeftMat.metalness = 0.14;
  portalDoorIntLeftMat.normalScale.set(1.8, 1.8);

  const portalDoorIntRightMat = createExteriorArchitecturalReliefMaterial(
    portalDoorsAtlasUrl,
    [0.748, 0.042, 0.208, 0.92],
    { width: 512, height: 1024, normalStrength: 3.0 },
    anisotropy,
    trackTex,
    trackMat
  );
  portalDoorIntRightMat.roughness = 0.56;
  portalDoorIntRightMat.metalness = 0.14;
  portalDoorIntRightMat.normalScale.set(1.8, 1.8);

  const portalDoorDoubleExtMat = createExteriorArchitecturalReliefMaterial(
    portalDoorsAtlasUrl,
    [0.043, 0.042, 0.417, 0.922],
    { width: 768, height: 1024, normalStrength: 3.1 },
    anisotropy,
    trackTex,
    trackMat
  );
  portalDoorDoubleExtMat.roughness = 0.62;
  portalDoorDoubleExtMat.metalness = 0.26;
  portalDoorDoubleExtMat.normalScale.set(1.85, 1.85);

  const portalDoorDoubleIntMat = createExteriorArchitecturalReliefMaterial(
    portalDoorsAtlasUrl,
    [0.536, 0.042, 0.42, 0.92],
    { width: 768, height: 1024, normalStrength: 3.0 },
    anisotropy,
    trackTex,
    trackMat
  );
  portalDoorDoubleIntMat.roughness = 0.56;
  portalDoorDoubleIntMat.metalness = 0.14;
  portalDoorDoubleIntMat.normalScale.set(1.8, 1.8);

  const porteRougeIntMat = createExteriorArchitecturalReliefMaterial(
    portalDoorsAtlasUrl,
    [0.536, 0.042, 0.42, 0.92],
    { width: 512, height: 768, normalStrength: 2.9 },
    anisotropy,
    trackTex,
    trackMat
  );
  porteRougeIntMat.color.set('#b83e32');
  porteRougeIntMat.roughness = 0.52;
  porteRougeIntMat.metalness = 0.18;
  porteRougeIntMat.normalScale.set(1.75, 1.75);

  const navePewBackMat = createExteriorArchitecturalReliefMaterial(
    navePewsAtlasUrl,
    [0.038, 0.075, 0.61, 0.855],
    { width: 1024, height: 512, normalStrength: 2.85 },
    anisotropy,
    trackTex,
    trackMat
  );
  navePewBackMat.roughness = 0.52;
  navePewBackMat.metalness = 0.06;
  navePewBackMat.normalScale.set(1.7, 1.7);

  const navePewEndMat = createExteriorArchitecturalReliefMaterial(
    navePewsAtlasUrl,
    [0.793, 0.088, 0.115, 0.332],
    { width: 384, height: 512, normalStrength: 2.85 },
    anisotropy,
    trackTex,
    trackMat
  );
  navePewEndMat.roughness = 0.54;
  navePewEndMat.metalness = 0.04;
  navePewEndMat.normalScale.set(1.7, 1.7);

  const naveOakWoodMat = createExteriorArchitecturalReliefMaterial(
    navePewsAtlasUrl,
    [0.696, 0.506, 0.3, 0.49],
    {
      width: 512,
      height: 512,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 1.85,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  naveOakWoodMat.roughness = 0.48;
  naveOakWoodMat.metalness = 0.04;
  naveOakWoodMat.normalScale.set(1.25, 1.25);

  // =========================================================================
  // GRAND ORGUE LOUIS XV (1733 / CAVAILLÉ-COLL 1868), VIOLLET-LE-DUC CORONA
  // CHANDELIERS & POINT ZÉRO DES ROUTES DE FRANCE FROM ORTHOGRAPHIC PHOTOGRAPHY
  // =========================================================================
  const grandOrgueAtlasUrl =
    '/src/assets/images/atlas_grand_orgue_louis_xv_1796464923936.jpg';
  const chandeliersPointZeroUrl =
    '/src/assets/images/atlas_chandeliers_point_zero_1796464923966.jpg';

  const organCaseworkMat = createExteriorArchitecturalReliefMaterial(
    grandOrgueAtlasUrl,
    [0.004, 0.006, 0.738, 0.578],
    {
      width: 1024,
      height: 512,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 3.0,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  organCaseworkMat.roughness = 0.46;
  organCaseworkMat.metalness = 0.24;
  organCaseworkMat.normalScale.set(1.85, 1.85);

  const organPipeShadeMat = createExteriorArchitecturalReliefMaterial(
    grandOrgueAtlasUrl,
    [0.014, 0.658, 0.718, 0.292],
    {
      width: 1024,
      height: 384,
      keyOutDarkHoles: true,
      borderKeyOnly: false,
      normalStrength: 3.1,
      darkBgLumMax: 0.14,
      darkBgChromaLumMax: 0.26,
      darkBgChromaMax: 0.075,
      edgeFringeLumMax: 0.32,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  organPipeShadeMat.metalness = 0.82;
  organPipeShadeMat.roughness = 0.28;
  organPipeShadeMat.normalScale.set(1.9, 1.9);

  const organClockMat = createExteriorArchitecturalReliefMaterial(
    grandOrgueAtlasUrl,
    [0.754, 0.025, 0.242, 0.452],
    {
      width: 512,
      height: 512,
      keyOutDarkHoles: true,
      borderKeyOnly: true,
      normalStrength: 2.6,
      darkBgLumMax: 0.12,
      darkBgChromaLumMax: 0.22,
      darkBgChromaMax: 0.06,
      edgeFringeLumMax: 0.28,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  organClockMat.metalness = 0.55;
  organClockMat.roughness = 0.34;
  organClockMat.normalScale.set(1.6, 1.6);

  const organFinialAngelMat = createExteriorArchitecturalReliefMaterial(
    grandOrgueAtlasUrl,
    [0.778, 0.515, 0.194, 0.476],
    {
      width: 384,
      height: 640,
      keyOutDarkHoles: true,
      borderKeyOnly: false,
      normalStrength: 3.1,
      darkBgLumMax: 0.14,
      darkBgChromaLumMax: 0.26,
      darkBgChromaMax: 0.075,
      edgeFringeLumMax: 0.32,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  organFinialAngelMat.metalness = 0.84;
  organFinialAngelMat.roughness = 0.26;
  organFinialAngelMat.normalScale.set(1.95, 1.95);
  attachSculptureBackAtlas(
    organFinialAngelMat,
    kingsBackAtlasUrl,
    [0.755, 0.071, 0.245, 0.927],
    'bronze',
    [384, 640],
    'dark'
  );

  const coronaChandelierMat = createExteriorArchitecturalReliefMaterial(
    chandeliersPointZeroUrl,
    [0.002, 0.128, 0.494, 0.682],
    {
      width: 768,
      height: 512,
      tileable: true,
      repeatX: 4,
      repeatY: 1,
      keyOutDarkHoles: true,
      borderKeyOnly: false,
      normalStrength: 3.1,
      darkBgLumMax: 0.14,
      darkBgChromaLumMax: 0.26,
      darkBgChromaMax: 0.075,
      edgeFringeLumMax: 0.32,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  coronaChandelierMat.metalness = 0.82;
  coronaChandelierMat.roughness = 0.28;
  coronaChandelierMat.normalScale.set(1.85, 1.85);

  const pointZeroMat = createExteriorArchitecturalReliefMaterial(
    chandeliersPointZeroUrl,
    [0.506, 0.012, 0.488, 0.976],
    {
      width: 768,
      height: 768,
      normalStrength: 2.6,
    },
    anisotropy,
    trackTex,
    trackMat
  );
  pointZeroMat.roughness = 0.58;
  pointZeroMat.metalness = 0.32;
  pointZeroMat.normalScale.set(1.65, 1.65);

  return {
    stoneMat,
    stoneDetailMat,
    traceryStoneMat,
    interiorStoneMat,
    vaultMat,
    tympanumMat,
    tympanumVirginMat,
    tympanumStAnneMat,
    tympanumStEtienneMat,
    tympanumCloitreMat,
    porteRougeMat,
    northChoirReliefsMat,
    portalSoubassementMat,
    studentSoubassementMat,
    gothicGableMat,
    transeptGableMat,
    blindArcadeMat,
    balustradeQuatrefoilMat,
    foliateFriezeMat,
    clotureChoeurMat,
    statueMats,
    portalDoorMat,
    portalDoorExtLeftMat,
    portalDoorExtRightMat,
    portalDoorIntLeftMat,
    portalDoorIntRightMat,
    portalDoorDoubleExtMat,
    portalDoorDoubleIntMat,
    porteRougeIntMat,
    navePewBackMat,
    navePewEndMat,
    naveOakWoodMat,
    organCaseworkMat,
    organClockMat,
    organPipeShadeMat,
    organFinialAngelMat,
    coronaChandelierMat,
    pointZeroMat,
    leadMat,
    spireLeadMat,
    roofCrestingMat,
    roofLucarneMat,
    croixChevetMat,
    coqDore2024Mat,
    spireBaseDrumMat,
    spireStage1Mat,
    spireDrumStage2Mat,
    spireShinglesMat,
    bardetBronzeMat,
    bardetClothMat,
    bardetCrucifixMat,
    bardetCrestMat,
    baroqueAltarFrontMat,
    baroqueAltarCartoucheMat,
    languedocMarbleMat,
    gloryCrossReliefMat,
    choirStallsBoiserieMat,
    sanctuaryGrilleMat,
    interiorCapitalMat,
    interiorFriezeMat,
    interiorTribuneBayMat,
    interiorBlindArcadeMat,
    clusteredPierMat,
    vaultKeystoneMat,
    copperPatinaMat,
    goldMat,
    darkWoodMat,
    bronzeMat,
    louverMat,
    altarMarbleMat,
    redMarbleMat,
    organPipeMat,
    candleGlowMat,
    floorMat,
    parvisMat,
    westRoseMat,
    northRoseMat,
    southRoseMat,
    northClaireVoieMat,
    southClaireVoieMat,
    lancetMat,
    choirLancetMat,
    parisFacadeMat,
    parisRoofMat,
    roseLightPoolNorthMat,
    roseLightPoolSouthMat,
    barkMat,
    leafMats,
    willowMat,
    grassMat,
    gravelMat,
    hedgeMat,
    waterNormalTex,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
