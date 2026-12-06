import * as THREE from 'three';
import {
  attachSculptureBackAtlas,
  configureTexture,
  createArchitecturalReliefMaterial,
  createSculptureReliefMaterial,
  heightCanvasToNormalTexture,
  preloadAtlasUrls,
} from '../atlasUtils';

export const CHARTRES_ATLAS_URLS = {
  facadeSpires: '/src/assets/images/atlas_chartres_facade_spires_1796564926689.jpg',
  blueGlass: '/src/assets/images/atlas_chartres_blue_glass_1796564930572.jpg',
  interiorLabyrinth: '/src/assets/images/atlas_chartres_interior_labyrinth_1796564933330.jpg',
  transeptContext: '/src/assets/images/atlas_chartres_transept_context_1796564940136.jpg',
  sculpturesFront: '/src/assets/images/atlas_chartres_sculptures_front_1796564943250.jpg',
  statuesBack: '/src/assets/images/chartres_statues_back_1796564947124.jpg',
  exteriorMasonry: '/src/assets/images/chartres_exterior_masonry_1796586911588.jpg',
  westElevationRef: '/src/assets/images/chartres_west_elevation_1796586913331.jpg',
  flankWallsRef: '/src/assets/images/chartres_flank_walls_1796586914849.jpg',
  coverPlate: '/src/assets/images/monument_chartres_cathedral_1796458840234.jpg',
} as const;

const PRELOAD_CHARTRES_URLS: readonly string[] = [
  CHARTRES_ATLAS_URLS.facadeSpires,
  CHARTRES_ATLAS_URLS.blueGlass,
  CHARTRES_ATLAS_URLS.interiorLabyrinth,
  CHARTRES_ATLAS_URLS.transeptContext,
  CHARTRES_ATLAS_URLS.sculpturesFront,
  CHARTRES_ATLAS_URLS.statuesBack,
  CHARTRES_ATLAS_URLS.exteriorMasonry,
];

export async function preloadChartresTextureAssets(
  onProgress?: (loaded: number, total: number) => void
): Promise<void> {
  await preloadAtlasUrls(PRELOAD_CHARTRES_URLS, onProgress);
}

export interface ChartresMaterialLibrary {
  // Exterior Beauce Limestone, Spoked-Wheel Flying Buttresses, Spires, Portals & Copper Roof
  wheelButtressMat: THREE.MeshStandardMaterial;
  beauceAshlarMat: THREE.MeshStandardMaterial;
  carvedFriezeMat: THREE.MeshStandardMaterial;
  clocherVieuxScalesMat: THREE.MeshStandardMaterial;
  clocherNeufTraceryMat: THREE.MeshStandardMaterial;
  royalPortalTympanumMat: THREE.MeshStandardMaterial;
  portalOakDoorMat: THREE.MeshStandardMaterial;
  transeptPorchGableMat: THREE.MeshStandardMaterial;
  copperRoofMat: THREE.MeshStandardMaterial;
  cloitreHouseFacadeMat: THREE.MeshStandardMaterial;

  // Chartres Blue Stained Glass (Belle Verrière, Jesse/Passion Lancet, West & Transept Roses)
  belleVerriereMat: THREE.MeshStandardMaterial;
  chartresLancetMat: THREE.MeshStandardMaterial;
  westRoseMat: THREE.MeshStandardMaterial;
  transeptRoseMat: THREE.MeshStandardMaterial;

  // Interior Quadripartite Vaults, Walkable 1:1 Labyrinth, Clôture du Chœur, Floor & High Altar
  quadVaultMat: THREE.MeshStandardMaterial;
  labyrinthDiscMat: THREE.MeshStandardMaterial;
  clotureChoirMat: THREE.MeshStandardMaterial;
  naveFloorMat: THREE.MeshStandardMaterial;
  highAltarFrontMat: THREE.MeshStandardMaterial;

