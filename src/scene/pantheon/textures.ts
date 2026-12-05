import * as THREE from 'three';
import {
  configureTexture,
  createArchitecturalReliefMaterial,
  createSculptureReliefMaterial,
  heightCanvasToNormalTexture,
  preloadAtlasUrls,
} from '../atlasUtils';

export const PANTHEON_ATLAS_URLS = {
  pronaosMasonry: '/src/assets/images/atlas_pantheon_pronaos_masonry_1796465522364.jpg',
  bronzeDoorsOculus: '/src/assets/images/atlas_pantheon_bronze_doors_oculus_1796465523889.jpg',
  interiorMarbles: '/src/assets/images/atlas_pantheon_interior_marbles_1796465526167.jpg',
  altarRaphael: '/src/assets/images/atlas_pantheon_altar_raphael_1796465529011.jpg',
  piazzaFountain: '/src/assets/images/atlas_pantheon_piazza_fountain_1796465529558.jpg',
  frescoesDetails: '/src/assets/images/atlas_pantheon_frescoes_details_1796465530025.jpg',
  fontanaSculptures: '/src/assets/images/atlas_pantheon_fontana_sculptures_1796467839382.jpg',
} as const;

const ALL_PANTHEON_ASSETS: readonly string[] = Object.values(PANTHEON_ATLAS_URLS);

export async function preloadPantheonTextureAssets(
  onProgress?: (loaded: number, total: number) => void
): Promise<void> {
  await preloadAtlasUrls(ALL_PANTHEON_ASSETS, onProgress);
}

export interface PantheonMaterialLibrary {
  // Exterior stonework, brickwork & monoliths
  agrippaInscriptionMat: THREE.MeshStandardMaterial;
  pedimentMarbleMat: THREE.MeshStandardMaterial;
  romanBrickDrumMat: THREE.MeshStandardMaterial;
  romanBrickUpperMat: THREE.MeshStandardMaterial;
  grayGraniteMat: THREE.MeshStandardMaterial;
  pinkGraniteMat: THREE.MeshStandardMaterial;
  corinthianCapitalMat: THREE.MeshStandardMaterial;
  travertineMat: THREE.MeshStandardMaterial;
  domeLeadRoofMat: THREE.MeshStandardMaterial;
  oculusBronzeCorniceMat: THREE.MeshStandardMaterial;
  sampietriniMat: THREE.MeshStandardMaterial;

  // Ancient bronze entrance & vestibule
  bronzeDoorLeftMat: THREE.MeshStandardMaterial;
  bronzeDoorRightMat: THREE.MeshStandardMaterial;
  bronzeTransomMat: THREE.MeshStandardMaterial;
  bronzeDoorPilasterMat: THREE.MeshStandardMaterial;
  vestibuleVaultMat: THREE.MeshStandardMaterial;

  // Interior Rotunda marbles, coffers & niches
  opusSectileFloorMat: THREE.MeshStandardMaterial;
  lowerOrderWallMat: THREE.MeshStandardMaterial;
  atticOrderWallMat: THREE.MeshStandardMaterial;
  domeCofferMat: THREE.MeshStandardMaterial;
  domePlasterMat: THREE.MeshStandardMaterial;
  aediculaShrineMat: THREE.MeshStandardMaterial;
  garlandFriezeMat: THREE.MeshStandardMaterial;
  gialloAnticoMat: THREE.MeshPhysicalMaterial;
  pavonazzettoMat: THREE.MeshPhysicalMaterial;
  porphyryMat: THREE.MeshPhysicalMaterial;

  // Sacred Altars, Raphael, Royal Tombs & Classical Statues
  highAltarMat: THREE.MeshStandardMaterial;
  raphaelTombMat: THREE.MeshStandardMaterial;
  raphaelEpitaphMat: THREE.MeshStandardMaterial;
  royalTombMat: THREE.MeshStandardMaterial;
  melozzoFrescoMat: THREE.MeshStandardMaterial;
  statueMadonnaMat: THREE.MeshStandardMaterial;
  statueSaintMat: THREE.MeshStandardMaterial;
  statueClassicalMat: THREE.MeshStandardMaterial;
  altarCrucifixMat: THREE.MeshStandardMaterial;
  altarCandlestickMat: THREE.MeshStandardMaterial;

