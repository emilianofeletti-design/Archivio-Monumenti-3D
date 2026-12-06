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
  coverPlate: '/src/assets/images/monument_chartres_cathedral_1796458840234.jpg',
} as const;

const PRELOAD_CHARTRES_URLS: readonly string[] = [
  CHARTRES_ATLAS_URLS.facadeSpires,
  CHARTRES_ATLAS_URLS.blueGlass,
  CHARTRES_ATLAS_URLS.interiorLabyrinth,
  CHARTRES_ATLAS_URLS.transeptContext,
  CHARTRES_ATLAS_URLS.sculpturesFront,
  CHARTRES_ATLAS_URLS.statuesBack,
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
  repeatX = 3,
  repeatY = 3,
  baseRgb: [number, number, number] = [216, 206, 186]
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
  hCtx.fillStyle = '#868686';
  hCtx.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const cols = 4;
    const colW = size / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let k = -1; k <= cols; k++) {
      const x = k * colW + offset;
      const shade = Math.round((seededRand(r * 19 + k * 37) - 0.5) * 16);
      ctx.fillStyle = `rgb(${baseRgb[0] + shade},${baseRgb[1] + shade},${baseRgb[2] + shade})`;
      ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
      hCtx.fillStyle = `rgb(${138 + shade},${138 + shade},${138 + shade})`;
      hCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
    }
    ctx.fillStyle = 'rgba(122, 114, 98, 0.36)';
    ctx.fillRect(0, y, size, 2);
    hCtx.fillStyle = '#606060';
    hCtx.fillRect(0, y, size, 2);
  }

  const map = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, repeatX, repeatY);
  const normalMap = heightCanvasToNormalTexture(hCan, 1.45, anisotropy, repeatX, repeatY);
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
 * Seamless high-relief carved Flamboyant Gothic stone tracery (mouchette & lancet stone ribs
 * over recessed shadow) for Jehan de Beauce's 113 m Clocher Neuf (zero white sky corners!).
 */
