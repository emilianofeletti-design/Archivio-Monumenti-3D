import * as THREE from 'three';
import { createVolumetricSculptureMesh, Sculpture3DCache } from '../sculpted3D';
import type { FirenzeMaterialLibrary } from './textures';

export interface DuomoBuildResult {
  group: THREE.Group;
  interiorLights: THREE.PointLight[];
  oculusSpotLight: THREE.SpotLight;
  dispose: () => void;
}

const COS_PI_8 = Math.cos(Math.PI / 8); // ~0.92388
const TAN_PI_8 = Math.tan(Math.PI / 8); // ~0.41421

// Core Cathedral Metric Constants (1:1 scale in meters, Piazza floor at Y = 0)
export const DUOMO_FLOOR_Y = 0.65;
export const DUOMO_FACADE_Z = 46.2;
export const DUOMO_OCTAGON_CENTER_Z = -58.2;
export const DUOMO_OCT_APOTHEM_IN = 21.6;
export const DUOMO_OCT_APOTHEM_OUT = 24.6;
export const DUOMO_DRUM_BASE_Y = 38.2;
export const DUOMO_DOME_BASE_Y = 54.5;
export const DUOMO_DOME_TOP_Y = 90.0;

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

/**
 * Computes Brunelleschi's Quinto Acuto (pointed fifth-arch) octagonal apothem at normalized
 * height t in [0..1] from springline (t=0) to lantern oculus (t=1).
 */
function evaluateQuintoAcutoApothem(t: number, aBase: number, aTop: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  // True smooth pointed ogival curve: steep muscular haunches transitioning smoothly to a pointed summit
  const sinPart = Math.sin((1 - clamped) * Math.PI * 0.5);
  const linearPart = 1 - clamped;
  const profile = Math.pow(sinPart * 0.62 + linearPart * 0.38, 0.88);
  return aTop + (aBase - aTop) * profile;
}

/**
 * Builds an 8-sided Quinto Acuto dome shell (exterior terracotta or interior Vasari fresco)
 * with crisp octagonal web facets and clean per-face UVs (zero pole pinching, zero seams!).
 */
function createOctagonalCupolaShellGeometry(
  yBase: number,
  yTop: number,
  aBase: number,
  aTop: number,
  radialSegs: number,
  isInterior: boolean,
  uvRepeatU = 0.5
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let side = 0; side < 8; side++) {
    // Faces aligned to cardinal/diagonal angles (0°, 45°, 90°, ... matching CylinderGeometry rotated by PI/8)
    const faceAngle = side * (Math.PI / 4);
    const a0 = faceAngle - Math.PI / 8;
    const a1 = faceAngle + Math.PI / 8;

    const baseVertOffset = positions.length / 3;
    const uStart = (side % 2) * uvRepeatU;
    const uEnd = uStart + uvRepeatU;

    for (let row = 0; row <= radialSegs; row++) {
      const t = row / radialSegs;
      const y = yBase + (yTop - yBase) * t;
      const a = evaluateQuintoAcutoApothem(t, aBase, aTop);
      const rCorner = a / COS_PI_8;

      const x0 = Math.sin(a0) * rCorner;
      const z0 = Math.cos(a0) * rCorner;
      const x1 = Math.sin(a1) * rCorner;
      const z1 = Math.cos(a1) * rCorner;

      if (isInterior) {
        // Interior faces look inward toward (0, y, DUOMO_OCTAGON_CENTER_Z)
        positions.push(x1, y, z1, x0, y, z0);
        uvs.push(uStart, t, uEnd, t);
      } else {
        positions.push(x0, y, z0, x1, y, z1);
        uvs.push(uStart, t, uEnd, t);
      }
    }

    for (let row = 0; row < radialSegs; row++) {
      const i0 = baseVertOffset + row * 2;
      const i1 = i0 + 1;
      const i2 = i0 + 2;
      const i3 = i0 + 3;
      indices.push(i0, i1, i2, i1, i3, i2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds one of the 8 projecting white Carrara marble corner ribs (costoloni)
 * following the exact Quinto Acuto curve from springline to the Lantern platform.
 */
function createCupolaRibGeometry(
  yBase: number,
  yTop: number,
  aBase: number,
  aTop: number,
  ribWidth = 1.15,
  ribDepth = 0.85,
  segs = 26
): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = yBase + (yTop - yBase) * t;
    const a = evaluateQuintoAcutoApothem(t, aBase, aTop);
    const r = a / COS_PI_8 + ribDepth * 0.28;
    pts.push(new THREE.Vector3(0, y, r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const shape = new THREE.Shape();
  const hw = ribWidth * 0.5;
  const hd = ribDepth * 0.5;
  shape.moveTo(-hd, -hw);
  shape.lineTo(hd, -hw);
  shape.lineTo(hd * 0.85, hw);
  shape.lineTo(-hd * 0.85, hw);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    steps: segs,
    extrudePath: curve,
    bevelEnabled: false,
  });
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a pointed Gothic spandrel wall with an open pointed arch cutout
 * for the Nave arcades and Octagon triumphal arches.
 */
function createPointedArcadeWallGeometry(
  spanW: number,
  wallH: number,
  archSpringY: number,
  archApexY: number,
  archHalfW: number,
  thickness: number
): THREE.BufferGeometry {
  const hw = spanW * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, wallH);
  shape.lineTo(-hw, wallH);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-archHalfW, 0);
  hole.lineTo(-archHalfW, archSpringY);
  hole.quadraticCurveTo(-archHalfW * 0.58, archApexY * 0.94, 0, archApexY);
  hole.quadraticCurveTo(archHalfW * 0.58, archApexY * 0.94, archHalfW, archSpringY);
  hole.lineTo(archHalfW, 0);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 14,
  });
  geo.translate(0, 0, -thickness * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a true Gothic pointed-arch lancet glass BufferGeometry centered around (0, 0)
 * with normalized UVs in [0..1] so stained glass fills the pointed arch cleanly with ZERO rectangular dark corners.
 */
function createPointedLancetGlassGeometry(w: number, h: number): THREE.BufferGeometry {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const springY = hh * 0.34;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, springY);
  shape.quadraticCurveTo(hw * 0.64, hh * 0.88, 0, hh);
  shape.quadraticCurveTo(-hw * 0.64, hh * 0.88, -hw, springY);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 14);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uvs[i * 2] = THREE.MathUtils.clamp(px / w + 0.5, 0.02, 0.98);
    uvs[i * 2 + 1] = THREE.MathUtils.clamp((py + hh) / h, 0.02, 0.98);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a complete Gothic pointed lancet window with sculpted stone jambs, slender colonnettes,
 * central mullion, pointed stained-glass arch, and (when exterior) a carved Carrara marble
 * gable canopy (ghimberga) crowned by a true 3D volumetric marble statue & flanking pinnacles.
 */
function buildGothicLancetWindowGroup(
  w: number,
  h: number,
  mats: FirenzeMaterialLibrary,
  sculptureCache: Sculpture3DCache,
  isExterior: boolean,
  statueVariant = 0
): THREE.Group {
  const winGroup = new THREE.Group();
  const frameMat = isExterior ? mats.carraraMarbleMat : mats.pietraSerenaMat;

  // Pointed stained-glass arch pane (zero black margins)
  const glass = new THREE.Mesh(createPointedLancetGlassGeometry(w, h), mats.lancetGlassMat);
  glass.position.set(0, 0, 0.02);
  winGroup.add(glass);

  // Molded sill & vertical stone jamb colonnettes flanking the window opening
  addBox(winGroup, w + 0.72, 0.28, 0.38, 0, -h * 0.5 - 0.1, 0.1, frameMat, isExterior);
  [-1, 1].forEach((side) => {
    const jx = side * (w * 0.5 + 0.14);
    addBox(winGroup, 0.28, h * 0.76, 0.34, jx, -h * 0.12, 0.09, frameMat, isExterior);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, h * 0.74, 8), frameMat);
    col.position.set(side * (w * 0.5 + 0.26), -h * 0.12, 0.2);
    winGroup.add(col);
  });

  // Slender central vertical mullion dividing the twin lancet lights
  addBox(winGroup, 0.1, h * 0.78, 0.1, 0, -h * 0.1, 0.06, frameMat, false);

  // Molded pointed arch hood molding following the Gothic curve
  const archCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-w * 0.5 - 0.16, h * 0.16, 0.16),
    new THREE.Vector3(0, h * 0.56, 0.16),
    new THREE.Vector3(w * 0.5 + 0.16, h * 0.16, 0.16)
  );
  const leftArch = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-w * 0.5 - 0.16, h * 0.16, 0.16),
    new THREE.Vector3(-w * 0.34, h * 0.44, 0.16),
    new THREE.Vector3(0, h * 0.54, 0.16)
  );
  const rightArch = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, h * 0.54, 0.16),
    new THREE.Vector3(w * 0.34, h * 0.44, 0.16),
    new THREE.Vector3(w * 0.5 + 0.16, h * 0.16, 0.16)
  );
  void archCurve;
  [leftArch, rightArch].forEach((seg) => {
    const hood = new THREE.Mesh(new THREE.TubeGeometry(seg, 8, 0.11, 6, false), frameMat);
    winGroup.add(hood);
  });

  if (isExterior) {
    // Sculpted pointed Carrara marble gable canopy (ghimberga) + Verde di Prato triangular tympanum
    const gBaseY = h * 0.24;
    const gHalfW = w * 0.5 + 0.36;
    const gPeakH = Math.max(1.45, w * 0.72);

    const tympShape = new THREE.Shape();
    tympShape.moveTo(-gHalfW * 0.84, 0);
    tympShape.lineTo(gHalfW * 0.84, 0);
    tympShape.lineTo(0, gPeakH * 0.82);
    tympShape.closePath();
    const tymp = new THREE.Mesh(
      new THREE.ExtrudeGeometry(tympShape, { depth: 0.16, bevelEnabled: false }),
      mats.verdePratoMat
    );
    tymp.position.set(0, gBaseY, 0.08);
    winGroup.add(tymp);

    // Outer Carrara pediment raking cornice beams
    const rakeLen = Math.hypot(gHalfW, gPeakH);
    const rakeAng = Math.atan2(gPeakH, gHalfW);
    [-1, 1].forEach((side) => {
      const rake = new THREE.Mesh(new THREE.BoxGeometry(rakeLen + 0.18, 0.24, 0.34), mats.carraraMarbleMat);
      rake.position.set(side * gHalfW * 0.5, gBaseY + gPeakH * 0.5, 0.18);
      rake.rotation.z = -side * rakeAng;
      rake.castShadow = true;
      winGroup.add(rake);

      // Flanking miniature Carrara marble pinnacle spires beside each gable
      const pinShaft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.35, 0.28), mats.carraraMarbleMat);
      pinShaft.position.set(side * (gHalfW + 0.08), gBaseY + 0.45, 0.18);
      winGroup.add(pinShaft);
      const pinCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.85, 6), mats.carraraMarbleMat);
      pinCone.position.set(side * (gHalfW + 0.08), gBaseY + 1.55, 0.18);
      winGroup.add(pinCone);
    });

    // Sculpted corbel pedestal + True 3D Volumetric Marble Statue standing atop every exterior window gable!
    const apexY = gBaseY + gPeakH;
    addBox(winGroup, 0.48, 0.32, 0.38, 0, apexY + 0.14, 0.2, mats.carraraMarbleMat, true);
    const statueMats = [mats.statueProphetMat, mats.statueSanZanobiMat, mats.statueMadonnaMat];
    const sMat = statueMats[statueVariant % statueMats.length];
    const windowStatue = createVolumetricSculptureMesh(
      sMat,
      {
        width: 0.62,
        height: 1.52,
        depth: 0.3,
        cols: 30,
        rows: 54,
        frontRatio: 0.56,
        reliefStrength: 0.24,
        draperyBack: true,
      },
      sculptureCache
    );
    windowStatue.position.set(0, apexY + 0.28, 0.22);
    winGroup.add(windowStatue);
  }

  return winGroup;
}

