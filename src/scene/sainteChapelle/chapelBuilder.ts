import * as THREE from 'three';
import { createVolumetricSculptureMesh, Sculpture3DCache } from '../sculpted3D';
import {
  CHAPEL_APSE_CENTER_Z,
  CHAPEL_HALF_W,
  CHAPEL_WEST_Z,
  LOWER_FLOOR_Y,
  LOWER_VAULT_Y,
  TURRET_CENTER_X,
  TURRET_CENTER_Z,
  UPPER_FLOOR_Y,
  UPPER_VAULT_Y,
} from './collision';
import type { SainteChapelleMaterialLibrary } from './textures';

export interface SainteChapelleBuildResult {
  group: THREE.Group;
  interiorLights: THREE.PointLight[];
  relicSpotLight: THREE.SpotLight;
  dispose: () => void;
}

const BAY_LENGTH = 6.0;
const BAY_CENTERS_Z = [15.0, 9.0, 3.0, -3.0]; // 4 bays from Z=+18 down to Z=-6 (Apse starts at -6..-9)
const PIER_ZS = [18.0, 12.0, 6.0, 0.0, -6.0];
const APSE_RADIUS = 5.35;
const APSE_CIRCUM_R = APSE_RADIUS / Math.cos(Math.PI / 10); // ~5.625 m circumradius for decagonal 7-facet East Apse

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
 * True Gothic pointed-arch lancet glass ShapeGeometry with UVs mapped cleanly in [0.02..0.98]
 * (zero rectangular black corners!).
 */
function createPointedLancetGlassGeometry(w: number, h: number): THREE.BufferGeometry {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const springY = hh * 0.54;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, springY);
  shape.quadraticCurveTo(hw * 0.62, hh * 0.90, 0, hh);
  shape.quadraticCurveTo(-hw * 0.62, hh * 0.90, -hw, springY);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 16);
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
 * Watertight pointed Gothic rib vault bay extruded cleanly along Z (zero sky leaks).
 */
function buildVaultedBay(
  spanW: number,
  lengthZ: number,
  springY: number,
  crownY: number,
  vaultMat: THREE.Material,
  ribMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const hw = spanW * 0.5 + 0.12;
  const archH = crownY - springY;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.quadraticCurveTo(-hw * 0.52, archH * 0.92, 0, archH);
  shape.quadraticCurveTo(hw * 0.52, archH * 0.92, hw, 0);
  shape.lineTo(hw + 0.35, 0);
  shape.lineTo(hw + 0.35, archH + 0.45);
  shape.lineTo(-hw - 0.35, archH + 0.45);
  shape.lineTo(-hw - 0.35, 0);
  shape.closePath();

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: lengthZ + 0.06,
    bevelEnabled: false,
    curveSegments: 16,
  });
  extrude.translate(0, springY, -(lengthZ + 0.06) * 0.5);

  // Normalize UVs smoothly over the vault web
  const posAttr = extrude.attributes.position as THREE.BufferAttribute;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvArr[i * 2] = THREE.MathUtils.clamp((posAttr.getX(i) + hw) / (hw * 2), 0.02, 0.98);
    uvArr[i * 2 + 1] = THREE.MathUtils.clamp(
      (posAttr.getZ(i) + lengthZ * 0.5) / lengthZ,
      0.02,
      0.98
    );
  }
  extrude.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  extrude.computeVertexNormals();

  const web = new THREE.Mesh(extrude, vaultMat);
  web.receiveShadow = true;
  g.add(web);

  // Transverse pointed stone rib along front edge of bay
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const x = THREE.MathUtils.lerp(-hw + 0.14, hw - 0.14, t);
    const yNorm = 1 - Math.pow(Math.abs(t * 2 - 1), 1.45);
    pts.push(new THREE.Vector3(x, springY + archH * yNorm - 0.05, lengthZ * 0.5));
  }
  const ribCurve = new THREE.CatmullRomCurve3(pts);
  const ribGeo = new THREE.TubeGeometry(ribCurve, 14, 0.11, 6, false);
  g.add(new THREE.Mesh(ribGeo, ribMat));

  // Diagonal crossing groin ribs with gilded central boss
  const d1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-hw + 0.18, springY, -lengthZ * 0.5),
    new THREE.Vector3(0, crownY - 0.04, 0),
    new THREE.Vector3(hw - 0.18, springY, lengthZ * 0.5),
  ]);
  const d2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(hw - 0.18, springY, -lengthZ * 0.5),
    new THREE.Vector3(0, crownY - 0.04, 0),
    new THREE.Vector3(-hw + 0.18, springY, lengthZ * 0.5),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(d1, 14, 0.085, 6, false), ribMat));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(d2, 14, 0.085, 6, false), ribMat));

  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), ribMat);
  boss.position.set(0, crownY - 0.06, 0);
  g.add(boss);

  return g;
}

/**
 * Turned gilded liturgical candlestick (LatheGeometry) with glowing wax candle and flame.
 */
function buildCandlestick(
  mats: SainteChapelleMaterialLibrary,
  scale = 1.0
): THREE.Group {
  const g = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.16, 0.0),
    new THREE.Vector2(0.14, 0.08),
    new THREE.Vector2(0.05, 0.22),
    new THREE.Vector2(0.08, 0.38),
    new THREE.Vector2(0.04, 0.52),
    new THREE.Vector2(0.11, 0.66),
    new THREE.Vector2(0.02, 0.72),
  ];
  const base = new THREE.Mesh(new THREE.LatheGeometry(profile, 14), mats.gildedGoldMat);
  base.castShadow = true;
  g.add(base);

  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.34, 8), mats.altarLinenMat);
  wax.position.y = 0.88;
  g.add(wax);

  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 6), mats.candleGlowMat);
  flame.position.y = 1.1;
  g.add(flame);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Builds a complete Gothic stained-glass lancet bay (interior + exterior mullions, stone arch
 * spandrel, exterior pointed crocketed gable & buttress pinnacles).
 */
function buildLancetWindowBay(
  w: number,
  h: number,
  glassMat: THREE.Material,
  mats: SainteChapelleMaterialLibrary,
  numSubLights: number
): THREE.Group {
  const bay = new THREE.Group();

  // 1. Pointed stained-glass arch (ShapeGeometry -> ZERO black corners!)
  const glass = new THREE.Mesh(createPointedLancetGlassGeometry(w, h), glassMat);
  glass.position.set(0, 0, 0);
  bay.add(glass);

  // 2. Slender limestone stone mullions dividing the sub-lancets
  const subStep = w / numSubLights;
  for (let i = 1; i < numSubLights; i++) {
    const mx = -w * 0.5 + i * subStep;
    const isCenter = numSubLights === 4 && i === 2;
    const mRad = isCenter ? 0.095 : 0.065;
    const mullion = new THREE.Mesh(
      new THREE.CylinderGeometry(mRad, mRad, h * 0.78, 8),
      mats.lutetianStoneMat
    );
    mullion.position.set(mx, -h * 0.1, 0.02);
    bay.add(mullion);
  }

  // Upper rose tracery ring inside window head
  const roseRad = Math.min(w * 0.24, h * 0.105);
  const traceryRing = new THREE.Mesh(
    new THREE.TorusGeometry(roseRad, 0.065, 8, 18),
    mats.lutetianStoneMat
  );
  traceryRing.position.set(0, h * 0.31, 0.03);
  bay.add(traceryRing);

  // Exterior molded window jambs & sill
  addBox(bay, w + 0.55, 0.32, 0.42, 0, -h * 0.5 - 0.08, 0.06, mats.lutetianStoneMat, true);
  [-1, 1].forEach((side) => {
    const jx = side * (w * 0.5 + 0.14);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, h * 0.78, 8), mats.lutetianStoneMat);
    col.position.set(jx, -h * 0.1, 0.12);
    bay.add(col);
  });

  // Exterior crocketed Rayonnant limestone gable (ghimberga) crowning the lancet bay
  const gableShape = new THREE.Shape();
  const gw = w * 0.5 + 0.32;
  const gh = 3.85;
  gableShape.moveTo(-gw, 0);
  gableShape.lineTo(gw, 0);
  gableShape.lineTo(0, gh);
  gableShape.closePath();

  const innerArch = new THREE.Path();
  innerArch.moveTo(-gw * 0.62, 0);
  innerArch.quadraticCurveTo(0, gh * 0.68, gw * 0.62, 0);
  innerArch.closePath();
  gableShape.holes.push(innerArch);

  const gableMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(gableShape, { depth: 0.34, bevelEnabled: false }),
    mats.lutetianStoneMat
  );
  gableMesh.position.set(0, h * 0.36, 0.12);
  gableMesh.castShadow = true;
  bay.add(gableMesh);

  // Gable pinnacle finial cross
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.35, 6), mats.lutetianStoneMat);
  finial.position.set(0, h * 0.36 + gh + 0.55, 0.28);
  bay.add(finial);

  return bay;
}