  // 3D Volumetric Sculptures with Authentic 180° Rear-View Atlases
  jambStatueColumnMat: THREE.MeshStandardMaterial;
  viergeDuPilierMat: THREE.MeshStandardMaterial;
  angeAuCadranMat: THREE.MeshStandardMaterial;
  assomptionBridanMat: THREE.MeshStandardMaterial;

  // Physical Stone, Bronze, Wood, Parvis Paving & Lighting Materials
  beauceStoneMat: THREE.MeshStandardMaterial;
  parvisPavingMat: THREE.MeshStandardMaterial;
  houseSlateRoofMat: THREE.MeshStandardMaterial;
  gildedGoldMat: THREE.MeshPhysicalMaterial;
  bronzeBellMat: THREE.MeshPhysicalMaterial;
  darkOakWoodMat: THREE.MeshStandardMaterial;
  candleGlowMat: THREE.MeshStandardMaterial;
  wroughtIronMat: THREE.MeshStandardMaterial;

  dispose: () => void;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createBeauceStoneTextures(
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  baseRgb: [number, number, number] = [215, 205, 185],
  rows = 12
): { map: THREE.CanvasTexture; normalMap: THREE.DataTexture } {
  const size = 1024;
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
  hCtx.fillStyle = '#848484';
  hCtx.fillRect(0, 0, size, size);

  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const cols = r % 3 === 0 ? 6 : 5;
    const colW = size / cols;
    const offset = ((r * 0.43) % 1) * colW;
    for (let k = -1; k <= cols + 1; k++) {
      const jitterW = (seededRand(r * 31 + k * 17) - 0.5) * (colW * 0.14);
      const x = k * colW + offset + jitterW;
      const wBlock = colW;
      const shade = Math.round((seededRand(r * 19 + k * 37) - 0.5) * 11);
      const warmShift = Math.round((seededRand(r * 43 + k * 29) - 0.5) * 5);
      const R = Math.min(255, Math.max(0, baseRgb[0] + shade + warmShift));
      const G = Math.min(255, Math.max(0, baseRgb[1] + shade));
      const B = Math.min(255, Math.max(0, baseRgb[2] + shade - warmShift));

      ctx.fillStyle = `rgb(${R},${G},${B})`;
      ctx.fillRect(x + 1.5, y + 1.5, wBlock - 3, rowH - 3);

      const hVal = 134 + shade;
      hCtx.fillStyle = `rgb(${hVal},${hVal},${hVal})`;
      hCtx.fillRect(x + 1.5, y + 1.5, wBlock - 3, rowH - 3);

      // Subtle vertical mortar joint
      ctx.fillStyle = 'rgba(130, 120, 102, 0.28)';
      ctx.fillRect(x, y, 2, rowH);
      hCtx.fillStyle = '#686868';
      hCtx.fillRect(x, y, 2, rowH);
    }
    // Subtle horizontal course joint
    ctx.fillStyle = 'rgba(124, 114, 96, 0.32)';
    ctx.fillRect(0, y, size, 2);
    hCtx.fillStyle = '#646464';
    hCtx.fillRect(0, y, size, 2);
  }

  // Fine natural limestone grain & calcite micro-speckles (zero geometric repetition)
  for (let i = 0; i < 2400; i++) {
    const gx = seededRand(i * 13 + 7) * size;
    const gy = seededRand(i * 29 + 11) * size;
    const gw = 2 + seededRand(i * 41) * 8;
    const gh = 1 + seededRand(i * 53) * 3;
    const isLight = seededRand(i * 67) > 0.5;
    ctx.fillStyle = isLight ? 'rgba(245, 238, 224, 0.12)' : 'rgba(135, 124, 105, 0.10)';
    ctx.fillRect(gx, gy, gw, gh);
  }

  const map = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, repeatX, repeatY);
  const normalMap = heightCanvasToNormalTexture(hCan, 1.15, anisotropy, repeatX, repeatY);
  return { map, normalMap };
}

/**
 * Multi-story Chartres Cloître Notre-Dame townhouse elevation texture (1024x1024):
 * - Ground floor: coursed Beauce limestone ashlar with arched stone shop/carriage portals
 * - 2nd & 3rd stories: warm limewashed Chartres plaster & oak timber framing with proportioned casement windows
 */
