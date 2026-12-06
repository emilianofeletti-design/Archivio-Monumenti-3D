import * as THREE from 'three';
import {
  attachSculptureBackAtlas,
  configureTexture,
  createArchitecturalReliefMaterial,
  createSculptureReliefMaterial,
  heightCanvasToNormalTexture,
  preloadAtlasUrls,
} from '../atlasUtils';

export const SAINTE_CHAPELLE_ATLAS_URLS = {
  facadeRoof: '/src/assets/images/atlas_sainte_chapelle_facade_roof_1796554188636.jpg',
  stainedGlass: '/src/assets/images/atlas_sainte_chapelle_stained_glass_1796554194402.jpg',
  upperPolychromy: '/src/assets/images/atlas_sainte_chapelle_upper_polychromy_1796554191204.jpg',
  lowerChapel: '/src/assets/images/atlas_sainte_chapelle_lower_chapel_1796554193368.jpg',
  relicsApostles: '/src/assets/images/atlas_sainte_chapelle_relics_apostles_1796554193554.jpg',
  statuesBack: '/src/assets/images/sainte_chapelle_back_1796563118932.jpg',
  coverPlate: '/src/assets/images/monument_sainte_chapelle_1796458840686.jpg',
} as const;

const PRELOAD_SAINTE_CHAPELLE_URLS: readonly string[] = [
  SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
  SAINTE_CHAPELLE_ATLAS_URLS.stainedGlass,
  SAINTE_CHAPELLE_ATLAS_URLS.upperPolychromy,
  SAINTE_CHAPELLE_ATLAS_URLS.lowerChapel,
  SAINTE_CHAPELLE_ATLAS_URLS.relicsApostles,
  SAINTE_CHAPELLE_ATLAS_URLS.statuesBack,
];

export async function preloadSainteChapelleTextureAssets(
  onProgress?: (loaded: number, total: number) => void
): Promise<void> {
  await preloadAtlasUrls(PRELOAD_SAINTE_CHAPELLE_URLS, onProgress);
}

export interface SainteChapelleMaterialLibrary {
  // Exterior Lutetian limestone, portals, rose, slate roof & gilded cresting
  westPortalGableMat: THREE.MeshStandardMaterial;
  roseWindowMat: THREE.MeshStandardMaterial;
  limestoneButtressMat: THREE.MeshStandardMaterial;
  ashlarLimestoneMat: THREE.MeshStandardMaterial;
  slateRoofMat: THREE.MeshStandardMaterial;
  gildedCrestMat: THREE.MeshStandardMaterial;

  // Stained Glass (zero dark corners, pure glowing glass on pointed lancets)
  lancetNaveLeftMat: THREE.MeshStandardMaterial;
  lancetApseCenterMat: THREE.MeshStandardMaterial;
  lancetNaveRightMat: THREE.MeshStandardMaterial;

  // Upper Chapel Polychromy, Vaults & Floor
  upperVaultMat: THREE.MeshStandardMaterial;
  upperDadoMat: THREE.MeshStandardMaterial;
  heraldicTapestryMat: THREE.MeshStandardMaterial;
  upperFloorMat: THREE.MeshStandardMaterial;

  // Lower Chapel Vaults, Frescoed Dado, Portal Tympanum, Doors & Palais Courtyard
  lowerVaultMat: THREE.MeshStandardMaterial;
  lowerDadoMat: THREE.MeshStandardMaterial;
  portalTympanumMat: THREE.MeshStandardMaterial;
  portalOakDoorMat: THREE.MeshStandardMaterial;
  palaisFacadeMat: THREE.MeshStandardMaterial;
  courtyardPavingMat: THREE.MeshStandardMaterial;

  // True 3D Volumetric Sculptures & Relics (light studio backdrop cleanly keyed out)
  apostleStatueMat: THREE.MeshStandardMaterial;
  saintLouisStatueMat: THREE.MeshStandardMaterial;
  grandeChasseMat: THREE.MeshStandardMaterial;
  flecheSpireMat: THREE.MeshStandardMaterial;

