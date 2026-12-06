import * as THREE from 'three';
import type { PantheonMaterialLibrary } from './textures';
import { createVolumetricSculptureMesh, Sculpture3DCache } from '../sculpted3D';

export interface PantheonBuildResult {
  group: THREE.Group;
  oculusBeamGroup: THREE.Group;
  oculusBeamMesh: THREE.Mesh;
  oculusBeamMat: THREE.ShaderMaterial;
  oculusFloorSpot: THREE.Mesh;
  oculusFloorSpotMat: THREE.MeshBasicMaterial;
  oculusSpotLight: THREE.SpotLight;
  oculusSpotTarget: THREE.Object3D;
  interiorLights: THREE.PointLight[];
  structuralArchesGroup: THREE.Group;
  dispose: () => void;
}

const R_INNER = 21.65; // Exact 43.30 m diameter
const R_OUTER = 27.65; // 6.0 m thick Roman concrete drum
const H_SPRING = 21.65; // Exact hemisphere springline (H = R = 21.65 m, total 43.30 m)
const R_OCULUS = 4.45; // Exact 8.90 m open oculus diameter

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/**
 * Creates a classical Roman Corinthian column with Attic marble base,
 * tapered monolithic shaft, sculpted alpha-keyed 3D Corinthian capital wraps, and molded abacus.
 */
function createRomanCorinthianColumn(
  radiusBottom: number,
  totalHeight: number,
  shaftMat: THREE.Material,
  baseMat: THREE.Material,
  capitalReliefMat: THREE.Material,
  castShadow = true
): THREE.Group {
  const g = new THREE.Group();
  const baseH = radiusBottom * 1.15;
  const capH = radiusBottom * 2.25;
  const shaftH = Math.max(1, totalHeight - baseH - capH);
  const radiusTop = radiusBottom * 0.87;

  // Square plinth + turned Attic base rings
  addBox(g, radiusBottom * 2.65, baseH * 0.42, radiusBottom * 2.65, 0, baseH * 0.21, 0, baseMat, castShadow);
  const torusLow = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusBottom * 1.24, radiusBottom * 1.32, baseH * 0.3, 20),
    baseMat
  );
  torusLow.position.y = baseH * 0.56;
  torusLow.receiveShadow = true;
  g.add(torusLow);

  const torusHi = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusBottom * 1.06, radiusBottom * 1.18, baseH * 0.28, 20),
    baseMat
  );
  torusHi.position.y = baseH * 0.86;
  torusHi.receiveShadow = true;
  g.add(torusHi);

  // Monolithic tapered shaft
  const shaftGeo = new THREE.CylinderGeometry(radiusTop, radiusBottom, shaftH, 24);
  const shaft = new THREE.Mesh(shaftGeo, shaftMat);
  shaft.position.y = baseH + shaftH * 0.5;
  shaft.castShadow = castShadow;
  shaft.receiveShadow = true;
  g.add(shaft);

  // Astragal collar ring
  const astragal = new THREE.Mesh(
    new THREE.TorusGeometry(radiusTop * 1.04, radiusTop * 0.08, 8, 20),
    baseMat
  );
  astragal.rotation.x = Math.PI / 2;
  astragal.position.y = baseH + shaftH;
  g.add(astragal);

  // Corinthian Capital Core Bell + 4 intersecting alpha-keyed sculpted photographic acanthus wraps
  const capY = baseH + shaftH + capH * 0.46;
  const bell = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop * 1.32, radiusTop * 0.96, capH * 0.86, 16),
    baseMat
  );
  bell.position.y = capY;
  bell.castShadow = castShadow;
  g.add(bell);

  const wrapW = radiusBottom * 2.65;
  const wrapH = capH * 1.02;
  const wrapGeo = new THREE.PlaneGeometry(wrapW, wrapH, 10, 10);
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const plane = new THREE.Mesh(wrapGeo, capitalReliefMat);
    const offsetR = radiusTop * 1.02;
    plane.position.set(Math.sin(ang) * offsetR, capY, Math.cos(ang) * offsetR);
    plane.rotation.y = ang;
    g.add(plane);
  }

  // Molded square abacus slab at top
  addBox(
    g,
    radiusBottom * 2.68,
    capH * 0.16,
    radiusBottom * 2.68,
    0,
    totalHeight - capH * 0.08,
    0,
    baseMat,
    castShadow
  );

  return g;
}

/**
 * Creates a Classical Roman Aedicula (Tabernacle Shrine) with alternating triangular or segmental pediment,
 * paired red porphyry or Giallo Antico colonnettes, recessed marble niche, and true 3D watertight
 * volumetric Carrara marble sculpture (or the 3D architectural & sculptural Tomb of Raphael).
 */
