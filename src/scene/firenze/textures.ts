import * as THREE from 'three';
import {
  attachSculptureBackAtlas,
  configureTexture,
  createArchitecturalReliefMaterial,
  createSculptureReliefMaterial,
  getCachedAtlasImage,
  heightCanvasToNormalTexture,
  loadCachedAtlasImage,
  preloadAtlasUrls,
} from '../atlasUtils';

export const FIRENZE_ATLAS_URLS = {
  marmiFacciata: '/src/assets/images/atlas_firenze_marmi_facciata_1796514172385.jpg',
  cupolaInterna: '/src/assets/images/atlas_firenze_cupola_interna_1796514174643.jpg',
  campanileBattistero: '/src/assets/images/atlas_firenze_campanile_battistero_1796514175899.jpg',
  altareCoro: '/src/assets/images/atlas_firenze_altare_coro_1796514176493.jpg',
  scultureStatue: '/src/assets/images/atlas_firenze_sculture_statue_1796514178492.jpg',
  scultureBack: '/src/assets/images/firenze_statues_back_1796563119897.jpg',
  piazzaPalazzi: '/src/assets/images/atlas_firenze_piazza_palazzi_1796514178301.jpg',
} as const;

const ALL_FIRENZE_ASSETS: readonly string[] = Object.values(FIRENZE_ATLAS_URLS);

export async function preloadFirenzeTextureAssets(
  onProgress?: (loaded: number, total: number) => void
): Promise<void> {
  await preloadAtlasUrls(ALL_FIRENZE_ASSETS, onProgress);
}

export interface FirenzeMaterialLibrary {
  // Exterior polychrome marbles, facade & Brunelleschi dome
  marbleWallMat: THREE.MeshStandardMaterial;
  marbleLowerBandMat: THREE.MeshStandardMaterial;
  facadeRoseMat: THREE.MeshStandardMaterial;
  apostleArcadeMat: THREE.MeshStandardMaterial;
  portalGableMat: THREE.MeshStandardMaterial;
  bronzeDoorMat: THREE.MeshStandardMaterial;
  domeBrickMat: THREE.MeshStandardMaterial;
  marbleRibMat: THREE.MeshStandardMaterial;
  carraraMarbleMat: THREE.MeshPhysicalMaterial;
  verdePratoMat: THREE.MeshPhysicalMaterial;
  rossoMaremmaMat: THREE.MeshPhysicalMaterial;
  pietraSerenaMat: THREE.MeshStandardMaterial;

  // Interior Gothic nave, vaults, oculi, chapel frescoes, floor & Vasari dome fresco
  vasariFrescoMat: THREE.MeshStandardMaterial;
  drumOculusMat: THREE.MeshStandardMaterial;
  drumOculusAltMat: THREE.MeshStandardMaterial;
  naveWallMat: THREE.MeshStandardMaterial;
  marbleFloorMat: THREE.MeshStandardMaterial;
  lancetGlassMat: THREE.MeshStandardMaterial;
  vaultRibMat: THREE.MeshStandardMaterial;
  uccelloClockMat: THREE.MeshStandardMaterial;
  danteFrescoMat: THREE.MeshStandardMaterial;
  chapelFrescoMatA: THREE.MeshStandardMaterial;
  chapelFrescoMatB: THREE.MeshStandardMaterial;
  chapelFrescoMatC: THREE.MeshStandardMaterial;

  // High Altar, Bandinelli Choir & Cantorie
  bandinelliChoirMat: THREE.MeshStandardMaterial;
  highAltarPanelMat: THREE.MeshStandardMaterial;
  cantoriaMat: THREE.MeshStandardMaterial;

  // Giotto's Campanile & Battistero di San Giovanni
  campanileUpperMat: THREE.MeshStandardMaterial;
  campanileCorniceMat: THREE.MeshStandardMaterial;
  campanileReliefsMat: THREE.MeshStandardMaterial;
  baptisteryWallMat: THREE.MeshStandardMaterial;
  baptisteryIntWallMat: THREE.MeshStandardMaterial;
  portaParadisoMat: THREE.MeshStandardMaterial;
  baptisteryMosaicMat: THREE.MeshStandardMaterial;

  // True 3D Volumetric Sculptures & Finials
  statueProphetMat: THREE.MeshStandardMaterial;
  statueMadonnaMat: THREE.MeshStandardMaterial;
  statueSanZanobiMat: THREE.MeshStandardMaterial;
  verrocchioCrossMat: THREE.MeshStandardMaterial;
  marzoccoLionMat: THREE.MeshStandardMaterial;
  lanternCrestMat: THREE.MeshStandardMaterial;

  // Piazza del Duomo & Florentine Context
  palazzoFacadeMat: THREE.MeshStandardMaterial;
  palazzoWarmMat: THREE.MeshStandardMaterial;
  bigalloLoggiaMat: THREE.MeshStandardMaterial;
  terracottaRoofMat: THREE.MeshStandardMaterial;
  piazzaPavingMat: THREE.MeshStandardMaterial;