/**
 * Builds a complete vaulted quadripartite groin ceiling bay (vault shell + diagonal pietra serena ribs + boss)
 * sealing the Nave and Side Aisles cleanly so zero sky is visible from below.
 */
function buildVaultedCeilingBay(
  spanX: number,
  spanZ: number,
  springY: number,
  crownY: number,
  mats: FirenzeMaterialLibrary
): THREE.Group {
  const g = new THREE.Group();
  const archRise = crownY - springY;

  // Longitudinal pointed barrel vault shell covering the full bay (oversized slightly to seal piers)
  const archShape = new THREE.Shape();
  const hw = spanX * 0.52;
  archShape.moveTo(-hw, 0);
  archShape.quadraticCurveTo(-hw * 0.52, archRise * 0.92, 0, archRise);
  archShape.quadraticCurveTo(hw * 0.52, archRise * 0.92, hw, 0);
  archShape.lineTo(hw, archRise * 0.14 + 0.35);
  archShape.quadraticCurveTo(hw * 0.52, archRise * 1.05 + 0.35, 0, archRise + 0.45);
  archShape.quadraticCurveTo(-hw * 0.52, archRise * 1.05 + 0.35, -hw, archRise * 0.14 + 0.35);
  archShape.closePath();

  const shellGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: spanZ * 1.02,
    bevelEnabled: false,
    curveSegments: 12,
  });
  shellGeo.translate(0, springY, -spanZ * 0.51);
  const shell = new THREE.Mesh(shellGeo, mats.vaultRibMat);
  shell.receiveShadow = true;
  g.add(shell);

  // Diagonal crossed pietra serena ribs converging on central sculpted keystone boss
  const hx = spanX * 0.48;
  const hz = spanZ * 0.48;
  [
    [
      new THREE.Vector3(-hx, springY, -hz),
      new THREE.Vector3(0, crownY - 0.12, 0),
      new THREE.Vector3(hx, springY, hz),
    ],
    [
      new THREE.Vector3(hx, springY, -hz),
      new THREE.Vector3(0, crownY - 0.12, 0),
      new THREE.Vector3(-hx, springY, hz),
    ],
  ].forEach(([p0, pMid, p1]) => {
    const curve = new THREE.QuadraticBezierCurve3(p0, pMid, p1);
    const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.24, 6, false), mats.pietraSerenaMat);
    g.add(rib);
  });

  // Transverse pietra serena arch rib at the front & back bay edges
  const transCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-hx, springY, hz),
    new THREE.Vector3(0, crownY - 0.15, hz),
    new THREE.Vector3(hx, springY, hz)
  );
  const transRib = new THREE.Mesh(
    new THREE.TubeGeometry(transCurve, 12, 0.28, 6, false),
    mats.pietraSerenaMat
  );
  g.add(transRib);

  // Sculpted keystone boss at vault apex
  const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.36, 12), mats.carraraMarbleMat);
  boss.position.set(0, crownY - 0.18, 0);
  g.add(boss);

  return g;
}

/**
 * Builds one of the 3 monumental polygonal Tribune Apses (North, East, South)
 * with 5 richly frescoed radiating chapels (Renaissance altarpieces, side-wall frescoes,
 * painted lunettes, polychrome marble dado, furnished liturgical altars, pointed lancet
 * windows with exterior Carrara gable statues), ribbed semi-dome & warm lighting.
 */
function buildTribuneApse(
  mats: FirenzeMaterialLibrary,
  sculptureCache: Sculpture3DCache,
  interiorLights: THREE.PointLight[],
  tribuneSeed: number
): THREE.Group {
  const g = new THREE.Group();
  const baseRadius = 11.4; // Inner clear radius of each polygonal tribune apse
  const outerRadius = 13.6;
  const wallTopY = 25.4;
  const roofPeakY = 34.4; // Cleanly below the 38.2 m Drum base (ZERO overlap!)

  const frescoCycle = [mats.chapelFrescoMatA, mats.chapelFrescoMatB, mats.chapelFrescoMatC];

  // Polychrome marble floor covering the semicircular apse sanctuary
  const apseFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(outerRadius - 0.5, outerRadius - 0.5, 0.64, 16, 1, false, -Math.PI * 0.5, Math.PI),
    mats.marbleFloorMat
  );
  apseFloor.position.set(0, 0.33, 0);
  apseFloor.receiveShadow = true;
  g.add(apseFloor);

  // 5 radiating polygonal chapel wall facets spanning -75° .. +75° around the tribune apse
  const numFacets = 5;
  const sectorSpan = (Math.PI * 0.92) / numFacets;
  const facetW = 2 * outerRadius * Math.tan(sectorSpan * 0.5) + 0.35;

  const chapelStickGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.11, 0),
      new THREE.Vector2(0.07, 0.14),
      new THREE.Vector2(0.03, 0.42),
      new THREE.Vector2(0.07, 0.54),
    ],
    10
  );

  for (let f = 0; f < numFacets; f++) {
    const theta = (f - (numFacets - 1) * 0.5) * sectorSpan;
    const facetHolder = new THREE.Group();
    facetHolder.rotation.y = theta;
    g.add(facetHolder);

    const frescoMainMat = frescoCycle[(f + tribuneSeed) % frescoCycle.length];
    const frescoAltMat = frescoCycle[(f + tribuneSeed + 1) % frescoCycle.length];
    const frescoTopMat = frescoCycle[(f + tribuneSeed + 2) % frescoCycle.length];

    // Exterior polychrome marble apse wall
    addBox(facetHolder, facetW, wallTopY, 1.35, 0, wallTopY * 0.5, outerRadius - 0.55, mats.marbleWallMat, true);

    // Interior warm lime plaster & pietra serena backing
    addBox(
      facetHolder,
      facetW * 0.96,
      wallTopY - 0.6,
      0.32,
      0,
      wallTopY * 0.5,
      baseRadius + 0.65,
      mats.naveWallMat,
      false
    );

    // Polychrome Marble Dado Wainscoting behind the chapel altar (Y = 0.65 .. 3.25 m)
    addBox(facetHolder, 5.8, 0.35, 0.14, 0, 0.82, baseRadius + 0.45, mats.carraraMarbleMat, false);
    addBox(facetHolder, 5.4, 2.25, 0.1, 0, 2.12, baseRadius + 0.45, mats.rossoMaremmaMat, false);
    addBox(facetHolder, 5.9, 0.24, 0.18, 0, 3.35, baseRadius + 0.43, mats.carraraMarbleMat, false);

    // Monumental Chapel Altarpiece & Lower Wall Fresco Cycle (Y = 3.5 .. 9.8 m)
    addBox(facetHolder, 4.95, 5.65, 0.12, 0, 6.45, baseRadius + 0.45, mats.pietraSerenaMat, false);
    const altarFresco = new THREE.Mesh(new THREE.PlaneGeometry(4.45, 5.05), frescoMainMat);
    altarFresco.rotation.y = Math.PI;
    altarFresco.position.set(0, 6.45, baseRadius + 0.36);
    facetHolder.add(altarFresco);

    // Flanking Pietra Serena Corinthian pilasters + gilded cornice crowning the chapel fresco retable
    [-2.52, 2.52].forEach((px) => {
      addBox(facetHolder, 0.34, 5.85, 0.24, px, 6.45, baseRadius + 0.38, mats.pietraSerenaMat, false);
    });
    addBox(facetHolder, 5.45, 0.32, 0.3, 0, 9.48, baseRadius + 0.36, mats.carraraMarbleMat, false);

    // Splayed Side-Wall Chapel Frescoes flanking the central retable & window
    [-1, 1].forEach((side) => {
      const sideFrescoFrame = new THREE.Group();
      sideFrescoFrame.position.set(side * 3.18, 6.45, baseRadius - 0.05);
      sideFrescoFrame.rotation.y = Math.PI + side * 0.55;
      facetHolder.add(sideFrescoFrame);

      addBox(sideFrescoFrame, 1.48, 5.2, 0.14, 0, 0, -0.08, mats.pietraSerenaMat, false);
      const sidePanel = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 4.75), frescoAltMat);
      sidePanel.position.set(0, 0, 0.02);
      sideFrescoFrame.add(sidePanel);
    });

    // Painted Celestial Fresco Lunette crowning the upper chapel arch (Y = 19.6 .. 24.4 m)
    const lunette = new THREE.Mesh(new THREE.CircleGeometry(2.35, 22, 0, Math.PI), frescoTopMat);
    lunette.rotation.y = Math.PI;
    lunette.position.set(0, 19.8, baseRadius + 0.44);
    facetHolder.add(lunette);
    const lunetteArch = new THREE.Mesh(
      new THREE.TorusGeometry(2.42, 0.18, 8, 22, Math.PI),
      mats.pietraSerenaMat
    );
    lunetteArch.rotation.y = Math.PI;
    lunetteArch.position.set(0, 19.8, baseRadius + 0.42);
    facetHolder.add(lunetteArch);

    // Exterior & Interior Pointed Gothic Lancet Windows (clean arch shape, exterior Carrara gable + 3D statue!)
    const extLancet = buildGothicLancetWindowGroup(
      2.15,
      8.6,
      mats,
      sculptureCache,
      true,
      f + tribuneSeed
    );
    extLancet.position.set(0, 14.5, outerRadius + 0.14);
    facetHolder.add(extLancet);

    const intLancet = buildGothicLancetWindowGroup(
      2.15,
      8.4,
      mats,
      sculptureCache,
      false,
      f + tribuneSeed
    );
    intLancet.rotation.y = Math.PI;
    intLancet.position.set(0, 14.5, baseRadius + 0.45);
    facetHolder.add(intLancet);

    // Furnished Chapel Altar Table: predella step, Carrara mensa, Paliotto, candlesticks & gilded cross
    addBox(facetHolder, 3.35, 0.22, 1.65, 0, 0.76, baseRadius - 0.18, mats.rossoMaremmaMat, false);
    addBox(facetHolder, 2.85, 1.12, 1.05, 0, 1.43, baseRadius - 0.12, mats.carraraMarbleMat, true);
    addBox(facetHolder, 2.98, 0.12, 1.18, 0, 2.02, baseRadius - 0.12, mats.carraraMarbleMat, true);
    const paliotto = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 0.76), mats.highAltarPanelMat);
    paliotto.rotation.y = Math.PI;
    paliotto.position.set(0, 1.44, baseRadius - 0.67);
    facetHolder.add(paliotto);

    // Chapel Altar Cross & Candlesticks
    addBox(facetHolder, 0.06, 0.72, 0.05, 0, 2.44, baseRadius + 0.14, mats.gildedBronzeMat, false);
    addBox(facetHolder, 0.36, 0.06, 0.05, 0, 2.58, baseRadius + 0.14, mats.gildedBronzeMat, false);
    [-0.78, 0.78].forEach((cx) => {
      const st = new THREE.Mesh(chapelStickGeo, mats.gildedBronzeMat);
      st.position.set(cx, 2.08, baseRadius + 0.08);
      facetHolder.add(st);
      const cndl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.28, 8), mats.carraraMarbleMat);
      cndl.position.set(cx, 2.74, baseRadius + 0.08);
      facetHolder.add(cndl);
      const flm = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), mats.candleGlowMat);
      flm.scale.set(0.7, 1.4, 0.7);
      flm.position.set(cx, 2.91, baseRadius + 0.08);
      facetHolder.add(flm);
    });

    // Vertical white Carrara buttress pilaster between exterior apse facets + interior Pietra Serena pier
    const cornerHolder = new THREE.Group();
    cornerHolder.rotation.y = theta + sectorSpan * 0.5;
    g.add(cornerHolder);
    addBox(cornerHolder, 1.25, wallTopY + 0.6, 1.65, 0, wallTopY * 0.5, outerRadius - 0.15, mats.carraraMarbleMat, true);
    addBox(cornerHolder, 0.85, wallTopY - 0.4, 0.85, 0, wallTopY * 0.5, baseRadius + 0.25, mats.pietraSerenaMat, false);
  }

  // Side connector masonry joining the tribune flanks cleanly into the Octagon corner piers
  [-1, 1].forEach((s) => {
    addBox(g, 2.2, wallTopY + 1.0, 5.2, s * (outerRadius - 1.4), wallTopY * 0.5, -1.6, mats.marbleWallMat, true);
  });

  // Interior sealed ribbed semi-dome ceiling (opaque vault shell, ZERO sky leak!)
  const innerSemiDome = new THREE.Mesh(
    new THREE.SphereGeometry(baseRadius + 0.8, 20, 12, 0, Math.PI, 0, Math.PI * 0.52),
    mats.vaultRibMat
  );
  innerSemiDome.scale.set(1.0, (roofPeakY - wallTopY) / baseRadius, 1.0);
  innerSemiDome.position.set(0, wallTopY - 0.4, 0);
  g.add(innerSemiDome);

  // Radial Pietra Serena curved ribs rising up the Tribune semi-dome to a sculpted Carrara boss
  for (let r = 0; r <= 4; r++) {
    const rAng = -Math.PI * 0.38 + (r / 4) * Math.PI * 0.76;
    const ribPts = [
      new THREE.Vector3(Math.sin(rAng) * (baseRadius + 0.45), wallTopY - 0.3, Math.cos(rAng) * (baseRadius + 0.45)),
      new THREE.Vector3(Math.sin(rAng) * (baseRadius * 0.58), wallTopY + (roofPeakY - wallTopY) * 0.72, Math.cos(rAng) * (baseRadius * 0.58)),
      new THREE.Vector3(0, roofPeakY - 0.3, 0.5),
    ];
    const ribCurve = new THREE.CatmullRomCurve3(ribPts);
    const ribMesh = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 12, 0.2, 6, false), mats.pietraSerenaMat);
    g.add(ribMesh);
  }
  const apseBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.35, 12), mats.carraraMarbleMat);
  apseBoss.position.set(0, roofPeakY - 0.45, 0.6);
  g.add(apseBoss);

  // Warm interior illumination inside each Tribune Apse so every chapel's frescoes & altars glow richly
  const tribuneLight = new THREE.PointLight(0xffdca8, 3.2, 28, 1.25);
  tribuneLight.position.set(0, 11.5, baseRadius - 4.2);
  g.add(tribuneLight);
  interiorLights.push(tribuneLight);

  // Exterior terraced terracotta semi-conical roof cap (strictly above inner dome, zero Z-fighting!)
  const roofCone = new THREE.Mesh(
    new THREE.ConeGeometry(outerRadius + 0.45, roofPeakY - wallTopY + 0.6, 10, 1, false, -Math.PI * 0.5, Math.PI),
    mats.terracottaRoofMat
  );
  roofCone.position.set(0, wallTopY + (roofPeakY - wallTopY) * 0.5 + 0.25, 0);
  roofCone.castShadow = true;
  roofCone.receiveShadow = true;
  g.add(roofCone);

  // White Carrara marble cornice ring framing the tribune eaves
  const eaveRing = new THREE.Mesh(
    new THREE.CylinderGeometry(outerRadius + 0.55, outerRadius + 0.25, 0.72, 10, 1, false, -Math.PI * 0.5, Math.PI),
    mats.carraraMarbleMat
  );
  eaveRing.position.set(0, wallTopY - 0.1, 0);
  g.add(eaveRing);

  return g;
}