  // Architectural PBR stone, gilded bronze, wood & emissive candle/lamp materials
  lutetianStoneMat: THREE.MeshStandardMaterial;
  gildedGoldMat: THREE.MeshPhysicalMaterial;
  polychromePierMat: THREE.MeshPhysicalMaterial;
  ribGildedStoneMat: THREE.MeshStandardMaterial;
  darkLeadMat: THREE.MeshPhysicalMaterial;
  darkOakWoodMat: THREE.MeshStandardMaterial;
  altarLinenMat: THREE.MeshStandardMaterial;
  candleGlowMat: THREE.MeshStandardMaterial;
  wroughtIronMat: THREE.MeshStandardMaterial;

  dispose: () => void;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createLutetianStoneTextures(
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

  ctx.fillStyle = '#ddd3be';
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
      ctx.fillStyle = `rgb(${221 + shade},${211 + shade},${190 + shade})`;
      ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
      hCtx.fillStyle = `rgb(${138 + shade},${138 + shade},${138 + shade})`;
      hCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
    }
    // Mortar line
    ctx.fillStyle = 'rgba(130, 120, 102, 0.38)';
    ctx.fillRect(0, y, size, 2);
    hCtx.fillStyle = '#606060';
    hCtx.fillRect(0, y, size, 2);
  }

  for (let i = 0; i < 65; i++) {
    const px = seededRand(i * 11 + 5) * size;
    const py = seededRand(i * 17 + 9) * size;
    const rad = 10 + seededRand(i * 23) * 32;
    ctx.fillStyle = 'rgba(154, 142, 120, 0.06)';
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, repeatX, repeatY);
  const normalMap = heightCanvasToNormalTexture(hCan, 1.45, anisotropy, repeatX, repeatY);
  return { map, normalMap };
}