/**
 * Builds the 75-meter Jean-Baptiste Lassus 1853 Flèche spire crowning the Sainte-Chapelle roof.
 */
function buildSainteChapelleFleche(
  mats: SainteChapelleMaterialLibrary,
  sculptureCache: Sculpture3DCache
): THREE.Group {
  const fleche = new THREE.Group();
  fleche.position.set(0, 36.2, -3.5);

  // Lower octagonal lead-sheathed base drum seated solidly into pitched slate roof (Y = 36.2 .. 42.8)
  const baseDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.65, 6.8, 8),
    mats.darkLeadMat
  );
  baseDrum.position.y = 3.4;
  baseDrum.castShadow = true;
  fleche.add(baseDrum);

  // Openwork lantern arcade tier with 8 slender gilded colonnettes & gables (Y = 42.8 .. 49.5)
  const tierRing = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.45, 8), mats.gildedGoldMat);
  tierRing.position.y = 6.8;
  fleche.add(tierRing);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const rx = Math.sin(ang) * 2.15;
    const rz = Math.cos(ang) * 2.15;

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 6.2, 8), mats.darkLeadMat);
    col.position.set(rx, 9.9, rz);
    fleche.add(col);

    // Gilded pinnacle finial at corners
    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.85, 6), mats.gildedGoldMat);
    pin.position.set(rx * 1.08, 13.4, rz * 1.08);
    fleche.add(pin);

    // Four cardinal volumetric Evangelist / Apostle roof statues around Flèche base
    if (i % 2 === 0) {
      const stat = createVolumetricSculptureMesh(
        mats.apostleStatueMat,
        {
          width: 0.95,
          height: 2.35,
          depth: 0.42,
          cols: 34,
          rows: 64,
          frontRatio: 0.56,
          reliefStrength: 0.22,
          draperyBack: true,
        },
        sculptureCache
      );
      stat.position.set(Math.sin(ang) * 2.52, 6.95, Math.cos(ang) * 2.52);
      stat.rotation.y = ang;
      fleche.add(stat);
    }
  }

  // Central inner lantern core
  const innerCore = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.65, 6.2, 8), mats.gildedGoldMat);
  innerCore.position.y = 9.9;
  fleche.add(innerCore);

  // Upper tapering octagonal Gothic lead spire (Y = 49.2 .. 70.8 -> world 75 m with finial!)
  const spireLower = new THREE.Mesh(new THREE.ConeGeometry(2.15, 21.8, 8), mats.darkLeadMat);
  spireLower.position.y = 23.9;
  spireLower.castShadow = true;
  fleche.add(spireLower);

  // Gilded spiral/vertical crocket bands along spire edges
  for (let b = 0; b < 5; b++) {
    const by = 15.5 + b * 3.4;
    const rad = THREE.MathUtils.lerp(1.92, 0.58, b / 4);
    const band = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.08, 6, 8), mats.gildedGoldMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = by;
    fleche.add(band);
  }

  // Radiant gilded Archangel Michael & Cross finial crowning the 75 m spire apex
  const archangel = createVolumetricSculptureMesh(
    mats.flecheSpireMat,
    {
      width: 1.45,
      height: 3.4,
      depth: 0.45,
      cols: 32,
      rows: 58,
      frontRatio: 0.56,
      reliefStrength: 0.22,
      draperyBack: true,
    },
    sculptureCache
  );
  archangel.position.set(0, 34.3, 0);
  fleche.add(archangel);

  const topCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.9, 0.14), mats.gildedGoldMat);
  topCrossV.position.set(0, 38.2, 0);
  fleche.add(topCrossV);
  const topCrossH = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.14, 0.14), mats.gildedGoldMat);
  topCrossH.position.set(0, 38.65, 0);
  fleche.add(topCrossH);

  return fleche;
}