  // Metals, dark belfry depth & warm lighting
  gildedBronzeMat: THREE.MeshPhysicalMaterial;
  antiqueBronzeMat: THREE.MeshPhysicalMaterial;
  darkVoidMat: THREE.MeshStandardMaterial;
  lanternGlassGlowMat: THREE.MeshStandardMaterial;
  candleGlowMat: THREE.MeshStandardMaterial;

  dispose: () => void;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createVeinedStoneTextures(
  baseRgb: [number, number, number],
  veinRgb: [number, number, number],
  seed: number,
  anisotropy: number,
  repeatX = 2,
  repeatY = 2
): { map: THREE.CanvasTexture; normalMap: THREE.DataTexture } {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const hCan = document.createElement('canvas');
  hCan.width = size;
  hCan.height = size;
  const hCtx = hCan.getContext('2d')!;

  ctx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 85; i++) {
    const x = seededRand(seed + i * 7) * size;
    const y = seededRand(seed + i * 11) * size;
    const rx = 26 + seededRand(seed + i * 13) * 95;
    const ry = 18 + seededRand(seed + i * 17) * 65;
    const alpha = 0.045 + seededRand(seed + i * 19) * 0.085;
    const col = seededRand(seed + i * 23) > 0.45 ? veinRgb : baseRgb;
    ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, seededRand(seed + i * 29) * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let v = 0; v < 24; v++) {
    let py = seededRand(seed + v * 31) * size;
    ctx.beginPath();
    hCtx.beginPath();
    ctx.moveTo(0, py);
    hCtx.moveTo(0, py);
    for (let x = 0; x <= size; x += 24) {
      py += (seededRand(seed + v * 101 + x) - 0.5) * 26;
      const wrapped = ((py % size) + size) % size;
      ctx.lineTo(x, wrapped);
      hCtx.lineTo(x, wrapped);
    }
    ctx.strokeStyle = `rgba(${veinRgb[0]},${veinRgb[1]},${veinRgb[2]},${0.18 + seededRand(seed + v * 37) * 0.24})`;
    ctx.lineWidth = 1.1 + seededRand(seed + v * 41) * 2.8;
    ctx.stroke();

    hCtx.strokeStyle = 'rgba(98,98,98,0.42)';
    hCtx.lineWidth = 1.6;
    hCtx.stroke();
  }

  const map = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, repeatX, repeatY);
  const normalMap = heightCanvasToNormalTexture(hCan, 1.35, anisotropy, repeatX, repeatY);
  return { map, normalMap };
}

/**
 * Polar-unwarps the upward-looking octagonal dome photograph in atlas_firenze_cupola_interna
 * into a crisp 2-web gore strip (Left half = Central Christ the Judge web, Right half =
 * adjacent Choirs of Saints & Angels web) with upright UVs (flipY=true, repeat=1x1) so all
 * 8 Quinto Acuto webs display crisp, properly proportioned concentric Vasari fresco tiers.
 */