function createCloitreTownhouseTextures(
  anisotropy: number
): { map: THREE.CanvasTexture; normalMap: THREE.DataTexture } {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const hCan = document.createElement('canvas');
  hCan.width = size;
  hCan.height = size;
  const hCtx = hCan.getContext('2d')!;

  // Base warm Chartres limewashed plaster & Beauce limestone
  ctx.fillStyle = '#dcd1bc';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#888888';
  hCtx.fillRect(0, 0, size, size);

  // Horizontal stone courses on ground story (y = 670 .. 1024)
  ctx.fillStyle = '#cfc3ac';
  ctx.fillRect(0, 670, size, 354);
  for (let r = 0; r < 8; r++) {
    const ry = 670 + r * (354 / 8);
    ctx.fillStyle = 'rgba(115, 104, 88, 0.30)';
    ctx.fillRect(0, ry, size, 2);
    hCtx.fillStyle = '#686868';
    hCtx.fillRect(0, ry, size, 2);
  }

  // Molded stone stringcourses separating the 3 stories (y = 335, y = 668, y = 14)
  for (const sy of [12, 336, 668]) {
    ctx.fillStyle = '#c4b69c';
    ctx.fillRect(0, sy, size, 16);
    ctx.fillStyle = '#e7decb';
    ctx.fillRect(0, sy, size, 5);
    hCtx.fillStyle = '#b8b8b8';
    hCtx.fillRect(0, sy, size, 14);
  }

  // 4 architectural window bays across the 14 m tile width
  const bays = 4;
  const bayW = size / bays;
  for (let b = 0; b < bays; b++) {
    const bx = b * bayW;
    const cx = bx + bayW * 0.5;

    // Vertical oak/stone bay pilasters on upper stories
    ctx.fillStyle = '#7a634b';
    ctx.fillRect(bx + 6, 28, 12, 640);
    ctx.fillRect(bx + bayW - 18, 28, 12, 640);
    hCtx.fillStyle = '#a4a4a4';
    ctx.fillRect(bx + 6, 28, 12, 640);

    // Upper Story 3 (y = 64..264) & Story 2 (y = 392..602) Casement Windows
    for (const [wy, wh] of [
      [68, 190],
      [396, 204],
    ] as const) {
      const ww = 104;
      const wx = cx - ww * 0.5;
      // Stone window surround
      ctx.fillStyle = '#e4dac6';
      ctx.fillRect(wx - 10, wy - 10, ww + 20, wh + 20);
      hCtx.fillStyle = '#b4b4b4';
      hCtx.fillRect(wx - 10, wy - 10, ww + 20, wh + 20);

      // Recessed dark leaded window glass
      ctx.fillStyle = '#33383e';
      ctx.fillRect(wx, wy, ww, wh);
      hCtx.fillStyle = '#404040';
      hCtx.fillRect(wx, wy, ww, wh);

      // Stone mullion cross & subtle glass grid
      ctx.strokeStyle = 'rgba(210, 200, 182, 0.35)';
      ctx.lineWidth = 2;
      for (let gx = 1; gx < 4; gx++) {
        ctx.beginPath();
        ctx.moveTo(wx + (ww * gx) / 4, wy);
        ctx.lineTo(wx + (ww * gx) / 4, wy + wh);
        ctx.stroke();
      }
      for (let gy = 1; gy < 5; gy++) {
        ctx.beginPath();
        ctx.moveTo(wx, wy + (wh * gy) / 5);
        ctx.lineTo(wx + ww, wy + (wh * gy) / 5);
        ctx.stroke();
      }
      ctx.fillStyle = '#cfc3ac';
      ctx.fillRect(cx - 4, wy, 8, wh);
      ctx.fillRect(wx, wy + wh * 0.38, ww, 7);
    }

    // Ground Floor Arched Stone Portal or Shop Window (y = 724..1024)
    const gw = 118;
    const gh = 260;
    const gx = cx - gw * 0.5;
    const gy = 738;
    ctx.fillStyle = '#e0d5c0';
    ctx.beginPath();
    ctx.arc(cx, gy + gw * 0.5, gw * 0.5 + 12, Math.PI, 0);
    ctx.lineTo(gx + gw + 12, gy + gh);
    ctx.lineTo(gx - 12, gy + gh);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = b % 2 === 0 ? '#463323' : '#35393e';
    ctx.beginPath();
    ctx.arc(cx, gy + gw * 0.5, gw * 0.5, Math.PI, 0);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.lineTo(gx, gy + gh);
    ctx.closePath();
    ctx.fill();

    hCtx.fillStyle = '#464646';
    hCtx.fillRect(gx, gy, gw, gh);
  }

  const map = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, 1, 1);
  const normalMap = heightCanvasToNormalTexture(hCan, 1.6, anisotropy, 1, 1);
  return { map, normalMap };
}