/**
 * Builds one of Brunelleschi's 4 semicircular Tribune Morte (Classical Exedrae)
 * mounted on the 4 diagonal faces of the Octagon exterior drum base (Y = 26..37.5 m).
 */
function buildTribunaMorta(mats: FirenzeMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const rExedra = 3.85;
  const wallH = 9.2;

  // Molded stone corbel console base
  const baseRing = new THREE.Mesh(
    new THREE.CylinderGeometry(rExedra + 0.35, rExedra * 0.78, 1.4, 16, 1, false, -Math.PI * 0.5, Math.PI),
    mats.carraraMarbleMat
  );
  baseRing.position.y = 0.7;
  g.add(baseRing);

  // Semicircular marble wall core
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(rExedra, rExedra, wallH, 16, 1, false, -Math.PI * 0.5, Math.PI),
    mats.marbleLowerBandMat
  );
  body.position.y = 1.4 + wallH * 0.5;
  body.castShadow = true;
  g.add(body);

  // 6 Paired Corinthian half-columns & scalloped shell niches around the curve
  for (let i = 0; i <= 5; i++) {
    const ang = -Math.PI * 0.44 + (i / 5) * Math.PI * 0.88;
    const cx = Math.sin(ang) * (rExedra + 0.14);
    const cz = Math.cos(ang) * (rExedra + 0.14);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, wallH - 0.9, 10), mats.carraraMarbleMat);
    col.position.set(cx, 1.4 + wallH * 0.48, cz);
    col.castShadow = true;
    g.add(col);
  }

  // Entablature cornice + sealed conical terracotta/marble roof cap
  const cornice = new THREE.Mesh(
    new THREE.CylinderGeometry(rExedra + 0.48, rExedra + 0.25, 0.85, 16, 1, false, -Math.PI * 0.5, Math.PI),
    mats.carraraMarbleMat
  );
  cornice.position.y = 1.4 + wallH + 0.3;
  g.add(cornice);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(rExedra + 0.42, 2.35, 16, 1, false, -Math.PI * 0.5, Math.PI),
    mats.terracottaRoofMat
  );
  roof.position.y = 1.4 + wallH + 1.85;
  roof.castShadow = true;
  g.add(roof);

  return g;
}

/**
 * Builds the 1:1 Scale Cathedral of Santa Maria del Fiore (Florence):
 * - Emilio De Fabris Polychrome West Facade with 3D Gabled Portals, Rose Window & 3D Volumetric Statues
 * - 4 Grand Nave Bays (79.2 m) with Pietra Serena Pointed Arcades, Cantilevered Ballatoio, Vaults & Non-Overlapping Roofs
 * - Paolo Uccello's 1443 Clock, Domenico di Michelino's Dante Fresco & Donatello/Della Robbia Cantorie
 * - 45.5 m Crossing Octagon, Bandinelli Choir Enclosure, High Altar & 3 Vaulted Polygonal Tribunes
 * - 4 Brunelleschi Tribune Morte, 8-Oculus Drum & Baccio d'Agnolo Balcony
 * - Brunelleschi's Quinto Acuto Double-Shell Cupola with 8 Marble Ribs & Vasari-Zuccari Last Judgment Interior
 * - Brunelleschi's Marble Lantern with 8 Volumetric Scroll Buttresses & Verrocchio's Gilded Ball & Cross (114.5 m)
 */