function createSeamlessVasariDomeMaterial(
  url: string,
  anisotropy: number,
  trackTex: <T extends THREE.Texture>(t: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T
): THREE.MeshStandardMaterial {
  const w = 1536;
  const h = 768;

  const colCan = document.createElement('canvas');
  colCan.width = w;
  colCan.height = h;
  const colCtx = colCan.getContext('2d')!;

  const lumCan = document.createElement('canvas');
  lumCan.width = w;
  lumCan.height = h;
  const lumCtx = lumCan.getContext('2d')!;

  const paintFresco = (img: HTMLImageElement) => {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    if (iw <= 0 || ih <= 0) return;

    const srcCan = document.createElement('canvas');
    srcCan.width = iw;
    srcCan.height = ih;
    const srcCtx = srcCan.getContext('2d')!;
    srcCtx.drawImage(img, 0, 0, iw, ih);
    const srcData = srcCtx.getImageData(0, 0, iw, ih).data;

    const outImg = colCtx.createImageData(w, h);
    const lumImg = lumCtx.createImageData(w, h);
    const outData = outImg.data;
    const lumData = lumImg.data;

    // Measured vanishing center & octagonal rib angles of the top-left Vasari dome photo
    const cx = 0.2455;
    const cy = -0.001;

    const rInnerForTheta = (theta: number): number => {
      const absT = Math.abs(theta);
      if (absT <= 0.22) return 0.064;
      const k = Math.min(1, (absT - 0.22) / 0.356);
      return 0.064 - 0.006 * k;
    };

    const rOuterForTheta = (theta: number): number => {
      if (theta <= 0) {
        const k = Math.min(1, -theta / 0.218);
        return 0.436 + 0.018 * k;
      }
      if (theta <= 0.218) {
        const k = theta / 0.218;
        return 0.436 + 0.018 * k;
      }
      const k = Math.min(1, (theta - 0.218) / 0.358);
      return 0.454 - 0.018 * k;
    };

    for (let py = 0; py < h; py++) {
      // flipY = true: py = 0 is v = 1 (Lantern oculus), py = h-1 is v = 0 (Drum cornice)
      const vNorm = 1 - py / (h - 1);

      for (let px = 0; px < w; px++) {
        const u = px / (w - 1);
        const theta =
          u < 0.5
            ? THREE.MathUtils.lerp(-0.218, 0.218, u * 2)
            : THREE.MathUtils.lerp(0.218, 0.576, (u - 0.5) * 2);

        const rIn = rInnerForTheta(theta);
        const rOut = rOuterForTheta(theta);
        const r = THREE.MathUtils.lerp(rOut, rIn, vNorm);

        const nx = THREE.MathUtils.clamp(cx + r * Math.sin(theta), 0.004, 0.492);
        const ny = THREE.MathUtils.clamp(cy + r * Math.cos(theta), 0.004, 0.492);

        const fx = nx * (iw - 1);
        const fy = ny * (ih - 1);
        const x0 = Math.floor(fx);
        const y0 = Math.floor(fy);
        const x1 = Math.min(iw - 1, x0 + 1);
        const y1 = Math.min(ih - 1, y0 + 1);
        const tx = fx - x0;
        const ty = fy - y0;

        const i00 = (y0 * iw + x0) * 4;
        const i10 = (y0 * iw + x1) * 4;
        const i01 = (y1 * iw + x0) * 4;
        const i11 = (y1 * iw + x1) * 4;

        const w00 = (1 - tx) * (1 - ty);
        const w10 = tx * (1 - ty);
        const w01 = (1 - tx) * ty;
        const w11 = tx * ty;

        const rVal = Math.round(
          srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11
        );
        const gVal = Math.round(
          srcData[i00 + 1] * w00 +
            srcData[i10 + 1] * w10 +
            srcData[i01 + 1] * w01 +
            srcData[i11 + 1] * w11
        );
        const bVal = Math.round(
          srcData[i00 + 2] * w00 +
            srcData[i10 + 2] * w10 +
            srcData[i01 + 2] * w01 +
            srcData[i11 + 2] * w11
        );

        const outIdx = (py * w + px) * 4;
        outData[outIdx] = rVal;
        outData[outIdx + 1] = gVal;
        outData[outIdx + 2] = bVal;
        outData[outIdx + 3] = 255;

        const lum = Math.round(rVal * 0.299 + gVal * 0.587 + bVal * 0.114);
        lumData[outIdx] = lum;
        lumData[outIdx + 1] = lum;
        lumData[outIdx + 2] = lum;
        lumData[outIdx + 3] = 255;
      }
    }

    colCtx.putImageData(outImg, 0, 0);
    lumCtx.putImageData(lumImg, 0, 0);
  };

  const preloaded = getCachedAtlasImage(url);
  if (preloaded) {
    paintFresco(preloaded);
  } else {
    colCtx.fillStyle = '#c89e64';
    colCtx.fillRect(0, 0, w, h);
    lumCtx.fillStyle = '#808080';
    lumCtx.fillRect(0, 0, w, h);
  }

  const mapTex = trackTex(
    configureTexture(new THREE.CanvasTexture(colCan), anisotropy, true, 1, 1, true)
  );
  const normTex = trackTex(heightCanvasToNormalTexture(lumCan, 1.35, anisotropy, 1, 1, true));

  const mat = trackMat(
    new THREE.MeshStandardMaterial({
      map: mapTex,
      normalMap: normTex,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughness: 0.74,
      metalness: 0.04,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: mapTex,
      emissiveIntensity: 0.28,
      side: THREE.DoubleSide,
    })
  );

  if (!preloaded) {
    loadCachedAtlasImage(url, (img) => {
      paintFresco(img);
      mapTex.needsUpdate = true;
      const updatedNorm = heightCanvasToNormalTexture(lumCan, 1.35, anisotropy, 1, 1, true);
      normTex.image = updatedNorm.image;
      normTex.needsUpdate = true;
      updatedNorm.dispose();
    });
  }

  return mat;
}

/**
 * Polar-rectifies an upright arched Renaissance fresco sector from atlas_firenze_cupola_interna
 * onto a flat orthogonal canvas for side aisle shrines, Tribune chapels & the Baptistery Scarsella
 * so figures and architectural borders stand 100% upright with zero curved dome-sector distortion.
 */
function createRectifiedVasariChapelMaterial(
  url: string,
  thetaMin: number,
  thetaMax: number,
  rIn: number,
  rOut: number,
  emissiveHex: number,
  fallbackHex: string,
  anisotropy: number,
  trackTex: <T extends THREE.Texture>(t: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T
): THREE.MeshStandardMaterial {
  const w = 768;
  const h = 512;

  const colCan = document.createElement('canvas');
  colCan.width = w;
  colCan.height = h;
  const colCtx = colCan.getContext('2d')!;

  const lumCan = document.createElement('canvas');
  lumCan.width = w;
  lumCan.height = h;
  const lumCtx = lumCan.getContext('2d')!;

  const paintChapel = (img: HTMLImageElement) => {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    if (iw <= 0 || ih <= 0) return;

    const srcCan = document.createElement('canvas');
    srcCan.width = iw;
    srcCan.height = ih;
    const srcCtx = srcCan.getContext('2d')!;
    srcCtx.drawImage(img, 0, 0, iw, ih);
    const srcData = srcCtx.getImageData(0, 0, iw, ih).data;

    const outImg = colCtx.createImageData(w, h);
    const lumImg = lumCtx.createImageData(w, h);
    const outData = outImg.data;
    const lumData = lumImg.data;

    const cx = 0.2455;
    const cy = -0.001;

    for (let py = 0; py < h; py++) {
      const vNorm = 1 - py / (h - 1);
      const r = THREE.MathUtils.lerp(rOut, rIn, vNorm);
      for (let px = 0; px < w; px++) {
        const u = px / (w - 1);
        const theta = THREE.MathUtils.lerp(thetaMin, thetaMax, u);
        const nx = THREE.MathUtils.clamp(cx + r * Math.sin(theta), 0.008, 0.488);
        const ny = THREE.MathUtils.clamp(cy + r * Math.cos(theta), 0.008, 0.488);

        const fx = nx * (iw - 1);
        const fy = ny * (ih - 1);
        const x0 = Math.floor(fx);
        const y0 = Math.floor(fy);
        const x1 = Math.min(iw - 1, x0 + 1);
        const y1 = Math.min(ih - 1, y0 + 1);
        const tx = fx - x0;
        const ty = fy - y0;

        const i00 = (y0 * iw + x0) * 4;
        const i10 = (y0 * iw + x1) * 4;
        const i01 = (y1 * iw + x0) * 4;
        const i11 = (y1 * iw + x1) * 4;

        const w00 = (1 - tx) * (1 - ty);
        const w10 = tx * (1 - ty);
        const w01 = (1 - tx) * ty;
        const w11 = tx * ty;

        const rVal = Math.round(srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11);
        const gVal = Math.round(srcData[i00 + 1] * w00 + srcData[i10 + 1] * w10 + srcData[i01 + 1] * w01 + srcData[i11 + 1] * w11);
        const bVal = Math.round(srcData[i00 + 2] * w00 + srcData[i10 + 2] * w10 + srcData[i01 + 2] * w01 + srcData[i11 + 2] * w11);

        const outIdx = (py * w + px) * 4;
        outData[outIdx] = rVal;
        outData[outIdx + 1] = gVal;
        outData[outIdx + 2] = bVal;
        outData[outIdx + 3] = 255;

        const lum = Math.round(rVal * 0.299 + gVal * 0.587 + bVal * 0.114);
        lumData[outIdx] = lum;
        lumData[outIdx + 1] = lum;
        lumData[outIdx + 2] = lum;
        lumData[outIdx + 3] = 255;
      }
    }

    colCtx.putImageData(outImg, 0, 0);
    lumCtx.putImageData(lumImg, 0, 0);
  };

  const preloaded = getCachedAtlasImage(url);
  if (preloaded) {
    paintChapel(preloaded);
  } else {
    colCtx.fillStyle = fallbackHex;
    colCtx.fillRect(0, 0, w, h);
    lumCtx.fillStyle = '#808080';
    lumCtx.fillRect(0, 0, w, h);
  }

  const mapTex = trackTex(configureTexture(new THREE.CanvasTexture(colCan), anisotropy, true, 1, 1, true));
  const normTex = trackTex(heightCanvasToNormalTexture(lumCan, 1.45, anisotropy, 1, 1, true));

  const mat = trackMat(
    new THREE.MeshStandardMaterial({
      map: mapTex,
      normalMap: normTex,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.62,
      metalness: 0.06,
      emissive: new THREE.Color(emissiveHex),
      emissiveMap: mapTex,
      emissiveIntensity: 0.26,
      side: THREE.DoubleSide,
    })
  );

  if (!preloaded) {
    loadCachedAtlasImage(url, (img) => {
      paintChapel(img);
      mapTex.needsUpdate = true;
      const updatedNorm = heightCanvasToNormalTexture(lumCan, 1.45, anisotropy, 1, 1, true);
      normTex.image = updatedNorm.image;
      normTex.needsUpdate = true;
      updatedNorm.dispose();
    });
  }

  return mat;
}

export function createFirenzeMaterialLibrary(anisotropy: number): FirenzeMaterialLibrary {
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

  // =========================================================================
  // 1. EXTERIOR POLYCHROME MARBLES, FACADE & BRUNELLESCHI DOME
  // =========================================================================
  const marbleWallMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.marmiFacciata,
    [0.004, 0.006, 0.488, 0.484],
    {
      width: 1024,
      height: 768,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 2.6,
      roughness: 0.42,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#e4dfd4',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const marbleLowerBandMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.marmiFacciata,
    [0.004, 0.215, 0.488, 0.265],
    {
      width: 1024,
      height: 512,
      tileable: true,
      repeatX: 3,
      repeatY: 1,
      normalStrength: 2.5,
      roughness: 0.40,
      metalness: 0.04,
      fallbackColor: '#ded9cd',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const facadeRoseMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.marmiFacciata,
    [0.548, 0.095, 0.184, 0.326],
    {
      width: 768,
      height: 768,
      normalStrength: 3.1,
      roughness: 0.44,
      metalness: 0.08,
      side: THREE.DoubleSide,
      fallbackColor: '#d9d4ca',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const apostleArcadeMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.marmiFacciata,
    [0.794, 0.225, 0.202, 0.265],
    {
      width: 768,
      height: 512,
      tileable: true,
      repeatX: 3,
      repeatY: 1,
      normalStrength: 3.0,
      roughness: 0.45,
      metalness: 0.04,
      fallbackColor: '#e3ded4',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const portalGableMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.marmiFacciata,
    [0.004, 0.506, 0.242, 0.488],
    {
      width: 512,
      height: 768,
      normalStrength: 3.2,
      roughness: 0.46,
      metalness: 0.08,
      fallbackColor: '#dfd9ce',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const bronzeDoorMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.marmiFacciata,
    [0.254, 0.545, 0.236, 0.448],
    {
      width: 512,
      height: 768,
      normalStrength: 3.3,
      roughness: 0.36,
      metalness: 0.78,
      side: THREE.DoubleSide,
      fallbackColor: '#3f453a',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const domeBrickMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.marmiFacciata,
    [0.506, 0.506, 0.242, 0.488],
    {
      width: 768,
      height: 768,
      tileable: true,
      repeatX: 4,
      repeatY: 6,
      normalStrength: 3.2,
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
      fallbackColor: '#b95a38',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const marbleRibMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.marmiFacciata,
    [0.758, 0.506, 0.125, 0.488],
    {
      width: 256,
      height: 768,
      tileable: true,
      repeatX: 1,
      repeatY: 6,
      normalStrength: 2.2,
      roughness: 0.44,
      metalness: 0.04,
      fallbackColor: '#ece7dd',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // =========================================================================
  // 2. INTERIOR CUPOLA FRESCO, OCULI, NAVE WALLS & COSMATESQUE FLOOR
  // =========================================================================
  const vasariFrescoMat = createSeamlessVasariDomeMaterial(
    FIRENZE_ATLAS_URLS.cupolaInterna,
    anisotropy,
    trackTex,
    trackMat
  );

  // Circular drum oculi cropped strictly inside pure stained glass mosaic (zero dark margin)
  const drumOculusMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.cupolaInterna,
    [0.564, 0.132, 0.130, 0.228],
    {
      width: 512,
      height: 512,
      keyOutDarkHoles: false,
      normalStrength: 2.4,
      roughness: 0.22,
      metalness: 0.14,
      side: THREE.DoubleSide,
      fallbackColor: '#9fb4d2',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  drumOculusMat.emissive = new THREE.Color(0x52647e);
  drumOculusMat.emissiveMap = drumOculusMat.map;
  drumOculusMat.emissiveIntensity = 0.68;

  const drumOculusAltMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.cupolaInterna,
    [0.805, 0.132, 0.130, 0.228],
    {
      width: 512,
      height: 512,
      keyOutDarkHoles: false,
      normalStrength: 2.4,
      roughness: 0.22,
      metalness: 0.14,
      side: THREE.DoubleSide,
      fallbackColor: '#a6b6cf',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  drumOculusAltMat.emissive = new THREE.Color(0x52647e);
  drumOculusAltMat.emissiveMap = drumOculusAltMat.map;
  drumOculusAltMat.emissiveIntensity = 0.68;

  const naveWallMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.cupolaInterna,
    [0.004, 0.508, 0.488, 0.486],
    {
      width: 1024,
      height: 768,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 2.6,
      roughness: 0.68,
      metalness: 0.03,
      side: THREE.DoubleSide,
      fallbackColor: '#d9c8a4',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const marbleFloorMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.cupolaInterna,
    [0.504, 0.506, 0.158, 0.488],
    {
      width: 512,
      height: 768,
      tileable: true,
      repeatX: 12,
      repeatY: 22,
      normalStrength: 1.1,
      roughness: 0.24,
      metalness: 0.06,
      fallbackColor: '#cfc5b6',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Pure stained glass leaded lancet fill strictly inside frame (zero #222222 border!)
  const lancetGlassMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.cupolaInterna,
    [0.892, 0.650, 0.045, 0.285],
    {
      width: 256,
      height: 768,
      normalStrength: 1.8,
      roughness: 0.18,
      metalness: 0.14,
      side: THREE.DoubleSide,
      fallbackColor: '#3658a8',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  lancetGlassMat.emissive = new THREE.Color(0x5e7ec4);
  lancetGlassMat.emissiveMap = lancetGlassMat.map;
  lancetGlassMat.emissiveIntensity = 0.78;

  const vaultRibMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.altareCoro,
    [0.756, 0.508, 0.240, 0.486],
    {
      width: 512,
      height: 512,
      tileable: true,
      repeatX: 2,
      repeatY: 2,
      normalStrength: 2.6,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.DoubleSide,
      fallbackColor: '#ded1ba',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const uccelloClockMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.altareCoro,
    [0.504, 0.008, 0.244, 0.486],
    {
      width: 512,
      height: 640,
      normalStrength: 2.4,
      roughness: 0.52,
      metalness: 0.22,
      fallbackColor: '#6d757c',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const danteFrescoMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.altareCoro,
    [0.504, 0.508, 0.244, 0.486],
    {
      width: 512,
      height: 640,
      normalStrength: 1.8,
      roughness: 0.64,
      metalness: 0.05,
      fallbackColor: '#aa7a58',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  danteFrescoMat.emissive = new THREE.Color(0x302214);
  danteFrescoMat.emissiveMap = danteFrescoMat.map;
  danteFrescoMat.emissiveIntensity = 0.18;

  // Vivid Rectified Renaissance Fresco Cycles for Interior Tribune Chapels, Side Aisles & Baptistery Scarsella
  const chapelFrescoMatA = createRectifiedVasariChapelMaterial(
    FIRENZE_ATLAS_URLS.cupolaInterna,
    -0.19,
    0.19,
    0.145,
    0.355,
    0x3c2b14,
    '#c89b5c',
    anisotropy,
    trackTex,
    trackMat
  );

  const chapelFrescoMatB = createRectifiedVasariChapelMaterial(
    FIRENZE_ATLAS_URLS.cupolaInterna,
    0.225,
    0.545,
    0.14,
    0.345,
    0x3c2b14,
    '#cfa66c',
    anisotropy,
    trackTex,
    trackMat
  );

  const chapelFrescoMatC = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.campanileBattistero,
    [0.758, 0.520, 0.232, 0.285],
    {
      width: 768,
      height: 512,
      normalStrength: 1.9,
      roughness: 0.36,
      metalness: 0.32,
      side: THREE.DoubleSide,
      fallbackColor: '#d4a644',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  chapelFrescoMatC.emissive = new THREE.Color(0x45300e);
  chapelFrescoMatC.emissiveMap = chapelFrescoMatC.map;
  chapelFrescoMatC.emissiveIntensity = 0.3;

  // =========================================================================
  // 3. BANDINELLI CHOIR, HIGH ALTAR & CANTORIE
  // =========================================================================
  const bandinelliChoirMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.altareCoro,
    [0.128, 0.048, 0.244, 0.405],
    {
      width: 768,
      height: 512,
      normalStrength: 3.1,
      roughness: 0.36,
      metalness: 0.05,
      side: THREE.DoubleSide,
      fallbackColor: '#e4ddd0',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const highAltarPanelMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.altareCoro,
    [0.796, 0.335, 0.150, 0.087],
    {
      width: 768,
      height: 320,
      normalStrength: 2.9,
      roughness: 0.36,
      metalness: 0.26,
      fallbackColor: '#cab694',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const cantoriaMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.altareCoro,
    [0.004, 0.508, 0.488, 0.486],
    {
      width: 1024,
      height: 640,
      normalStrength: 3.2,
      roughness: 0.38,
      metalness: 0.06,
      fallbackColor: '#dfd7c9',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // =========================================================================
  // 4. GIOTTO'S CAMPANILE & BATTISTERO DI SAN GIOVANNI
  // =========================================================================
  const campanileUpperMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.campanileBattistero,
    [0.072, 0.014, 0.356, 0.474],
    {
      width: 1024,
      height: 768,
      normalStrength: 3.0,
      roughness: 0.44,
      metalness: 0.04,
      fallbackColor: '#ddd7cb',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const campanileCorniceMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.campanileBattistero,
    [0.506, 0.008, 0.488, 0.178],
    {
      width: 1024,
      height: 256,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 3.4,
      roughness: 0.54,
      metalness: 0.03,
      fallbackColor: '#d7cfc2',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const campanileReliefsMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.campanileBattistero,
    [0.506, 0.188, 0.488, 0.304],
    {
      width: 1024,
      height: 384,
      tileable: true,
      repeatX: 1,
      repeatY: 1,
      normalStrength: 3.3,
      roughness: 0.42,
      metalness: 0.04,
      fallbackColor: '#dcd5c7',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const baptisteryWallMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.campanileBattistero,
    [0.168, 0.688, 0.162, 0.302],
    {
      width: 768,
      height: 640,
      normalStrength: 2.8,
      roughness: 0.42,
      metalness: 0.04,
      fallbackColor: '#e1dbd0',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const baptisteryIntWallMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.campanileBattistero,
    [0.756, 0.848, 0.236, 0.145],
    {
      width: 768,
      height: 320,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 2.6,
      roughness: 0.46,
      metalness: 0.06,
      side: THREE.DoubleSide,
      fallbackColor: '#dcd4c5',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const portaParadisoMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.campanileBattistero,
    [0.525, 0.510, 0.215, 0.484],
    {
      width: 512,
      height: 768,
      normalStrength: 3.5,
      roughness: 0.26,
      metalness: 0.88,
      side: THREE.DoubleSide,
      fallbackColor: '#d4ab48',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const baptisteryMosaicMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.campanileBattistero,
    [0.752, 0.508, 0.244, 0.330],
    {
      width: 512,
      height: 512,
      tileable: true,
      repeatX: 4,
      repeatY: 1,
      normalStrength: 2.0,
      roughness: 0.34,
      metalness: 0.45,
      side: THREE.DoubleSide,
      fallbackColor: '#cfa548',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  baptisteryMosaicMat.emissive = new THREE.Color(0x4a340c);
  baptisteryMosaicMat.emissiveMap = baptisteryMosaicMat.map;
  baptisteryMosaicMat.emissiveIntensity = 0.24;

  // =========================================================================
  // 5. TRUE 3D VOLUMETRIC SCULPTURE CUTOUTS (ZERO BLACK RIMS)
  // =========================================================================
  const statueProphetMat = createSculptureReliefMaterial(
    FIRENZE_ATLAS_URLS.scultureStatue,
    [0.008, 0.012, 0.214, 0.976],
    'marble',
    anisotropy,
    trackTex,
    trackMat,
    [320, 640]
  );
  attachSculptureBackAtlas(
    statueProphetMat,
    FIRENZE_ATLAS_URLS.scultureBack,
    [0.031, 0.050, 0.193, 0.948],
    'marble',
    [320, 640],
    'dark'
  );

  const statueMadonnaMat = createSculptureReliefMaterial(
    FIRENZE_ATLAS_URLS.scultureStatue,
    [0.236, 0.012, 0.256, 0.976],
    'marble',
    anisotropy,
    trackTex,
    trackMat,
    [352, 640]
  );
  attachSculptureBackAtlas(
    statueMadonnaMat,
    FIRENZE_ATLAS_URLS.scultureBack,
    [0.297, 0.050, 0.165, 0.907],
    'marble',
    [352, 640],
    'dark'
  );

  const statueSanZanobiMat = createSculptureReliefMaterial(
    FIRENZE_ATLAS_URLS.scultureStatue,
    [0.508, 0.012, 0.256, 0.976],
    'marble',
    anisotropy,
    trackTex,
    trackMat,
    [352, 640]
  );
  attachSculptureBackAtlas(
    statueSanZanobiMat,
    FIRENZE_ATLAS_URLS.scultureBack,
    [0.537, 0.050, 0.196, 0.907],
    'marble',
    [352, 640],
    'dark'
  );

  const verrocchioCrossMat = createSculptureReliefMaterial(
    FIRENZE_ATLAS_URLS.scultureStatue,
    [0.782, 0.012, 0.210, 0.472],
    'bronze',
    anisotropy,
    trackTex,
    trackMat,
    [320, 448]
  );

  const marzoccoLionMat = createSculptureReliefMaterial(
    FIRENZE_ATLAS_URLS.scultureStatue,
    [0.782, 0.512, 0.210, 0.476],
    'limestone',
    anisotropy,
    trackTex,
    trackMat,
    [320, 448]
  );
  attachSculptureBackAtlas(
    marzoccoLionMat,
    FIRENZE_ATLAS_URLS.scultureBack,
    [0.786, 0.092, 0.186, 0.873],
    'limestone',
    [320, 448],
    'dark'
  );

  const lanternCrestMat = createSculptureReliefMaterial(
    FIRENZE_ATLAS_URLS.piazzaPalazzi,
    [0.535, 0.525, 0.205, 0.455],
    'marble',
    anisotropy,
    trackTex,
    trackMat,
    [320, 448]
  );

  // =========================================================================
  // 6. PIAZZA DEL DUOMO, LOGGIA DEL BIGALLO & FLORENTINE PALAZZI
  // =========================================================================
  const palazzoFacadeMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.piazzaPalazzi,
    [0.004, 0.006, 0.488, 0.486],
    {
      width: 1024,
      height: 768,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 2.4,
      roughness: 0.78,
      metalness: 0.02,
      fallbackColor: '#dcc79e',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const palazzoWarmMat = trackMat(palazzoFacadeMat.clone());
  palazzoWarmMat.color.setHex(0xe5bfa0);

  const bigalloLoggiaMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.piazzaPalazzi,
    [0.506, 0.180, 0.490, 0.312],
    {
      width: 1024,
      height: 512,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 2.9,
      roughness: 0.56,
      metalness: 0.03,
      fallbackColor: '#dad1c2',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const terracottaRoofMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.piazzaPalazzi,
    [0.535, 0.052, 0.440, 0.066],
    {
      width: 768,
      height: 256,
      tileable: true,
      repeatX: 4,
      repeatY: 2,
      normalStrength: 3.1,
      roughness: 0.84,
      metalness: 0.02,
      side: THREE.DoubleSide,
      fallbackColor: '#ba6342',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const piazzaPavingMat = createArchitecturalReliefMaterial(
    FIRENZE_ATLAS_URLS.piazzaPalazzi,
    [0.004, 0.508, 0.488, 0.486],
    {
      width: 1024,
      height: 1024,
      tileable: true,
      repeatX: 26,
      repeatY: 26,
      normalStrength: 2.2,
      roughness: 0.82,
      metalness: 0.03,
      fallbackColor: '#8d8374',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // =========================================================================
  // 7. VEINED PHYSICAL MARBLES, PIETRA SERENA, METALS & LIGHT EMISSIVES
  // =========================================================================
  const carraraTex = createVeinedStoneTextures([238, 234, 226], [194, 190, 184], 23, anisotropy, 2, 2);
  trackTex(carraraTex.map);
  trackTex(carraraTex.normalMap);
  const carraraMarbleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: carraraTex.map,
      normalMap: carraraTex.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.34,
      metalness: 0.03,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
    })
  );

  const verdeTex = createVeinedStoneTextures([38, 66, 52], [22, 42, 34], 59, anisotropy, 2, 2);
  trackTex(verdeTex.map);
  trackTex(verdeTex.normalMap);
  const verdePratoMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: verdeTex.map,
      normalMap: verdeTex.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.28,
      metalness: 0.04,
      clearcoat: 0.42,
      clearcoatRoughness: 0.22,
    })
  );

  const rossoTex = createVeinedStoneTextures([178, 114, 108], [218, 178, 170], 97, anisotropy, 2, 2);
  trackTex(rossoTex.map);
  trackTex(rossoTex.normalMap);
  const rossoMaremmaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: rossoTex.map,
      normalMap: rossoTex.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.3,
      metalness: 0.04,
      clearcoat: 0.38,
      clearcoatRoughness: 0.24,
    })
  );

  const serenaTex = createVeinedStoneTextures([122, 125, 128], [96, 98, 102], 143, anisotropy, 2, 3);
  trackTex(serenaTex.map);
  trackTex(serenaTex.normalMap);
  const pietraSerenaMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: serenaTex.map,
      normalMap: serenaTex.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughness: 0.78,
      metalness: 0.04,
    })
  );

  const gildedBronzeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2b850,
      roughness: 0.22,
      metalness: 0.94,
      clearcoat: 0.4,
      emissive: 0x332204,
      emissiveIntensity: 0.16,
    })
  );

  const antiqueBronzeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x3d4238,
      roughness: 0.36,
      metalness: 0.82,
      clearcoat: 0.18,
    })
  );

  const darkVoidMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x16171a,
      roughness: 0.92,
      metalness: 0.05,
    })
  );

  const lanternGlassGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffefd2,
      emissive: 0xffb858,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    })
  );

  const candleGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff5d4,
      emissive: 0xffb844,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    })
  );

  return {
    marbleWallMat,
    marbleLowerBandMat,
    facadeRoseMat,
    apostleArcadeMat,
    portalGableMat,
    bronzeDoorMat,
    domeBrickMat,
    marbleRibMat,
    carraraMarbleMat,
    verdePratoMat,
    rossoMaremmaMat,
    pietraSerenaMat,
    vasariFrescoMat,
    drumOculusMat,
    drumOculusAltMat,
    naveWallMat,
    marbleFloorMat,
    lancetGlassMat,
    vaultRibMat,
    uccelloClockMat,
    danteFrescoMat,
    chapelFrescoMatA,
    chapelFrescoMatB,
    chapelFrescoMatC,
    bandinelliChoirMat,
    highAltarPanelMat,
    cantoriaMat,
    campanileUpperMat,
    campanileCorniceMat,
    campanileReliefsMat,
    baptisteryWallMat,
    baptisteryIntWallMat,
    portaParadisoMat,
    baptisteryMosaicMat,
    statueProphetMat,
    statueMadonnaMat,
    statueSanZanobiMat,
    verrocchioCrossMat,
    marzoccoLionMat,
    lanternCrestMat,
    palazzoFacadeMat,
    palazzoWarmMat,
    bigalloLoggiaMat,
    terracottaRoofMat,
    piazzaPavingMat,
    gildedBronzeMat,
    antiqueBronzeMat,
    darkVoidMat,
    lanternGlassGlowMat,
    candleGlowMat,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