/**
 * Seamless high-relief imbricated Beauce limestone fish-scales (écailles de pierre)
 * for the 105 m octagonal pyramid of Clocher Vieux (zero white sky corners!).
 */
function createImbricatedScalesTextures(
  anisotropy: number,
  repeatX = 6,
  repeatY = 14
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

  ctx.fillStyle = '#cfc5b0';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  const rows = 10;
  const cols = 8;
  const rowH = size / rows;
  const colW = size / cols;

  for (let r = rows; r >= -1; r--) {
    const cy = r * rowH;
    const offset = (Math.abs(r) % 2) * (colW * 0.5);
    for (let k = -1; k <= cols + 1; k++) {
      const cx = k * colW + offset;
      const shade = Math.round((seededRand(r * 23 + k * 41) - 0.5) * 18);
      const R = 208 + shade;
      const G = 198 + shade;
      const B = 177 + shade;

      ctx.beginPath();
      ctx.moveTo(cx - colW * 0.48, cy - rowH * 0.5);
      ctx.lineTo(cx + colW * 0.48, cy - rowH * 0.5);
      ctx.lineTo(cx + colW * 0.48, cy + rowH * 0.15);
      ctx.quadraticCurveTo(cx, cy + rowH * 0.68, cx - colW * 0.48, cy + rowH * 0.15);
      ctx.closePath();

      ctx.fillStyle = `rgb(${R},${G},${B})`;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(92, 84, 70, 0.55)';
      ctx.stroke();

      hCtx.beginPath();
      hCtx.moveTo(cx - colW * 0.48, cy - rowH * 0.5);
      hCtx.lineTo(cx + colW * 0.48, cy - rowH * 0.5);
      hCtx.lineTo(cx + colW * 0.48, cy + rowH * 0.15);
      hCtx.quadraticCurveTo(cx, cy + rowH * 0.68, cx - colW * 0.48, cy + rowH * 0.15);
      hCtx.closePath();
      hCtx.fillStyle = `rgb(${155 + shade},${155 + shade},${155 + shade})`;
      hCtx.fill();
      hCtx.lineWidth = 3;
      hCtx.strokeStyle = '#383838';
      hCtx.stroke();
    }
  }

  const map = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, repeatX, repeatY);
  const normalMap = heightCanvasToNormalTexture(hCan, 2.4, anisotropy, repeatX, repeatY);
  return { map, normalMap };
}

/**
 * Seamless high-relief carved Flamboyant Gothic stone tracery (Beauce limestone lancets,
 * gabled arcades, and quatrefoil rosettes) for Jehan de Beauce's 113 m Clocher Neuf.
 */