export function buildDuomoDiFirenze(mats: FirenzeMaterialLibrary): DuomoBuildResult {
  const group = new THREE.Group();
  const interiorLights: THREE.PointLight[] = [];
  const sculptureCache = new Sculpture3DCache();

  // =========================================================================
  // 1. MARBLE STYLOBATE STEPS (GRADINATA) & CATHEDRAL INTERIOR FLOOR
  // =========================================================================
  for (let s = 0; s < 4; s++) {
    addBox(
      group,
      43.0 - s * 0.55,
      0.16,
      3.4 - s * 0.65,
      0,
      0.08 + s * 0.16,
      DUOMO_FACADE_Z + 1.15 - s * 0.32,
      mats.carraraMarbleMat,
      false,
      true
    );
  }

  // Nave & Side Aisles Cosmatesque marble floor (Z = -34 .. +46.2)
  const naveFloor = new THREE.Mesh(new THREE.PlaneGeometry(39.8, 80.5), mats.marbleFloorMat);
  naveFloor.rotation.x = -Math.PI / 2;
  naveFloor.position.set(0, DUOMO_FLOOR_Y, 6.0);
  naveFloor.receiveShadow = true;
  group.add(naveFloor);

  // Octagon Cosmatesque marble floor (R = 23.6 m centered at DUOMO_OCTAGON_CENTER_Z)
  const octFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(23.6, 23.6, 0.64, 8),
    mats.marbleFloorMat
  );
  octFloor.rotation.y = Math.PI / 8;
  octFloor.position.set(0, 0.33, DUOMO_OCTAGON_CENTER_Z);
  octFloor.receiveShadow = true;
  group.add(octFloor);

  // =========================================================================
  // 2. EMILIO DE FABRIS POLYCHROME WEST FACADE (Z = +46.2 m, W = 40.4 m)
  // =========================================================================
  const facadeGroup = new THREE.Group();
  facadeGroup.position.set(0, 0, DUOMO_FACADE_Z);
  group.add(facadeGroup);

  // 4 Stepped Projecting Buttress Piers framing the 3 facade bays (genuine 3D facade relief!)
  const pierSpecs: Array<[number, number, number]> = [
    [-19.8, 30.8, 36.2],
    [-9.8, 44.6, 50.8],
    [9.8, 44.6, 50.8],
    [19.8, 30.8, 36.2],
  ];
  pierSpecs.forEach(([px, bodyH, spireTopY]) => {
    addBox(facadeGroup, 2.25, bodyH, 2.45, px, bodyH * 0.5, 0.15, mats.marbleWallMat, true);
    addBox(facadeGroup, 2.45, 0.55, 2.65, px, bodyH + 0.15, 0.15, mats.carraraMarbleMat, true);
    // Octagonal Gothic spire pinnacle atop each buttress pier
    const turret = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.12, 2.4, 8),
      mats.carraraMarbleMat
    );
    turret.position.set(px, bodyH + 1.4, 0.15);
    facadeGroup.add(turret);
    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, spireTopY - (bodyH + 2.5), 8),
      mats.carraraMarbleMat
    );
    spire.position.set(px, (bodyH + 2.5 + spireTopY) * 0.5, 0.15);
    spire.castShadow = true;
    facadeGroup.add(spire);
  });

  // Lower Facade Backing Panels around the Open Central Portal (leaves open doorway |X| <= 2.35, Y <= 6.5!)
  // Left flank between outer pier and central doorway
  addBox(facadeGroup, 16.5, 16.8, 1.55, -11.2, 8.4, -0.1, mats.marbleWallMat, true);
  // Right flank between central doorway and outer pier
  addBox(facadeGroup, 16.5, 16.8, 1.55, 11.2, 8.4, -0.1, mats.marbleWallMat, true);
  // Lintel masonry wall above central portal (Y = 6.5 .. 17.2)
  addBox(facadeGroup, 5.8, 10.7, 1.55, 0, 11.85, -0.1, mats.marbleWallMat, true);

  // Central Portal Sculpted Jambs, Open Inward-Swung Bronze Doors & Gabled Ghimberga
  [-2.65, 2.65].forEach((jx) => {
    addBox(facadeGroup, 0.68, 6.7, 1.85, jx, 3.65, 0.15, mats.carraraMarbleMat, true);
    // Swung-open heavy bronze door leaves angled inward inside vestibule
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.15, 6.2, 0.14), mats.bronzeDoorMat);
    const dir = jx < 0 ? 1 : -1;
    leaf.position.set(jx + dir * 0.45, 3.65, -1.05);
    leaf.rotation.y = dir * 1.32;
    facadeGroup.add(leaf);
  });

  // Sculpted 3D Polychrome Triangular Ghimberghe Helper for West Facade Portals
  function buildFacadePortalGable(
    width: number,
    gableH: number,
    baseY: number,
    px: number,
    pinnacleH: number
  ) {
    // Semicircular mosaic lunette tympanum backing the portal arch
    const lunette = new THREE.Mesh(
      new THREE.CircleGeometry(width * 0.34, 24, 0, Math.PI),
      mats.chapelFrescoMatC
    );
    lunette.position.set(px, baseY - 0.15, 0.74);
    facadeGroup.add(lunette);
    const lunetteArch = new THREE.Mesh(
      new THREE.TorusGeometry(width * 0.35, 0.18, 8, 24, Math.PI),
      mats.carraraMarbleMat
    );
    lunetteArch.position.set(px, baseY - 0.15, 0.78);
    facadeGroup.add(lunetteArch);

    // Molded horizontal entablature cornice at gable base
    addBox(facadeGroup, width + 0.5, 0.34, 0.56, px, baseY, 0.85, mats.carraraMarbleMat, true);

    // Extruded triangular Verde di Prato gable backing + Carrara raking frame moldings
    const tri = new THREE.Shape();
    tri.moveTo(-width * 0.5, 0);
    tri.lineTo(width * 0.5, 0);
    tri.lineTo(0, gableH);
    tri.closePath();
    const triMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(tri, { depth: 0.28, bevelEnabled: false }),
      mats.verdePratoMat
    );
    triMesh.position.set(px, baseY + 0.16, 0.68);
    facadeGroup.add(triMesh);

    const sideLen = Math.hypot(width * 0.5, gableH);
    const sideAng = Math.atan2(gableH, width * 0.5);
    [-1, 1].forEach((s) => {
      const rake = new THREE.Mesh(new THREE.BoxGeometry(sideLen + 0.3, 0.34, 0.44), mats.carraraMarbleMat);
      rake.position.set(px + s * width * 0.25, baseY + 0.16 + gableH * 0.5, 0.84);
      rake.rotation.z = -s * sideAng;
      facadeGroup.add(rake);
    });

    // Flanking Carrara marble gable pinnacles & apex crocket spire
    [-width * 0.5, width * 0.5].forEach((ox) => {
      addBox(facadeGroup, 0.44, pinnacleH, 0.44, px + ox, baseY + pinnacleH * 0.5, 0.84, mats.carraraMarbleMat, true);
      const pin = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.35, 4), mats.carraraMarbleMat);
      pin.rotation.y = Math.PI / 4;
      pin.position.set(px + ox, baseY + pinnacleH + 0.65, 0.84);
      facadeGroup.add(pin);
    });
    const apexSpire = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.45, 4), mats.carraraMarbleMat);
    apexSpire.rotation.y = Math.PI / 4;
    apexSpire.position.set(px, baseY + 0.16 + gableH + 0.72, 0.84);
    facadeGroup.add(apexSpire);
  }

  // Central Portal Sculpted 3D Gable (Ghimberga) + Madonna del Fiore Tabernacle
  buildFacadePortalGable(6.8, 5.4, 10.25, 0, 5.4);

  const madonnaFacade = createVolumetricSculptureMesh(
    mats.statueMadonnaMat,
    {
      width: 1.55,
      height: 2.78,
      depth: 0.52,
      cols: 48,
      rows: 84,
      frontRatio: 0.56,
      reliefStrength: 0.25,
      draperyBack: true,
    },
    sculptureCache
  );
  madonnaFacade.position.set(0, 7.25, 1.02);
  facadeGroup.add(madonnaFacade);

  // Side Portals (Left X = -14.8, Right X = +14.8) with Bronze Doors, 3D Gables & Flanking Saints
  [-14.8, 14.8].forEach((sx, idx) => {
    const sDoor = new THREE.Mesh(new THREE.BoxGeometry(3.15, 5.5, 0.24), mats.bronzeDoorMat);
    sDoor.position.set(sx, 3.4, 0.7);
    facadeGroup.add(sDoor);
    [-1.78, 1.78].forEach((ox) => {
      addBox(facadeGroup, 0.46, 5.8, 0.52, sx + ox, 3.5, 0.82, mats.carraraMarbleMat, true);
    });

    buildFacadePortalGable(5.2, 4.3, 6.45, sx, 4.2);

    // Side portal flanking 3D Carrara marble statues on projecting corbel pedestals
    const sStatue = createVolumetricSculptureMesh(
      idx === 0 ? mats.statueProphetMat : mats.statueSanZanobiMat,
      {
        width: 1.32,
        height: 2.55,
        depth: 0.46,
        cols: 44,
        rows: 78,
        frontRatio: 0.56,
        reliefStrength: 0.24,
        draperyBack: true,
      },
      sculptureCache
    );
    sStatue.position.set(sx + (idx === 0 ? -3.2 : 3.2), 2.85, 1.08);
    facadeGroup.add(sStatue);
    addBox(facadeGroup, 1.1, 2.2, 0.85, sx + (idx === 0 ? -3.2 : 3.2), 1.75, 1.02, mats.carraraMarbleMat, true);
  });

  // Upper Central Facade Zone (Y = 16.8 .. 39.2 m): Loggia degli Apostoli + Rose Window
  addBox(facadeGroup, 19.6, 22.4, 1.55, 0, 28.0, -0.1, mats.marbleWallMat, true);
  // Side Aisle Upper Sloping Half-Wall & Clean Circular Wheel Windows (Y = 16.8 .. 30.8 m)
  [-14.8, 14.8].forEach((sx) => {
    addBox(facadeGroup, 9.6, 8.2, 1.55, sx, 20.9, -0.1, mats.marbleWallMat, true);
    const sideRose = new THREE.Mesh(new THREE.CircleGeometry(2.04, 32), mats.facadeRoseMat);
    sideRose.position.set(sx, 20.6, 0.72);
    facadeGroup.add(sideRose);
    const sideRing = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.26, 10, 32), mats.carraraMarbleMat);
    sideRing.position.set(sx, 20.6, 0.76);
    facadeGroup.add(sideRing);

    // Sculpted polychrome half-gable crowning each side aisle facade
    const wingShape = new THREE.Shape();
    const dir = sx < 0 ? 1 : -1;
    wingShape.moveTo(-dir * 4.9, 0);
    wingShape.lineTo(dir * 4.9, 0);
    wingShape.lineTo(dir * 4.9, 5.2);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 1.75, bevelEnabled: false });
    const wingMesh = new THREE.Mesh(wingGeo, mats.marbleWallMat);
    wingMesh.position.set(sx, 25.0, -0.95);
    facadeGroup.add(wingMesh);
  });

  // Loggia degli Apostoli Gallery Band (Y = 17.5 .. 22.2 m across central bay) with 7 Bespoke 3D Gothic Niches!
  addBox(facadeGroup, 18.8, 0.42, 1.95, 0, 17.75, 0.25, mats.carraraMarbleMat, true);
  addBox(facadeGroup, 18.8, 0.55, 1.95, 0, 22.25, 0.25, mats.carraraMarbleMat, true);

  const nicheGableShape = new THREE.Shape();
  nicheGableShape.moveTo(-0.98, 0);
  nicheGableShape.lineTo(0.98, 0);
  nicheGableShape.lineTo(0, 1.25);
  nicheGableShape.closePath();
  const nicheGableGeo = new THREE.ExtrudeGeometry(nicheGableShape, { depth: 0.28, bevelEnabled: false });

  for (let a = 0; a < 7; a++) {
    const ax = -6.9 + a * 2.3;
    // Recessed Verde di Prato Gothic niche panel + flanking Carrara colonnettes + pointed gablet behind Apostle
    addBox(facadeGroup, 1.48, 2.95, 0.14, ax, 19.35, 0.72, mats.verdePratoMat, false);
    [-0.84, 0.84].forEach((ox) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 2.85, 8), mats.carraraMarbleMat);
      col.position.set(ax + ox, 19.35, 0.84);
      facadeGroup.add(col);
    });
    const nGable = new THREE.Mesh(nicheGableGeo, mats.carraraMarbleMat);
    nGable.position.set(ax, 20.68, 0.72);
    facadeGroup.add(nGable);

    const matChoice =
      a === 3 ? mats.statueMadonnaMat : a % 2 === 0 ? mats.statueProphetMat : mats.statueSanZanobiMat;
    const apostolo = createVolumetricSculptureMesh(
      matChoice,
      {
        width: 1.05,
        height: 2.35,
        depth: 0.42,
        cols: 36,
        rows: 70,
        frontRatio: 0.55,
        reliefStrength: 0.24,
        draperyBack: true,
      },
      sculptureCache
    );
    apostolo.position.set(ax, 17.98, 0.92);
    facadeGroup.add(apostolo);
  }

  // Grand Central Facade Circular Rose Window (Y = 30.8 m, Ø 8.6 m) + Carved Marble Torus Ring
  const centralRose = new THREE.Mesh(new THREE.CircleGeometry(3.84, 40), mats.facadeRoseMat);
  centralRose.position.set(0, 30.8, 0.74);
  facadeGroup.add(centralRose);
  const centralRoseRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.88, 0.46, 12, 40),
    mats.carraraMarbleMat
  );
  centralRoseRing.position.set(0, 30.8, 0.78);
  facadeGroup.add(centralRoseRing);

  // Upper Central Triangular Marble Pediment Gable (Y = 39.2 .. 47.4 m, covers Nave ridge 42.6 m cleanly!)
  const topGableShape = new THREE.Shape();
  topGableShape.moveTo(-10.8, 0);
  topGableShape.lineTo(10.8, 0);
  topGableShape.lineTo(0, 8.2);
  topGableShape.closePath();
  const topGable = new THREE.Mesh(
    new THREE.ExtrudeGeometry(topGableShape, { depth: 2.05, bevelEnabled: false }),
    mats.marbleWallMat
  );
  topGable.position.set(0, 39.2, -1.05);
  topGable.castShadow = true;
  facadeGroup.add(topGable);

  // =========================================================================
  // 3. COUNTER-FACADE: PAOLO UCCELLO 1443 LITURGICAL CLOCK & NAVE INTERIOR
  // =========================================================================
  const uccelloClock = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 6.2), mats.uccelloClockMat);
  uccelloClock.rotation.y = Math.PI;
  uccelloClock.position.set(0, 12.2, DUOMO_FACADE_Z - 0.92);
  group.add(uccelloClock);

  // 4 Grand Square Nave Bays (Z = +46.2 .. -33.0 m, 19.8 m per bay!)
  const BAY_LEN = 19.8;
  const NAVE_HALF_W = 10.2;
  const AISLE_OUTER_X = 20.1;
  const AISLE_WALL_H = 22.8;
  const NAVE_WALL_TOP = 36.2;

  const arcadeBayGeo = createPointedArcadeWallGeometry(
    BAY_LEN,
    22.0,
    13.2,
    20.2,
    7.8,
    1.55
  );

  for (let b = 0; b < 4; b++) {
    const bz = DUOMO_FACADE_Z - (b + 0.5) * BAY_LEN;

    // Monumental Pietra Serena Composite Piers at the forward bay corners
    const pz = DUOMO_FACADE_Z - b * BAY_LEN;
    [-NAVE_HALF_W, NAVE_HALF_W].forEach((px) => {
      addBox(group, 2.15, 22.2, 2.15, px, 11.4, pz, mats.pietraSerenaMat, true);
      addBox(group, 2.55, 0.85, 2.55, px, 22.0, pz, mats.carraraMarbleMat, false);
    });

    // North (-X) & South (+X) Nave Pointed Arcades, Cantilevered Ballatoio, Clerestory & Aisle Walls
    [-1, 1].forEach((side) => {
      const signX = side;
      const arcade = new THREE.Mesh(arcadeBayGeo, mats.naveWallMat);
      arcade.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      arcade.position.set(signX * NAVE_HALF_W, DUOMO_FLOOR_Y, bz);
      arcade.castShadow = true;
      arcade.receiveShadow = true;
      group.add(arcade);

      // Cantilevered Stone Ballatoio Gallery Walkway + Parapet along interior nave arcade (Y = 22.0 m)
      addBox(
        group,
        1.45,
        0.48,
        BAY_LEN,
        signX * (NAVE_HALF_W - 0.95),
        22.05,
        bz,
        mats.pietraSerenaMat,
        false
      );
      addBox(
        group,
        0.24,
        1.12,
        BAY_LEN,
        signX * (NAVE_HALF_W - 1.56),
        22.82,
        bz,
        mats.carraraMarbleMat,
        false
      );
      // Corbel brackets beneath the cantilevered Ballatoio
      for (let c = -3; c <= 3; c++) {
        addBox(
          group,
          0.95,
          0.68,
          0.36,
          signX * (NAVE_HALF_W - 0.72),
          21.52,
          bz + c * 2.6,
          mats.pietraSerenaMat,
          false
        );
      }

      // Upper Clerestory Wall (Y = 22.4 .. 36.2 m) with circular stained-glass Oculus!
      addBox(
        group,
        1.35,
        NAVE_WALL_TOP - 22.4,
        BAY_LEN,
        signX * NAVE_HALF_W,
        29.3,
        bz,
        mats.marbleWallMat,
        true
      );
      addBox(
        group,
        0.24,
        NAVE_WALL_TOP - 22.8,
        BAY_LEN - 0.2,
        signX * (NAVE_HALF_W - 0.62),
        29.3,
        bz,
        mats.naveWallMat,
        false
      );

      // Clerestory Oculus Window (both interior & exterior faces) with 3D stone Torus frames!
      const ocMat = b % 2 === 0 ? mats.drumOculusMat : mats.drumOculusAltMat;
      const clOculusOut = new THREE.Mesh(new THREE.CircleGeometry(1.74, 28), ocMat);
      clOculusOut.rotation.y = side * (Math.PI / 2);
      clOculusOut.position.set(signX * (NAVE_HALF_W + 0.72), 29.8, bz);
      group.add(clOculusOut);
      const clOculusOutRing = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.2, 10, 28), mats.carraraMarbleMat);
      clOculusOutRing.rotation.y = side * (Math.PI / 2);
      clOculusOutRing.position.set(signX * (NAVE_HALF_W + 0.76), 29.8, bz);
      group.add(clOculusOutRing);

      const clOculusIn = new THREE.Mesh(new THREE.CircleGeometry(1.74, 28), ocMat);
      clOculusIn.rotation.y = -side * (Math.PI / 2);
      clOculusIn.position.set(signX * (NAVE_HALF_W - 0.76), 29.8, bz);
      group.add(clOculusIn);
      const clOculusInRing = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.2, 10, 28), mats.pietraSerenaMat);
      clOculusInRing.rotation.y = -side * (Math.PI / 2);
      clOculusInRing.position.set(signX * (NAVE_HALF_W - 0.8), 29.8, bz);
      group.add(clOculusInRing);

      // Outer Side Aisle Walls (|X| = 20.1 m, Y = 0.65 .. 22.8 m)
      addBox(
        group,
        1.45,
        AISLE_WALL_H,
        BAY_LEN,
        signX * AISLE_OUTER_X,
        AISLE_WALL_H * 0.5,
        bz,
        mats.marbleWallMat,
        true
      );
      addBox(
        group,
        0.28,
        AISLE_WALL_H - 0.7,
        BAY_LEN - 0.2,
        signX * (AISLE_OUTER_X - 0.66),
        AISLE_WALL_H * 0.5 + 0.3,
        bz,
        mats.naveWallMat,
        false
      );
      // Exterior side marble pilasters + upper cornice frieze
      addBox(
        group,
        0.9,
        AISLE_WALL_H + 0.5,
        1.45,
        signX * (AISLE_OUTER_X + 0.72),
        AISLE_WALL_H * 0.5,
        pz,
        mats.carraraMarbleMat,
        true
      );

      // Tall Gothic Pointed Lancet Stained-Glass Windows in the Side Aisles (with exterior gable statues!)
      const aisleLancetOut = buildGothicLancetWindowGroup(
        2.3,
        9.4,
        mats,
        sculptureCache,
        true,
        b + (side > 0 ? 1 : 0)
      );
      aisleLancetOut.rotation.y = side * (Math.PI / 2);
      aisleLancetOut.position.set(signX * (AISLE_OUTER_X + 0.74), 12.8, bz);
      group.add(aisleLancetOut);

      const aisleLancetIn = buildGothicLancetWindowGroup(
        2.3,
        9.4,
        mats,
        sculptureCache,
        false,
        b
      );
      aisleLancetIn.rotation.y = -side * (Math.PI / 2);
      aisleLancetIn.position.set(signX * (AISLE_OUTER_X - 0.8), 12.8, bz);
      group.add(aisleLancetIn);

      // Sculpted Exterior Side Portals in bay b=2: Porta della Mandorla (North -X) & Porta dei Canonici (South +X)
      if (b === 2) {
        const sp = new THREE.Group();
        sp.rotation.y = side * (Math.PI / 2);
        sp.position.set(signX * (AISLE_OUTER_X + 0.74), 0, bz);
        group.add(sp);

        // Stepped marble threshold + recessed bronze portal doors + spiral Carrara jamb colonnettes
        addBox(sp, 4.4, 0.28, 0.9, 0, 0.14, 0.28, mats.carraraMarbleMat, false);
        const sideDoor = new THREE.Mesh(new THREE.BoxGeometry(2.45, 4.4, 0.18), mats.bronzeDoorMat);
        sideDoor.position.set(0, 2.45, 0.08);
        sp.add(sideDoor);
        [-1.48, 1.48].forEach((ox) => {
          const jCol = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 4.8, 10), mats.carraraMarbleMat);
          jCol.position.set(ox, 2.6, 0.24);
          sp.add(jCol);
          addBox(sp, 0.38, 6.2, 0.38, ox * 1.25, 3.25, 0.2, mats.carraraMarbleMat, true);
        });
        addBox(sp, 3.85, 0.34, 0.55, 0, 4.85, 0.22, mats.carraraMarbleMat, true);

        const sGableTri = new THREE.Shape();
        sGableTri.moveTo(-1.95, 0);
        sGableTri.lineTo(1.95, 0);
        sGableTri.lineTo(0, 2.65);
        sGableTri.closePath();
        const sGable = new THREE.Mesh(
          new THREE.ExtrudeGeometry(sGableTri, { depth: 0.28, bevelEnabled: false }),
          mats.verdePratoMat
        );
        sGable.position.set(0, 5.02, 0.05);
        sp.add(sGable);

        // Flanking Carrara marble gable moldings + Porta della Mandorla/Canonici Madonna statue
        const gMadonna = createVolumetricSculptureMesh(
          mats.statueMadonnaMat,
          {
            width: 0.95,
            height: 1.75,
            depth: 0.36,
            cols: 34,
            rows: 60,
            frontRatio: 0.55,
            reliefStrength: 0.24,
            draperyBack: true,
          },
          sculptureCache
        );
        gMadonna.position.set(0, 5.15, 0.36);
        sp.add(gMadonna);
      }

      // Side Aisle Interior Memorial Frescoes & Sculpted Polychrome Frames below each window (North Bay 3 holds Dante!)
      const isDanteBay = side < 0 && b === 2;
      if (!isDanteBay) {
        const aisleFrescoMats = [mats.chapelFrescoMatA, mats.chapelFrescoMatB, mats.chapelFrescoMatC];
        const aFrescoMat = aisleFrescoMats[(b + (side > 0 ? 1 : 0)) % aisleFrescoMats.length];
        const bayShrine = new THREE.Group();
        bayShrine.rotation.y = -side * (Math.PI / 2);
        bayShrine.position.set(signX * (AISLE_OUTER_X - 0.8), 4.6, bz);
        group.add(bayShrine);

        addBox(bayShrine, 5.4, 4.6, 0.14, 0, 0, -0.05, mats.pietraSerenaMat, false);
        addBox(bayShrine, 5.7, 0.3, 0.24, 0, 2.38, -0.02, mats.carraraMarbleMat, false);
        addBox(bayShrine, 5.7, 0.35, 0.24, 0, -2.35, -0.02, mats.carraraMarbleMat, false);
        const frescoMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.75, 4.05), aFrescoMat);
        frescoMesh.position.set(0, 0, 0.04);
        bayShrine.add(frescoMesh);
      }

      // Side Aisle Interior Ribbed Vaults (Y = 17.0 .. 22.4 m)
      const aisleVault = buildVaultedCeilingBay(
        AISLE_OUTER_X - NAVE_HALF_W,
        BAY_LEN,
        16.8,
        22.2,
        mats
      );
      aisleVault.position.set(signX * (NAVE_HALF_W + (AISLE_OUTER_X - NAVE_HALF_W) * 0.5), 0, bz);
      group.add(aisleVault);
    });

    // Central Nave Ribbed Groin Vault (Y = 23.6 .. 35.8 m — sealed cleanly below outer roof!)
    const naveVault = buildVaultedCeilingBay(NAVE_HALF_W * 2, BAY_LEN, 23.6, 35.6, mats);
    naveVault.position.set(0, 0, bz);
    group.add(naveVault);

    // Warm Nave Interior Illumination per bay
    const navLight = new THREE.PointLight(0xffdfaa, 2.8, 38, 1.35);
    navLight.position.set(0, 16.5, bz);
    group.add(navLight);
    interiorLights.push(navLight);
  }

  // Domenico di Michelino's Famous 1465 Fresco: "Dante e la Divina Commedia" (North Aisle Bay 3) in sculpted frame
  const danteFrame = new THREE.Group();
  danteFrame.rotation.y = Math.PI / 2;
  danteFrame.position.set(-AISLE_OUTER_X + 0.82, 4.7, DUOMO_FACADE_Z - BAY_LEN * 2.5);
  group.add(danteFrame);
  addBox(danteFrame, 5.4, 4.8, 0.14, 0, 0, -0.04, mats.pietraSerenaMat, false);
  addBox(danteFrame, 5.7, 0.3, 0.24, 0, 2.48, -0.01, mats.carraraMarbleMat, false);
  addBox(danteFrame, 5.7, 0.35, 0.24, 0, -2.42, -0.01, mats.carraraMarbleMat, false);
  const danteFresco = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.2), mats.danteFrescoMat);
  danteFresco.position.set(0, 0, 0.04);
  danteFrame.add(danteFresco);

  // Exterior Nave Pitched Terracotta Roof (Z = -35.6 .. +45.6 m, sealed cleanly into Octagon wall!)
  const naveRoofLen = 81.2;
  const naveRoofMidZ = 5.0;
  const naveHalfSpan = NAVE_HALF_W + 0.85;
  const naveRoofRise = 6.4; // Y = 36.2 .. 42.6 m
  const naveSlopeLen = Math.hypot(naveHalfSpan, naveRoofRise);
  const naveSlopeAngle = Math.atan2(naveRoofRise, naveHalfSpan);

  [-1, 1].forEach((side) => {
    const slope = new THREE.Mesh(
      new THREE.PlaneGeometry(naveRoofLen, naveSlopeLen),
      mats.terracottaRoofMat
    );
    slope.rotation.order = 'YXZ';
    slope.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    slope.rotation.x = -(Math.PI / 2 - naveSlopeAngle);
    slope.position.set(side * naveHalfSpan * 0.5, NAVE_WALL_TOP + naveRoofRise * 0.5 + 0.08, naveRoofMidZ);
    slope.castShadow = true;
    slope.receiveShadow = true;
    group.add(slope);
  });
  // White Carrara marble ridge cap crowning the Nave pitched roof
  addBox(group, 0.55, 0.45, naveRoofLen, 0, NAVE_WALL_TOP + naveRoofRise + 0.16, naveRoofMidZ, mats.carraraMarbleMat, false);

  // Exterior Side Aisle Lean-To Terracotta Roofs (strictly X = ±10.35 .. ±20.45 m, Y = 22.8 .. 26.2 m — ZERO overlap!)
  const aisleRoofSpan = AISLE_OUTER_X + 0.55 - (NAVE_HALF_W + 0.65);
  const aisleRoofRise = 3.45;
  const aisleSlopeLen = Math.hypot(aisleRoofSpan, aisleRoofRise);
  const aisleSlopeAng = Math.atan2(aisleRoofRise, aisleRoofSpan);
  [-1, 1].forEach((side) => {
    const aSlope = new THREE.Mesh(
      new THREE.PlaneGeometry(naveRoofLen, aisleSlopeLen),
      mats.terracottaRoofMat
    );
    aSlope.rotation.order = 'YXZ';
    aSlope.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    aSlope.rotation.x = -(Math.PI / 2 - aisleSlopeAng);
    aSlope.position.set(
      side * (NAVE_HALF_W + 0.65 + aisleRoofSpan * 0.5),
      AISLE_WALL_H + aisleRoofRise * 0.5 + 0.05,
      naveRoofMidZ
    );
    aSlope.castShadow = true;
    aSlope.receiveShadow = true;
    group.add(aSlope);

    // East end wall closing each side aisle cleanly where it meets the Octagon diagonal piers
    addBox(
      group,
      aisleRoofSpan + 0.8,
      AISLE_WALL_H + 1.8,
      1.35,
      side * (NAVE_HALF_W + aisleRoofSpan * 0.5),
      AISLE_WALL_H * 0.5 + 0.6,
      DUOMO_FACADE_Z - BAY_LEN * 4,
      mats.marbleWallMat,
      true
    );
  });

  // =========================================================================
  // 4. CROSSING OCTAGON (45.5 m), 3 TRIBUNE APSES, BANDINELLI CHOIR & CANTORIE
  // =========================================================================
  const octGroup = new THREE.Group();
  octGroup.position.set(0, 0, DUOMO_OCTAGON_CENTER_Z);
  group.add(octGroup);

  const octSideW_In = 2 * DUOMO_OCT_APOTHEM_IN * TAN_PI_8;
  const octSideW_Out = 2 * DUOMO_OCT_APOTHEM_OUT * TAN_PI_8;

  // 8 Massive Octagonal Corner Piers spanning from inner corner R_in to outer corner R_out (Y = 0 .. 38.8 m)
  const pierMidR = ((DUOMO_OCT_APOTHEM_IN + DUOMO_OCT_APOTHEM_OUT) * 0.5) / COS_PI_8;
  for (let k = 0; k < 8; k++) {
    const cornerAng = (k + 0.5) * (Math.PI / 4);
    const cornerHolder = new THREE.Group();
    cornerHolder.rotation.y = cornerAng;
    octGroup.add(cornerHolder);

    addBox(cornerHolder, 5.4, DUOMO_DRUM_BASE_Y + 0.8, 4.8, 0, (DUOMO_DRUM_BASE_Y + 0.8) * 0.5, pierMidR, mats.marbleWallMat, true);
    addBox(cornerHolder, 4.4, DUOMO_DRUM_BASE_Y + 0.4, 2.2, 0, (DUOMO_DRUM_BASE_Y + 0.4) * 0.5, DUOMO_OCT_APOTHEM_IN / COS_PI_8 - 0.6, mats.pietraSerenaMat, true);
  }

  // 8 Octagon Faces:
  // k = 0 (+Z West -> Nave), k = 2 (+X South Tribune), k = 4 (-Z East High Altar Tribune), k = 6 (-X North Tribune)
  // k = 1, 3, 5, 7 (Diagonal enclosed walls + Cantorie + Brunelleschi Tribune Morte)
  const cardinalTriumphGeo = createPointedArcadeWallGeometry(
    octSideW_Out + 1.2,
    DUOMO_DRUM_BASE_Y + 0.8,
    24.5,
    36.4,
    octSideW_In * 0.47,
    2.95
  );

  for (let k = 0; k < 8; k++) {
    const faceAng = k * (Math.PI / 4);
    const faceHolder = new THREE.Group();
    faceHolder.rotation.y = faceAng;
    octGroup.add(faceHolder);

    const isCardinal = k % 2 === 0;
    const isNaveOpening = k === 0;

    if (isCardinal) {
      // Soaring pointed triumphal arch framing Nave (k=0) and 3 Tribune Apses (k=2,4,6)
      const archWall = new THREE.Mesh(cardinalTriumphGeo, mats.naveWallMat);
      archWall.position.set(0, 0, (DUOMO_OCT_APOTHEM_IN + DUOMO_OCT_APOTHEM_OUT) * 0.5);
      archWall.castShadow = true;
      archWall.receiveShadow = true;
      faceHolder.add(archWall);

      // Exterior marble spandrel face above the nave/tribune roof line
      addBox(
        faceHolder,
        octSideW_Out + 0.6,
        5.5,
        0.55,
        0,
        DUOMO_DRUM_BASE_Y - 1.8,
        DUOMO_OCT_APOTHEM_OUT - 0.1,
        mats.marbleWallMat,
        false
      );

      if (!isNaveOpening) {
        // Attach a complete 5-chapel richly frescoed vaulted Tribune Apse to North, East, and South sides!
        const tribune = buildTribuneApse(mats, sculptureCache, interiorLights, k);
        tribune.position.set(0, 0, DUOMO_OCT_APOTHEM_IN + 1.2);
        faceHolder.add(tribune);
      }
    } else {
      // Diagonal Solid Octagon Wall (k = 1, 3, 5, 7)
      addBox(
        faceHolder,
        octSideW_Out + 0.8,
        DUOMO_DRUM_BASE_Y + 0.8,
        2.8,
        0,
        (DUOMO_DRUM_BASE_Y + 0.8) * 0.5,
        (DUOMO_OCT_APOTHEM_IN + DUOMO_OCT_APOTHEM_OUT) * 0.5,
        mats.marbleWallMat,
        true
      );
      addBox(
        faceHolder,
        octSideW_In + 0.5,
        DUOMO_DRUM_BASE_Y + 0.2,
        0.35,
        0,
        (DUOMO_DRUM_BASE_Y + 0.2) * 0.5,
        DUOMO_OCT_APOTHEM_IN + 0.05,
        mats.naveWallMat,
        false
      );

      // Continuous Ballatoio Stone Walkway across diagonal octagon walls (Y = 22.0 m)
      addBox(
        faceHolder,
        octSideW_In + 0.4,
        0.48,
        1.45,
        0,
        22.05,
        DUOMO_OCT_APOTHEM_IN - 0.85,
        mats.pietraSerenaMat,
        false
      );
      addBox(
        faceHolder,
        octSideW_In + 0.4,
        1.12,
        0.24,
        0,
        22.82,
        DUOMO_OCT_APOTHEM_IN - 1.46,
        mats.carraraMarbleMat,
        false
      );

      // Tall Gothic pointed arched window above the Ballatoio on diagonal interior walls (zero black box!)
      const diagWin = buildGothicLancetWindowGroup(3.1, 8.6, mats, sculptureCache, false, k);
      diagWin.rotation.y = Math.PI;
      diagWin.position.set(0, 29.2, DUOMO_OCT_APOTHEM_IN - 0.16);
      faceHolder.add(diagWin);

      // Painted fresco lunette & framed wall frescoes on the diagonal Octagon walls flanking the Sacristies
      if (k === 1 || k === 7) {
        const diagFresco = new THREE.Mesh(
          new THREE.PlaneGeometry(5.6, 4.8),
          k === 1 ? mats.chapelFrescoMatA : mats.chapelFrescoMatB
        );
        diagFresco.rotation.y = Math.PI;
        diagFresco.position.set(0, 12.2, DUOMO_OCT_APOTHEM_IN - 0.18);
        faceHolder.add(diagFresco);
        addBox(faceHolder, 6.1, 0.3, 0.25, 0, 14.75, DUOMO_OCT_APOTHEM_IN - 0.2, mats.pietraSerenaMat, false);
        addBox(faceHolder, 6.1, 0.3, 0.25, 0, 9.65, DUOMO_OCT_APOTHEM_IN - 0.2, mats.pietraSerenaMat, false);
      }

      // Donatello & Luca della Robbia's Twin Carved Cantorie (Singing Galleries) above the Sacristy portals (k = 3, 5)!
      if (k === 3 || k === 5) {
        addBox(faceHolder, 6.2, 3.6, 1.35, 0, 14.5, DUOMO_OCT_APOTHEM_IN - 0.8, mats.carraraMarbleMat, true);
        const cantoriaPanel = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 3.3), mats.cantoriaMat);
        cantoriaPanel.rotation.y = Math.PI;
        cantoriaPanel.position.set(0, 14.5, DUOMO_OCT_APOTHEM_IN - 1.52);
        faceHolder.add(cantoriaPanel);

        // Sacristy carved portal beneath each Cantoria
        const sacDoor = new THREE.Mesh(new THREE.BoxGeometry(3.1, 4.8, 0.25), mats.bronzeDoorMat);
        sacDoor.position.set(0, 3.1, DUOMO_OCT_APOTHEM_IN - 0.25);
        faceHolder.add(sacDoor);
      }

      // Brunelleschi's Classical Tribuna Morta Exedra on the Exterior Diagonal Drum Corners (Y = 25.5 .. 37.8 m)
      const tribMorta = buildTribunaMorta(mats);
      tribMorta.position.set(0, 25.2, DUOMO_OCT_APOTHEM_OUT - 0.45);
      faceHolder.add(tribMorta);
    }
  }

  // Bandinelli's Octagonal Marble Choir Enclosure (Coro) & High Altar centered beneath Brunelleschi's Dome!
  const choirGroup = new THREE.Group();
  choirGroup.position.set(0, DUOMO_FLOOR_Y, 0);
  octGroup.add(choirGroup);

  const choirR = 8.4;
  const choirSideW = 2 * choirR * TAN_PI_8;
  for (let c = 0; c < 8; c++) {
    const cAng = c * (Math.PI / 4);
    const cHolder = new THREE.Group();
    cHolder.rotation.y = cAng;
    choirGroup.add(cHolder);

    // Leave wide open ceremonial portals on all 4 cardinal axes (West, South, East, North) so visitors can enter the Altar freely!
    const isPortal = c % 2 === 0;
    if (isPortal) {
      [-choirSideW * 0.37, choirSideW * 0.37].forEach((px) => {
        addBox(cHolder, 1.65, 2.55, 0.55, px, 1.275, choirR, mats.carraraMarbleMat, true);
      });
    } else {
      addBox(cHolder, choirSideW + 0.25, 0.35, 0.62, 0, 0.175, choirR, mats.carraraMarbleMat, true);
      addBox(cHolder, choirSideW + 0.15, 2.2, 0.46, 0, 1.45, choirR, mats.bandinelliChoirMat, true);
      addBox(cHolder, choirSideW + 0.3, 0.24, 0.65, 0, 2.62, choirR, mats.carraraMarbleMat, false);
    }

    // Vertical fluted Carrara corner pilasters + Classical capitals framing each octagonal choir vertex
    const postAng = (c + 0.5) * (Math.PI / 4);
    const postGroup = new THREE.Group();
    postGroup.rotation.y = postAng;
    choirGroup.add(postGroup);
    addBox(postGroup, 0.56, 2.74, 0.62, 0, 1.37, choirR / COS_PI_8, mats.carraraMarbleMat, true);
    addBox(postGroup, 0.68, 0.24, 0.74, 0, 2.74, choirR / COS_PI_8, mats.carraraMarbleMat, false);
  }

  // High Altar (Altare Maggiore) inside Bandinelli's Choir
  addBox(choirGroup, 6.4, 0.22, 4.6, 0, 0.11, -1.8, mats.carraraMarbleMat, false);
  addBox(choirGroup, 5.5, 0.22, 3.8, 0, 0.33, -1.8, mats.rossoMaremmaMat, false);
  addBox(choirGroup, 4.1, 0.2, 1.52, 0, 0.54, -1.8, mats.carraraMarbleMat, true);
  addBox(choirGroup, 3.9, 1.02, 1.32, 0, 1.15, -1.8, mats.carraraMarbleMat, true);

  // Sculpted Paliotto frontal framed cleanly on both front and back faces of the altar mensa
  addBox(choirGroup, 3.62, 0.94, 0.06, 0, 1.15, -1.13, mats.rossoMaremmaMat, false);
  const altarFront = new THREE.Mesh(new THREE.PlaneGeometry(3.46, 0.84), mats.highAltarPanelMat);
  altarFront.position.set(0, 1.15, -1.09);
  choirGroup.add(altarFront);
  addBox(choirGroup, 3.62, 0.94, 0.06, 0, 1.15, -2.47, mats.rossoMaremmaMat, false);
  const altarBack = new THREE.Mesh(new THREE.PlaneGeometry(3.46, 0.84), mats.highAltarPanelMat);
  altarBack.rotation.y = Math.PI;
  altarBack.position.set(0, 1.15, -2.51);
  choirGroup.add(altarBack);

  // Moulded white Carrara mensa slab + rear gradino ledge for tabernacle and candlesticks
  addBox(choirGroup, 4.22, 0.14, 1.56, 0, 1.72, -1.8, mats.carraraMarbleMat, true);
  addBox(choirGroup, 3.95, 0.34, 0.44, 0, 1.96, -2.24, mats.rossoMaremmaMat, true);
  addBox(choirGroup, 4.05, 0.07, 0.48, 0, 2.15, -2.24, mats.carraraMarbleMat, false);

  // Central Gilded-Bronze & Marble Altar Tabernacle with Miniature Pediment & Domed Lantern Cupola
  addBox(choirGroup, 0.72, 0.68, 0.46, 0, 2.52, -2.24, mats.carraraMarbleMat, true);
  addBox(choirGroup, 0.44, 0.52, 0.06, 0, 2.48, -1.99, mats.gildedBronzeMat, false);
  addBox(choirGroup, 0.84, 0.1, 0.56, 0, 2.89, -2.24, mats.carraraMarbleMat, false);
  const tabDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.18, 8), mats.carraraMarbleMat);
  tabDrum.position.set(0, 3.03, -2.24);
  choirGroup.add(tabDrum);
  const tabDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    mats.gildedBronzeMat
  );
  tabDome.position.set(0, 3.12, -2.24);
  choirGroup.add(tabDome);
  addBox(choirGroup, 0.03, 0.16, 0.03, 0, 3.4, -2.24, mats.gildedBronzeMat, false);
  addBox(choirGroup, 0.1, 0.03, 0.03, 0, 3.43, -2.24, mats.gildedBronzeMat, false);

  // 6 Turned LatheGeometry Gilded-Bronze High Altar Candlesticks + Beeswax Candles
  const stickProfile = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.15, 0),
    new THREE.Vector2(0.11, 0.16),
    new THREE.Vector2(0.05, 0.45),
    new THREE.Vector2(0.04, 0.78),
    new THREE.Vector2(0.1, 0.92),
    new THREE.Vector2(0.06, 0.98),
  ];
  const stickGeo = new THREE.LatheGeometry(stickProfile, 14);
  const candleGeo = new THREE.CylinderGeometry(0.024, 0.028, 0.42, 8);
  [-1.62, -1.18, -0.74, 0.74, 1.18, 1.62].forEach((cx) => {
    const stick = new THREE.Mesh(stickGeo, mats.gildedBronzeMat);
    stick.position.set(cx, 2.18, -2.24);
    stick.castShadow = true;
    choirGroup.add(stick);

    const taper = new THREE.Mesh(candleGeo, mats.carraraMarbleMat);
    taper.position.set(cx, 3.37, -2.24);
    choirGroup.add(taper);

    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), mats.candleGlowMat);
    flame.scale.set(0.7, 1.45, 0.7);
    flame.position.set(cx, 3.62, -2.24);
    choirGroup.add(flame);
  });

  // True 3D Gilded-Bronze Liturgical Altar Crucifix seated cleanly on the mensa ahead of the Tabernacle
  const crucifixGroup = new THREE.Group();
  crucifixGroup.position.set(0, 1.79, -1.68);
  choirGroup.add(crucifixGroup);

  const crossPedestal = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.22, 0),
        new THREE.Vector2(0.16, 0.12),
        new THREE.Vector2(0.07, 0.28),
        new THREE.Vector2(0.09, 0.36),
        new THREE.Vector2(0.04, 0.42),
      ],
      12
    ),
    mats.gildedBronzeMat
  );
  crossPedestal.castShadow = true;
  crucifixGroup.add(crossPedestal);

  // Latin Cross vertical & horizontal arms + trefoil gilded end medallions
  addBox(crucifixGroup, 0.065, 1.24, 0.055, 0, 1.02, 0, mats.gildedBronzeMat, true);
  addBox(crucifixGroup, 0.74, 0.065, 0.055, 0, 1.26, 0, mats.gildedBronzeMat, true);
  [
    [0, 1.65],
    [-0.38, 1.26],
    [0.38, 1.26],
  ].forEach(([tx, ty]) => {
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 10), mats.gildedBronzeMat);
    fin.rotation.x = Math.PI / 2;
    fin.position.set(tx, ty, 0);
    crucifixGroup.add(fin);
  });
  const crossHalo = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.018, 8, 24), mats.gildedBronzeMat);
  crossHalo.position.set(0, 1.26, -0.02);
  crucifixGroup.add(crossHalo);

  // Sculpted 3D Bronze Corpus Christi
  const corpusTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.3, 10), mats.gildedBronzeMat);
  corpusTorso.position.set(0, 1.15, 0.05);
  crucifixGroup.add(corpusTorso);
  const corpusHead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), mats.gildedBronzeMat);
  corpusHead.position.set(0, 1.34, 0.065);
  crucifixGroup.add(corpusHead);
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.28, 8), mats.gildedBronzeMat);
    arm.rotation.z = side * (Math.PI / 2 - 0.16);
    arm.position.set(side * 0.15, 1.26, 0.05);
    crucifixGroup.add(arm);
  });
  const corpusLegs = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.016, 0.28, 8), mats.gildedBronzeMat);
  corpusLegs.position.set(0, 0.87, 0.048);
  crucifixGroup.add(corpusLegs);

  // =========================================================================
  // 5. OCTAGONAL DRUM (TAMBURO, Y = 38.2 .. 54.5 m) WITH 8 OCULI & GALLERY
  // =========================================================================
  const drumH = DUOMO_DOME_BASE_Y - DUOMO_DRUM_BASE_Y; // 16.3 m
  const drumMidY = (DUOMO_DRUM_BASE_Y + DUOMO_DOME_BASE_Y) * 0.5;
  const drumWallMidR = (DUOMO_OCT_APOTHEM_IN + DUOMO_OCT_APOTHEM_OUT) * 0.5;

  // Continuous horizontal octagonal seal ring at Drum Base (Y = 38.4 m) — ZERO sky slits!
  const drumBaseSeal = new THREE.Mesh(
    new THREE.RingGeometry(DUOMO_OCT_APOTHEM_IN - 0.4, DUOMO_OCT_APOTHEM_OUT / COS_PI_8 + 0.4, 8),
    mats.carraraMarbleMat
  );
  drumBaseSeal.rotation.order = 'YXZ';
  drumBaseSeal.rotation.y = Math.PI / 8;
  drumBaseSeal.rotation.x = Math.PI / 2;
  drumBaseSeal.position.y = DUOMO_DRUM_BASE_Y + 0.35;
  octGroup.add(drumBaseSeal);

  for (let d = 0; d < 8; d++) {
    const faceAng = d * (Math.PI / 4);
    const drumFace = new THREE.Group();
    drumFace.rotation.y = faceAng;
    octGroup.add(drumFace);

    // Exterior polychrome marble drum wall
    addBox(drumFace, octSideW_Out + 0.55, drumH, 1.45, 0, drumMidY, DUOMO_OCT_APOTHEM_OUT - 0.65, mats.marbleWallMat, true);
    // Interior plaster drum wall
    addBox(drumFace, octSideW_In + 0.45, drumH, 1.45, 0, drumMidY, DUOMO_OCT_APOTHEM_IN + 0.65, mats.naveWallMat, false);

    // Monumental Circular Drum Oculus (Occhio del Tamburo, Ø 5.1 m centered at Y = 46.5 m)
    const ocMat = d % 2 === 0 ? mats.drumOculusMat : mats.drumOculusAltMat;
    const oculusY = 46.5;

    const extOculus = new THREE.Mesh(new THREE.CircleGeometry(2.48, 32), ocMat);
    extOculus.position.set(0, oculusY, DUOMO_OCT_APOTHEM_OUT + 0.14);
    drumFace.add(extOculus);
    const extFrame = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.36, 12, 32), mats.carraraMarbleMat);
    extFrame.position.set(0, oculusY, DUOMO_OCT_APOTHEM_OUT + 0.18);
    drumFace.add(extFrame);

    const intOculus = new THREE.Mesh(new THREE.CircleGeometry(2.48, 32), ocMat);
    intOculus.rotation.y = Math.PI;
    intOculus.position.set(0, oculusY, DUOMO_OCT_APOTHEM_IN - 0.14);
    drumFace.add(intOculus);
    const intFrame = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.36, 12, 32), mats.pietraSerenaMat);
    intFrame.rotation.y = Math.PI;
    intFrame.position.set(0, oculusY, DUOMO_OCT_APOTHEM_IN - 0.18);
    drumFace.add(intFrame);

    // Projecting Drum Cornice & Cantilevered Ballatoio Balcony Ring (Y = 53.6 .. 54.5 m)
    addBox(drumFace, octSideW_Out + 1.45, 0.95, 2.25, 0, DUOMO_DOME_BASE_Y - 0.35, DUOMO_OCT_APOTHEM_OUT + 0.35, mats.carraraMarbleMat, true);
    // Baccio d'Agnolo's famous open Carrara marble gallery balustrade with carved mensole on the South-East drum faces (d = 2, 3)
    if (d === 2 || d === 3) {
      const balY = DUOMO_DOME_BASE_Y + 0.15;
      const balZ = DUOMO_OCT_APOTHEM_OUT + 1.18;
      // Molded lower plinth & upper continuous marble handrail
      addBox(drumFace, octSideW_Out + 0.95, 0.24, 0.36, 0, balY + 0.08, balZ, mats.carraraMarbleMat, true);
      addBox(drumFace, octSideW_Out + 1.05, 0.22, 0.42, 0, balY + 1.32, balZ, mats.carraraMarbleMat, true);
      // 9 carved stone corbel brackets (mensole) supporting the cantilevered walkway
      for (let m = -4; m <= 4; m++) {
        addBox(drumFace, 0.42, 0.76, 1.35, m * 2.15, DUOMO_DOME_BASE_Y - 0.95, DUOMO_OCT_APOTHEM_OUT + 0.55, mats.carraraMarbleMat, true);
      }
      // Alternating square stone piers & turned Carrara balusters forming an open arcade!
      const halfSpan = octSideW_Out * 0.48;
      for (let bx = -halfSpan; bx <= halfSpan + 0.05; bx += 0.82) {
        const isPier = Math.abs(Math.round(bx / 4.1) * 4.1 - bx) < 0.42;
        if (isPier) {
          addBox(drumFace, 0.34, 1.15, 0.34, bx, balY + 0.68, balZ, mats.carraraMarbleMat, true);
        } else {
          const baluster = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.11, 1.08, 8),
            mats.carraraMarbleMat
          );
          baluster.position.set(bx, balY + 0.68, balZ);
          baluster.castShadow = true;
          drumFace.add(baluster);
        }
      }
    }

    // Solid Drum Corner Pilaster Seal closing octagons cleanly
    const cAng = (d + 0.5) * (Math.PI / 4);
    const drumCorner = new THREE.Group();
    drumCorner.rotation.y = cAng;
    octGroup.add(drumCorner);
    addBox(drumCorner, 2.8, drumH + 0.4, 3.6, 0, drumMidY, drumWallMidR / COS_PI_8, mats.carraraMarbleMat, true);
  }

  // Interior Stone Cornice Ring marking springline of Vasari's Last Judgment Dome (Y = 54.4 m)
  const springRing = new THREE.Mesh(
    new THREE.TorusGeometry(DUOMO_OCT_APOTHEM_IN / COS_PI_8 - 0.25, 0.45, 10, 8),
    mats.pietraSerenaMat
  );
  springRing.rotation.order = 'YXZ';
  springRing.rotation.x = Math.PI / 2;
  springRing.position.y = DUOMO_DOME_BASE_Y;
  octGroup.add(springRing);

  // =========================================================================
  // 6. BRUNELLESCHI'S QUINTO ACUTO CUPOLA (Y = 54.5 .. 90.0 m)
  // =========================================================================
  const outerCupolaGeo = createOctagonalCupolaShellGeometry(
    DUOMO_DOME_BASE_Y,
    DUOMO_DOME_TOP_Y,
    24.15,
    4.65,
    24,
    false,
    1.0
  );
  const outerCupola = new THREE.Mesh(outerCupolaGeo, mats.domeBrickMat);
  outerCupola.castShadow = true;
  outerCupola.receiveShadow = true;
  octGroup.add(outerCupola);

  // Interior Calotta with Vasari & Zuccari's Last Judgment Fresco (seamless 4× mirrored wrap!)
  const innerCupolaGeo = createOctagonalCupolaShellGeometry(
    DUOMO_DOME_BASE_Y,
    DUOMO_DOME_TOP_Y,
    DUOMO_OCT_APOTHEM_IN,
    3.15,
    24,
    true,
    0.5
  );
  const innerCupola = new THREE.Mesh(innerCupolaGeo, mats.vasariFrescoMat);
  innerCupola.receiveShadow = true;
  octGroup.add(innerCupola);

  // 8 Projecting White Carrara Marble Corner Ribs (Costoloni) climbing the Cupola
  const cornerRibGeo = createCupolaRibGeometry(
    DUOMO_DOME_BASE_Y,
    DUOMO_DOME_TOP_Y + 0.35,
    24.18,
    4.68,
    1.18,
    0.88,
    26
  );
  for (let r = 0; r < 8; r++) {
    const ribMesh = new THREE.Mesh(cornerRibGeo, mats.marbleRibMat);
    ribMesh.rotation.y = (r + 0.5) * (Math.PI / 4);
    ribMesh.castShadow = true;
    octGroup.add(ribMesh);
  }

  // Hollow Octagonal Oculus Collar helper so the Lantern shaft stays genuinely open to daylight
  const createHollowOctagonalCollar = (outerApothem: number, innerApothem: number, height: number) => {
    const outerR = outerApothem / COS_PI_8;
    const innerR = innerApothem / COS_PI_8;
    const outerShape = new THREE.Shape();
    const innerHole = new THREE.Path();
    for (let i = 0; i < 8; i++) {
      const ang = (i + 0.5) * (Math.PI / 4);
      const ox = Math.cos(ang) * outerR;
      const oy = Math.sin(ang) * outerR;
      if (i === 0) outerShape.moveTo(ox, oy);
      else outerShape.lineTo(ox, oy);
    }
    outerShape.closePath();

    for (let i = 7; i >= 0; i--) {
      const ang = (i + 0.5) * (Math.PI / 4);
      const ix = Math.cos(ang) * innerR;
      const iy = Math.sin(ang) * innerR;
      if (i === 7) innerHole.moveTo(ix, iy);
      else innerHole.lineTo(ix, iy);
    }
    innerHole.closePath();
    outerShape.holes.push(innerHole);

    const gCollar = new THREE.ExtrudeGeometry(outerShape, { depth: height, bevelEnabled: false });
    gCollar.rotateX(-Math.PI / 2);
    gCollar.computeVertexNormals();
    return gCollar;
  };

  // Hollow Octagonal Oculus Collar sealing gap between inner & outer cupola shells at Y = 90.0 m
  const lanternPlatform = new THREE.Mesh(
    createHollowOctagonalCollar(5.55, 3.12, 1.45),
    mats.carraraMarbleMat
  );
  lanternPlatform.position.y = DUOMO_DOME_TOP_Y - 0.85;
  lanternPlatform.castShadow = true;
  octGroup.add(lanternPlatform);

  // Inner oculus carved Carrara marble collar frame marking the open Lantern skylight
  const lanternInnerRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.25, 0.36, 10, 8),
    mats.carraraMarbleMat
  );
  lanternInnerRing.rotation.order = 'YXZ';
  lanternInnerRing.rotation.x = Math.PI / 2;
  lanternInnerRing.position.y = DUOMO_DOME_TOP_Y - 0.35;
  octGroup.add(lanternInnerRing);

  // =========================================================================
  // 7. BRUNELLESCHI'S MARBLE LANTERN & VERROCCHIO'S GILDED ORB (Y = 90 .. 114.5 m)
  // =========================================================================
  const lanternGroup = new THREE.Group();
  lanternGroup.position.y = DUOMO_DOME_TOP_Y + 0.55;
  octGroup.add(lanternGroup);

  // Hollow octagonal carved white marble Lantern drum stylobate (Y = 90.55 .. 93.0 m)
  const lBase = new THREE.Mesh(
    createHollowOctagonalCollar(4.45, 3.12, 2.45),
    mats.carraraMarbleMat
  );
  lBase.position.y = 0;
  lBase.castShadow = true;
  lanternGroup.add(lBase);

  // 8 Lantern Corner Marble Piers + Tall Arched Windows + 8 True 3D Volumetric Scroll Buttresses (Creste)
  for (let l = 0; l < 8; l++) {
    const pHolder = new THREE.Group();
    pHolder.rotation.y = (l + 0.5) * (Math.PI / 4);
    lanternGroup.add(pHolder);

    // Fluted white Carrara marble pier
    addBox(pHolder, 0.92, 9.2, 0.95, 0, 7.0, 3.65, mats.carraraMarbleMat, true);

    // TRUE 3D Volumetric Marble Scroll Flying Buttress (Cresta a Voluta con Pinnacolo)
    const scrollCrest = createVolumetricSculptureMesh(
      mats.lanternCrestMat,
      {
        width: 1.65,
        height: 4.9,
        depth: 0.46,
        cols: 40,
        rows: 74,
        frontRatio: 0.5,
        reliefStrength: 0.24,
        draperyBack: false,
        mirrorBackTexture: true,
      },
      sculptureCache
    );
    scrollCrest.rotation.y = Math.PI / 2;
    scrollCrest.position.set(0, 2.4, 4.45);
    pHolder.add(scrollCrest);

    // Tall pointed-arch lantern window panel between piers (exterior stained glass + bright sunlit interior glow)
    const wHolder = new THREE.Group();
    wHolder.rotation.y = l * (Math.PI / 4);
    lanternGroup.add(wHolder);
    const lWin = new THREE.Mesh(createPointedLancetGlassGeometry(1.75, 6.6), mats.lancetGlassMat);
    lWin.position.set(0, 6.9, 3.42);
    wHolder.add(lWin);
    const lWinInnerGlow = new THREE.Mesh(
      createPointedLancetGlassGeometry(1.75, 6.6),
      mats.lanternGlassGlowMat
    );
    lWinInnerGlow.rotation.y = Math.PI;
    lWinInnerGlow.position.set(0, 6.9, 3.24);
    wHolder.add(lWinInnerGlow);
    addBox(wHolder, 2.05, 0.25, 0.32, 0, 3.55, 3.4, mats.carraraMarbleMat, false);
  }

  // Lantern Entablature, Interior Vault Rosette & Ribbed Marble Conical Spire (Y = 102.0 .. 109.2 m)
  const lEntab = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 4.15, 1.15, 8), mats.carraraMarbleMat);
  lEntab.rotation.y = Math.PI / 8;
  lEntab.position.y = 11.8;
  lanternGroup.add(lEntab);

  // Sunlit gilded ceiling rosette visible inside the top of the open Lantern shaft
  const lanternCeilingRosette = new THREE.Mesh(
    new THREE.CircleGeometry(2.35, 8),
    mats.lanternGlassGlowMat
  );
  lanternCeilingRosette.rotation.order = 'YXZ';
  lanternCeilingRosette.rotation.y = Math.PI / 8;
  lanternCeilingRosette.rotation.x = Math.PI / 2;
  lanternCeilingRosette.position.y = 11.18;
  lanternGroup.add(lanternCeilingRosette);

  const lSpire = new THREE.Mesh(new THREE.ConeGeometry(3.65, 6.9, 8), mats.carraraMarbleMat);
  lSpire.rotation.y = Math.PI / 8;
  lSpire.position.y = 15.8;
  lSpire.castShadow = true;
  lanternGroup.add(lSpire);

  // Verrocchio's Gilded Bronze Orb & Cross Finial (Palla d'Oro e Croce, Y = 109.6 .. 114.5 m!)
  const orbPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 0.9, 12), mats.carraraMarbleMat);
  orbPedestal.position.y = 19.3;
  lanternGroup.add(orbPedestal);

  const verrocchioOrb = new THREE.Mesh(new THREE.SphereGeometry(1.18, 22, 16), mats.gildedBronzeMat);
  verrocchioOrb.position.y = 20.65;
  verrocchioOrb.castShadow = true;
  lanternGroup.add(verrocchioOrb);

  const orbBandH = new THREE.Mesh(new THREE.TorusGeometry(1.19, 0.08, 8, 28), mats.gildedBronzeMat);
  orbBandH.rotation.x = Math.PI / 2;
  orbBandH.position.y = 20.65;
  lanternGroup.add(orbBandH);

  const verrocchioCross = createVolumetricSculptureMesh(
    mats.verrocchioCrossMat,
    {
      width: 1.55,
      height: 2.35,
      depth: 0.24,
      cols: 42,
      rows: 64,
      frontRatio: 0.5,
      reliefStrength: 0.24,
      draperyBack: false,
      mirrorBackTexture: true,
    },
    sculptureCache
  );
  verrocchioCross.position.set(0, 21.5, 0);
  lanternGroup.add(verrocchioCross);

  // =========================================================================
  // 8. INTERIOR DOME LIGHTING (ILLUMINATES VASARI FRESCO + CHOIR CLEANLY)
  // =========================================================================
  const oculusTarget = new THREE.Object3D();
  oculusTarget.position.set(0, DUOMO_FLOOR_Y, DUOMO_OCTAGON_CENTER_Z);
  group.add(oculusTarget);

  const oculusSpotLight = new THREE.SpotLight(0xffeacc, 180, 125, Math.PI * 0.22, 0.45, 1.05);
  oculusSpotLight.position.set(0, DUOMO_DOME_TOP_Y + 6.5, DUOMO_OCTAGON_CENTER_Z);
  oculusSpotLight.target = oculusTarget;
  group.add(oculusSpotLight);

  // Bright daylight point light inside the open Lantern shaft pouring onto Vasari's upper registers
  const lanternShaftLight = new THREE.PointLight(0xfff4dd, 14.0, 75, 1.05);
  lanternShaftLight.position.set(0, DUOMO_DOME_TOP_Y + 6.2, DUOMO_OCTAGON_CENTER_Z);
  group.add(lanternShaftLight);
  interiorLights.push(lanternShaftLight);

  // Upward warm dome light ring illuminating Vasari's Last Judgment fresco uniformly
  for (let d = 0; d < 4; d++) {
    const a = (d / 4) * Math.PI * 2 + Math.PI / 4;
    const domeLight = new THREE.PointLight(0xffe7c2, 7.2, 68, 1.08);
    domeLight.position.set(Math.sin(a) * 12, 51.0, DUOMO_OCTAGON_CENTER_Z + Math.cos(a) * 12);
    group.add(domeLight);
    interiorLights.push(domeLight);
  }

  const crossingFill = new THREE.PointLight(0xfff0d4, 4.2, 54, 1.15);
  crossingFill.position.set(0, 22.0, DUOMO_OCTAGON_CENTER_Z);
  group.add(crossingFill);
  interiorLights.push(crossingFill);

  return {
    group,
    interiorLights,
    oculusSpotLight,
    dispose: () => {
      sculptureCache.dispose();
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
    },
  };
}