function createAediculaShrine(
  isTriangular: boolean,
  isRaphaelTomb: boolean,
  statueMat: THREE.Material,
  statueWidth: number,
  mats: PantheonMaterialLibrary,
  sculptureCache: Sculpture3DCache
): THREE.Group {
  const g = new THREE.Group();
  const w = 4.55;
  const podiumH = 1.95;
  const colH = 4.35;
  const entabH = 0.88;
  const pedH = 1.35;

  // Stepped marble altar podium
  addBox(g, w + 0.5, 0.35, 1.55, 0, 0.175, 0.25, mats.travertineMat, false);
  addBox(g, w, podiumH - 0.35, 1.28, 0, 0.35 + (podiumH - 0.35) / 2, 0.18, mats.travertineMat, false);
  addBox(g, w + 0.3, 0.22, 1.44, 0, podiumH, 0.22, mats.travertineMat, false);

  // Recessed polychrome marble niche backing
  const backW = isRaphaelTomb ? 3.55 : w - 0.3;
  const backH = colH + 0.4;
  const backPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(backW, backH),
    mats.aediculaShrineMat
  );
  backPanel.position.set(0, podiumH + backH * 0.5, 0.08);
  g.add(backPanel);

  // Molded white Carrara marble jambs & semicircular niche arch framing the recessed interior
  [-backW * 0.5 - 0.1, backW * 0.5 + 0.1].forEach((jx) => {
    addBox(g, 0.26, backH, 0.32, jx, podiumH + backH * 0.5, 0.16, mats.travertineMat, false);
  });

  if (isRaphaelTomb) {
    // =========================================================================
    // TRUE 3D ARCHITECTURAL & SCULPTURAL TOMB OF RAPHAEL SANZIO (1520)
    // =========================================================================
    // Deep arched dark-marble interior niche surround framing Lorenzetto's Madonna del Sasso
    const nicheArch = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.14, 10, 24, Math.PI),
      mats.travertineMat
    );
    nicheArch.position.set(0, podiumH + 3.22, 0.22);
    g.add(nicheArch);

    // Sculpted 3D Roman White Carrara Marble Sarcophagus projecting outward onto twin console brackets
    const sarcGroup = new THREE.Group();
    sarcGroup.position.set(0, podiumH + 0.11, 0.48);
    g.add(sarcGroup);

    // Twin carved classical marble scroll / lion-paw console supports lifting the sarcophagus
    [-0.78, 0.78].forEach((bx) => {
      addBox(sarcGroup, 0.32, 0.34, 0.64, bx, 0.17, 0.02, mats.travertineMat, true);
      const paw = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.18, 0.16, 10),
        mats.travertineMat
      );
      paw.position.set(bx, 0.08, 0.28);
      sarcGroup.add(paw);
    });

    // Flaring Roman marble sarcophagus chest with recessed molded panel & gilded bronze inscription band
    addBox(sarcGroup, 2.18, 0.12, 0.68, 0, 0.38, 0, mats.travertineMat, true);
    addBox(sarcGroup, 2.28, 0.54, 0.72, 0, 0.71, 0, mats.travertineMat, true);
    addBox(sarcGroup, 1.84, 0.34, 0.06, 0, 0.71, 0.36, mats.pavonazzettoMat, false);
    addBox(sarcGroup, 1.96, 0.04, 0.08, 0, 0.91, 0.36, mats.gildedBronzeMat, false);
    addBox(sarcGroup, 1.96, 0.04, 0.08, 0, 0.51, 0.36, mats.gildedBronzeMat, false);

    // Overhanging molded sarcophagus cornice lid with twin classical spiral volute cushions (pulvini)
    addBox(sarcGroup, 2.46, 0.14, 0.82, 0, 1.05, 0.02, mats.travertineMat, true);
    [-0.96, 0.96].forEach((vx) => {
      const volute = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.76, 14),
        mats.travertineMat
      );
      volute.rotation.x = Math.PI / 2;
      volute.position.set(vx, 1.24, 0.02);
      volute.castShadow = true;
      sarcGroup.add(volute);

      const rosette = new THREE.Mesh(
        new THREE.TorusGeometry(0.09, 0.024, 8, 16),
        mats.gildedBronzeMat
      );
      rosette.position.set(vx, 1.24, 0.41);
      sarcGroup.add(rosette);
    });
    // Low classical pediment crest on top of the sarcophagus lid
    addBox(sarcGroup, 1.62, 0.18, 0.66, 0, 1.21, 0, mats.travertineMat, true);

    // Molded Carrara statue plinth seated atop the sarcophagus supporting the Madonna del Sasso
    addBox(sarcGroup, 0.96, 0.18, 0.58, 0, 1.38, -0.06, mats.travertineMat, false);

    // TRUE 3D Watertight Volumetric Carrara Marble Statue of the Madonna del Sasso (Lorenzetto, 1520)
    const madonnaDelSasso = createVolumetricSculptureMesh(
      mats.statueMadonnaMat,
      {
        width: 1.52,
        height: 2.74,
        depth: 0.54,
        cols: 54,
        rows: 90,
        frontRatio: 0.56,
        reliefStrength: 0.25,
        draperyBack: true,
      },
      sculptureCache
    );
    madonnaDelSasso.position.set(0, 1.46, -0.04);
    sarcGroup.add(madonnaDelSasso);

    // 3D Gilded-Bronze Laurel Wreath on the lower marble altar front
    const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.048, 10, 24), mats.gildedBronzeMat);
    wreath.position.set(0, podiumH - 0.85, 0.85);
    g.add(wreath);

    // Pietro Bembo's famous Latin Epitaph Tablet ("ILLE HIC EST RAPHAEL...") mounted on the adjacent left pier!
    const plaqueGroup = new THREE.Group();
    plaqueGroup.position.set(-2.65, podiumH + 1.05, 0.18);
    addBox(plaqueGroup, 0.92, 1.1, 0.09, 0, 0, 0, mats.travertineMat, false);
    const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.0), mats.raphaelEpitaphMat);
    plaqueFace.position.z = 0.052;
    plaqueGroup.add(plaqueFace);
    g.add(plaqueGroup);
  } else {
    // Stepped molded Carrara marble statue plinth + TRUE 3D Watertight Volumetric Carrara Marble Statue
    addBox(g, 1.24, 0.12, 0.78, 0, podiumH + 0.16, 0.42, mats.travertineMat, false);
    addBox(g, 1.04, 0.14, 0.66, 0, podiumH + 0.28, 0.42, mats.travertineMat, false);

    const statueMesh = createVolumetricSculptureMesh(
      statueMat,
      {
        width: statueWidth,
        height: 3.3,
        depth: 0.62,
        cols: 54,
        rows: 92,
        frontRatio: 0.56,
        reliefStrength: 0.25,
        draperyBack: true,
      },
      sculptureCache
    );
    statueMesh.position.set(0, podiumH + 0.34, 0.44);
    g.add(statueMesh);
  }

  // Paired Red Porphyry / Giallo Antico Corinthian colonnettes framing the shrine
  const colMat = isTriangular ? mats.porphyryMat : mats.gialloAnticoMat;
  [-w * 0.42, w * 0.42].forEach((cx) => {
    const col = createRomanCorinthianColumn(
      0.24,
      colH,
      colMat,
      mats.travertineMat,
      mats.corinthianCapitalMat,
      false
    );
    col.position.set(cx, podiumH + 0.1, 0.62);
    g.add(col);
  });

  // Molded white marble entablature + porphyry frieze band
  const entabY = podiumH + 0.1 + colH + entabH * 0.5;
  addBox(g, w + 0.45, entabH, 1.32, 0, entabY, 0.32, mats.travertineMat, false);
  addBox(g, w + 0.25, 0.28, 1.36, 0, entabY, 0.34, mats.porphyryMat, false);

  // Pediment: alternating Triangular vs Segmental (Curved Roman Arch)
  const pedBaseY = entabY + entabH * 0.5;
  if (isTriangular) {
    const tri = new THREE.Shape();
    tri.moveTo(-(w + 0.6) / 2, 0);
    tri.lineTo((w + 0.6) / 2, 0);
    tri.lineTo(0, pedH);
    tri.closePath();
    const pedGeo = new THREE.ExtrudeGeometry(tri, { depth: 1.32, bevelEnabled: false });
    const ped = new THREE.Mesh(pedGeo, mats.travertineMat);
    ped.position.set(0, pedBaseY, -0.34);
    g.add(ped);
  } else {
    const seg = new THREE.Shape();
    const hw = (w + 0.55) / 2;
    seg.moveTo(-hw, 0);
    seg.quadraticCurveTo(0, pedH * 1.45, hw, 0);
    seg.closePath();
    const segGeo = new THREE.ExtrudeGeometry(seg, { depth: 1.32, bevelEnabled: false });
    const ped = new THREE.Mesh(segGeo, mats.travertineMat);
    ped.position.set(0, pedBaseY, -0.34);
    g.add(ped);
  }

  return g;
}

/**
 * Builds the 1:1 Scale Pantheon of Rome (Hadrian, 118–128 AD):
 * - 43.3 m × 43.3 m Rotunda with Opus Sectile polychrome marble floor
 * - 7 Monumental Exedrae & Chapels, High Altar of Santa Maria ad Martyres, Tomb of Raphael, Royal Tombs
 * - 8 Alternating Triangular & Segmental Aediculae with sculpted Carrara marble statues
 * - Upper Attic Order (Attico) with Opus Sectile panels & 14 recessed blind windows
 * - 140 Genuine 3D Recessed Stepped Dome Coffers (5 concentric rings × 28 radial bays) + 8.9 m Open Oculus
 * - 3-Tier Roman Brick Exterior Drum with Archi di Scarico & 7 Stepped Compression Rings + Lead Dome Cap
 * - Transitional Avancorpo Forebuilding with Secondary Pediment & 7.5 m Ancient Open Bronze Doors
 * - Octastyle Pronaos with 16 Egyptian Granite Monolithic Columns & 'M·AGRIPPA·L·F·COS·TERTIVM·FECIT' Frieze
 * - Real-time Volumetric Oculus Solar Beam Rig
 */