function createFlamboyantTraceryTextures(
  anisotropy: number,
  repeatX = 6,
  repeatY = 10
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

  // Warm Beauce limestone ashlar base matching Clocher Vieux
  ctx.fillStyle = '#cfc5b0';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#969696';
  hCtx.fillRect(0, 0, size, size);

  // Subtle horizontal stone courses
  const courseRows = 16;
  const courseH = size / courseRows;
  for (let r = 0; r < courseRows; r++) {
    const y = r * courseH;
    ctx.fillStyle = 'rgba(110, 100, 84, 0.25)';
    ctx.fillRect(0, y, size, 1.5);
    hCtx.fillStyle = '#6e6e6e';
    hCtx.fillRect(0, y, size, 2);
  }

  const baysX = 4;
  const baysY = 4;
  const bw = size / baysX;
  const bh = size / baysY;

  for (let by = 0; by < baysY; by++) {
    for (let bx = 0; bx < baysX; bx++) {
      const x0 = bx * bw;
      const y0 = by * bh;
      const cx = x0 + bw * 0.5;

      // Warm stone shadow recess inside pointed Flamboyant tracery panel
      ctx.beginPath();
      ctx.moveTo(x0 + 18, y0 + bh - 12);
      ctx.lineTo(x0 + 18, y0 + bh * 0.42);
      ctx.quadraticCurveTo(x0 + 18, y0 + 16, cx, y0 + 12);
      ctx.quadraticCurveTo(x0 + bw - 18, y0 + 16, x0 + bw - 18, y0 + bh * 0.42);
      ctx.lineTo(x0 + bw - 18, y0 + bh - 12);
      ctx.closePath();
      ctx.fillStyle = '#9f947e';
      ctx.fill();

      hCtx.beginPath();
      hCtx.moveTo(x0 + 18, y0 + bh - 12);
      hCtx.lineTo(x0 + 18, y0 + bh * 0.42);
      hCtx.quadraticCurveTo(x0 + 18, y0 + 16, cx, y0 + 12);
      hCtx.quadraticCurveTo(x0 + bw - 18, y0 + 16, x0 + bw - 18, y0 + bh * 0.42);
      hCtx.lineTo(x0 + bw - 18, y0 + bh - 12);
      hCtx.closePath();
      hCtx.fillStyle = '#4c4c4c';
      hCtx.fill();

      // Carved stone gable molding, central mullion & Flamboyant rosette
      ctx.strokeStyle = '#dfd5c0';
      ctx.lineWidth = 6;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, y0 + bh * 0.34);
      ctx.lineTo(cx, y0 + bh - 12);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, y0 + bh * 0.30, bw * 0.16, 0, Math.PI * 2);
      ctx.stroke();

      hCtx.strokeStyle = '#dcdcdc';
      hCtx.lineWidth = 7;
      hCtx.stroke();
      hCtx.beginPath();
      hCtx.moveTo(cx, y0 + bh * 0.34);
      hCtx.lineTo(cx, y0 + bh - 12);
      hCtx.stroke();
      hCtx.beginPath();
      hCtx.arc(cx, y0 + bh * 0.30, bw * 0.16, 0, Math.PI * 2);
      hCtx.stroke();
    }
  }

  const map = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, repeatX, repeatY);
  const normalMap = heightCanvasToNormalTexture(hCan, 2.2, anisotropy, repeatX, repeatY);
  return { map, normalMap };
}