export function createSainteChapelleMaterialLibrary(
  anisotropy: number
): SainteChapelleMaterialLibrary {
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
  // 1. EXTERIOR FACADE, APOCALYPSE ROSE, LIMESTONE & PARISIAN SLATE ROOF
  // =========================================================================
  const westPortalGableMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
    [0.008, 0.008, 0.480, 0.480],
    {
      width: 768,
      height: 768,
      normalStrength: 2.9,
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#dad0bc',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Flamboyant Apocalypse Rose strictly cropped inside round glass + carved stone ring
  const roseWindowMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
    [0.625, 0.030, 0.250, 0.435],
    {
      width: 768,
      height: 768,
      keyOutDarkHoles: false,
      normalStrength: 2.6,
      roughness: 0.18,
      metalness: 0.14,
      side: THREE.DoubleSide,
      fallbackColor: '#3f62b5',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  roseWindowMat.emissive = new THREE.Color(0x88a4ee);
  roseWindowMat.emissiveMap = roseWindowMat.map;
  roseWindowMat.emissiveIntensity = 1.05;

  const limestoneButtressMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
    [0.010, 0.512, 0.478, 0.476],
    {
      width: 768,
      height: 768,
      tileable: true,
      repeatX: 1,
      repeatY: 1,
      normalStrength: 2.8,
      roughness: 0.76,
      metalness: 0.03,
      side: THREE.DoubleSide,
      fallbackColor: '#dcd2bd',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const ashlarLimestoneMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
    [0.165, 0.525, 0.165, 0.435],
    {
      width: 512,
      height: 768,
      tileable: true,
      repeatX: 2,
      repeatY: 2,
      normalStrength: 2.5,
      roughness: 0.78,
      metalness: 0.03,
      side: THREE.DoubleSide,
      fallbackColor: '#dfd6c2',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Dark Parisian slate roof tiles (bottom half of BR quadrant ONLY — zero sky!)
  const slateRoofMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
    [0.508, 0.742, 0.484, 0.250],
    {
      width: 768,
      height: 512,
      tileable: true,
      repeatX: 4,
      repeatY: 3,
      normalStrength: 3.1,
      roughness: 0.56,
      metalness: 0.16,
      side: THREE.DoubleSide,
      fallbackColor: '#363b42',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Gilded fleur-de-lis roof ridge cresting (light backdrop keyed cleanly!)
  const gildedCrestMat = createSculptureReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.facadeRoof,
    [0.508, 0.525, 0.484, 0.190],
    'bronze',
    anisotropy,
    trackTex,
    trackMat,
    [512, 256],
    'light'
  );

  // =========================================================================
  // 2. THREE LUMINOUS STAINED GLASS LANCET CYCLES (ZERO DARK HOLES)
  // =========================================================================
  const lancetNaveLeftMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.stainedGlass,
    [0.014, 0.145, 0.342, 0.835],
    {
      width: 768,
      height: 1024,
      keyOutDarkHoles: false,
      normalStrength: 2.0,
      roughness: 0.16,
      metalness: 0.12,
      side: THREE.DoubleSide,
      fallbackColor: '#2d55b8',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  lancetNaveLeftMat.emissive = new THREE.Color(0x9cb8ff);
  lancetNaveLeftMat.emissiveMap = lancetNaveLeftMat.map;
  lancetNaveLeftMat.emissiveIntensity = 1.15;

  const lancetApseCenterMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.stainedGlass,
    [0.386, 0.120, 0.228, 0.850],
    {
      width: 512,
      height: 1024,
      keyOutDarkHoles: false,
      normalStrength: 2.0,
      roughness: 0.16,
      metalness: 0.12,
      side: THREE.DoubleSide,
      fallbackColor: '#9c3252',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  lancetApseCenterMat.emissive = new THREE.Color(0xdcb4ff);
  lancetApseCenterMat.emissiveMap = lancetApseCenterMat.map;
  lancetApseCenterMat.emissiveIntensity = 1.22;

  const lancetNaveRightMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.stainedGlass,
    [0.652, 0.280, 0.334, 0.395],
    {
      width: 768,
      height: 1024,
      keyOutDarkHoles: false,
      normalStrength: 2.0,
      roughness: 0.16,
      metalness: 0.12,
      side: THREE.DoubleSide,
      fallbackColor: '#c9883b',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  lancetNaveRightMat.emissive = new THREE.Color(0xffe0a8);
  lancetNaveRightMat.emissiveMap = lancetNaveRightMat.map;
  lancetNaveRightMat.emissiveIntensity = 1.12;

  // =========================================================================
  // 3. UPPER CHAPEL POLYCHROMY, VAULT, DADO & MEDIEVAL ENCAUSTIC FLOOR
  // =========================================================================
  const upperVaultMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.upperPolychromy,
    [0.012, 0.012, 0.476, 0.476],
    {
      width: 768,
      height: 768,
      tileable: true,
      repeatX: 1,
      repeatY: 1,
      normalStrength: 2.1,
      roughness: 0.56,
      metalness: 0.22,
      side: THREE.DoubleSide,
      fallbackColor: '#1f3b7d',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  upperVaultMat.emissive = new THREE.Color(0x283e72);
  upperVaultMat.emissiveMap = upperVaultMat.map;
  upperVaultMat.emissiveIntensity = 0.28;

  // Blind arcade dado with saint medallions (cropped strictly below window band!)
  const upperDadoMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.upperPolychromy,
    [0.508, 0.132, 0.482, 0.356],
    {
      width: 768,
      height: 512,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 3.1,
      roughness: 0.44,
      metalness: 0.26,
      side: THREE.DoubleSide,
      fallbackColor: '#8d2f2b',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  upperDadoMat.emissive = new THREE.Color(0x4a2414);
  upperDadoMat.emissiveMap = upperDadoMat.map;
  upperDadoMat.emissiveIntensity = 0.22;

  const heraldicTapestryMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.upperPolychromy,
    [0.008, 0.510, 0.480, 0.482],
    {
      width: 512,
      height: 512,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 2.2,
      roughness: 0.48,
      metalness: 0.28,
      side: THREE.DoubleSide,
      fallbackColor: '#8f2524',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const upperFloorMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.upperPolychromy,
    [0.508, 0.510, 0.482, 0.482],
    {
      width: 768,
      height: 768,
      tileable: true,
      repeatX: 5,
      repeatY: 14,
      normalStrength: 1.5,
      roughness: 0.32,
      metalness: 0.05,
      fallbackColor: '#a6875f',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // =========================================================================
  // 4. LOWER CHAPEL & PALAIS DE LA CITÉ (STRICTLY CROPPED ABOVE TEXT CAPTIONS!)
  // =========================================================================
  const lowerVaultMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.lowerChapel,
    [0.010, 0.010, 0.478, 0.308],
    {
      width: 768,
      height: 640,
      tileable: true,
      repeatX: 1,
      repeatY: 1,
      normalStrength: 2.2,
      roughness: 0.56,
      metalness: 0.2,
      side: THREE.DoubleSide,
      fallbackColor: '#1d3670',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  lowerVaultMat.emissive = new THREE.Color(0x283e74);
  lowerVaultMat.emissiveMap = lowerVaultMat.map;
  lowerVaultMat.emissiveIntensity = 0.32;

  const lowerDadoMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.lowerChapel,
    [0.508, 0.010, 0.482, 0.430],
    {
      width: 768,
      height: 640,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 2.6,
      roughness: 0.52,
      metalness: 0.16,
      side: THREE.DoubleSide,
      fallbackColor: '#7c2b28',
    },
    anisotropy,
    trackTex,
    trackMat
  );
  lowerDadoMat.emissive = new THREE.Color(0x3a1c12);
  lowerDadoMat.emissiveMap = lowerDadoMat.map;
  lowerDadoMat.emissiveIntensity = 0.22;

  const portalTympanumMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.lowerChapel,
    [0.025, 0.515, 0.450, 0.245],
    {
      width: 768,
      height: 512,
      normalStrength: 3.3,
      roughness: 0.68,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#cdc2ac',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const portalOakDoorMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.lowerChapel,
    [0.065, 0.770, 0.370, 0.172],
    {
      width: 512,
      height: 512,
      normalStrength: 3.0,
      roughness: 0.58,
      metalness: 0.24,
      side: THREE.DoubleSide,
      fallbackColor: '#4a3120',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const palaisFacadeMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.lowerChapel,
    [0.508, 0.512, 0.482, 0.282],
    {
      width: 1024,
      height: 512,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 2.5,
      roughness: 0.72,
      metalness: 0.04,
      fallbackColor: '#d9ccb2',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Cobblestone strip cropped strictly above caption bar (y = 0.806..0.948)
  const courtyardPavingMat = createArchitecturalReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.lowerChapel,
    [0.508, 0.806, 0.482, 0.142],
    {
      width: 768,
      height: 256,
      tileable: true,
      repeatX: 16,
      repeatY: 20,
      normalStrength: 2.4,
      roughness: 0.84,
      metalness: 0.03,
      fallbackColor: '#7a756b',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // =========================================================================
  // 5. TRUE 3D VOLUMETRIC SCULPTURES & RELIQUARIES (LIGHT BACKDROP KEYED!)
  // =========================================================================
  const apostleStatueMat = createSculptureReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.relicsApostles,
    [0.025, 0.045, 0.205, 0.915],
    'limestone',
    anisotropy,
    trackTex,
    trackMat,
    [288, 640],
    'light'
  );
  attachSculptureBackAtlas(
    apostleStatueMat,
    SAINTE_CHAPELLE_ATLAS_URLS.statuesBack,
    [0.028, 0.068, 0.180, 0.875],
    'limestone',
    [288, 640],
    'light'
  );

  const saintLouisStatueMat = createSculptureReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.relicsApostles,
    [0.265, 0.025, 0.185, 0.848],
    'limestone',
    anisotropy,
    trackTex,
    trackMat,
    [288, 640],
    'light'
  );
  attachSculptureBackAtlas(
    saintLouisStatueMat,
    SAINTE_CHAPELLE_ATLAS_URLS.statuesBack,
    [0.252, 0.068, 0.180, 0.875],
    'limestone',
    [288, 640],
    'light'
  );

  const grandeChasseMat = createSculptureReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.relicsApostles,
    [0.465, 0.065, 0.335, 0.880],
    'bronze',
    anisotropy,
    trackTex,
    trackMat,
    [384, 512],
    'light'
  );
  attachSculptureBackAtlas(
    grandeChasseMat,
    SAINTE_CHAPELLE_ATLAS_URLS.statuesBack,
    [0.463, 0.068, 0.325, 0.857],
    'bronze',
    [384, 512],
    'light'
  );

  // Crop strictly the gilded Archangel Michael crowning statue (not the lower spire!)
  const flecheSpireMat = createSculptureReliefMaterial(
    SAINTE_CHAPELLE_ATLAS_URLS.relicsApostles,
    [0.858, 0.042, 0.095, 0.182],
    'bronze',
    anisotropy,
    trackTex,
    trackMat,
    [192, 384],
    'light'
  );
  attachSculptureBackAtlas(
    flecheSpireMat,
    SAINTE_CHAPELLE_ATLAS_URLS.statuesBack,
    [0.842, 0.048, 0.114, 0.180],
    'bronze',
    [192, 384],
    'light'
  );

  // =========================================================================
  // 6. PHYSICAL LUTETIAN STONE, GILDED BRONZE, POLYCHROME PIERS & LIGHTING
  // =========================================================================
  const stoneTex = createLutetianStoneTextures(anisotropy, 2, 2);
  trackTex(stoneTex.map);
  trackTex(stoneTex.normalMap);

  const lutetianStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: stoneTex.map,
      normalMap: stoneTex.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: 0.78,
      metalness: 0.03,
    })
  );

  const gildedGoldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6bd53,
      roughness: 0.22,
      metalness: 0.94,
      clearcoat: 0.45,
      emissive: 0x3b2606,
      emissiveIntensity: 0.2,
    })
  );

  const polychromePierMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x264488,
      roughness: 0.38,
      metalness: 0.28,
      clearcoat: 0.35,
      emissive: 0x162248,
      emissiveIntensity: 0.16,
    })
  );

  const ribGildedStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9b35b,
      roughness: 0.36,
      metalness: 0.65,
      emissive: 0x2b1e08,
      emissiveIntensity: 0.15,
    })
  );

  const darkLeadMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x3a4049,
      roughness: 0.46,
      metalness: 0.62,
      clearcoat: 0.16,
    })
  );

  const darkOakWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b3121,
      roughness: 0.62,
      metalness: 0.08,
    })
  );

  const altarLinenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4eee0,
      roughness: 0.85,
      metalness: 0.02,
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
    westPortalGableMat,
    roseWindowMat,
    limestoneButtressMat,
    ashlarLimestoneMat,
    slateRoofMat,
    gildedCrestMat,
    lancetNaveLeftMat,
    lancetApseCenterMat,
    lancetNaveRightMat,
    upperVaultMat,
    upperDadoMat,
    heraldicTapestryMat,
    upperFloorMat,
    lowerVaultMat,
    lowerDadoMat,
    portalTympanumMat,
    portalOakDoorMat,
    palaisFacadeMat,
    courtyardPavingMat,
    apostleStatueMat,
    saintLouisStatueMat,
    grandeChasseMat,
    flecheSpireMat,
    lutetianStoneMat,
    gildedGoldMat,
    polychromePierMat,
    ribGildedStoneMat,
    darkLeadMat,
    darkOakWoodMat,
    altarLinenMat,
    candleGlowMat,
    wroughtIronMat,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