  // Piazza della Rotonda & Rome context
  fountainBasinMat: THREE.MeshStandardMaterial;
  fountainPortaSantaMat: THREE.MeshStandardMaterial;
  fountainPapalPlaqueMat: THREE.MeshStandardMaterial;
  fountainRockworkMat: THREE.MeshStandardMaterial;
  fountainMaskSculptureMat: THREE.MeshStandardMaterial;
  fountainDolphinSculptureMat: THREE.MeshStandardMaterial;
  fountainStarCrossMat: THREE.MeshStandardMaterial;
  obeliskGraniteMat: THREE.MeshStandardMaterial;
  romanPalazzoMat: THREE.MeshStandardMaterial;
  romanPalazzoWarmMat: THREE.MeshStandardMaterial;
  romanRoofTilesMat: THREE.MeshStandardMaterial;
  fountainWaterMat: THREE.MeshPhysicalMaterial;
  waterNormalTex: THREE.CanvasTexture;

  // Shared noble metals & warm glow
  antiqueBronzeMat: THREE.MeshPhysicalMaterial;
  gildedBronzeMat: THREE.MeshPhysicalMaterial;
  candleGlowMat: THREE.MeshStandardMaterial;
  lampGlowMat: THREE.MeshStandardMaterial;

  dispose: () => void;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates a veined Roman marble procedural PBR set (Albedo + Sobel Normal)
 * for monolithic cylinders, moldings, plinths, and cornice trim.
 */
function createVeinedMarbleTextures(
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

  // Broad mineral clouding
  for (let i = 0; i < 90; i++) {
    const x = seededRand(seed + i * 7) * size;
    const y = seededRand(seed + i * 11) * size;
    const rx = 30 + seededRand(seed + i * 13) * 110;
    const ry = 20 + seededRand(seed + i * 17) * 70;
    const alpha = 0.04 + seededRand(seed + i * 19) * 0.08;
    const useVein = seededRand(seed + i * 23) > 0.5;
    const col = useVein ? veinRgb : baseRgb;
    ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, seededRand(seed + i * 29) * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flowing marble veins
  for (let v = 0; v < 26; v++) {
    const startY = seededRand(seed + v * 31) * size;
    ctx.beginPath();
    hCtx.beginPath();
    let py = startY;
    ctx.moveTo(0, py);
    hCtx.moveTo(0, py);
    for (let x = 0; x <= size; x += 24) {
      py += (seededRand(seed + v * 101 + x) - 0.5) * 28;
      ctx.lineTo(x, ((py % size) + size) % size);
      hCtx.lineTo(x, ((py % size) + size) % size);
    }
    ctx.strokeStyle = `rgba(${veinRgb[0]},${veinRgb[1]},${veinRgb[2]},${0.18 + seededRand(seed + v * 37) * 0.25})`;
    ctx.lineWidth = 1.2 + seededRand(seed + v * 41) * 3.2;
    ctx.stroke();

    hCtx.strokeStyle = 'rgba(95,95,95,0.45)';
    hCtx.lineWidth = 1.8;
    hCtx.stroke();
  }

  const map = configureTexture(new THREE.CanvasTexture(c), anisotropy, true, repeatX, repeatY);
  const normalMap = heightCanvasToNormalTexture(hCan, 1.4, anisotropy, repeatX, repeatY);
  return { map, normalMap };
}

function createWaterNormalTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const dx =
        Math.cos(u * 4 + v * 2) * 0.35 +
        Math.cos(u * 7 - v * 5) * 0.22 +
        Math.sin(u * 3 + v * 6) * 0.18;
      const dy =
        Math.sin(u * 3 + v * 5) * 0.35 +
        Math.cos(u * 6 + v * 4) * 0.22 +
        Math.sin(u * 5 - v * 3) * 0.18;
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round((dx * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round((dy * 0.5 + 0.5) * 255);
      img.data[idx + 2] = 240;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return configureTexture(new THREE.CanvasTexture(c), anisotropy, false, 3, 3);
}

export function createPantheonMaterialLibrary(anisotropy: number): PantheonMaterialLibrary {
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
  // 1. EXTERIOR PRONAOS, AGRIPPA INSCRIPTION, BRICK DRUM & EGYPTIAN GRANITES
  // =========================================================================
  const agrippaInscriptionMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.pronaosMasonry,
    [0.008, 0.142, 0.484, 0.212],
    {
      width: 1024,
      height: 384,
      normalStrength: 3.0,
      roughness: 0.72,
      metalness: 0.08,
      fallbackColor: '#d9ccb6',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Pure weathered Pentelic marble ashlar blocks from center of pediment tympanum (zero diagonal cornice corners)
  const pedimentMarbleMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.pronaosMasonry,
    [0.125, 0.015, 0.245, 0.105],
    {
      width: 768,
      height: 384,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 2.2,
      roughness: 0.78,
      metalness: 0.02,
      fallbackColor: '#ded3bf',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const romanBrickDrumMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.pronaosMasonry,
    [0.508, 0.008, 0.484, 0.484],
    {
      width: 1024,
      height: 768,
      tileable: true,
      repeatX: 12,
      repeatY: 2,
      normalStrength: 3.1,
      roughness: 0.88,
      metalness: 0.02,
      fallbackColor: '#c39567',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const romanBrickUpperMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.pronaosMasonry,
    [0.512, 0.010, 0.478, 0.250],
    {
      width: 768,
      height: 384,
      tileable: true,
      repeatX: 14,
      repeatY: 1,
      normalStrength: 2.8,
      roughness: 0.88,
      metalness: 0.02,
      fallbackColor: '#c6996b',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Pure uniform Mons Claudianus gray granite (excludes painted specular streak along left edge)
  const grayGraniteMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.pronaosMasonry,
    [0.105, 0.518, 0.135, 0.468],
    {
      width: 512,
      height: 512,
      tileable: true,
      repeatX: 2,
      repeatY: 4,
      normalStrength: 1.4,
      roughness: 0.34,
      metalness: 0.14,
      fallbackColor: '#7b7e82',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const pinkGraniteMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.pronaosMasonry,
    [0.256, 0.512, 0.236, 0.480],
    {
      width: 512,
      height: 512,
      tileable: true,
      repeatX: 2,
      repeatY: 4,
      normalStrength: 1.4,
      roughness: 0.34,
      metalness: 0.14,
      fallbackColor: '#b37a68',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const corinthianCapitalMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.pronaosMasonry,
    [0.570, 0.520, 0.365, 0.472],
    {
      width: 512,
      height: 512,
      keyOutDarkHoles: true,
      borderKeyOnly: true,
      darkBgLumMax: 0.22,
      darkBgChromaLumMax: 0.34,
      edgeFringeLumMax: 0.38,
      normalStrength: 3.4,
      displacementScale: 0.14,
      roughness: 0.62,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#dfd4c2',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // =========================================================================
  // 2. ANCIENT BRONZE DOORS, LEAD DOME, OCULUS RING, OPUS SECTILE & SAMPIETRINI
  // =========================================================================
  const bronzeDoorLeftMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
    [0.162, 0.118, 0.088, 0.368],
    {
      width: 512,
      height: 1024,
      normalStrength: 3.2,
      roughness: 0.42,
      metalness: 0.72,
      side: THREE.DoubleSide,
      fallbackColor: '#4a4a38',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const bronzeDoorRightMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
    [0.250, 0.118, 0.088, 0.368],
    {
      width: 512,
      height: 1024,
      normalStrength: 3.2,
      roughness: 0.42,
      metalness: 0.72,
      side: THREE.DoubleSide,
      fallbackColor: '#4a4a38',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const bronzeTransomMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
    [0.164, 0.032, 0.172, 0.082],
    {
      width: 512,
      height: 256,
      keyOutDarkHoles: true,
      borderKeyOnly: false,
      darkBgLumMax: 0.14,
      darkBgChromaLumMax: 0.22,
      edgeFringeLumMax: 0.26,
      normalStrength: 2.8,
      roughness: 0.38,
      metalness: 0.76,
      side: THREE.DoubleSide,
      fallbackColor: '#4f4e3c',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const bronzeDoorPilasterMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
    [0.050, 0.008, 0.078, 0.480],
    {
      width: 256,
      height: 1024,
      normalStrength: 3.0,
      roughness: 0.44,
      metalness: 0.68,
      fallbackColor: '#4a4a38',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const domeLeadRoofMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
    [0.508, 0.008, 0.484, 0.290],
    {
      width: 768,
      height: 512,
      tileable: true,
      repeatX: 10,
      repeatY: 1,
      normalStrength: 2.8,
      roughness: 0.56,
      metalness: 0.48,
      fallbackColor: '#989ea4',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const oculusBronzeCorniceMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
    [0.560, 0.330, 0.380, 0.155],
    {
      width: 768,
      height: 256,
      tileable: true,
      repeatX: 6,
      repeatY: 1,
      normalStrength: 3.0,
      roughness: 0.32,
      metalness: 0.82,
      side: THREE.DoubleSide,
      fallbackColor: '#c49c48',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const opusSectileFloorMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
    [0.008, 0.512, 0.484, 0.480],
    {
      width: 1024,
      height: 1024,
      tileable: true,
      repeatX: 4.5,
      repeatY: 4.5,
      normalStrength: 1.0,
      roughness: 0.26,
      metalness: 0.08,
      fallbackColor: '#c7b8a3',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const sampietriniMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.bronzeDoorsOculus,
    [0.508, 0.512, 0.484, 0.480],
    {
      width: 1024,
      height: 1024,
      tileable: true,
      repeatX: 22,
      repeatY: 22,
      normalStrength: 2.8,
      roughness: 0.84,
      metalness: 0.06,
      fallbackColor: '#56595e',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // =========================================================================
  // 3. INTERIOR ROTUNDA MARBLES, ATTIC ORDER, 140 DOME COFFERS & AEDICULAE
  // =========================================================================
  // Pure Lower Order polychrome marble columns & paneling (excludes upper entablature already modeled in 3D!)
  const lowerOrderWallMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.interiorMarbles,
    [0.006, 0.145, 0.486, 0.345],
    {
      width: 1024,
      height: 768,
      tileable: true,
      repeatX: 8,
      repeatY: 1,
      normalStrength: 2.4,
      roughness: 0.36,
      metalness: 0.06,
      side: THREE.DoubleSide,
      fallbackColor: '#c8ae8a',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Pure Attic Order Opus Sectile panels & blind windows (excludes lower capitals/cornice below y=0.322!)
  const atticOrderWallMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.interiorMarbles,
    [0.504, 0.048, 0.490, 0.274],
    {
      width: 1024,
      height: 512,
      tileable: true,
      repeatX: 7,
      repeatY: 1,
      normalStrength: 2.5,
      roughness: 0.44,
      metalness: 0.05,
      side: THREE.DoubleSide,
      fallbackColor: '#c4aa84',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Tightly framed single 4-step sunken dome coffer (cassettone)
  const domeCofferMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.interiorMarbles,
    [0.152, 0.574, 0.200, 0.362],
    {
      width: 512,
      height: 512,
      normalStrength: 3.4,
      roughness: 0.82,
      metalness: 0.03,
      side: THREE.DoubleSide,
      fallbackColor: '#ccb690',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Pure un-grooved Roman concrete/travertine dome plaster sampled from flat inner coffer center (ZERO cut-off grooves!)
  const domePlasterMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.interiorMarbles,
    [0.198, 0.665, 0.106, 0.190],
    {
      width: 512,
      height: 512,
      tileable: true,
      repeatX: 14,
      repeatY: 4,
      normalStrength: 1.8,
      roughness: 0.86,
      metalness: 0.02,
      side: THREE.DoubleSide,
      fallbackColor: '#cfb994',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Clean recessed polychrome Pavonazzetto & Porphyry marble shrine backdrop (NO duplicate pediment or second statue!)
  const aediculaShrineMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.interiorMarbles,
    [0.514, 0.678, 0.068, 0.285],
    {
      width: 512,
      height: 768,
      normalStrength: 2.2,
      roughness: 0.36,
      metalness: 0.06,
      fallbackColor: '#8d6c75',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const garlandFriezeMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.frescoesDetails,
    [0.508, 0.025, 0.484, 0.452],
    {
      width: 1024,
      height: 512,
      tileable: true,
      repeatX: 16,
      repeatY: 1,
      normalStrength: 3.2,
      roughness: 0.52,
      metalness: 0.05,
      side: THREE.DoubleSide,
      fallbackColor: '#e2dacb',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // True orthographic flat square marble coffer (cassettone) tiled cleanly across Pronaos soffit & vestibule vault
  // (Eliminates perspective-curved distortion and diagonal overlapping tile seams!)
  const vestibuleVaultMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.interiorMarbles,
    [0.152, 0.574, 0.200, 0.362],
    {
      width: 512,
      height: 512,
      tileable: true,
      repeatX: 4,
      repeatY: 4,
      normalStrength: 3.0,
      roughness: 0.68,
      metalness: 0.04,
      side: THREE.DoubleSide,
      fallbackColor: '#d9d0c0',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // =========================================================================
  // 4. HIGH ALTAR, TOMB OF RAPHAEL, ROYAL TOMBS, FRESCOES & MARBLE STATUES
  // =========================================================================
  // Radiant golden Baroque glory, Byzantine Madonna del Pantheon icon & marble angels seated cleanly above our 3D Altar Mensa!
  const highAltarMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.altarRaphael,
    [0.095, 0.008, 0.308, 0.382],
    {
      width: 768,
      height: 768,
      normalStrength: 3.0,
      roughness: 0.42,
      metalness: 0.26,
      fallbackColor: '#c8a872',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Centered Tomb of Raphael niche (Lorenzetti's Madonna del Sasso + Roman sarcophagus + coffered arch — true 0.765 aspect!)
  const raphaelTombMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.altarRaphael,
    [0.645, 0.006, 0.210, 0.488],
    {
      width: 640,
      height: 832,
      normalStrength: 2.8,
      roughness: 0.46,
      metalness: 0.05,
      fallbackColor: '#dfd6c5',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Pietro Bembo's famous Latin epitaph marble plaque ("ILLE HIC EST RAPHAEL...") mounted beside the Tomb of Raphael
  const raphaelEpitaphMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.altarRaphael,
    [0.546, 0.264, 0.068, 0.146],
    {
      width: 384,
      height: 464,
      normalStrength: 2.4,
      roughness: 0.54,
      metalness: 0.04,
      fallbackColor: '#ded6c7',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const royalTombMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.altarRaphael,
    [0.048, 0.510, 0.404, 0.484],
    {
      width: 768,
      height: 512,
      normalStrength: 3.0,
      roughness: 0.38,
      metalness: 0.52,
      fallbackColor: '#665b4c',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Tightly framed Melozzo da Forlì Annunciation fresco (zero outer studio gray margin!)
  const melozzoFrescoMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.frescoesDetails,
    [0.102, 0.014, 0.292, 0.474],
    {
      width: 768,
      height: 700,
      normalStrength: 2.2,
      roughness: 0.64,
      metalness: 0.08,
      fallbackColor: '#c4a678',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Generously padded marble statue cutouts (zero clipped halos, palm fronds, lambs, or drapery edges!)
  const statueMadonnaMat = createSculptureReliefMaterial(
    PANTHEON_ATLAS_URLS.altarRaphael,
    [0.515, 0.508, 0.145, 0.486],
    'marble',
    anisotropy,
    trackTex,
    trackMat,
    [320, 608]
  );

  const statueSaintMat = createSculptureReliefMaterial(
    PANTHEON_ATLAS_URLS.altarRaphael,
    [0.672, 0.508, 0.156, 0.486],
    'marble',
    anisotropy,
    trackTex,
    trackMat,
    [352, 608]
  );

  const statueClassicalMat = createSculptureReliefMaterial(
    PANTHEON_ATLAS_URLS.altarRaphael,
    [0.844, 0.508, 0.142, 0.486],
    'marble',
    anisotropy,
    trackTex,
    trackMat,
    [320, 608]
  );

  const altarCrucifixMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.frescoesDetails,
    [0.688, 0.528, 0.125, 0.448],
    {
      width: 256,
      height: 512,
      keyOutDarkHoles: true,
      borderKeyOnly: false,
      darkBgLumMax: 0.16,
      darkBgChromaLumMax: 0.28,
      edgeFringeLumMax: 0.34,
      normalStrength: 3.0,
      roughness: 0.28,
      metalness: 0.85,
      side: THREE.DoubleSide,
      fallbackColor: '#d9b154',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const altarCandlestickMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.frescoesDetails,
    [0.604, 0.612, 0.056, 0.358],
    {
      width: 192,
      height: 512,
      keyOutDarkHoles: true,
      borderKeyOnly: true,
      darkBgLumMax: 0.16,
      darkBgChromaLumMax: 0.28,
      edgeFringeLumMax: 0.34,
      normalStrength: 2.8,
      roughness: 0.28,
      metalness: 0.84,
      side: THREE.DoubleSide,
      fallbackColor: '#d4ac4e',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // =========================================================================
  // 5. PIAZZA DELLA ROTONDA: HIGH-FIDELITY FONTANA DEL PANTHEON, OBELISK & PALAZZI
  // =========================================================================
  // Pure edge-to-edge Porta Santa veined marble basin relief with sculpted mask & paired dolphins
  const fountainBasinMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.fontanaSculptures,
    [0.004, 0.006, 0.492, 0.576],
    {
      width: 1024,
      height: 768,
      tileable: true,
      repeatX: 4,
      repeatY: 1,
      normalStrength: 3.4,
      roughness: 0.38,
      metalness: 0.06,
      side: THREE.DoubleSide,
      fallbackColor: '#c9a69d',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Pure veined pink-gray Porta Santa Roman marble for basin rim, inner walls & molded profiles
  const fountainPortaSantaMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.fontanaSculptures,
    [0.004, 0.098, 0.054, 0.378],
    {
      width: 512,
      height: 512,
      tileable: true,
      repeatX: 6,
      repeatY: 1,
      normalStrength: 1.8,
      roughness: 0.34,
      metalness: 0.06,
      side: THREE.DoubleSide,
      fallbackColor: '#c7a49c',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Carved Baroque Papal Coat of Arms & Latin inscription (CLEMENS XI · PONT·MAX·) on obelisk pedestal
  const fountainPapalPlaqueMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.fontanaSculptures,
    [0.505, 0.008, 0.172, 0.572],
    {
      width: 512,
      height: 1024,
      normalStrength: 3.6,
      roughness: 0.62,
      metalness: 0.04,
      fallbackColor: '#dfd4c1',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Craggy Roman Baroque carved travertine reef (scogliera di Filippo Barigioni, 1711)
  const fountainRockworkMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.fontanaSculptures,
    [0.687, 0.008, 0.153, 0.572],
    {
      width: 512,
      height: 1024,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 4.0,
      roughness: 0.84,
      metalness: 0.03,
      fallbackColor: '#cfc5b4',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Alpha-keyed 3D Sculpted Baroque Bearded Grotesque Mask (Mascherone) with volute scrolls
  const fountainMaskSculptureMat = createSculptureReliefMaterial(
    PANTHEON_ATLAS_URLS.fontanaSculptures,
    [0.052, 0.602, 0.384, 0.386],
    'marble',
    anisotropy,
    trackTex,
    trackMat,
    [768, 512]
  );

  // Alpha-keyed 3D Sculpted Baroque Heraldic Fountain Dolphin (Delfino barocco)
  const fountainDolphinSculptureMat = createSculptureReliefMaterial(
    PANTHEON_ATLAS_URLS.fontanaSculptures,
    [0.530, 0.600, 0.218, 0.386],
    'marble',
    anisotropy,
    trackTex,
    trackMat,
    [512, 512]
  );

  // Alpha-keyed Ornate Gilded Bronze 8-Pointed Papal Albani Star + Baroque Cross Finial
  const fountainStarCrossMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.fontanaSculptures,
    [0.820, 0.602, 0.154, 0.390],
    {
      width: 384,
      height: 640,
      keyOutDarkHoles: true,
      borderKeyOnly: false,
      darkBgLumMax: 0.16,
      darkBgChromaLumMax: 0.26,
      edgeFringeLumMax: 0.32,
      normalStrength: 3.4,
      roughness: 0.24,
      metalness: 0.88,
      side: THREE.DoubleSide,
      fallbackColor: '#d9b154',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // Crisp full-bleed Red Aswan Granite Obelisk of Ramses II with deeply incised hieroglyphs & cartouches
  const obeliskGraniteMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.fontanaSculptures,
    [0.862, 0.022, 0.119, 0.554],
    {
      width: 512,
      height: 1024,
      normalStrength: 3.6,
      roughness: 0.44,
      metalness: 0.10,
      fallbackColor: '#b3836d',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const romanPalazzoMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.piazzaFountain,
    [0.006, 0.508, 0.486, 0.486],
    {
      width: 1024,
      height: 768,
      tileable: true,
      repeatX: 2,
      repeatY: 1,
      normalStrength: 2.4,
      roughness: 0.82,
      metalness: 0.02,
      fallbackColor: '#cb8850',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  const romanPalazzoWarmMat = trackMat(romanPalazzoMat.clone());
  romanPalazzoWarmMat.color.setHex(0xe8c4a0);

  const romanRoofTilesMat = createArchitecturalReliefMaterial(
    PANTHEON_ATLAS_URLS.piazzaFountain,
    [0.688, 0.008, 0.304, 0.468],
    {
      width: 512,
      height: 512,
      tileable: true,
      repeatX: 6,
      repeatY: 3,
      normalStrength: 3.0,
      roughness: 0.86,
      metalness: 0.02,
      fallbackColor: '#be7c45',
    },
    anisotropy,
    trackTex,
    trackMat
  );

  // =========================================================================
  // 6. PHYSICAL VEINED ROMAN MARBLES, TRAVERTINE, BRONZE, GOLD & WATER
  // =========================================================================
  const travTex = createVeinedMarbleTextures([224, 214, 196], [186, 173, 152], 19, anisotropy, 2, 2);
  trackTex(travTex.map);
  trackTex(travTex.normalMap);
  const travertineMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: travTex.map,
      normalMap: travTex.normalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughness: 0.72,
      metalness: 0.03,
    })
  );

  const gialloTex = createVeinedMarbleTextures([216, 174, 102], [156, 104, 52], 47, anisotropy, 2, 4);
  trackTex(gialloTex.map);
  trackTex(gialloTex.normalMap);
  const gialloAnticoMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: gialloTex.map,
      normalMap: gialloTex.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
    })
  );

  const pavoTex = createVeinedMarbleTextures([232, 224, 214], [126, 94, 118], 83, anisotropy, 2, 4);
  trackTex(pavoTex.map);
  trackTex(pavoTex.normalMap);
  const pavonazzettoMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: pavoTex.map,
      normalMap: pavoTex.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.22,
      metalness: 0.04,
      clearcoat: 0.5,
      clearcoatRoughness: 0.22,
    })
  );

  const porfTex = createVeinedMarbleTextures([102, 42, 48], [148, 86, 92], 131, anisotropy, 2, 3);
  trackTex(porfTex.map);
  trackTex(porfTex.normalMap);
  const porphyryMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: porfTex.map,
      normalMap: porfTex.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.2,
      metalness: 0.08,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
    })
  );

  const antiqueBronzeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x4c4a38,
      roughness: 0.36,
      metalness: 0.82,
      clearcoat: 0.2,
    })
  );

  const gildedBronzeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdcb458,
      roughness: 0.24,
      metalness: 0.92,
      clearcoat: 0.35,
      emissive: 0x2b1e06,
      emissiveIntensity: 0.15,
    })
  );

  const candleGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff3cc,
      emissive: 0xffb84a,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    })
  );

  const lampGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffedd0,
      emissive: 0xffb454,
      emissiveIntensity: 0.3,
      roughness: 0.3,
    })
  );

  const waterNormalTex = trackTex(createWaterNormalTexture(anisotropy));
  const fountainWaterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x3b7b8c,
      roughness: 0.14,
      metalness: 0.08,
      normalMap: waterNormalTex,
      normalScale: new THREE.Vector2(0.45, 0.45),
      transparent: true,
      opacity: 0.84,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    })
  );

  return {
    agrippaInscriptionMat,
    pedimentMarbleMat,
    romanBrickDrumMat,
    romanBrickUpperMat,
    grayGraniteMat,
    pinkGraniteMat,
    corinthianCapitalMat,
    travertineMat,
    domeLeadRoofMat,
    oculusBronzeCorniceMat,
    sampietriniMat,
    bronzeDoorLeftMat,
    bronzeDoorRightMat,
    bronzeTransomMat,
    bronzeDoorPilasterMat,
    vestibuleVaultMat,
    opusSectileFloorMat,
    lowerOrderWallMat,
    atticOrderWallMat,
    domeCofferMat,
    domePlasterMat,
    aediculaShrineMat,
    garlandFriezeMat,
    gialloAnticoMat,
    pavonazzettoMat,
    porphyryMat,
    highAltarMat,
    raphaelTombMat,
    raphaelEpitaphMat,
    royalTombMat,
    melozzoFrescoMat,
    statueMadonnaMat,
    statueSaintMat,
    statueClassicalMat,
    altarCrucifixMat,
    altarCandlestickMat,
    fountainBasinMat,
    fountainPortaSantaMat,
    fountainPapalPlaqueMat,
    fountainRockworkMat,
    fountainMaskSculptureMat,
    fountainDolphinSculptureMat,
    fountainStarCrossMat,
    obeliskGraniteMat,
    romanPalazzoMat,
    romanPalazzoWarmMat,
    romanRoofTilesMat,
    fountainWaterMat,
    waterNormalTex,
    antiqueBronzeMat,
    gildedBronzeMat,
    candleGlowMat,
    lampGlowMat,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