export function buildSainteChapelle(
  mats: SainteChapelleMaterialLibrary
): SainteChapelleBuildResult {
  const group = new THREE.Group();
  const interiorLights: THREE.PointLight[] = [];
  const sculptureCache = new Sculpture3DCache();

  // =========================================================================
  // 1. LUTETIAN PODIUM, WEST PARVIS STAIRS & LOWER PORCH (Y = 0 .. 0.45 m)
  // =========================================================================
  // Broad limestone plinth beneath chapel footprint
  addBox(group, 13.6, 0.45, 29.5, 0, 0.225, 4.2, mats.lutetianStoneMat, false, true);
  // Stepped polygonal plinth under East Apse (decagonal facets aligned to the 7 radial windows)
  const apsePlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(7.25, 7.5, 0.45, 10),
    mats.lutetianStoneMat
  );
  apsePlinth.position.set(0, 0.225, CHAPEL_APSE_CENTER_Z);
  apsePlinth.rotation.y = Math.PI / 10;
  apsePlinth.receiveShadow = true;
  group.add(apsePlinth);

  // Broad West Entrance Parvis Steps (Z = +18.0 .. +21.8)
  for (let s = 0; s < 3; s++) {
    addBox(
      group,
      11.8 + (2 - s) * 0.7,
      0.15,
      1.15,
      0,
      0.075 + s * 0.15,
      CHAPEL_WEST_Z + 2.8 - s * 0.95,
      mats.lutetianStoneMat,
      true,
      true
    );
  }

  // =========================================================================
  // 2. LOWER CHAPEL (CAPPELLA INFERIORE — Y = 0.45 .. 7.05 m)
  // =========================================================================
  // Lower Chapel stone & slate floor
  addBox(
    group,
    CHAPEL_HALF_W * 2 + 0.4,
    0.16,
    27.6,
    0,
    LOWER_FLOOR_Y - 0.08,
    4.2,
    mats.upperFloorMat,
    false,
    true
  );
  const lowerApseFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(APSE_CIRCUM_R + 0.25, APSE_CIRCUM_R + 0.25, 0.16, 10),
    mats.upperFloorMat
  );
  lowerApseFloor.position.set(0, LOWER_FLOOR_Y - 0.08, CHAPEL_APSE_CENTER_Z);
  lowerApseFloor.rotation.y = Math.PI / 10;
  lowerApseFloor.receiveShadow = true;
  group.add(lowerApseFloor);

  // Lower Chapel Polychrome Side Walls (Castile/France dado + exterior limestone)
  // Note Bay 0 on North side leaves an open doorway arch (Z = 14.0 .. 16.8) to the Spiral Stair Turret!
  BAY_CENTERS_Z.forEach((bz, bayIdx) => {
    // South wall (X = +CHAPEL_HALF_W)
    addBox(
      group,
      0.42,
      LOWER_VAULT_Y - LOWER_FLOOR_Y,
      BAY_LENGTH + 0.12,
      CHAPEL_HALF_W,
      (LOWER_FLOOR_Y + LOWER_VAULT_Y) * 0.5,
      bz,
      mats.ashlarLimestoneMat,
      true,
      true
    );
    const sDado = new THREE.Mesh(new THREE.PlaneGeometry(BAY_LENGTH - 0.35, 3.85), mats.lowerDadoMat);
    sDado.position.set(CHAPEL_HALF_W - 0.24, LOWER_FLOOR_Y + 1.95, bz);
    sDado.rotation.y = -Math.PI / 2;
    group.add(sDado);

    // North wall (X = -CHAPEL_HALF_W): Bay 0 stays open around Z=14.4..16.8 for Spiral Turret passage!
    if (bayIdx === 0) {
      addBox(
        group,
        0.42,
        LOWER_VAULT_Y - LOWER_FLOOR_Y,
        2.4,
        -CHAPEL_HALF_W,
        (LOWER_FLOOR_Y + LOWER_VAULT_Y) * 0.5,
        13.2,
        mats.ashlarLimestoneMat,
        true,
        true
      );
      addBox(
        group,
        0.42,
        2.5,
        3.6,
        -CHAPEL_HALF_W,
        LOWER_VAULT_Y - 1.25,
        16.2,
        mats.ashlarLimestoneMat,
        true,
        true
      );
    } else {
      addBox(
        group,
        0.42,
        LOWER_VAULT_Y - LOWER_FLOOR_Y,
        BAY_LENGTH + 0.12,
        -CHAPEL_HALF_W,
        (LOWER_FLOOR_Y + LOWER_VAULT_Y) * 0.5,
        bz,
        mats.ashlarLimestoneMat,
        true,
        true
      );
      const nDado = new THREE.Mesh(new THREE.PlaneGeometry(BAY_LENGTH - 0.35, 3.85), mats.lowerDadoMat);
      nDado.position.set(-CHAPEL_HALF_W + 0.24, LOWER_FLOOR_Y + 1.95, bz);
      nDado.rotation.y = Math.PI / 2;
      group.add(nDado);
    }

    // Lower Chapel central & aisle blue fleur-de-lis ribbed vaults
    const lv = buildVaultedBay(
      5.9,
      BAY_LENGTH,
      4.55,
      LOWER_VAULT_Y - 0.15,
      mats.lowerVaultMat,
      mats.ribGildedStoneMat
    );
    lv.position.z = bz;
    group.add(lv);
    [-4.1, 4.1].forEach((ax) => {
      const sideV = buildVaultedBay(
        2.25,
        BAY_LENGTH,
        4.3,
        LOWER_VAULT_Y - 0.45,
        mats.lowerVaultMat,
        mats.ribGildedStoneMat
      );
      sideV.position.set(ax, 0, bz);
      group.add(sideV);
    });
  });

  // Lower Chapel inner slender columns (X = ±2.95) & East Apse enclosure
  [13.5, 7.5, 1.5, -4.5].forEach((cz) => {
    [-2.95, 2.95].forEach((cx) => {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.28, 4.2, 12),
        mats.polychromePierMat
      );
      col.position.set(cx, LOWER_FLOOR_Y + 2.1, cz);
      col.castShadow = true;
      group.add(col);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.26, 0.42, 10), mats.gildedGoldMat);
      cap.position.set(cx, LOWER_FLOOR_Y + 4.25, cz);
      group.add(cap);
    });
  });

  // Lower Chapel 7-sided Eastern Polygonal Apse wall (aligned 1:1 with Upper Apse angles!) & ribbed vault
  const apseFacetAngles = [-3, -2, -1, 0, 1, 2, 3].map((k) => k * (Math.PI / 5));
  const lowerApseSegW = 2 * APSE_RADIUS * Math.sin(Math.PI / 10) + 0.34;
  apseFacetAngles.forEach((ang) => {
    const sx = Math.sin(ang) * APSE_RADIUS;
    const sz = CHAPEL_APSE_CENTER_Z - Math.cos(ang) * APSE_RADIUS;
    const apsePanel = new THREE.Group();
    apsePanel.position.set(sx, 0, sz);
    apsePanel.rotation.y = -ang;
    group.add(apsePanel);

    addBox(
      apsePanel,
      lowerApseSegW,
      LOWER_VAULT_Y - LOWER_FLOOR_Y,
      0.42,
      0,
      (LOWER_FLOOR_Y + LOWER_VAULT_Y) * 0.5,
      0,
      mats.ashlarLimestoneMat,
      true,
      true
    );
    const aDado = new THREE.Mesh(
      new THREE.PlaneGeometry(lowerApseSegW - 0.25, 3.85),
      mats.lowerDadoMat
    );
    aDado.position.set(0, LOWER_FLOOR_Y + 1.95, 0.24);
    apsePanel.add(aDado);
  });

  // Seal Lower Apse vault dome & connect back Nave->Apse bay (-6..-9) + radial gilded ribs
  const bridgeLowerVault = buildVaultedBay(
    10.4,
    3.4,
    4.55,
    LOWER_VAULT_Y - 0.15,
    mats.lowerVaultMat,
    mats.ribGildedStoneMat
  );
  bridgeLowerVault.position.z = -7.5;
  group.add(bridgeLowerVault);

  const lowerApseVault = new THREE.Mesh(
    new THREE.SphereGeometry(APSE_CIRCUM_R + 0.15, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    mats.lowerVaultMat
  );
  lowerApseVault.scale.set(1, (LOWER_VAULT_Y - 0.15 - 4.5) / (APSE_CIRCUM_R + 0.15), 1);
  lowerApseVault.position.set(0, 4.5, CHAPEL_APSE_CENTER_Z);
  group.add(lowerApseVault);

  [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].forEach((k) => {
    const ang = k * (Math.PI / 5);
    const rx = Math.sin(ang) * (APSE_CIRCUM_R - 0.18);
    const rz = CHAPEL_APSE_CENTER_Z - Math.cos(ang) * (APSE_CIRCUM_R - 0.18);
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx, 4.5, rz),
      new THREE.Vector3(rx * 0.5, 6.22, THREE.MathUtils.lerp(CHAPEL_APSE_CENTER_Z, rz, 0.5)),
      new THREE.Vector3(0, LOWER_VAULT_Y - 0.2, CHAPEL_APSE_CENTER_Z),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 12, 0.085, 6, false), mats.ribGildedStoneMat));
  });
  const lowerApseBoss = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mats.ribGildedStoneMat);
  lowerApseBoss.position.set(0, LOWER_VAULT_Y - 0.22, CHAPEL_APSE_CENTER_Z);
  group.add(lowerApseBoss);

  // Lower Chapel High Altar & Gothic Virgin Reredos Retable (Z = -10.8 m)
  const lowerAltar = new THREE.Group();
  lowerAltar.position.set(0, LOWER_FLOOR_Y, -10.8);
  group.add(lowerAltar);
  addBox(lowerAltar, 3.4, 0.18, 1.9, 0, 0.09, 0.15, mats.lutetianStoneMat, false, true);
  addBox(lowerAltar, 2.5, 1.05, 1.05, 0, 0.7, 0, mats.lutetianStoneMat, true, true);
  addBox(lowerAltar, 2.6, 0.1, 1.15, 0, 1.26, 0, mats.altarLinenMat, true, true);
  // Painted Gothic heraldic paliotto facing visitors on the Lower High Altar front
  const lowerPaliotto = new THREE.Mesh(
    new THREE.PlaneGeometry(2.38, 0.94),
    mats.heraldicTapestryMat
  );
  lowerPaliotto.position.set(0, 0.7, 0.54);
  lowerAltar.add(lowerPaliotto);

  // Carved Gothic gilded reredos & polychrome sanctuary backdrop behind the Lower Altar
  addBox(lowerAltar, 2.55, 2.15, 0.18, 0, 2.38, -0.52, mats.gildedGoldMat, true, true);
  const reredosPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(2.25, 1.45),
    mats.portalTympanumMat
  );
  reredosPanel.position.set(0, 2.38, -0.41);
  lowerAltar.add(reredosPanel);
  [-1.24, 1.24].forEach((sx) => {
    const pinnShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.09, 2.45, 8),
      mats.gildedGoldMat
    );
    pinnShaft.position.set(sx, 2.5, -0.46);
    lowerAltar.add(pinnShaft);
    const pinnTop = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.58, 6), mats.gildedGoldMat);
    pinnTop.position.set(sx, 3.98, -0.46);
    lowerAltar.add(pinnTop);
  });
  // Flat pointed extruded Gothic gable crowning the reredos instead of 4-sided pyramid
  const reredosGableShape = new THREE.Shape();
  reredosGableShape.moveTo(-1.18, 0);
  reredosGableShape.lineTo(1.18, 0);
  reredosGableShape.lineTo(0, 1.25);
  reredosGableShape.closePath();
  const reredosGable = new THREE.Mesh(
    new THREE.ExtrudeGeometry(reredosGableShape, { depth: 0.18, bevelEnabled: false }),
    mats.gildedGoldMat
  );
  reredosGable.position.set(0, 3.45, -0.58);
  lowerAltar.add(reredosGable);

  [-0.95, -0.58, 0.58, 0.95].forEach((cx) => {
    const cs = buildCandlestick(mats, 0.72);
    cs.position.set(cx, 1.31, -0.1);
    lowerAltar.add(cs);
  });
  const lowerCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.08), mats.gildedGoldMat);
  lowerCrossV.position.set(0, 1.78, -0.15);
  lowerAltar.add(lowerCrossV);
  const lowerCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.08), mats.gildedGoldMat);
  lowerCrossH.position.set(0, 1.98, -0.15);
  lowerAltar.add(lowerCrossH);

  // Solid Structural Floor Slab separating Lower Vault & Upper Chapel (Y = 7.05 .. 7.95 m)
  addBox(
    group,
    CHAPEL_HALF_W * 2 + 0.6,
    UPPER_FLOOR_Y - LOWER_VAULT_Y,
    27.6,
    0,
    (LOWER_VAULT_Y + UPPER_FLOOR_Y) * 0.5,
    4.2,
    mats.lutetianStoneMat,
    true,
    true
  );
  const upperApseSlab = new THREE.Mesh(
    new THREE.CylinderGeometry(APSE_CIRCUM_R + 0.25, APSE_CIRCUM_R + 0.25, UPPER_FLOOR_Y - LOWER_VAULT_Y, 10),
    mats.lutetianStoneMat
  );
  upperApseSlab.position.set(0, (LOWER_VAULT_Y + UPPER_FLOOR_Y) * 0.5, CHAPEL_APSE_CENTER_Z);
  upperApseSlab.rotation.y = Math.PI / 10;
  group.add(upperApseSlab);

  // =========================================================================
  // 3. NORTH-WEST SPIRAL STAIRCASE TURRET (FLUSH OUTSIDE NORTH WALL!)
  // =========================================================================
  const turret = new THREE.Group();
  turret.position.set(TURRET_CENTER_X, 0, TURRET_CENTER_Z);
  group.add(turret);

  // Outer hollow stone turret cylinder (radius 2.25 m -> East rim -5.40 sits strictly flush outside Nave wall!)
  const TURRET_R = 2.25;
  for (let s = 0; s < 12; s++) {
    const ang = (s / 12) * Math.PI * 2;
    const isChapelSide = Math.sin(ang) > 0.35; // keep +X doorway side open at floor entries!
    const segLen = 1.38;
    if (isChapelSide) {
      addBox(
        turret,
        0.38,
        3.5,
        segLen,
        Math.sin(ang) * TURRET_R,
        6.25,
        Math.cos(ang) * TURRET_R,
        mats.ashlarLimestoneMat,
        true,
        true
      ).rotation.y = ang + Math.PI / 2;
      addBox(
        turret,
        0.38,
        16.5,
        segLen,
        Math.sin(ang) * TURRET_R,
        20.2,
        Math.cos(ang) * TURRET_R,
        mats.ashlarLimestoneMat,
        true,
        true
      ).rotation.y = ang + Math.PI / 2;
    } else {
      const seg = addBox(
        turret,
        0.4,
        28.6,
        segLen,
        Math.sin(ang) * TURRET_R,
        14.3,
        Math.cos(ang) * TURRET_R,
        mats.ashlarLimestoneMat,
        true,
        true
      );
      seg.rotation.y = ang + Math.PI / 2;
    }
  }

  // Central stone newel column + 32 fanned spiral steps from Lower Floor (0.45) to Upper Floor (7.95)
  const newel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 12.2, 10), mats.lutetianStoneMat);
  newel.position.y = 6.1;
  turret.add(newel);

  const stepCount = 32;
  for (let i = 0; i < stepCount; i++) {
    const frac = i / stepCount;
    const ang = 0.6 + frac * Math.PI * 2.25;
    const sy = THREE.MathUtils.lerp(LOWER_FLOOR_Y + 0.15, UPPER_FLOOR_Y, frac);
    const stepMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.22, 0.52),
      mats.lutetianStoneMat
    );
    stepMesh.position.set(Math.sin(ang) * 1.15, sy, Math.cos(ang) * 1.15);
    stepMesh.rotation.y = ang + Math.PI / 2;
    stepMesh.receiveShadow = true;
    turret.add(stepMesh);
  }

  // Turret conical slate roof & pinnacle above eaves
  const turretRoof = new THREE.Mesh(new THREE.ConeGeometry(2.65, 8.8, 12), mats.slateRoofMat);
  turretRoof.position.y = 33.0;
  turretRoof.castShadow = true;
  turret.add(turretRoof);
  const turretFinial = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.4, 6), mats.gildedGoldMat);
  turretFinial.position.y = 38.0;
  turret.add(turretFinial);

  // =========================================================================
  // 4. UPPER CHAPEL — THE LUMINOUS JEWEL BOX (Y = 7.95 .. 28.45 m)
  // =========================================================================
  // Encaustic medieval inlaid floor
  addBox(
    group,
    CHAPEL_HALF_W * 2 + 0.4,
    0.1,
    27.6,
    0,
    UPPER_FLOOR_Y - 0.04,
    4.2,
    mats.upperFloorMat,
    false,
    true
  );
  const upperApseFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(APSE_CIRCUM_R + 0.2, APSE_CIRCUM_R + 0.2, 0.1, 10),
    mats.upperFloorMat
  );
  upperApseFloor.position.set(0, UPPER_FLOOR_Y - 0.04, CHAPEL_APSE_CENTER_Z);
  upperApseFloor.rotation.y = Math.PI / 10;
  upperApseFloor.receiveShadow = true;
  group.add(upperApseFloor);

  // Upper Chapel Blind Arcade Dado (Y = 7.95 .. 11.4 m) & Heraldic Tapestry + 15.4 m Stained Glass Lancets!
  const LANCET_H = 15.4;
  const LANCET_CENTER_Y = UPPER_FLOOR_Y + 3.45 + LANCET_H * 0.5; // 11.4 + 7.7 = 19.1 m (tops at 26.8 m!)

  BAY_CENTERS_Z.forEach((bz, bayIdx) => {
    const lancetMatSide = bayIdx % 2 === 0 ? mats.lancetNaveLeftMat : mats.lancetNaveRightMat;

    [-1, 1].forEach((sideSign) => {
      const wx = sideSign * CHAPEL_HALF_W;
      const inFacingRotY = sideSign > 0 ? -Math.PI / 2 : Math.PI / 2;

      // Exterior limestone dado wall below windows (Bay 0 North leaves open doorway into Spiral Turret!)
      if (sideSign < 0 && bayIdx === 0) {
        addBox(group, 0.45, 3.45, 2.4, wx, UPPER_FLOOR_Y + 1.725, 13.2, mats.ashlarLimestoneMat, true);
        addBox(group, 0.45, 0.5, 3.6, wx, UPPER_FLOOR_Y + 3.25, 16.2, mats.ashlarLimestoneMat, true);
      } else {
        addBox(
          group,
          0.45,
          3.45,
          BAY_LENGTH + 0.1,
          wx,
          UPPER_FLOOR_Y + 1.725,
          bz,
          mats.ashlarLimestoneMat,
          true,
          true
        );
        // Interior blind arcade dado with painted saints & heraldic gold diaper
        const dado = new THREE.Mesh(
          new THREE.PlaneGeometry(BAY_LENGTH - 0.35, 3.35),
          mats.upperDadoMat
        );
        dado.position.set(wx - sideSign * 0.25, UPPER_FLOOR_Y + 1.7, bz);
        dado.rotation.y = inFacingRotY;
        group.add(dado);
      }

      // 15.4-meter Tall Pointed Gothic Stained Glass Lancet Window Bay
      const winBay = buildLancetWindowBay(4.65, LANCET_H, lancetMatSide, mats, 4);
      winBay.position.set(wx, LANCET_CENTER_Y, bz);
      winBay.rotation.y = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(winBay);

      // Exterior roof cornice wall spandrel sealing top of bay above window arch
      addBox(
        group,
        0.55,
        2.15,
        BAY_LENGTH + 0.15,
        wx + sideSign * 0.1,
        UPPER_VAULT_Y - 0.75,
        bz,
        mats.ashlarLimestoneMat,
        true
      );
    });

    // Upper Chapel Ultramarine Gold-Starred Ribbed Vault Ceiling (100% sealed!)
    const uvBay = buildVaultedBay(
      CHAPEL_HALF_W * 2,
      BAY_LENGTH,
      25.6,
      UPPER_VAULT_Y,
      mats.upperVaultMat,
      mats.ribGildedStoneMat
    );
    uvBay.position.z = bz;
    group.add(uvBay);
  });

  // Interior Polychrome Clustered Piers + Exterior Rayonnant Stepped Buttresses & Pinnacles
  PIER_ZS.forEach((pz, pIdx) => {
    [-1, 1].forEach((sideSign) => {
      // Interior polychrome blue & gold pier
      const intPier = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.32, 18.2, 10),
        mats.polychromePierMat
      );
      intPier.position.set(sideSign * (CHAPEL_HALF_W - 0.22), UPPER_FLOOR_Y + 9.1, pz);
      group.add(intPier);

      // Exterior heavy Rayonnant stepped limestone buttress + crocketed pinnacle
      const buttress = addBox(
        group,
        1.75,
        29.2,
        1.05,
        sideSign * (CHAPEL_HALF_W + 0.85),
        14.6,
        pz,
        mats.limestoneButtressMat,
        true,
        true
      );
      buttress.castShadow = true;

      const pin = new THREE.Mesh(new THREE.ConeGeometry(0.55, 5.4, 4), mats.lutetianStoneMat);
      pin.rotation.y = Math.PI / 4;
      pin.position.set(sideSign * (CHAPEL_HALF_W + 0.95), 31.8, pz);
      pin.castShadow = true;
      group.add(pin);

      // First 8 of the 12 Iconic Polychrome 3D Volumetric Apostle Statues on interior nave piers (Z = 12, 6, 0, -6)!
      if (pIdx >= 1) {
        const corbel = new THREE.Mesh(
          new THREE.ConeGeometry(0.32, 0.65, 8),
          mats.gildedGoldMat
        );
        corbel.rotation.x = Math.PI;
        corbel.position.set(sideSign * (CHAPEL_HALF_W - 0.56), UPPER_FLOOR_Y + 5.2, pz);
        group.add(corbel);

        const canopy = new THREE.Mesh(
          new THREE.ConeGeometry(0.38, 0.95, 6),
          mats.gildedGoldMat
        );
        canopy.position.set(sideSign * (CHAPEL_HALF_W - 0.56), UPPER_FLOOR_Y + 8.35, pz);
        group.add(canopy);

        const apostle = createVolumetricSculptureMesh(
          mats.apostleStatueMat,
          {
            width: 0.72,
            height: 2.28,
            depth: 0.48,
            cols: 36,
            rows: 68,
            frontRatio: 0.56,
            reliefStrength: 0.24,
            draperyBack: true,
          },
          sculptureCache
        );
        apostle.position.set(sideSign * (CHAPEL_HALF_W - 0.56), UPPER_FLOOR_Y + 5.52, pz);
        apostle.rotation.y = sideSign > 0 ? -Math.PI / 2 : Math.PI / 2;
        group.add(apostle);
      }
    });
  });

  // 7-Sided Eastern Polygonal Apse Upper Chapel: 7 Stained Glass Lancets + Remaining 4 Apostles!
  const upperApseLancetAngles = [-3, -2, -1, 0, 1, 2, 3].map((k) => k * (Math.PI / 5));
  const apseWindowW = 2.65;
  upperApseLancetAngles.forEach((ang, idx) => {
    const cx = Math.sin(ang) * APSE_RADIUS;
    const cz = CHAPEL_APSE_CENTER_Z - Math.cos(ang) * APSE_RADIUS;

    const apseBay = new THREE.Group();
    apseBay.position.set(cx, 0, cz);
    apseBay.rotation.y = -ang + Math.PI; // face outward along radial normal
    group.add(apseBay);

    // Dado wall & ornate inner blind arcade panel
    addBox(apseBay, apseWindowW + 0.7, 3.45, 0.42, 0, UPPER_FLOOR_Y + 1.725, 0, mats.ashlarLimestoneMat, true);
    const inDado = new THREE.Mesh(
      new THREE.PlaneGeometry(apseWindowW + 0.2, 3.35),
      mats.upperDadoMat
    );
    inDado.position.set(0, UPPER_FLOOR_Y + 1.7, -0.24);
    inDado.rotation.y = Math.PI;
    apseBay.add(inDado);

    // 15.4-meter Pointed Apse Lancet Window (Passion of Christ central stained glass!)
    const win = buildLancetWindowBay(
      apseWindowW,
      LANCET_H,
      idx === 3 ? mats.lancetApseCenterMat : idx % 2 === 0 ? mats.lancetNaveLeftMat : mats.lancetNaveRightMat,
      mats,
      2
    );
    win.position.set(0, LANCET_CENTER_Y, 0);
    apseBay.add(win);

    // Top spandrel sealing beneath apse vault
    addBox(apseBay, apseWindowW + 0.85, 2.2, 0.52, 0, UPPER_VAULT_Y - 0.75, 0, mats.ashlarLimestoneMat, true);

    // Corner Rayonnant buttress & pinnacle cleanly between Apse facets (skip outer +-126 deg to clear Z=-6 Nave pier)
    if (idx < 6) {
      const pierAng = ang + Math.PI / 10;
      const bx = Math.sin(pierAng) * (APSE_CIRCUM_R + 0.85);
      const bz = CHAPEL_APSE_CENTER_Z - Math.cos(pierAng) * (APSE_CIRCUM_R + 0.85);
      const apseButtress = addBox(group, 0.95, 29.2, 1.45, bx, 14.6, bz, mats.limestoneButtressMat, true);
      apseButtress.rotation.y = -pierAng;
      const apsePin = new THREE.Mesh(new THREE.ConeGeometry(0.46, 4.8, 4), mats.lutetianStoneMat);
      apsePin.position.set(bx, 31.6, bz);
      apsePin.rotation.y = -pierAng + Math.PI / 4;
      group.add(apsePin);
    }

    // Last 4 of the 12 Polychrome Apostles on the inner Apse piers with matching golden canopies!
    if (idx === 1 || idx === 2 || idx === 4 || idx === 5) {
      const ix = Math.sin(ang) * (APSE_RADIUS - 0.58);
      const iz = CHAPEL_APSE_CENTER_Z - Math.cos(ang) * (APSE_RADIUS - 0.58);
      const corbel = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 8), mats.gildedGoldMat);
      corbel.rotation.x = Math.PI;
      corbel.position.set(ix, UPPER_FLOOR_Y + 5.2, iz);
      group.add(corbel);

      const apseCanopy = new THREE.Mesh(
        new THREE.ConeGeometry(0.35, 0.9, 6),
        mats.gildedGoldMat
      );
      apseCanopy.position.set(ix, UPPER_FLOOR_Y + 8.3, iz);
      group.add(apseCanopy);

      const apostle = createVolumetricSculptureMesh(
        mats.apostleStatueMat,
        {
          width: 0.68,
          height: 2.22,
          depth: 0.46,
          cols: 36,
          rows: 68,
          frontRatio: 0.56,
          reliefStrength: 0.24,
          draperyBack: true,
        },
        sculptureCache
      );
      apostle.position.set(ix, UPPER_FLOOR_Y + 5.5, iz);
      apostle.rotation.y = Math.atan2(-ix, CHAPEL_APSE_CENTER_Z - iz);
      group.add(apostle);
    }
  });

  // Seal Nave->Apse bridge vault + Ultramarine Gold-Starred Ribbed Eastern Apse Vault Dome!
  const bridgeUpperVault = buildVaultedBay(
    CHAPEL_HALF_W * 2,
    3.6,
    25.6,
    UPPER_VAULT_Y,
    mats.upperVaultMat,
    mats.ribGildedStoneMat
  );
  bridgeUpperVault.position.z = -7.5;
  group.add(bridgeUpperVault);

  const upperApseDome = new THREE.Mesh(
    new THREE.SphereGeometry(APSE_CIRCUM_R + 0.15, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
    mats.upperVaultMat
  );
  upperApseDome.scale.set(1, (UPPER_VAULT_Y - 25.6) / (APSE_CIRCUM_R + 0.15), 1);
  upperApseDome.position.set(0, 25.6, CHAPEL_APSE_CENTER_Z);
  group.add(upperApseDome);

  // 8 radial gilded vault ribs framing the 7 East Apse lancet windows up to the central keystone boss
  [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].forEach((k) => {
    const ang = k * (Math.PI / 5);
    const rx = Math.sin(ang) * (APSE_CIRCUM_R - 0.16);
    const rz = CHAPEL_APSE_CENTER_Z - Math.cos(ang) * (APSE_CIRCUM_R - 0.16);
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx, 25.6, rz),
      new THREE.Vector3(rx * 0.5, 27.65, THREE.MathUtils.lerp(CHAPEL_APSE_CENTER_Z, rz, 0.5)),
      new THREE.Vector3(0, UPPER_VAULT_Y - 0.08, CHAPEL_APSE_CENTER_Z),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 12, 0.09, 6, false), mats.ribGildedStoneMat));
  });
  const upperApseBoss = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mats.ribGildedStoneMat);
  upperApseBoss.position.set(0, UPPER_VAULT_Y - 0.1, CHAPEL_APSE_CENTER_Z);
  group.add(upperApseBoss);

  // =========================================================================
  // 5. TRIBUNE DES RELIQUES, GRANDE CHÂSSE & UPPER HIGH ALTAR (EAST APSE)
  // =========================================================================
  // Raised 2-step sanctuary dais
  addBox(group, 7.6, 0.22, 6.4, 0, UPPER_FLOOR_Y + 0.11, -9.8, mats.lutetianStoneMat, false, true);
  addBox(group, 6.2, 0.22, 5.2, 0, UPPER_FLOOR_Y + 0.33, -10.2, mats.lutetianStoneMat, false, true);

  // Upper High Altar (Z = -9.2 m)
  const highAltar = new THREE.Group();
  highAltar.position.set(0, UPPER_FLOOR_Y + 0.44, -9.2);
  group.add(highAltar);
  addBox(highAltar, 2.8, 1.08, 1.15, 0, 0.54, 0, mats.gildedGoldMat, true, true);
  addBox(highAltar, 2.94, 0.1, 1.26, 0, 1.12, 0, mats.altarLinenMat, true, true);
  const altarFrontHeraldry = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 0.96), mats.heraldicTapestryMat);
  altarFrontHeraldry.position.set(0, 0.54, 0.59);
  highAltar.add(altarFrontHeraldry);

  [-1.12, -0.78, -0.44, 0.44, 0.78, 1.12].forEach((cx) => {
    const cs = buildCandlestick(mats, 0.85);
    cs.position.set(cx, 1.17, -0.15);
    highAltar.add(cs);
  });
  const upperCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.25, 0.09), mats.gildedGoldMat);
  upperCrossV.position.set(0, 1.82, -0.18);
  highAltar.add(upperCrossV);
  const upperCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.09), mats.gildedGoldMat);
  upperCrossH.position.set(0, 2.15, -0.18);
  highAltar.add(upperCrossH);

  // Iconic Gothic Tribune des Reliques Baldachin + Grande Châsse (Z = -11.4 m)
  const tribune = new THREE.Group();
  tribune.position.set(0, UPPER_FLOOR_Y + 0.44, -11.4);
  group.add(tribune);

  // 4 slender gilded Gothic columns supporting the elevated relic canopy deck (Y_local = 3.8 m)
  const tribColPts: Array<[number, number]> = [
    [-1.65, 0.85],
    [1.65, 0.85],
    [-1.65, -0.85],
    [1.65, -0.85],
  ];
  tribColPts.forEach(([tx, tz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 3.8, 10), mats.gildedGoldMat);
    col.position.set(tx, 1.9, tz);
    col.castShadow = true;
    tribune.add(col);
  });

  // Elevated Relic Platform & openwork Gothic parapet
  addBox(tribune, 3.7, 0.34, 2.1, 0, 3.85, 0, mats.darkOakWoodMat, true, true);
  addBox(tribune, 3.75, 0.42, 0.12, 0, 4.2, 1.0, mats.gildedGoldMat, true);

  // Twin graceful curving access stairways flanking the Tribune
  [-1, 1].forEach((s) => {
    for (let st = 0; st < 12; st++) {
      const f = st / 11;
      const sx = s * THREE.MathUtils.lerp(2.75, 1.88, f);
      const sy = THREE.MathUtils.lerp(0.18, 3.72, f);
      const sz = THREE.MathUtils.lerp(1.4, -0.2, f);
      addBox(tribune, 0.72, 0.16, 0.34, sx, sy, sz, mats.darkOakWoodMat, true, true);
    }
  });

  // Steep Gothic Canopy Baldachin over the Grande Châsse
  const canopyRoof = new THREE.Mesh(new THREE.ConeGeometry(2.35, 2.65, 4), mats.darkOakWoodMat);
  canopyRoof.rotation.y = Math.PI / 4;
  canopyRoof.position.set(0, 7.65, 0);
  tribune.add(canopyRoof);
  tribColPts.forEach(([tx, tz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.5, 8), mats.gildedGoldMat);
    post.position.set(tx * 0.9, 5.2, tz * 0.9);
    tribune.add(post);
  });

  // Radiant Golden GRANDE CHÂSSE Reliquary Casket (true 3D volumetric sculpture!)
  const chassePedestal = addBox(tribune, 2.45, 0.75, 1.15, 0, 4.4, 0, mats.gildedGoldMat, true);
  chassePedestal.castShadow = true;
  const grandeChasse = createVolumetricSculptureMesh(
    mats.grandeChasseMat,
    {
      width: 2.35,
      height: 1.85,
      depth: 1.05,
      cols: 44,
      rows: 58,
      frontRatio: 0.54,
      reliefStrength: 0.25,
      draperyBack: false,
      mirrorBackTexture: false,
    },
    sculptureCache
  );
  grandeChasse.position.set(0, 4.78, 0);
  tribune.add(grandeChasse);

  // =========================================================================
  // 6. WEST FACADE, DOUBLE PORTALS, FLAMBOYANT APOCALYPSE ROSE WINDOW & GABLE
  // =========================================================================
  const westWall = new THREE.Group();
  westWall.position.set(0, 0, CHAPEL_WEST_Z);
  group.add(westWall);

  // Lower West Portal Piers leaving central 3.3 m doorway physically OPEN (Y = 0.45 .. 4.6 m)
  addBox(westWall, 4.2, 7.5, 0.95, -CHAPEL_HALF_W + 1.5, 4.2, 0, mats.westPortalGableMat, true, true);
  addBox(westWall, 4.2, 7.5, 0.95, CHAPEL_HALF_W - 1.5, 4.2, 0, mats.westPortalGableMat, true, true);
  // Carved Portal Tympanum lintel above Lower open doorway
  const lowerTymp = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.2), mats.portalTympanumMat);
  lowerTymp.position.set(0, 5.8, 0.5);
  westWall.add(lowerTymp);
  addBox(westWall, 3.8, 2.8, 0.95, 0, 6.1, 0, mats.ashlarLimestoneMat, true, true);

  // Open carved oak door leaves swung inward flanking the Lower Portal
  [-1, 1].forEach((side) => {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.45, 3.9, 0.14), mats.portalOakDoorMat);
    leaf.position.set(side * 1.75, 2.45, -0.78);
    leaf.rotation.y = side * 1.35;
    westWall.add(leaf);
  });

  // Upper Exterior West Loggia Balcony Terrace (Y = 7.95 m, Z = 18.0 .. 20.6) with Pierced Open Gothic Balustrade
  addBox(westWall, CHAPEL_HALF_W * 2 + 1.2, 0.45, 2.8, 0, UPPER_FLOOR_Y - 0.2, 1.4, mats.lutetianStoneMat, true, true);
  addBox(westWall, CHAPEL_HALF_W * 2 + 1.0, 0.16, 0.3, 0, UPPER_FLOOR_Y + 0.08, 2.7, mats.limestoneButtressMat, true);
  addBox(westWall, CHAPEL_HALF_W * 2 + 1.08, 0.16, 0.34, 0, UPPER_FLOOR_Y + 1.08, 2.7, mats.limestoneButtressMat, true);
  const balColonnetteGeo = new THREE.CylinderGeometry(0.055, 0.065, 0.88, 8);
  for (let bx = -5.5; bx <= 5.55; bx += 0.55) {
    const isCornerPier = Math.abs(bx) > 5.3 || Math.abs(bx) < 0.1;
    if (isCornerPier) {
      addBox(westWall, 0.28, 1.06, 0.32, bx, UPPER_FLOOR_Y + 0.58, 2.7, mats.limestoneButtressMat, true);
    } else {
      const col = new THREE.Mesh(balColonnetteGeo, mats.limestoneButtressMat);
      col.position.set(bx, UPPER_FLOOR_Y + 0.56, 2.7);
      col.castShadow = true;
      westWall.add(col);
      if (bx + 0.55 <= 5.55) {
        const miniArch = new THREE.Mesh(
          new THREE.TorusGeometry(0.24, 0.045, 6, 12, Math.PI),
          mats.limestoneButtressMat
        );
        miniArch.position.set(bx + 0.275, UPPER_FLOOR_Y + 0.82, 2.7);
        westWall.add(miniArch);
      }
    }
  }

  // Upper West Portal Piers leaving central 3.3 m doorway physically OPEN (Y = 7.95 .. 12.2 m)
  addBox(westWall, 4.2, 8.8, 0.95, -CHAPEL_HALF_W + 1.5, UPPER_FLOOR_Y + 4.4, 0, mats.westPortalGableMat, true, true);
  addBox(westWall, 4.2, 8.8, 0.95, CHAPEL_HALF_W - 1.5, UPPER_FLOOR_Y + 4.4, 0, mats.westPortalGableMat, true, true);
  addBox(westWall, 3.8, 3.4, 0.95, 0, UPPER_FLOOR_Y + 6.4, 0, mats.ashlarLimestoneMat, true, true);
  const upperTymp = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.3), mats.portalTympanumMat);
  upperTymp.position.set(0, UPPER_FLOOR_Y + 5.7, 0.5);
  westWall.add(upperTymp);

  // Heraldic fleur-de-lis inner West counter-facade panels flanking Upper entrance
  [-3.4, 3.4].forEach((px) => {
    const hPanel = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 6.2), mats.heraldicTapestryMat);
    hPanel.position.set(px, UPPER_FLOOR_Y + 3.1, -0.5);
    hPanel.rotation.y = Math.PI;
    westWall.add(hPanel);
  });

  // Spandrel wall perforated with exact circular opening for the 8.8-meter APOCALYPSE ROSE WINDOW!
  const ROSE_Y = 21.6;
  const ROSE_R = 4.35;
  const wallSpandrel = new THREE.Shape();
  wallSpandrel.moveTo(-CHAPEL_HALF_W - 0.5, 15.95);
  wallSpandrel.lineTo(CHAPEL_HALF_W + 0.5, 15.95);
  wallSpandrel.lineTo(CHAPEL_HALF_W + 0.5, 28.6);
  wallSpandrel.lineTo(0, 39.2);
  wallSpandrel.lineTo(-CHAPEL_HALF_W - 0.5, 28.6);
  wallSpandrel.closePath();

  const roseHole = new THREE.Path();
  roseHole.absarc(0, ROSE_Y, ROSE_R - 0.08, 0, Math.PI * 2, true);
  wallSpandrel.holes.push(roseHole);

  const westUpperMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(wallSpandrel, { depth: 0.72, bevelEnabled: false, curveSegments: 28 }),
    mats.ashlarLimestoneMat
  );
  westUpperMesh.position.z = -0.36;
  westUpperMesh.castShadow = true;
  westWall.add(westUpperMesh);

  // True CircleGeometry Flamboyant Apocalypse Rose Glass (zero dark corners!) + carved limestone torus ring
  const roseGlass = new THREE.Mesh(new THREE.CircleGeometry(ROSE_R - 0.05, 48), mats.roseWindowMat);
  roseGlass.position.set(0, ROSE_Y, 0);
  westWall.add(roseGlass);

  const roseRingOut = new THREE.Mesh(
    new THREE.TorusGeometry(ROSE_R, 0.28, 12, 48),
    mats.lutetianStoneMat
  );
  roseRingOut.position.set(0, ROSE_Y, 0.36);
  westWall.add(roseRingOut);

  const roseRingIn = new THREE.Mesh(
    new THREE.TorusGeometry(ROSE_R, 0.24, 12, 48),
    mats.ribGildedStoneMat
  );
  roseRingIn.position.set(0, ROSE_Y, -0.36);
  westWall.add(roseRingIn);

  // Two monumental West Corner Octagonal Limestone Turrets & Pinnacles framing the Rose Gable
  [-CHAPEL_HALF_W - 0.65, CHAPEL_HALF_W + 0.65].forEach((tx) => {
    const tCol = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.1, 30.5, 8),
      mats.limestoneButtressMat
    );
    tCol.position.set(tx, 15.25, 0.55);
    tCol.castShadow = true;
    westWall.add(tCol);

    const tCone = new THREE.Mesh(new THREE.ConeGeometry(1.05, 8.2, 8), mats.lutetianStoneMat);
    tCone.position.set(tx, 34.4, 0.55);
    tCone.castShadow = true;
    westWall.add(tCone);

    const tGold = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.3, 6), mats.gildedGoldMat);
    tGold.position.set(tx, 39.0, 0.55);
    westWall.add(tGold);
  });

  // Crown West Gable Apex with Angel / Cross finial
  const westFinial = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.1, 6), mats.gildedGoldMat);
  westFinial.position.set(0, 40.1, 0);
  westWall.add(westFinial);

  // =========================================================================
  // 7. STEEP PARISIAN SLATE PITCHED ROOF, APSE CONE, GILDED CREST & 75 m FLÈCHE
  // =========================================================================
  const roofShape = new THREE.Shape();
  const rHW = CHAPEL_HALF_W + 0.28; // eaves tucked cleanly behind projecting lancet gables & finials!
  roofShape.moveTo(-rHW, 28.4);
  roofShape.lineTo(rHW, 28.4);
  roofShape.lineTo(0, 39.2);
  roofShape.closePath();

  const naveRoofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 27.0,
    bevelEnabled: false,
  });
  naveRoofGeo.translate(0, 0, CHAPEL_APSE_CENTER_Z);
  // Normalize UVs across roof pitch for crisp slate shingles
  const rPos = naveRoofGeo.attributes.position as THREE.BufferAttribute;
  const rUv = new Float32Array(rPos.count * 2);
  for (let i = 0; i < rPos.count; i++) {
    rUv[i * 2] = (rPos.getZ(i) + 10) * 0.14;
    rUv[i * 2 + 1] = (rPos.getY(i) - 28.4) * 0.16;
  }
  naveRoofGeo.setAttribute('uv', new THREE.BufferAttribute(rUv, 2));
  naveRoofGeo.computeVertexNormals();

  const naveRoofMesh = new THREE.Mesh(naveRoofGeo, mats.slateRoofMat);
  naveRoofMesh.castShadow = true;
  naveRoofMesh.receiveShadow = true;
  group.add(naveRoofMesh);

  // East 10-sided decagonal hipped slate Apse Cone aligned 1:1 with all 7 Apse lancet facets!
  const apseRoofCone = new THREE.Mesh(
    new THREE.ConeGeometry(APSE_CIRCUM_R + 0.40, 10.8, 10),
    mats.slateRoofMat
  );
  apseRoofCone.position.set(0, 33.8, CHAPEL_APSE_CENTER_Z);
  apseRoofCone.rotation.y = Math.PI / 10;
  apseRoofCone.castShadow = true;
  group.add(apseRoofCone);

  // Gilded fleur-de-lis roof ridge cresting running along entire ridge (Y = 39.2 m)
  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 27.2), mats.gildedGoldMat);
  ridgeBeam.position.set(0, 39.22, 4.5);
  group.add(ridgeBeam);

  for (let cz = -8.0; cz <= 16.5; cz += 4.2) {
    const crest = createVolumetricSculptureMesh(
      mats.gildedCrestMat,
      {
        width: 4.1,
        height: 1.45,
        depth: 0.14,
        cols: 42,
        rows: 32,
        frontRatio: 0.5,
        reliefStrength: 0.16,
        draperyBack: false,
        mirrorBackTexture: true,
      },
      sculptureCache
    );
    crest.position.set(0, 39.25, cz);
    crest.rotation.y = Math.PI / 2;
    group.add(crest);
  }

  // East Apse Crown Finial at Z = -9.0
  const apseFinial = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.2, 6), mats.gildedGoldMat);
  apseFinial.position.set(0, 40.1, CHAPEL_APSE_CENTER_Z);
  group.add(apseFinial);

  // 75-meter Lassus Flèche at crossing bay
  group.add(buildSainteChapelleFleche(mats, sculptureCache));

  // =========================================================================
  // 8. INTERIOR WARM POLYCHROME & STAINED GLASS POINT LIGHTS
  // =========================================================================
  // Lower Chapel lights (West, Center, East Altar)
  [
    [0, 5.2, 11.5],
    [0, 5.2, 1.5],
    [0, 4.8, -8.5],
    [TURRET_CENTER_X, 5.0, TURRET_CENTER_Z], // Spiral Staircase Turret light!
  ].forEach(([lx, ly, lz]) => {
    const pt = new THREE.PointLight(0xffcb84, 3.0, 26, 1.25);
    pt.position.set(lx, ly, lz);
    group.add(pt);
    interiorLights.push(pt);
  });

  // Upper Chapel jewel-box stained-glass & polychrome vault fill lights
  [
    [0, 17.5, 13.0],
    [0, 18.5, 4.0],
    [0, 18.5, -4.5],
    [0, 17.5, -10.5],
  ].forEach(([lx, ly, lz], idx) => {
    const tint = idx % 2 === 0 ? 0xaec8ff : 0xffcfa0;
    const pt = new THREE.PointLight(tint, 3.4, 34, 1.15);
    pt.position.set(lx, ly, lz);
    group.add(pt);
    interiorLights.push(pt);
  });

  // Dedicated warm spotlight illuminating the Grande Châsse on the Tribune des Reliques
  const relicSpotLight = new THREE.SpotLight(0xffe09c, 85, 22, Math.PI / 4, 0.5, 1.2);
  relicSpotLight.position.set(0, 19.5, -5.2);
  relicSpotLight.target.position.set(0, 13.0, -11.4);
  group.add(relicSpotLight);
  group.add(relicSpotLight.target);

  return {
    group,
    interiorLights,
    relicSpotLight,
    dispose: () => {
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry?.dispose();
        }
      });
      sculptureCache.dispose();
    },
  };
}