function createFlamboyantTraceryTextures(
  anisotropy: number,
  repeatX = 4,
  repeatY = 8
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

  // Warm Beauce limestone base
  ctx.fillStyle = '#d3c8b2';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#a8a8a8';
  hCtx.fillRect(0, 0, size, size);

  const baysX = 4;
  const baysY = 4;
  const bw = size / baysX;
  const bh = size / baysY;

  for (let by = 0; by < baysY; by++) {
    for (let bx = 0; bx < baysX; bx++) {
      const x0 = bx * bw;
      const y0 = by * bh;
      const cx = x0 + bw * 0.5;

      // Deeply carved Gothic pointed-arch tracery recess
      ctx.beginPath();
      ctx.moveTo(x0 + 14, y0 + bh - 10);
      ctx.lineTo(x0 + 14, y0 + bh * 0.38);
      ctx.quadraticCurveTo(x0 + 14, y0 + 12, cx, y0 + 10);
      ctx.quadraticCurveTo(x0 + bw - 14, y0 + 12, x0 + bw - 14, y0 + bh * 0.38);
      ctx.lineTo(x0 + bw - 14, y0 + bh - 10);
      ctx.closePath();
      ctx.fillStyle = '#5a5245';
      ctx.fill();

      hCtx.beginPath();
      hCtx.moveTo(x0 + 14, y0 + bh - 10);
      hCtx.lineTo(x0 + 14, y0 + bh * 0.38);
      hCtx.quadraticCurveTo(x0 + 14, y0 + 12, cx, y0 + 10);
      hCtx.quadraticCurveTo(x0 + bw - 14, y0 + 12, x0 + bw - 14, y0 + bh * 0.38);
      hCtx.lineTo(x0 + bw - 14, y0 + bh - 10);
      hCtx.closePath();
      hCtx.fillStyle = '#303030';
      hCtx.fill();

      // Carved stone mullion & Flamboyant oculus rings inside each bay
      ctx.strokeStyle = '#ddd3be';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx, y0 + bh * 0.32);
      ctx.lineTo(cx, y0 + bh - 10);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, y0 + bh * 0.28, bw * 0.18, 0, Math.PI * 2);
      ctx.stroke();

      hCtx.strokeStyle = '#e0e0e0';
      hCtx.lineWidth = 8;
      hCtx.beginPath();
      hCtx.moveTo(cx, y0 + bh * 0.32);
      hCtx.lineTo(cx, y0 + bh - 10);
      hCtx.stroke();
      hCtx.beginPath();
      hCtx.arc(cx, y0 + bh * 0.28, bw * 0.18, 0, Math.PI * 2);
      hCtx.stroke();
    }
  }

  const map = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, repeatX, repeatY);
  const normalMap = heightCanvasToNormalTexture(hCan, 2.6, anisotropy, repeatX, repeatY);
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
    CHARTRES_ATLAS_URLS.facadeSpires,
    [0.038, 0.015, 0.145, 0.210],
    {
      width: 512,
      height: 512,
      tileable: true,
      repeatX: 2,
      repeatY: 2,
      normalStrength: 2.4,
      roughness: 0.78,
      metalness: 0.03,
      side: THREE.DoubleSide,
      fallbackColor: '#dad0bc',
    },
    anisotropy,
    trackTex,
    trackMat
  );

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
    [0.012, 0.508, 0.476, 0.480],
    {
      width: 768,
      height: 768,
      normalStrength: 3.3,
      roughness: 0.7,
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

  const cloitreHouseFacadeMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.transeptContext,
    [0.012, 0.512, 0.476, 0.476],
    {
      width: 768,
      height: 768,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 2.6,
      roughness: 0.76,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#d4c6b0',
    },
    anisotropy,
    trackTex,
    trackMat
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
      normalStrength: 1.9,
      roughness: 0.16,
      metalness: 0.12,
      side: THREE.DoubleSide,
      fallbackColor: '#1d55cc',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  belleVerriereMat.emissive = new THREE.Color(0x88b4ff);
  belleVerriereMat.emissiveMap = belleVerriereMat.map;
  belleVerriereMat.emissiveIntensity = 1.18;

  const chartresLancetMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.blueGlass,
    [0.274, 0.055, 0.202, 0.877],
    {
      width: 512,
      height: 1024,
      keyOutDarkHoles: false,
      normalStrength: 1.9,
      roughness: 0.16,
      metalness: 0.12,
      side: THREE.DoubleSide,
      fallbackColor: '#1f4eb8',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  chartresLancetMat.emissive = new THREE.Color(0x82aeff);
  chartresLancetMat.emissiveMap = chartresLancetMat.map;
  chartresLancetMat.emissiveIntensity = 1.12;

  const westRoseMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.blueGlass,
    [0.512, 0.098, 0.226, 0.424],
    {
      width: 768,
      height: 768,
      keyOutDarkHoles: false,
      normalStrength: 2.2,
      roughness: 0.18,
      metalness: 0.14,
      side: THREE.DoubleSide,
      fallbackColor: '#2d58be',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  westRoseMat.emissive = new THREE.Color(0x94b8ff);
  westRoseMat.emissiveMap = westRoseMat.map;
  westRoseMat.emissiveIntensity = 1.08;

  const transeptRoseMat = createArchitecturalReliefMaterial(
    CHARTRES_ATLAS_URLS.blueGlass,
    [0.762, 0.098, 0.224, 0.402],
    {
      width: 768,
      height: 768,
      keyOutDarkHoles: false,
      normalStrength: 2.2,
      roughness: 0.18,
      metalness: 0.14,
      side: THREE.DoubleSide,
      fallbackColor: '#2452bd',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  transeptRoseMat.emissive = new THREE.Color(0x8eb4ff);
  transeptRoseMat.emissiveMap = transeptRoseMat.map;
  transeptRoseMat.emissiveIntensity = 1.08;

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
  const stoneTex = createBeauceStoneTextures(anisotropy, 3, 3, [218, 208, 188]);
  trackTex(stoneTex.map);
  trackTex(stoneTex.normalMap);

  const beauceStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: stoneTex.map,
      normalMap: stoneTex.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: 0.78,
      metalness: 0.03,
    })
  );

  const parvisTex = createBeauceStoneTextures(anisotropy, 18, 24, [164, 156, 142]);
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