export function createChartresMaterialLibrary(
  anisotropy: number
): ChartresMaterialLibrary {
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
  // 1. EXTERIOR FACADE, SPOKED-WHEEL FLYING BUTTRESSES, SPIRES & PORTALS
  // =========================================================================
  const wheelButtressMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.facadeSpires,
    [0.012, 0.012, 0.476, 0.476],
    {
      width: 768,
      height: 768,
      normalStrength: 2.9,
      roughness: 0.74,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#d7cdb8',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const beauceAshlarMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.exteriorMasonry,
    [0.025, 0.025, 0.450, 0.450],
    {
      width: 1024,
      height: 1024,
      tileable: true,
      repeatX: 1,
      repeatY: 1,
      normalStrength: 2.3,
      roughness: 0.78,
      metalness: 0.03,
      side: THREE.DoubleSide,
      fallbackColor: '#ded2bb',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  beauceAshlarMat.userData.worldMeterUV = true;

  const carvedFriezeMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.exteriorMasonry,
    [0.025, 0.535, 0.450, 0.435],
    {
      width: 1024,
      height: 512,
      tileable: true,
      repeatX: 1,
      repeatY: 1,
      normalStrength: 3.1,
      roughness: 0.74,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#d8cab0',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  carvedFriezeMat.userData.worldMeterUV = true;

  const vieuxScalesTex = createImbricatedScalesTextures(anisotropy, 6, 14);
  trackTex(vieuxScalesTex.map);
  trackTex(vieuxScalesTex.normalMap);
  const clocherVieuxScalesMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: vieuxScalesTex.map,
      normalMap: vieuxScalesTex.normalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughness: 0.75,
      metalness: 0.04,
      side: THREE.DoubleSide,
    })
  );

  const neufTraceryTex = createFlamboyantTraceryTextures(anisotropy, 4, 8);
  trackTex(neufTraceryTex.map);
  trackTex(neufTraceryTex.normalMap);
  const clocherNeufTraceryMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: neufTraceryTex.map,
      normalMap: neufTraceryTex.normalMap,
      normalScale: new THREE.Vector2(1.5, 1.5),
      roughness: 0.72,
      metalness: 0.05,
      side: THREE.DoubleSide,
    })
  );

  const royalPortalTympanumMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.facadeSpires,
    [0.108, 0.585, 0.284, 0.398],
    {
      width: 768,
      height: 768,
      normalStrength: 3.1,
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#dcd0b8',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const portalOakDoorMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.facadeSpires,
    [0.512, 0.512, 0.476, 0.476],
    {
      width: 768,
      height: 768,
      normalStrength: 3.1,
      roughness: 0.58,
      metalness: 0.24,
      side: THREE.DoubleSide,
      fallbackColor: '#3f2e22',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const transeptPorchGableMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.transeptContext,
    [0.115, 0.015, 0.270, 0.385],
    {
      width: 768,
      height: 768,
      normalStrength: 3.0,
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#dcd2be',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const copperRoofMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.transeptContext,
    [0.512, 0.512, 0.476, 0.476],
    {
      width: 768,
      height: 768,
      tileable: true,
      repeatX: 4,
      repeatY: 3,
      normalStrength: 2.6,
      roughness: 0.48,
      metalness: 0.32,
      side: THREE.DoubleSide,
      fallbackColor: '#569c84',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const cloitreHouseTex = createCloitreTownhouseTextures(anisotropy);
  trackTex(cloitreHouseTex.map);
  trackTex(cloitreHouseTex.normalMap);
  const cloitreHouseFacadeMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: cloitreHouseTex.map,
      normalMap: cloitreHouseTex.normalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughness: 0.76,
      metalness: 0.04,
      side: THREE.DoubleSide,
    })
  );

  // =========================================================================
  // 2. LUMINOUS CHARTRES BLUE STAINED GLASS (SHAPED LANCETS & CIRCULAR ROSES)
  // =========================================================================
  const belleVerriereMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.blueGlass,
    [0.024, 0.052, 0.202, 0.883],
    {
      width: 512,
      height: 1024,
      keyOutDarkHoles: false,
      normalStrength: 1.8,
      roughness: 0.46,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#1d55cc',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  belleVerriereMat.emissive = new THREE.Color(0xffffff);
  belleVerriereMat.emissiveMap = belleVerriereMat.map;
  belleVerriereMat.emissiveIntensity = 0.65;

  const chartresLancetMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.blueGlass,
    [0.274, 0.055, 0.202, 0.877],
    {
      width: 512,
      height: 1024,
      keyOutDarkHoles: false,
      normalStrength: 1.8,
      roughness: 0.46,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#1f4eb8',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  chartresLancetMat.emissive = new THREE.Color(0xffffff);
  chartresLancetMat.emissiveMap = chartresLancetMat.map;
  chartresLancetMat.emissiveIntensity = 0.62;

  const westRoseMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.blueGlass,
    [0.512, 0.098, 0.226, 0.424],
    {
      width: 768,
      height: 768,
      keyOutDarkHoles: false,
      normalStrength: 2.0,
      roughness: 0.46,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#2d58be',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  westRoseMat.emissive = new THREE.Color(0xffffff);
  westRoseMat.emissiveMap = westRoseMat.map;
  westRoseMat.emissiveIntensity = 0.62;

  const transeptRoseMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.blueGlass,
    [0.762, 0.098, 0.224, 0.402],
    {
      width: 768,
      height: 768,
      keyOutDarkHoles: false,
      normalStrength: 2.0,
      roughness: 0.46,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#2452bd',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  transeptRoseMat.emissive = new THREE.Color(0xffffff);
  transeptRoseMat.emissiveMap = transeptRoseMat.map;
  transeptRoseMat.emissiveIntensity = 0.62;

  // =========================================================================
  // 3. INTERIOR QUADRIPARTITE VAULTS, 1:1 WALKABLE LABYRINTH & CLÔTURE DU CHŒUR
  // =========================================================================
  const quadVaultMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.interiorLabyrinth,
    [0.012, 0.012, 0.476, 0.476],
    {
      width: 768,
      height: 768,
      tileable: true,
      repeatX: 1,
      repeatY: 1,
      normalStrength: 2.5,
      roughness: 0.68,
      metalness: 0.05,
      side: THREE.DoubleSide,
      fallbackColor: '#d6c29f',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // 11-Circuit Pavement Labyrinth (Ø 12.85 m) with polygonOffset to prevent z-fighting on floor
  const labyrinthDiscMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.interiorLabyrinth,
    [0.604, 0.006, 0.284, 0.488],
    {
      width: 1024,
      height: 1024,
      normalStrength: 2.2,
      roughness: 0.46,
      metalness: 0.06,
      fallbackColor: '#e2dac7',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  labyrinthDiscMat.polygonOffset = true;
  labyrinthDiscMat.polygonOffsetFactor = -2;

  // Renaissance sculpted Clôture du Chœur by Jehan de Beauce (cropped strictly on white stone relief below the dark background)
  const clotureChoirMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.interiorLabyrinth,
    [0.012, 0.655, 0.476, 0.335],
    {
      width: 1024,
      height: 768,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 3.4,
      roughness: 0.62,
      metalness: 0.05,
      side: THREE.DoubleSide,
      fallbackColor: '#e6dfd0',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const naveFloorMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.interiorLabyrinth,
    [0.512, 0.512, 0.476, 0.476],
    {
      width: 768,
      height: 768,
      tileable: true,
      repeatX: 10,
      repeatY: 22,
      normalStrength: 2.1,
      roughness: 0.64,
      metalness: 0.04,
      fallbackColor: '#cec3ad',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const highAltarFrontMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.transeptContext,
    [0.512, 0.012, 0.476, 0.476],
    {
      width: 768,
      height: 768,
      normalStrength: 2.8,
      roughness: 0.34,
      metalness: 0.68,
      side: THREE.DoubleSide,
      fallbackColor: '#c99b3b',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // =========================================================================
  // 4. TRUE 3D VOLUMETRIC SCULPTURES WITH AUTHENTIC 180° REAR-VIEW ATLASES
  // =========================================================================
  const jambStatueColumnMat = createSculptureReliefMaterial(
    CHARTRES_ATLAS_URLS.sculpturesFront,
    [0.048, 0.095, 0.150, 0.840],
    'limestone',
    anisotropy,
    trackTex,
    trackMat,
    [288, 640],
    'dark'
  );
  attachSculptureBackAtlas(
    jambStatueColumnMat,
    CHARTRES_ATLAS_URLS.statuesBack,
    [0.048, 0.040, 0.152, 0.945],
    'limestone',
    [288, 640],
    'dark'
  );

  const viergeDuPilierMat = createSculptureReliefMaterial(
    CHARTRES_ATLAS_URLS.sculpturesFront,
    [0.292, 0.115, 0.160, 0.818],
    'bronze',
    anisotropy,
    trackTex,
    trackMat,
    [288, 640],
    'dark'
  );
  attachSculptureBackAtlas(
    viergeDuPilierMat,
    CHARTRES_ATLAS_URLS.statuesBack,
    [0.268, 0.055, 0.214, 0.935],
    'bronze',
    [288, 640],
    'dark'
  );

  const angeAuCadranMat = createSculptureReliefMaterial(
    CHARTRES_ATLAS_URLS.sculpturesFront,
    [0.515, 0.115, 0.220, 0.818],
    'limestone',
    anisotropy,
    trackTex,
    trackMat,
    [320, 640],
    'dark'
  );
  attachSculptureBackAtlas(
    angeAuCadranMat,
    CHARTRES_ATLAS_URLS.statuesBack,
    [0.520, 0.055, 0.212, 0.935],
    'limestone',
    [320, 640],
    'dark'
  );

  const assomptionBridanMat = createSculptureReliefMaterial(
    CHARTRES_ATLAS_URLS.sculpturesFront,
    [0.762, 0.102, 0.222, 0.832],
    'marble',
    anisotropy,
    trackTex,
    trackMat,
    [384, 640],
    'dark'
  );
  attachSculptureBackAtlas(
    assomptionBridanMat,
    CHARTRES_ATLAS_URLS.statuesBack,
    [0.768, 0.055, 0.212, 0.925],
    'marble',
    [384, 640],
    'dark'
  );

  // =========================================================================
  // 5. PHYSICAL BEAUCE STONE, PARVIS PAVING, GILDED BRONZE, BELL & LIGHTING
  // =========================================================================
  const stoneTex = createBeauceStoneTextures(anisotropy, 1, 1, [220, 210, 191], 12);
  trackTex(stoneTex.map);
  trackTex(stoneTex.normalMap);

  const beauceStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: stoneTex.map,
      normalMap: stoneTex.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.78,
      metalness: 0.03,
      side: THREE.DoubleSide,
    })
  );
  beauceStoneMat.userData.worldMeterUV = true;

  const parvisTex = createBeauceStoneTextures(anisotropy, 18, 24, [164, 156, 142], 14);
  trackTex(parvisTex.map);
  trackTex(parvisTex.normalMap);

  const parvisPavingMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: parvisTex.map,
      normalMap: parvisTex.normalMap,
      normalScale: new THREE.Vector2(1.3, 1.3),
      roughness: 0.84,
      metalness: 0.03,
    })
  );

  const roofSlateTex = createBeauceStoneTextures(anisotropy, 6, 4, [72, 78, 86]);
  trackTex(roofSlateTex.map);
  trackTex(roofSlateTex.normalMap);

  const houseSlateRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: roofSlateTex.map,
      normalMap: roofSlateTex.normalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughness: 0.62,
      metalness: 0.14,
    })
  );

  const gildedGoldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe8bf52,
      roughness: 0.22,
      metalness: 0.94,
      clearcoat: 0.45,
      emissive: 0x3b2606,
      emissiveIntensity: 0.18,
    })
  );

  const bronzeBellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x7b623b,
      roughness: 0.34,
      metalness: 0.86,
      clearcoat: 0.25,
    })
  );

  const darkOakWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x493020,
      roughness: 0.62,
      metalness: 0.08,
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

  const wroughtIronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e2229,
      roughness: 0.42,
      metalness: 0.82,
    })
  );

  return {
    wheelButtressMat,
    beauceAshlarMat,
    carvedFriezeMat,
    clocherVieuxScalesMat,
    clocherNeufTraceryMat,
    royalPortalTympanumMat,
    portalOakDoorMat,
    transeptPorchGableMat,
    copperRoofMat,
    cloitreHouseFacadeMat,
    belleVerriereMat,
    chartresLancetMat,
    westRoseMat,
    transeptRoseMat,
    quadVaultMat,
    labyrinthDiscMat,
    clotureChoirMat,
    naveFloorMat,
    highAltarFrontMat,
    jambStatueColumnMat,
    viergeDuPilierMat,
    angeAuCadranMat,
    assomptionBridanMat,
    beauceStoneMat,
    parvisPavingMat,
    houseSlateRoofMat,
    gildedGoldMat,
    bronzeBellMat,
    darkOakWoodMat,
    candleGlowMat,
    wroughtIronMat,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