export function buildPantheonMonument(mats: PantheonMaterialLibrary): PantheonBuildResult {
  const group = new THREE.Group();
  const interiorLights: THREE.PointLight[] = [];
  const sculptureCache = new Sculpture3DCache();

  // =========================================================================
  // 1. POLYGONAL / CIRCULAR OPUS SECTILE MARBLE FLOOR (R = 21.85 m, y = 0.0)
  // =========================================================================
  const floorGeo = new THREE.CircleGeometry(R_INNER + 0.6, 64);
  const floorMesh = new THREE.Mesh(floorGeo, mats.opusSectileFloorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0.02;
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Subtle central floor rainwater drainage rosette (22 authentic drainage holes in the convex center)
  const drainRing = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.95, 24),
    mats.porphyryMat
  );
  drainRing.rotation.x = -Math.PI / 2;
  drainRing.position.y = 0.035;
  group.add(drainRing);

  // =========================================================================
  // 2. INTERIOR ROTUNDA LOWER ORDER (y = 0 .. 12.6 m) & 8 CARDINAL/DIAGONAL BAYS
  // =========================================================================
  // Continuous backing inner cylinder wrapped in rich Giallo Antico / Pavonazzetto / Porphyry marble revetment
  // with an open angular sector on the North (+Z) entrance vestibule (angle ±10.5°)
  const entranceHalfAngle = 0.19; // ~4.1m half-width at R=21.65
  const lowerWallGeo = new THREE.CylinderGeometry(
    R_INNER + 2.6,
    R_INNER + 2.6,
    12.9,
    64,
    1,
    true,
    entranceHalfAngle,
    Math.PI * 2 - entranceHalfAngle * 2
  );
  const lowerWall = new THREE.Mesh(lowerWallGeo, mats.lowerOrderWallMat);
  lowerWall.position.y = 6.45;
  lowerWall.receiveShadow = true;
  group.add(lowerWall);

  // Solid opaque inner drum seal behind the exedrae (prevents any sky light from leaking past the exedra recesses)
  const exedraBackSeal = new THREE.Mesh(
    new THREE.CylinderGeometry(
      R_INNER + 2.9,
      R_INNER + 2.9,
      22.2,
      64,
      1,
      true,
      entranceHalfAngle,
      Math.PI * 2 - entranceHalfAngle * 2
    ),
    mats.domePlasterMat
  );
  exedraBackSeal.position.y = 11.1;
  group.add(exedraBackSeal);

  // UV-aligned rear drum seal ring & individual coffered bay vestibule soffits (zero stretched planar RingGeometry!)
  const exedraCeilingRearSeal = new THREE.Mesh(
    new THREE.RingGeometry(R_INNER + 2.35, R_OUTER, 64),
    mats.domePlasterMat
  );
  exedraCeilingRearSeal.rotation.x = Math.PI / 2;
  exedraCeilingRearSeal.position.y = 12.22;
  group.add(exedraCeilingRearSeal);

  // 8 Massive Structural Piers between the 8 cardinal & diagonal bays (placed at 22.5°, 67.5°, ... 337.5°)
  const statueSpecs: Array<{ mat: THREE.Material; width: number }> = [
    { mat: mats.statueMadonnaMat, width: 1.75 },
    { mat: mats.statueSaintMat, width: 1.88 },
    { mat: mats.statueClassicalMat, width: 1.72 },
  ];
  for (let i = 0; i < 8; i++) {
    const pierAngle = (i + 0.5) * (Math.PI / 4); // 22.5° + i*45° from +Z
    const sinA = Math.sin(pierAngle);
    const cosA = Math.cos(pierAngle);

    // Solid marble-clad structural pier projecting inward from the outer drum wall to R_INNER
    const pierHolder = new THREE.Group();
    pierHolder.rotation.y = pierAngle;
    group.add(pierHolder);

    // Main pier masonry body (spans from R_INNER to R_INNER+3.0)
    const pierW = 6.2;
    addBox(pierHolder, pierW, 12.6, 3.2, 0, 6.3, R_INNER + 1.5, mats.travertineMat, true);

    // Fluted Giallo Antico / Pavonazzetto corner pilasters on left & right faces of each pier
    const pilasterMat = i % 2 === 0 ? mats.gialloAnticoMat : mats.pavonazzettoMat;
    [-pierW * 0.44, pierW * 0.44].forEach((px) => {
      addBox(pierHolder, 0.85, 11.4, 0.45, px, 5.8, R_INNER - 0.12, pilasterMat, false);
    });

    // Place one of the 8 iconic Aediculae (Tabernacle Shrines) facing inward on each pier!
    // Authentic location of Raphael's Tomb: i === 1 (Northeast-East pier, left side when entering!)
    const isRaphael = i === 1;
    const isTriangular = i % 2 === 0;
    const spec = statueSpecs[i % statueSpecs.length];
    const aedicula = createAediculaShrine(
      isTriangular,
      isRaphael,
      spec.mat,
      spec.width,
      mats,
      sculptureCache
    );
    aedicula.position.set(0, 0.02, R_INNER - 0.1);
    aedicula.rotation.y = Math.PI; // Face inward toward (0,0,0)
    pierHolder.add(aedicula);

    // Warm interior accent lighting on alternating piers PLUS dedicated highlight on Raphael's Tomb (i === 1)
    if (i % 2 === 0 || isRaphael) {
      const pLight = new THREE.PointLight(
        isRaphael ? 0xffe4ba : 0xffdfb0,
        isRaphael ? 3.1 : 2.2,
        24,
        1.45
      );
      pLight.position.set(sinA * (R_INNER - 3.5), 5.6, cosA * (R_INNER - 3.5));
      group.add(pLight);
      interiorLights.push(pLight);
    }
  }

  // =========================================================================
  // 3. THE 7 EXEDRAE & CHAPELS (High Altar Apse South, Royal Tombs E/W, 4 Diagonal Chapels)
  // =========================================================================
  // Bay angles: 0 = North Entrance, 1..7 = 45°, 90°(East), 135°, 180°(South High Altar), 225°, 270°(West), 315°
  for (let b = 1; b < 8; b++) {
    const bayAngle = b * (Math.PI / 4);
    const bayGroup = new THREE.Group();
    bayGroup.rotation.y = bayAngle;
    group.add(bayGroup);

    const isHighAltar = b === 4; // South (-Z)
    const isEastRoyalTomb = b === 2; // East (+X): King Vittorio Emanuele II
    const isWestRoyalTomb = b === 6; // West (-X): King Umberto I & Queen Margherita
    const isMelozzoChapel = b === 1; // First chapel left (Annunciation by Melozzo da Forlì)

    // Pair of colossal fluted monolithic Corinthian columns screening every side exedra
    // (For High Altar South Apse, columns flank the wide triumphal arch instead of screening the middle!)
    const colOffsets = isHighAltar ? [-4.8, 4.8] : [-2.35, 2.35];
    const colMat = b % 2 === 0 ? mats.gialloAnticoMat : mats.pavonazzettoMat;
    colOffsets.forEach((cx) => {
      const col = createRomanCorinthianColumn(
        0.54,
        11.2,
        colMat,
        mats.travertineMat,
        mats.corinthianCapitalMat,
        true
      );
      col.position.set(cx, 0.02, R_INNER - 0.15);
      bayGroup.add(col);
    });

    // Clean UV-aligned Coffered Marble Soffit crowning each exedra bay
    const baySoffit = new THREE.Mesh(
      new THREE.PlaneGeometry(isHighAltar ? 10.8 : 9.4, 3.1),
      mats.vestibuleVaultMat
    );
    baySoffit.rotation.x = Math.PI / 2;
    baySoffit.position.set(0, 12.16, R_INNER + 1.25);
    bayGroup.add(baySoffit);

    if (isHighAltar) {
      // HIGH ALTAR APSE OF SANTA MARIA AD MARTYRES (South, -Z)
      // Elevated polychrome marble presbytery dais (3 curved/stepped marble steps)
      addBox(bayGroup, 10.6, 0.25, 4.7, 0, 0.125, R_INNER + 0.5, mats.travertineMat, false);
      addBox(bayGroup, 9.8, 0.25, 4.1, 0, 0.375, R_INNER + 0.82, mats.porphyryMat, false);
      addBox(bayGroup, 9.0, 0.25, 3.5, 0, 0.625, R_INNER + 1.12, mats.travertineMat, false);

      // Photographic High Altar Retable (Byzantine Madonna del Pantheon Icon in Radiant Baroque Glory)
      // True 1.43:1 photographic aspect seated cleanly above the 3D porphyry & white marble Altar Mensa!
      const altarPanel = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 5.45), mats.highAltarMat);
      altarPanel.position.set(0, 4.72, R_INNER + 2.35);
      altarPanel.rotation.y = Math.PI;
      bayGroup.add(altarPanel);

      // Polychrome marble wainscot backing behind the 3D altar mensa (y = 0.6 .. 2.0 m)
      addBox(bayGroup, 8.0, 1.65, 0.2, 0, 1.35, R_INNER + 2.42, mats.pavonazzettoMat, false);

      // 3D Polychrome Marble Altar Mensa Table in front of the apse glory
      addBox(bayGroup, 4.2, 1.15, 1.35, 0, 1.32, R_INNER + 0.9, mats.porphyryMat, true);
      addBox(bayGroup, 4.5, 0.16, 1.52, 0, 1.96, R_INNER + 0.9, mats.travertineMat, true);

      // True 3D Sculpted Polychrome Marble & Gilded-Bronze Altar Tabernacle Pavilion
      addBox(bayGroup, 0.74, 0.72, 0.56, 0, 2.4, R_INNER + 1.22, mats.travertineMat, true);
      addBox(bayGroup, 0.44, 0.48, 0.08, 0, 2.38, R_INNER + 0.93, mats.gildedBronzeMat, false);
      const tabDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
        mats.gildedBronzeMat
      );
      tabDome.position.set(0, 2.74, R_INNER + 1.22);
      bayGroup.add(tabDome);

      // TRUE 3D Watertight Volumetric Gilded-Bronze Altar Crucifix
      const crucifix = createVolumetricSculptureMesh(
        mats.altarCrucifixMat,
        {
          width: 1.02,
          height: 1.92,
          depth: 0.2,
          cols: 58,
          rows: 92,
          frontRatio: 0.5,
          reliefStrength: 0.22,
          draperyBack: false,
          mirrorBackTexture: true,
        },
        sculptureCache
      );
      crucifix.position.set(0, 2.04, R_INNER + 0.92);
      crucifix.rotation.y = Math.PI;
      bayGroup.add(crucifix);

      // 6 True 3D Turned Gilded-Bronze Baroque Sanctuary Candlesticks (LatheGeometry) + Wax Tapers & Flames
      const candleLathePts = [
        new THREE.Vector2(0.01, 0.0),
        new THREE.Vector2(0.18, 0.0),
        new THREE.Vector2(0.15, 0.08),
        new THREE.Vector2(0.085, 0.2),
        new THREE.Vector2(0.115, 0.34),
        new THREE.Vector2(0.055, 0.48),
        new THREE.Vector2(0.042, 0.82),
        new THREE.Vector2(0.095, 0.92),
        new THREE.Vector2(0.048, 1.0),
        new THREE.Vector2(0.13, 1.08),
        new THREE.Vector2(0.08, 1.12),
      ];
      const baroqueStickGeo = new THREE.LatheGeometry(candleLathePts, 16);
      const taperGeo = new THREE.CylinderGeometry(0.028, 0.032, 0.36, 10);
      [-1.78, -1.28, -0.78, 0.78, 1.28, 1.78].forEach((cx) => {
        const stick = new THREE.Mesh(baroqueStickGeo, mats.gildedBronzeMat);
        stick.position.set(cx, 2.04, R_INNER + 0.94);
        stick.castShadow = true;
        bayGroup.add(stick);

        const taper = new THREE.Mesh(taperGeo, mats.travertineMat);
        taper.position.set(cx, 3.32, R_INNER + 0.94);
        bayGroup.add(taper);

        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), mats.candleGlowMat);
        flame.scale.set(0.75, 1.45, 0.75);
        flame.position.set(cx, 3.55, R_INNER + 0.94);
        bayGroup.add(flame);
      });

      // Twin TRUE 3D Volumetric Carrara Marble Sanctuary Statues flanking the High Altar Presbytery
      [-3.88, 3.88].forEach((sx, idx) => {
        addBox(bayGroup, 1.18, 1.15, 1.05, sx, 1.18, R_INNER + 0.78, mats.travertineMat, true);
        addBox(bayGroup, 1.28, 0.14, 1.16, sx, 1.82, R_INNER + 0.78, mats.porphyryMat, false);
        const altarStatue = createVolumetricSculptureMesh(
          idx === 0 ? mats.statueSaintMat : mats.statueClassicalMat,
          {
            width: 1.56,
            height: 2.95,
            depth: 0.56,
            cols: 50,
            rows: 86,
            frontRatio: 0.56,
            reliefStrength: 0.25,
            draperyBack: true,
          },
          sculptureCache
        );
        altarStatue.position.set(sx, 1.88, R_INNER + 0.78);
        altarStatue.rotation.y = Math.PI + (idx === 0 ? -0.34 : 0.34);
        bayGroup.add(altarStatue);
      });

      // Coffered golden apse triumphal arch ring & semicircular Roman apse conch with radial gilded ribs rising above the High Altar
      const apseArch = new THREE.Mesh(
        new THREE.TorusGeometry(4.95, 0.55, 10, 28, Math.PI),
        mats.travertineMat
      );
      apseArch.position.set(0, 11.4, R_INNER - 0.1);
      bayGroup.add(apseArch);

      const apseConch = new THREE.Mesh(
        new THREE.SphereGeometry(4.85, 24, 14, 0, Math.PI, 0, Math.PI / 2),
        mats.domeCofferMat
      );
      apseConch.position.set(0, 11.4, R_INNER - 0.1);
      bayGroup.add(apseConch);

      // 5 gilded radial ribs + central golden keystone boss inside the High Altar apse conch
      for (let r = 0; r <= 4; r++) {
        const rib = new THREE.Mesh(
          new THREE.TorusGeometry(4.78, 0.09, 6, 20, Math.PI / 2),
          mats.gildedBronzeMat
        );
        rib.position.set(0, 11.4, R_INNER - 0.1);
        rib.rotation.y = (r / 4) * Math.PI - Math.PI / 2;
        bayGroup.add(rib);
      }
      const apseBoss = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.09, 8, 20),
        mats.gildedBronzeMat
      );
      apseBoss.position.set(0, 11.45, R_INNER + 0.15);
      bayGroup.add(apseBoss);

      // Dedicated warm golden sanctuary highlight
      const altarLight = new THREE.PointLight(0xffdca0, 4.4, 28, 1.3);
      altarLight.position.set(0, 5.2, -R_INNER + 3.2);
      group.add(altarLight);
      interiorLights.push(altarLight);
    } else if (isEastRoyalTomb) {
      // EAST ROYAL TOMB: KING VITTORIO EMANUELE II ("Padre della Patria", 1878)
      addBox(bayGroup, 8.2, 1.4, 0.32, 0, 0.7, R_INNER + 2.38, mats.pavonazzettoMat, false);
      const tombPanel = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 5.25), mats.royalTombMat);
      tombPanel.position.set(0, 4.02, R_INNER + 2.32);
      tombPanel.rotation.y = Math.PI;
      bayGroup.add(tombPanel);

      addBox(bayGroup, 5.4, 0.36, 1.55, 0, 0.18, R_INNER + 1.65, mats.travertineMat, true);
      addBox(bayGroup, 3.8, 1.05, 0.92, 0, 0.88, R_INNER + 1.85, mats.antiqueBronzeMat, true);
      addBox(bayGroup, 4.1, 0.18, 1.08, 0, 1.48, R_INNER + 1.85, mats.antiqueBronzeMat, true);
      const royalWreath = new THREE.Mesh(
        new THREE.TorusGeometry(0.38, 0.06, 10, 24),
        mats.gildedBronzeMat
      );
      royalWreath.position.set(0, 0.92, R_INNER + 1.36);
      bayGroup.add(royalWreath);

      [-2.35, 2.35].forEach((bx) => {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.07, 0.1, 1.12, 10),
          mats.gildedBronzeMat
        );
        post.position.set(bx, 0.9, R_INNER + 1.15);
        bayGroup.add(post);
      });

      const eastTombLight = new THREE.PointLight(0xffe0ad, 2.6, 22, 1.4);
      eastTombLight.position.set(R_INNER - 3.2, 5.4, 0);
      group.add(eastTombLight);
      interiorLights.push(eastTombLight);
    } else if (isWestRoyalTomb) {
      // WEST ROYAL TOMB: KING UMBERTO I & QUEEN MARGHERITA DI SAVOIA (dark porphyry & Savoy crown crest)
      addBox(bayGroup, 8.2, 6.8, 0.28, 0, 3.4, R_INNER + 2.42, mats.porphyryMat, false);
      addBox(bayGroup, 6.2, 4.9, 0.16, 0, 3.9, R_INNER + 2.24, mats.pavonazzettoMat, false);
      // Gilded Savoy epitaph fascia & royal laurel medallion
      addBox(bayGroup, 4.8, 0.56, 0.12, 0, 6.25, R_INNER + 2.16, mats.gildedBronzeMat, false);
      const royalCrownRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.075, 10, 24),
        mats.gildedBronzeMat
      );
      royalCrownRing.position.set(0, 4.1, R_INNER + 2.12);
      bayGroup.add(royalCrownRing);

      // Porphyry royal sarcophagus dais flanked by twin bronze candelabrum torches
      addBox(bayGroup, 5.2, 0.34, 1.52, 0, 0.17, R_INNER + 1.65, mats.travertineMat, true);
      addBox(bayGroup, 3.6, 1.0, 0.9, 0, 0.84, R_INNER + 1.85, mats.porphyryMat, true);
      addBox(bayGroup, 3.9, 0.18, 1.06, 0, 1.42, R_INNER + 1.85, mats.gildedBronzeMat, true);
      [-2.25, 2.25].forEach((bx) => {
        const torchStem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.12, 1.38, 10),
          mats.antiqueBronzeMat
        );
        torchStem.position.set(bx, 0.85, R_INNER + 1.25);
        bayGroup.add(torchStem);
        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), mats.candleGlowMat);
        flame.scale.set(0.75, 1.45, 0.75);
        flame.position.set(bx, 1.62, R_INNER + 1.25);
        bayGroup.add(flame);
      });

      const westTombLight = new THREE.PointLight(0xffe0ad, 2.6, 22, 1.4);
      westTombLight.position.set(-(R_INNER - 3.2), 5.4, 0);
      group.add(westTombLight);
      interiorLights.push(westTombLight);
    } else if (isMelozzoChapel) {
      // b === 1: CHAPEL OF THE ANNUNCIATION (Fresco by Melozzo da Forlì)
      const frescoPanel = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 5.65), mats.melozzoFrescoMat);
      frescoPanel.position.set(0, 4.55, R_INNER + 2.32);
      frescoPanel.rotation.y = Math.PI;
      bayGroup.add(frescoPanel);
      addBox(bayGroup, 3.4, 1.08, 1.15, 0, 0.56, R_INNER + 1.55, mats.travertineMat, true);
    } else if (b === 3) {
      // b === 3: CHAPEL OF THE CRUCIFIXION / SANTE RELIQUIE (3D Saint Sculpture in framed Pavonazzetto niche)
      const nicheBack = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 6.2), mats.aediculaShrineMat);
      nicheBack.position.set(0, 4.5, R_INNER + 2.34);
      nicheBack.rotation.y = Math.PI;
      bayGroup.add(nicheBack);
      addBox(bayGroup, 3.4, 1.08, 1.16, 0, 0.54, R_INNER + 1.58, mats.travertineMat, true);
      addBox(bayGroup, 3.6, 0.14, 1.28, 0, 1.12, R_INNER + 1.58, mats.porphyryMat, false);

      const chapelSaint = createVolumetricSculptureMesh(
        mats.statueSaintMat,
        {
          width: 1.52,
          height: 2.95,
          depth: 0.56,
          cols: 48,
          rows: 84,
          frontRatio: 0.56,
          reliefStrength: 0.24,
          draperyBack: true,
        },
        sculptureCache
      );
      chapelSaint.position.set(0, 1.19, R_INNER + 1.72);
      chapelSaint.rotation.y = Math.PI;
      bayGroup.add(chapelSaint);
    } else if (b === 5) {
      // b === 5: CHAPEL OF SAN GIUSEPPE IN TERRA SANTA (Volumetric Gilded Crucifix & Porphyry Mensa)
      addBox(bayGroup, 5.6, 6.1, 0.16, 0, 4.55, R_INNER + 2.38, mats.porphyryMat, false);
      addBox(bayGroup, 4.8, 5.2, 0.14, 0, 4.55, R_INNER + 2.26, mats.pavonazzettoMat, false);
      addBox(bayGroup, 3.4, 1.08, 1.16, 0, 0.54, R_INNER + 1.58, mats.travertineMat, true);

      const chapelCrucifix = createVolumetricSculptureMesh(
        mats.altarCrucifixMat,
        {
          width: 1.1,
          height: 2.05,
          depth: 0.22,
          cols: 54,
          rows: 86,
          frontRatio: 0.5,
          reliefStrength: 0.22,
          draperyBack: false,
          mirrorBackTexture: true,
        },
        sculptureCache
      );
      chapelCrucifix.position.set(0, 1.15, R_INNER + 1.62);
      chapelCrucifix.rotation.y = Math.PI;
      bayGroup.add(chapelCrucifix);
    } else {
      // b === 7: CHAPEL OF MADONNA DELLA CLEMENZA (3D Volumetric Madonna Statue & Twin Gilded Candlesticks)
      const nicheBack = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 6.2), mats.aediculaShrineMat);
      nicheBack.position.set(0, 4.5, R_INNER + 2.34);
      nicheBack.rotation.y = Math.PI;
      bayGroup.add(nicheBack);
      addBox(bayGroup, 3.4, 1.08, 1.16, 0, 0.54, R_INNER + 1.58, mats.travertineMat, true);

      const chapelMadonna = createVolumetricSculptureMesh(
        mats.statueMadonnaMat,
        {
          width: 1.56,
          height: 2.86,
          depth: 0.56,
          cols: 48,
          rows: 84,
          frontRatio: 0.56,
          reliefStrength: 0.24,
          draperyBack: true,
        },
        sculptureCache
      );
      chapelMadonna.position.set(0, 1.12, R_INNER + 1.7);
      chapelMadonna.rotation.y = Math.PI;
      bayGroup.add(chapelMadonna);

      [-1.18, 1.18].forEach((cx) => {
        const stick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.11, 0.72, 10),
          mats.gildedBronzeMat
        );
        stick.position.set(cx, 1.46, R_INNER + 1.32);
        bayGroup.add(stick);
        const flame = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), mats.candleGlowMat);
        flame.scale.set(0.75, 1.4, 0.75);
        flame.position.set(cx, 1.88, R_INNER + 1.32);
        bayGroup.add(flame);
      });
    }
  }

  // =========================================================================
  // 4. MAIN INTERIOR ENTABLATURE, CARVED GARLAND FRIEZE & ATTIC ORDER (y = 11.8 .. 21.65 m)
  // =========================================================================
  // Lower white marble architrave + projecting dentil cornice ring (radius R_INNER)
  const lowerCornice = new THREE.Mesh(
    new THREE.TorusGeometry(R_INNER - 0.15, 0.42, 10, 64),
    mats.travertineMat
  );
  lowerCornice.rotation.x = Math.PI / 2;
  lowerCornice.position.y = 12.1;
  group.add(lowerCornice);

  // Carved Roman Garland & Palmette Marble Frieze Band (y = 12.1 .. 13.7 m)
  const friezeRingGeo = new THREE.CylinderGeometry(R_INNER - 0.05, R_INNER - 0.05, 1.65, 64, 1, true);
  const friezeRing = new THREE.Mesh(friezeRingGeo, mats.garlandFriezeMat);
  friezeRing.position.y = 12.95;
  group.add(friezeRing);

  // Upper projecting cornice ledge separating Lower Order from Attic Order (y = 13.85 m)
  const mainCornice = new THREE.Mesh(
    new THREE.TorusGeometry(R_INNER - 0.35, 0.52, 12, 64),
    mats.travertineMat
  );
  mainCornice.rotation.x = Math.PI / 2;
  mainCornice.position.y = 13.85;
  group.add(mainCornice);

  // Upper Attic Order Cylinder (y = 13.55 .. 21.85 m — overlaps frieze & springline seamlessly, zero sky slits!)
  const atticWallGeo = new THREE.CylinderGeometry(R_INNER + 0.05, R_INNER + 0.05, 8.3, 64, 1, true);
  const atticWall = new THREE.Mesh(atticWallGeo, mats.atticOrderWallMat);
  atticWall.position.y = 17.7;
  atticWall.receiveShadow = true;
  group.add(atticWall);

  // 14 Projecting 3D Marble Blind-Window Pediments around the Attic Zone for genuine sculptural parallax
  for (let w = 0; w < 14; w++) {
    const wa = (w / 14) * Math.PI * 2 + Math.PI / 14;
    const winGroup = new THREE.Group();
    winGroup.rotation.y = wa;
    addBox(winGroup, 2.35, 0.24, 0.42, 0, 19.65, R_INNER - 0.16, mats.travertineMat, false);
    addBox(winGroup, 2.35, 0.2, 0.35, 0, 15.8, R_INNER - 0.12, mats.travertineMat, false);
    group.add(winGroup);
  }

  // Dome Springline Cornice Ring + Annular Horizontal Seal bridging Attic Order to Inner Dome & Outer Drum
  const springCornice = new THREE.Mesh(
    new THREE.TorusGeometry(R_INNER - 0.25, 0.46, 12, 64),
    mats.travertineMat
  );
  springCornice.rotation.x = Math.PI / 2;
  springCornice.position.y = H_SPRING;
  group.add(springCornice);

  const springSealRing = new THREE.Mesh(
    new THREE.RingGeometry(R_INNER - 0.15, R_OUTER, 64),
    mats.domePlasterMat
  );
  springSealRing.rotation.x = Math.PI / 2;
  springSealRing.position.y = H_SPRING;
  group.add(springSealRing);

  // =========================================================================
  // 5. HEMISPHERICAL COFFERED DOME (5 RINGS × 28 = 140 3D COFFERS + 8.9 m OCULUS)
  // =========================================================================
  const oculusPolarAngle = Math.asin(R_OCULUS / R_INNER); // ~0.207 rad (~11.86° from zenith)

  // Inner Structural Concrete Hemisphere Shell (from springline up to Oculus edge)
  const innerDomeGeo = new THREE.SphereGeometry(
    R_INNER + 0.55,
    56,
    28,
    0,
    Math.PI * 2,
    oculusPolarAngle,
    Math.PI / 2 - oculusPolarAngle
  );
  const innerDome = new THREE.Mesh(innerDomeGeo, mats.domePlasterMat);
  innerDome.position.y = H_SPRING;
  innerDome.receiveShadow = true;
  group.add(innerDome);

  // 140 Genuine 3D Recessed Stepped Coffers (5 concentric rings × 28 radial ribs!)
  // Polar angle phi from zenith (0 = zenith, PI/2 = equator/springline):
  // Ring 0 (bottom, largest) -> Ring 4 (highest coffer ring below smooth crown)
  const cofferRings: Array<{ phiStart: number; phiEnd: number }> = [
    { phiStart: 1.38, phiEnd: 1.19 }, // Ring 1 (lowest)
    { phiStart: 1.16, phiEnd: 0.99 }, // Ring 2
    { phiStart: 0.96, phiEnd: 0.81 }, // Ring 3
    { phiStart: 0.78, phiEnd: 0.65 }, // Ring 4
    { phiStart: 0.62, phiEnd: 0.50 }, // Ring 5 (highest coffer tier)
  ];
  const NUM_COFFERS_PER_RING = 28;
  const cofferPlaneGeo = new THREE.PlaneGeometry(1, 1);
  const cofferRibGeo = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();
  const centerVec = new THREE.Vector3(0, H_SPRING, 0);

  const totalCoffers = cofferRings.length * NUM_COFFERS_PER_RING;
  const cofferInst = new THREE.InstancedMesh(cofferPlaneGeo, mats.domeCofferMat, totalCoffers);
  const ribInst = new THREE.InstancedMesh(cofferRibGeo, mats.domePlasterMat, totalCoffers * 2);

  let cIdx = 0;
  let rIdx = 0;

  for (let ring = 0; ring < cofferRings.length; ring++) {
    const { phiStart, phiEnd } = cofferRings[ring];
    const phiMid = (phiStart + phiEnd) * 0.5;
    const dPhi = Math.abs(phiStart - phiEnd);
    const sinPhi = Math.sin(phiMid);
    const cosPhi = Math.cos(phiMid);

    // Tangential width & height of each coffer on the sphere of radius R_INNER
    const arcW = (2 * Math.PI * R_INNER * sinPhi) / NUM_COFFERS_PER_RING;
    const arcH = R_INNER * dPhi;

    for (let j = 0; j < NUM_COFFERS_PER_RING; j++) {
      const theta = ((j + 0.5) / NUM_COFFERS_PER_RING) * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      // Coffer recessed panel sits slightly behind the structural ribs for genuine 3D relief depth
      const rCoffer = R_INNER + 0.28;
      dummy.position.set(
        rCoffer * sinPhi * sinT,
        H_SPRING + rCoffer * cosPhi,
        rCoffer * sinPhi * cosT
      );
      dummy.lookAt(centerVec);
      dummy.scale.set(arcW * 0.86, arcH * 0.86, 1);
      dummy.updateMatrix();
      cofferInst.setMatrixAt(cIdx++, dummy.matrix);

      // Meridian structural rib dividing adjacent coffers (projects inward ~0.48 m!)
      const thetaEdge = (j / NUM_COFFERS_PER_RING) * Math.PI * 2;
      const rRib = R_INNER - 0.04;
      dummy.position.set(
        rRib * sinPhi * Math.sin(thetaEdge),
        H_SPRING + rRib * cosPhi,
        rRib * sinPhi * Math.cos(thetaEdge)
      );
      dummy.lookAt(centerVec);
      dummy.scale.set(arcW * 0.16, arcH * 1.12, 0.55);
      dummy.updateMatrix();
      ribInst.setMatrixAt(rIdx++, dummy.matrix);

      // Horizontal ring rib framing the bottom of each coffer tier
      const sinEdge = Math.sin(phiStart);
      const cosEdge = Math.cos(phiStart);
      dummy.position.set(
        rRib * sinEdge * sinT,
        H_SPRING + rRib * cosEdge,
        rRib * sinEdge * cosT
      );
      dummy.lookAt(centerVec);
      dummy.scale.set(arcW * 1.04, arcH * 0.17, 0.55);
      dummy.updateMatrix();
      ribInst.setMatrixAt(rIdx++, dummy.matrix);
    }
  }
  cofferInst.instanceMatrix.needsUpdate = true;
  cofferInst.computeBoundingSphere();
  cofferInst.frustumCulled = false;
  group.add(cofferInst);

  ribInst.instanceMatrix.needsUpdate = true;
  ribInst.computeBoundingSphere();
  ribInst.frustumCulled = false;
  group.add(ribInst);

  // Ornate Gilded Bronze Oculus Ring & Stepped Bronze-Lined Throat (Diametro 8,90 m, y = 42.9 .. 44.0 m)
  const oculusBaseY = H_SPRING + R_INNER * Math.cos(oculusPolarAngle) - 0.08;
  const oculusBronzeRing = new THREE.Mesh(
    new THREE.TorusGeometry(R_OCULUS, 0.38, 14, 48),
    mats.gildedBronzeMat
  );
  oculusBronzeRing.rotation.x = Math.PI / 2;
  oculusBronzeRing.position.y = oculusBaseY;
  group.add(oculusBronzeRing);

  // Authentic bronze-lined Roman oculus throat cornice using photographic bronze cornice relief
  const oculusCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(R_OCULUS + 0.06, R_OCULUS + 0.04, 1.25, 48, 1, true),
    mats.oculusBronzeCorniceMat
  );
  oculusCollar.position.y = oculusBaseY + 0.56;
  group.add(oculusCollar);

  // Two delicate upper gilded bronze astragal moldings inside the Oculus throat
  [0.45, 0.92].forEach((dy) => {
    const astragal = new THREE.Mesh(
      new THREE.TorusGeometry(R_OCULUS + 0.02, 0.14, 10, 48),
      mats.gildedBronzeMat
    );
    astragal.rotation.x = Math.PI / 2;
    astragal.position.y = oculusBaseY + dy;
    group.add(astragal);
  });

  // =========================================================================
  // 6. EXTERIOR 3-TIER ROMAN BRICK DRUM, ARCHI DI SCARICO, 7 GRADONI & LEAD DOME
  // =========================================================================
  // Lower & Middle Exterior Drum (Opus Latericium brickwork with relieving arches!)
  // MUST be openEnded=true (hollow!) and leave the North entrance corridor open behind the bronze doors
  const outerEntranceHalfAngle = 0.145; // clears |x| <= 4.0m at R_OUTER = 27.65m
  const extDrumLow = new THREE.Mesh(
    new THREE.CylinderGeometry(
      R_OUTER,
      R_OUTER,
      21.8,
      64,
      1,
      true,
      outerEntranceHalfAngle,
      Math.PI * 2 - outerEntranceHalfAngle * 2
    ),
    mats.romanBrickDrumMat
  );
  extDrumLow.position.y = 10.55;
  extDrumLow.castShadow = true;
  extDrumLow.receiveShadow = true;
  group.add(extDrumLow);

  // Upper Exterior Drum Ring (y = 21.4 .. 31.6 m — hollow openEnded=true ring concealing lower dome haunches!)
  const extDrumUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(R_OUTER - 0.15, R_OUTER, 10.2, 64, 1, true),
    mats.romanBrickUpperMat
  );
  extDrumUpper.position.y = 26.5;
  extDrumUpper.castShadow = true;
  extDrumUpper.receiveShadow = true;
  group.add(extDrumUpper);

  // Annular horizontal ledge capping the outer brick drum top at y = 31.55 m (hollow ring, never crosses dome!)
  const drumTopLedge = new THREE.Mesh(
    new THREE.RingGeometry(R_OUTER - 0.62, R_OUTER - 0.12, 64),
    mats.travertineMat
  );
  drumTopLedge.rotation.x = -Math.PI / 2;
  drumTopLedge.position.y = 31.58;
  drumTopLedge.receiveShadow = true;
  group.add(drumTopLedge);

  // 3 Projecting White Travertine Stringcourse Cornices wrapping the exterior drum
  [12.4, 21.5, 31.4].forEach((cy, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(R_OUTER + 0.15, idx === 2 ? 0.45 : 0.32, 8, 64),
      mats.travertineMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = cy;
    group.add(ring);
  });

  // Structural Highlight Group: Visible 3D Roman Relieving Arches (Archi di Scarico) relief rings
  const structuralArchesGroup = new THREE.Group();
  for (let tier = 0; tier < 2; tier++) {
    const tierY = tier === 0 ? 13.5 : 22.8;
    const archCount = 16;
    for (let a = 0; a < archCount; a++) {
      const ang = (a / archCount) * Math.PI * 2;
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(3.2, 0.22, 6, 16, Math.PI),
        mats.travertineMat
      );
      arch.position.set(
        Math.sin(ang) * (R_OUTER + 0.08),
        tierY,
        Math.cos(ang) * (R_OUTER + 0.08)
      );
      arch.rotation.y = ang;
      structuralArchesGroup.add(arch);
    }
  }
  group.add(structuralArchesGroup);

  // 7 Authentic Stepped Concrete Compression Rings (Gradoni, y = 31.6 .. 36.5 m)
  // Built strictly with hollow openEnded=true risers + annular RingGeometry treads so the interior dome & oculus stay 100% open!
  for (let step = 0; step < 7; step++) {
    const rStep = R_OUTER - 0.5 - step * 1.12;
    const rTopOuter = rStep - 0.18;
    const rTopInner = step < 6 ? R_OUTER - 0.5 - (step + 1) * 1.12 - 0.08 : 19.55;
    const stepY = 31.8 + step * 0.72;

    const ringRiser = new THREE.Mesh(
      new THREE.CylinderGeometry(rTopOuter, rStep, 0.78, 56, 1, true),
      mats.domePlasterMat
    );
    ringRiser.position.y = stepY;
    ringRiser.castShadow = true;
    ringRiser.receiveShadow = true;
    group.add(ringRiser);

    const ringTread = new THREE.Mesh(
      new THREE.RingGeometry(rTopInner, rTopOuter + 0.02, 56),
      mats.domePlasterMat
    );
    ringTread.rotation.x = -Math.PI / 2;
    ringTread.position.y = stepY + 0.39;
    ringTread.receiveShadow = true;
    group.add(ringTread);
  }

  // Outer Lead-Sheeted Roman Dome Cap (rising smoothly from the 7th step to the open 8.9 m Oculus!)
  const outerDomePts: THREE.Vector2[] = [];
  const domeSegs = 24;
  const rDomeTop = R_OCULUS + 0.55;
  const rDomeBase = 19.65;
  for (let i = 0; i <= domeSegs; i++) {
    const t = i / domeSegs;
    const phi = (1 - t) * (Math.PI / 2);
    const rx = rDomeTop + Math.sin(phi) * (rDomeBase - rDomeTop);
    const ry = 36.5 + Math.cos(phi) * (43.95 - 36.5);
    outerDomePts.push(new THREE.Vector2(rx, ry));
  }
  const outerDomeGeo = new THREE.LatheGeometry(outerDomePts, 56);
  const outerDome = new THREE.Mesh(outerDomeGeo, mats.domeLeadRoofMat);
  outerDome.castShadow = true;
  outerDome.receiveShadow = true;
  group.add(outerDome);

  // Exterior raised marble collar rim around the 8.9 m Oculus opening on the roof
  const extOculusRim = new THREE.Mesh(
    new THREE.TorusGeometry(R_OCULUS + 0.48, 0.52, 10, 48),
    mats.travertineMat
  );
  extOculusRim.rotation.x = Math.PI / 2;
  extOculusRim.position.y = 43.95;
  group.add(extOculusRim);

  // =========================================================================
  // 7. TRANSITIONAL FOREBUILDING (AVANCORPO), VESTIBULE & 7.5 m BRONZE DOORS
  // =========================================================================
  // Left & right massive Avancorpo brick/marble wings leaving the central entrance vestibule open (|x| <= 3.7)
  // Back face starts at z = 22.0 m so it never intrudes into the interior Rotunda wall (R_INNER = 21.65 m)
  [-1, 1].forEach((side) => {
    addBox(group, 13.6, 31.8, 8.6, side * 10.5, 15.55, 26.3, mats.romanBrickDrumMat, true);
    // Projecting marble cornices across the Avancorpo front face
    addBox(group, 13.8, 0.65, 8.9, side * 10.5, 12.6, 26.3, mats.travertineMat, false);
    addBox(group, 13.8, 0.65, 8.9, side * 10.5, 21.8, 26.3, mats.travertineMat, false);
    addBox(group, 13.8, 0.85, 8.9, side * 10.5, 31.4, 26.3, mats.travertineMat, false);

    // Authentic Giant Exterior Semicircular Niche flanking the Pronaos entrance (Augustus & Agrippa niches)
    const nicheBack = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.35, 9.6, 20, 1, true, -Math.PI / 2, Math.PI),
      mats.travertineMat
    );
    nicheBack.position.set(side * 10.4, 5.2, 30.55);
    group.add(nicheBack);
  });

  // Upper Avancorpo bridge spanning over the entrance vestibule (y = 12.4 .. 31.8, z = 22.0 .. 30.6)
  addBox(group, 7.6, 19.4, 8.6, 0, 22.1, 26.3, mats.romanBrickUpperMat, true);

  // Famous Second Higher Triangular Pediment on the Avancorpo (y = 31.6 .. 37.8 m, visible behind the Pronaos!)
  const secondPedShape = new THREE.Shape();
  secondPedShape.moveTo(-17.4, 0);
  secondPedShape.lineTo(17.4, 0);
  secondPedShape.lineTo(0, 6.2);
  secondPedShape.closePath();
  const secondPedGeo = new THREE.ExtrudeGeometry(secondPedShape, { depth: 8.4, bevelEnabled: false });
  // Normalize UVs to true 1:1 brick scale (prevents ExtrudeGeometry raw-meter tiling distortion)
  const spUv = secondPedGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < spUv.count; i++) {
    spUv.setXY(i, spUv.getX(i) / 34.8, spUv.getY(i) / 6.2);
  }
  spUv.needsUpdate = true;
  const secondPed = new THREE.Mesh(secondPedGeo, mats.romanBrickUpperMat);
  secondPed.position.set(0, 31.5, 22.1);
  secondPed.castShadow = true;
  group.add(secondPed);

  // Entrance Vestibule (Fornice) marble floor, coffered barrel vault & side walls (kept strictly inside z = 21.8 .. 30.3!)
  addBox(group, 7.8, 0.2, 11.2, 0, -0.05, 25.6, mats.opusSectileFloorMat, false);
  const vestVault = new THREE.Mesh(
    new THREE.CylinderGeometry(3.75, 3.75, 8.6, 24, 1, true, 0, Math.PI),
    mats.vestibuleVaultMat
  );
  vestVault.rotation.z = Math.PI / 2;
  vestVault.rotation.y = Math.PI / 2;
  vestVault.position.set(0, 8.6, 26.05);
  group.add(vestVault);

  [-1, 1].forEach((side) => {
    const vestWall = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 12.2), mats.travertineMat);
    vestWall.position.set(side * 3.68, 6.1, 26.0);
    vestWall.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    group.add(vestWall);
  });

  // MONUMENTAL ANCIENT ROMAN BRONZE ENTRANCE PORTAL (Height 7.53 m, Width 4.45 m, 2nd Century AD)
  const portalZ = 30.25;
  // Carved marble door surround & fluted bronze side pilasters
  addBox(group, 6.8, 0.65, 1.2, 0, 10.9, portalZ, mats.travertineMat, true);
  [-2.85, 2.85].forEach((px) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.95, 10.6, 0.9), mats.bronzeDoorPilasterMat);
    pil.position.set(px, 5.3, portalZ);
    group.add(pil);
  });

  // Openwork Geometric Bronze Transom Grille (Transenna) above the 7.5m bronze doors
  const transomMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.65, 2.35), mats.bronzeTransomMat);
  transomMesh.position.set(0, 9.2, portalZ + 0.05);
  group.add(transomMesh);
  addBox(group, 4.9, 0.28, 0.6, 0, 7.95, portalZ, mats.antiqueBronzeMat, false);

  // Monumental Double Ancient Bronze Door Leaves swung invitingly open (±74°) into the vestibule!
  const doorW = 2.28;
  const doorH = 7.75;
  const leftPivot = new THREE.Group();
  leftPivot.position.set(-2.32, 0.05, portalZ);
  leftPivot.rotation.y = -1.28; // Swung inward
  const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.24), mats.bronzeDoorLeftMat);
  leftDoor.position.set(doorW * 0.5, doorH * 0.5, 0);
  leftDoor.castShadow = true;
  leftPivot.add(leftDoor);
  group.add(leftPivot);

  const rightPivot = new THREE.Group();
  rightPivot.position.set(2.32, 0.05, portalZ);
  rightPivot.rotation.y = 1.28; // Swung inward
  const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.24), mats.bronzeDoorRightMat);
  rightDoor.position.set(-doorW * 0.5, doorH * 0.5, 0);
  rightDoor.castShadow = true;
  rightPivot.add(rightDoor);
  group.add(rightPivot);

  // =========================================================================
  // 8. OCTASTYLE CORINTHIAN PRONAOS (16 EGYPTIAN GRANITE MONOLITHS & AGRIPPA FRIEZE)
  // =========================================================================
  // Raised travertine portico podium + 5 broad approach steps down to Piazza della Rotonda (y = -0.35)
  addBox(group, 34.4, 0.42, 15.2, 0, -0.18, 38.0, mats.travertineMat, false);
  for (let s = 0; s < 4; s++) {
    addBox(
      group,
      34.6 + s * 0.4,
      0.1,
      0.55,
      0,
      -0.05 - s * 0.085,
      45.7 + s * 0.45,
      mats.travertineMat,
      false
    );
  }
  // Pronaos polished marble portico pavement
  const pronaosFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(33.4, 14.4),
    mats.opusSectileFloorMat
  );
  pronaosFloor.rotation.x = -Math.PI / 2;
  pronaosFloor.position.set(0, 0.035, 38.0);
  pronaosFloor.receiveShadow = true;
  group.add(pronaosFloor);

  // 16 Colossal Monolithic Egyptian Granite Corinthian Columns (Total height = 14.15 m!)
  // Authentic arrangement:
  // - Front row (z = 44.2): 8 gray Mons Claudianus granite columns across x = -15.4 .. +15.4
  // - Middle & rear rows (z = 39.2, 34.2): 4 + 4 rose-pink Aswan granite columns framing the 3 portico aisles!
  const frontXs = [-15.4, -11.0, -6.6, -2.2, 2.2, 6.6, 11.0, 15.4];
  frontXs.forEach((cx) => {
    const col = createRomanCorinthianColumn(
      0.74,
      14.15,
      mats.grayGraniteMat,
      mats.travertineMat,
      mats.corinthianCapitalMat,
      true
    );
    col.position.set(cx, 0.02, 44.2);
    group.add(col);
  });

  const innerXs = [-15.4, -6.6, 6.6, 15.4];
  [39.2, 34.2].forEach((cz) => {
    innerXs.forEach((cx) => {
      const col = createRomanCorinthianColumn(
        0.74,
        14.15,
        mats.pinkGraniteMat,
        mats.travertineMat,
        mats.corinthianCapitalMat,
        true
      );
      col.position.set(cx, 0.02, cz);
      group.add(col);
    });
  });

  // Pronaos Entablature & Authentic 3-Aisle Coffered Soffit Ceiling (zero Z-fighting or beam overlap!)
  // Entablature box starts cleanly at y = 14.70 m (above the recessed coffered ceiling bays at y = 14.64 m)
  addBox(group, 34.6, 2.95, 15.0, 0, 16.175, 37.9, mats.travertineMat, true);

  // 4 Longitudinal & 2 Transverse Travertine Architrave Beams seated flush atop the 16 Corinthian capitals (y = 14.15 .. 14.70 m)
  [-15.4, -6.6, 6.6, 15.4].forEach((bx) => {
    addBox(group, 1.38, 0.56, 14.6, bx, 14.42, 37.9, mats.travertineMat, false);
  });
  [31.1, 44.3].forEach((bz) => {
    addBox(group, 32.2, 0.56, 1.32, 0, 14.42, bz, mats.travertineMat, false);
  });

  // 3 Cleanly Recessed Orthogonal Coffered Marble Soffit Bays (Left Aisle, Central Nave, Right Aisle)
  const pronaosBays: Array<{ x: number; w: number; uvX: number }> = [
    { x: -11.0, w: 7.42, uvX: 0.75 },
    { x: 0, w: 11.82, uvX: 1.25 },
    { x: 11.0, w: 7.42, uvX: 0.75 },
  ];
  pronaosBays.forEach(({ x: bayX, w: bayW, uvX }) => {
    const bayGeo = new THREE.PlaneGeometry(bayW, 12.6);
    const uvAttr = bayGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setXY(i, uvAttr.getX(i) * uvX, uvAttr.getY(i) * 1.25);
    }
    uvAttr.needsUpdate = true;
    const bayMesh = new THREE.Mesh(bayGeo, mats.vestibuleVaultMat);
    bayMesh.rotation.x = Math.PI / 2;
    bayMesh.position.set(bayX, 14.64, 37.7);
    group.add(bayMesh);
  });

  // ICONIC FRONT INSCRIPTION FRIEZE: M·AGRIPPA·L·F·COS·TERTIVM·FECIT
  const agrippaFront = new THREE.Mesh(
    new THREE.PlaneGeometry(34.2, 3.25),
    mats.agrippaInscriptionMat
  );
  agrippaFront.position.set(0, 15.95, 45.45);
  group.add(agrippaFront);

  // Projecting classical entablature cornice around all 3 outer sides of the Pronaos
  addBox(group, 35.8, 0.65, 16.0, 0, 17.8, 38.0, mats.travertineMat, true);

  // Classical Triangular Front Pediment (y = 18.1 .. 25.2 m) clad in weathered Pentelic marble
  // with normalized 1:1 ashlar UVs and recessed tympanum shadow relief
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-17.7, 0);
  pedShape.lineTo(17.7, 0);
  pedShape.lineTo(0, 7.1);
  pedShape.closePath();
  const pedGeo = new THREE.ExtrudeGeometry(pedShape, { depth: 15.0, bevelEnabled: false });
  const pedUv = pedGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pedUv.count; i++) {
    pedUv.setXY(i, (pedUv.getX(i) + 17.7) / 35.4, pedUv.getY(i) / 7.1);
  }
  pedUv.needsUpdate = true;
  const pedMesh = new THREE.Mesh(pedGeo, mats.pedimentMarbleMat);
  pedMesh.position.set(0, 18.05, 30.3);
  pedMesh.castShadow = true;
  pedMesh.receiveShadow = true;
  group.add(pedMesh);

  // Recessed Pediment Tympanum Face + Raking Marble Cornice Slopes (with crisp shadow line)
  const rakingLen = Math.hypot(17.9, 7.2);
  const rakingAng = Math.atan2(7.2, 17.9);
  [-1, 1].forEach((side) => {
    const rake = new THREE.Mesh(
      new THREE.BoxGeometry(rakingLen + 0.5, 0.58, 16.1),
      mats.travertineMat
    );
    rake.position.set(side * 8.95, 21.75, 38.0);
    rake.rotation.z = -side * rakingAng;
    rake.castShadow = true;
    group.add(rake);

    // Pitched Roman Terracotta Barrel-Tile Roof (Coppi Romani) over the Pronaos pediment!
    const roofSlope = new THREE.Mesh(
      new THREE.BoxGeometry(rakingLen + 0.2, 0.3, 15.6),
      mats.romanRoofTilesMat
    );
    roofSlope.position.set(side * 8.9, 22.15, 37.9);
    roofSlope.rotation.z = -side * rakingAng;
    roofSlope.receiveShadow = true;
    group.add(roofSlope);
  });

  // =========================================================================
  // 9. REAL-TIME VOLUMETRIC OCULUS SOLAR BEAM RIG (Moves with Ora Solare!)
  // =========================================================================
  const oculusBeamGroup = new THREE.Group();
  oculusBeamGroup.position.set(0, 43.3, 0);
  group.add(oculusBeamGroup);

  const beamLength = 54;
  // Soft volumetric sunbeam cone extending downward along -Y inside oculusBeamGroup
  const beamGeo = new THREE.CylinderGeometry(R_OCULUS * 0.96, R_OCULUS * 1.18, beamLength, 40, 1, true);
  beamGeo.translate(0, -beamLength * 0.5, 0);

  const oculusBeamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(0xfff1c9) },
      uOpacity: { value: 0.22 },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        float edge = pow(abs(dot(vNormalView, vViewDir)), 1.55);
        float topFade = smoothstep(1.0, 0.90, vUv.y);
        float botFade = smoothstep(0.0, 0.35, vUv.y);
        float dust = 0.88 + 0.12 * sin(vUv.y * 18.0 - uTime * 0.5 + vUv.x * 12.0);
        float alpha = edge * topFade * botFade * dust * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

  const oculusBeamMesh = new THREE.Mesh(beamGeo, oculusBeamMat);
  oculusBeamMesh.renderOrder = 8;
  oculusBeamGroup.add(oculusBeamMesh);

  // Projected luminous solar disc on the Opus Sectile floor / interior wall
  const spotCanvas = document.createElement('canvas');
  spotCanvas.width = 256;
  spotCanvas.height = 256;
  const sCtx = spotCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(255, 246, 214, 0.95)');
  grad.addColorStop(0.74, 'rgba(255, 232, 178, 0.65)');
  grad.addColorStop(1, 'rgba(255, 215, 145, 0.0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 256, 256);
  const spotTex = new THREE.CanvasTexture(spotCanvas);
  spotTex.colorSpace = THREE.SRGBColorSpace;

  const oculusFloorSpotMat = new THREE.MeshBasicMaterial({
    map: spotTex,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const oculusFloorSpot = new THREE.Mesh(
    new THREE.CircleGeometry(R_OCULUS * 1.15, 36),
    oculusFloorSpotMat
  );
  oculusFloorSpot.rotation.x = -Math.PI / 2;
  oculusFloorSpot.position.set(0, 0.055, 4);
  oculusFloorSpot.renderOrder = 6;
  group.add(oculusFloorSpot);

  // Real physical SpotLight shining down through the Oculus onto the interior marbles
  const oculusSpotTarget = new THREE.Object3D();
  oculusSpotTarget.position.set(0, 0, 4);
  group.add(oculusSpotTarget);

  const oculusSpotLight = new THREE.SpotLight(0xfff0cc, 140, 78, Math.PI * 0.16, 0.42, 1.15);
  oculusSpotLight.position.set(0, 48, -2);
  oculusSpotLight.target = oculusSpotTarget;
  group.add(oculusSpotLight);

  // Soft warm ambient fill lights inside the Rotunda & Pronaos
  const centerFill = new THREE.PointLight(0xfff2dc, 3.2, 46, 1.2);
  centerFill.position.set(0, 20.0, 0);
  group.add(centerFill);
  interiorLights.push(centerFill);

  const pronaosFill = new THREE.PointLight(0xffdfaa, 2.8, 32, 1.3);
  pronaosFill.position.set(0, 9.5, 38.5);
  group.add(pronaosFill);
  interiorLights.push(pronaosFill);

  return {
    group,
    oculusBeamGroup,
    oculusBeamMesh,
    oculusBeamMat,
    oculusFloorSpot,
    oculusFloorSpotMat,
    oculusSpotLight,
    oculusSpotTarget,
    interiorLights,
    structuralArchesGroup,
    dispose: () => {
      sculptureCache.dispose();
      spotTex.dispose();
      oculusBeamMat.dispose();
      oculusFloorSpotMat.dispose();
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
    },
  };
}
