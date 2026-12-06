import * as THREE from 'three';
import type { PantheonMaterialLibrary } from './textures';
import { createVolumetricSculptureMesh, Sculpture3DCache } from '../sculpted3D';

export interface PiazzaEnvironmentObjects {
  group: THREE.Group;
  waterJets: THREE.Mesh[];
  lampLights: THREE.PointLight[];
  dispose: () => void;
}

/**
 * Builds Piazza della Rotonda & Historic Center of Rome around the Pantheon:
 * - Authentic dark basalt Sampietrini cobblestone plaza
 * - Fontana del Pantheon (Giacomo della Porta, 1575) with Porta Santa marble basin, masks & dolphins
 * - Ancient Egyptian Red Granite Macuteo Obelisk of Ramses II with hieroglyphs & gilded Papal star/cross
 * - Historic Roman Baroque ochre & terracotta palazzi with green louvered persiane & coppi roofs
 * - Classical Roman street lanterns & travertine bollards (paracarri)
 */
export function buildPiazzaDellaRotonda(mats: PantheonMaterialLibrary): PiazzaEnvironmentObjects {
  const group = new THREE.Group();
  const waterJets: THREE.Mesh[] = [];
  const lampLights: THREE.PointLight[] = [];
  const sculptureCache = new Sculpture3DCache();

  // 1. Expansive Roman Sampietrini Basalt Cobblestone Ground Plane (y = -0.35 m)
  const plazaGeo = new THREE.PlaneGeometry(340, 340);
  const plaza = new THREE.Mesh(plazaGeo, mats.sampietriniMat);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(0, -0.35, 16);
  plaza.receiveShadow = true;
  group.add(plaza);

  // Subtle Travertine Drain Curbs framing Piazza della Rotonda
  const curbGeo = new THREE.BoxGeometry(0.45, 0.14, 72);
  [-26, 26].forEach((cx) => {
    const curb = new THREE.Mesh(curbGeo, mats.travertineMat);
    curb.position.set(cx, -0.31, 64);
    group.add(curb);
  });

  // =========================================================================
  // 2. FONTANA DEL PANTHEON (Giacomo della Porta 1575 · Filippo Barigioni 1711)
  //    & OBELISCO MACUTEO DI RAMSES II — Located on axis at (0, -0.35, 63.5)
  // =========================================================================
  const fountain = new THREE.Group();
  fountain.position.set(0, -0.35, 63.5);
  group.add(fountain);

  // 2a. Monumental 3-Step Mixtilinear Travertine Dais (authentic broad Roman plaza steps)
  for (let s = 0; s < 3; s++) {
    const stepRTop = 6.05 - s * 0.48;
    const stepRBot = 6.22 - s * 0.48;
    const step = new THREE.Mesh(
      new THREE.CylinderGeometry(stepRTop, stepRBot, 0.24, 32),
      mats.travertineMat
    );
    step.position.y = 0.12 + s * 0.24;
    step.receiveShadow = true;
    fountain.add(step);
  }

  // 8 Authentic Travertine Perimeter Bollards (Paracarri) encircling the fountain steps
  for (let b = 0; b < 8; b++) {
    const ba = (b / 8) * Math.PI * 2 + Math.PI / 8;
    const bollard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.23, 0.96, 12),
      mats.travertineMat
    );
    bollard.position.set(Math.sin(ba) * 6.55, 0.48, Math.cos(ba) * 6.55);
    bollard.castShadow = true;
    bollard.receiveShadow = true;
    fountain.add(bollard);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), mats.travertineMat);
    cap.position.set(Math.sin(ba) * 6.55, 0.98, Math.cos(ba) * 6.55);
    fountain.add(cap);
  }

  // 2b. Sculpted Porta Santa Pink-Veined Marble Basin (Vasca di Giacomo della Porta, 1575)
  // Authentic Baroque convex cyma-reversa bulging profile via LatheGeometry wrapped in photographic masks & dolphins!
  const basinOuterPts: THREE.Vector2[] = [
    new THREE.Vector2(4.42, 0.72), // Lower plinth foot
    new THREE.Vector2(4.36, 0.88), // Base torus step
    new THREE.Vector2(4.12, 1.02), // Concave lower scotia
    new THREE.Vector2(4.56, 1.42), // Convex sculpted belly (showcasing carved masks & dolphins!)
    new THREE.Vector2(4.62, 1.72), // Upper belly swell
    new THREE.Vector2(4.44, 1.92), // Neck beneath rolled lip
    new THREE.Vector2(4.68, 2.04), // Projecting Baroque rolled rim lip
    new THREE.Vector2(4.56, 2.16), // Top outer lip
  ];
  const basinOuterGeo = new THREE.LatheGeometry(basinOuterPts, 48);
  const basinOuter = new THREE.Mesh(basinOuterGeo, mats.fountainBasinMat);
  basinOuter.castShadow = true;
  basinOuter.receiveShadow = true;
  fountain.add(basinOuter);

  // Molded Porta Santa Top Rim & Concave Interior Basin Lining (visible through translucent water!)
  const basinRimTop = new THREE.Mesh(
    new THREE.RingGeometry(4.06, 4.62, 48),
    mats.fountainPortaSantaMat
  );
  basinRimTop.rotation.x = -Math.PI / 2;
  basinRimTop.position.y = 2.16;
  basinRimTop.receiveShadow = true;
  fountain.add(basinRimTop);

  const basinInnerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(4.08, 3.85, 1.05, 48, 1, true),
    mats.fountainPortaSantaMat
  );
  basinInnerWall.position.y = 1.64;
  fountain.add(basinInnerWall);

  // Submerged wet marble basin floor beneath the turquoise water
  const submergedFloor = new THREE.Mesh(
    new THREE.CircleGeometry(3.88, 36),
    mats.opusSectileFloorMat
  );
  submergedFloor.rotation.x = -Math.PI / 2;
  submergedFloor.position.y = 1.24;
  fountain.add(submergedFloor);

  // Sparkling translucent Roman turquoise water surface with animated ripple normal map
  const waterDisc = new THREE.Mesh(
    new THREE.CircleGeometry(4.06, 48),
    mats.fountainWaterMat
  );
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.y = 1.96;
  fountain.add(waterDisc);

  // 4 Sculpted Travertine Corner Bosses on the Basin Rim framing the 4 Baroque Dolphins & Masks
  for (let c = 0; c < 4; c++) {
    const ca = (c / 4) * Math.PI * 2 + Math.PI / 4;
    const boss = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.52, 1.48, 12),
      mats.travertineMat
    );
    boss.position.set(Math.sin(ca) * 4.46, 1.48, Math.cos(ca) * 4.46);
    boss.castShadow = true;
    fountain.add(boss);

    const finialScroll = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 10),
      mats.fountainPortaSantaMat
    );
    finialScroll.scale.set(1, 0.65, 1);
    finialScroll.position.set(Math.sin(ca) * 4.46, 2.28, Math.cos(ca) * 4.46);
    fountain.add(finialScroll);
  }

  // 2c. Craggy Sculpted Travertine Reef (Scogliera di Filippo Barigioni, 1711)
  // Multi-tiered organic carved limestone rockwork rising from the turquoise basin (y = 1.25 .. 3.48 m)
  const scoglieraCore = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 2.48, 2.15, 16),
    mats.fountainRockworkMat
  );
  scoglieraCore.position.y = 2.35;
  scoglieraCore.castShadow = true;
  scoglieraCore.receiveShadow = true;
  fountain.add(scoglieraCore);

  // Sculpted organic Baroque boulder outcroppings around the base of the scogliera
  const rockOffsets: Array<[number, number, number, number, number, number]> = [
    [1.45, 2.05, 0.35, 1.15, 0.82, 0.95],
    [-1.42, 2.12, -0.32, 1.12, 0.88, 0.92],
    [0.32, 2.08, 1.48, 0.98, 0.84, 1.15],
    [-0.35, 2.02, -1.45, 1.02, 0.78, 1.12],
    [1.18, 2.55, 1.18, 0.92, 0.74, 0.92],
    [-1.18, 2.60, 1.15, 0.88, 0.78, 0.88],
    [1.15, 2.58, -1.18, 0.90, 0.76, 0.90],
    [-1.16, 2.52, -1.16, 0.94, 0.72, 0.94],
  ];
  const boulderGeo = new THREE.DodecahedronGeometry(0.95, 1);
  rockOffsets.forEach(([rx, ry, rz, sx, sy, sz], idx) => {
    const boulder = new THREE.Mesh(boulderGeo, mats.fountainRockworkMat);
    boulder.position.set(rx, ry, rz);
    boulder.scale.set(sx, sy, sz);
    boulder.rotation.set(idx * 0.7, idx * 1.1, idx * 0.4);
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    fountain.add(boulder);
  });

  // 4 TRUE 3D Watertight Volumetric Baroque Grotesque Water-Spouting Masks (Mascheroni) + Shell Basins
  for (let m = 0; m < 4; m++) {
    const ma = (m / 4) * Math.PI * 2;
    const maskGroup = new THREE.Group();
    maskGroup.rotation.y = ma;
    fountain.add(maskGroup);

    // Full 3D bulging volumetric Baroque bearded mask with volute scrolls (solid marble relief from all angles!)
    const maskSculpture = createVolumetricSculptureMesh(
      mats.fountainMaskSculptureMat,
      {
        width: 1.92,
        height: 1.24,
        depth: 0.62,
        cols: 64,
        rows: 44,
        frontRatio: 0.68,
        reliefStrength: 0.28,
        draperyBack: false,
      },
      sculptureCache
    );
    maskSculpture.position.set(0, 2.26, 1.66);
    maskGroup.add(maskSculpture);

    // Carved semicircular fluted stone shell basin directly below each mask
    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.38, 0.32, 16, 1, false, -Math.PI / 2, Math.PI),
      mats.travertineMat
    );
    shell.position.set(0, 2.18, 2.04);
    shell.castShadow = true;
    maskGroup.add(shell);
  }

  // 4 TRUE 3D Watertight Full-In-The-Round Baroque Heraldic Dolphins (Delfini Barocchi) on the 4 diagonal corners
  for (let d = 0; d < 4; d++) {
    const da = (d / 4) * Math.PI * 2 + Math.PI / 4;
    const dolphinGroup = new THREE.Group();
    dolphinGroup.rotation.y = da;
    fountain.add(dolphinGroup);

    // Solid plump 3D sculpted marble dolphin arching radially outward with carved scales on both flanks
    const dolphin3D = createVolumetricSculptureMesh(
      mats.fountainDolphinSculptureMat,
      {
        width: 1.44,
        height: 1.5,
        depth: 0.58,
        cols: 56,
        rows: 56,
        frontRatio: 0.5,
        reliefStrength: 0.24,
        draperyBack: false,
        mirrorBackTexture: true,
      },
      sculptureCache
    );
    dolphin3D.position.set(0, 2.18, 1.9);
    // Snout in atlas faces +X: rotate -PI/2 around Y so snout points radially outward (+Z) toward the water jet
    dolphin3D.rotation.y = -Math.PI / 2;
    dolphinGroup.add(dolphin3D);
  }

  // 2d. Molded Baroque Obelisk Pedestal with Pope Clement XI Albani Coat of Arms (1711)
  // Stepped molded travertine plinth base (y = 3.32 .. 3.76 m)
  const pedBaseLow = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.28, 2.55), mats.travertineMat);
  pedBaseLow.position.y = 3.46;
  pedBaseLow.castShadow = true;
  pedBaseLow.receiveShadow = true;
  fountain.add(pedBaseLow);

  const pedBaseHigh = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.24, 2.22), mats.travertineMat);
  pedBaseHigh.position.y = 3.72;
  pedBaseHigh.castShadow = true;
  fountain.add(pedBaseHigh);

  // Central Pedestal Die (y = 3.84 .. 5.72 m) with 4 carved Papal Coat-of-Arms & CLEMENS XI plaques!
  const pedDie = new THREE.Mesh(new THREE.BoxGeometry(1.86, 1.88, 1.86), mats.travertineMat);
  pedDie.position.y = 4.78;
  pedDie.castShadow = true;
  pedDie.receiveShadow = true;
  fountain.add(pedDie);

  for (let p = 0; p < 4; p++) {
    const pa = (p / 4) * Math.PI * 2;
    const plaqueGroup = new THREE.Group();
    plaqueGroup.rotation.y = pa;
    fountain.add(plaqueGroup);

    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.32, 1.72),
      mats.fountainPapalPlaqueMat
    );
    plaque.position.set(0, 4.78, 0.945);
    plaqueGroup.add(plaque);

    // Molded travertine corner scroll pilasters framing each coat-of-arms face
    const corner = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.92, 0.28), mats.travertineMat);
    corner.position.set(0.92, 4.78, 0.92);
    plaqueGroup.add(corner);
  }

  // Projecting Baroque Pedestal Cornice Cap (y = 5.72 .. 6.18 m)
  const pedCorniceLow = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.22, 2.28), mats.travertineMat);
  pedCorniceLow.position.y = 5.83;
  pedCorniceLow.castShadow = true;
  fountain.add(pedCorniceLow);

  const pedCorniceTop = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.18, 2.44), mats.travertineMat);
  pedCorniceTop.position.y = 6.02;
  pedCorniceTop.castShadow = true;
  fountain.add(pedCorniceTop);

  const obeliskPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.24, 1.48),
    mats.fountainPortaSantaMat
  );
  obeliskPlinth.position.y = 6.22;
  fountain.add(obeliskPlinth);

  // 4 Gilded Bronze Corner Astragal / Lion-Claw Feet supporting the Egyptian Obelisk shaft
  [
    [-0.44, -0.44],
    [0.44, -0.44],
    [-0.44, 0.44],
    [0.44, 0.44],
  ].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.18, 8),
      mats.gildedBronzeMat
    );
    foot.position.set(fx, 6.40, fz);
    fountain.add(foot);
  });

  // 2e. Animated Multi-Tier Roman Water Jets & White Foam Splash Rings
  const jetMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6f8ff,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.72,
    clearcoat: 1.0,
  });
  const splashMat = new THREE.MeshBasicMaterial({
    color: 0xf0fbff,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });

  // 4 Primary arching water jets spouting directly from the mouths of the 4 cardinal Mascheroni
  for (let j = 0; j < 4; j++) {
    const a = (j / 4) * Math.PI * 2;
    const sinA = Math.sin(a);
    const cosA = Math.cos(a);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sinA * 1.78, 2.74, cosA * 1.78),
      new THREE.Vector3(sinA * 2.68, 3.04, cosA * 2.68),
      new THREE.Vector3(sinA * 3.38, 1.96, cosA * 3.38)
    );
    const jetMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.052, 8, false), jetMat);
    fountain.add(jetMesh);
    waterJets.push(jetMesh);

    // Concentric white foam splash ring where each water jet enters the basin
    const splash = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.42, 20), splashMat);
    splash.rotation.x = -Math.PI / 2;
    splash.position.set(sinA * 3.38, 1.985, cosA * 3.38);
    fountain.add(splash);
    waterJets.push(splash);
  }

  // 4 Secondary delicate water jets spouting from the 4 diagonal Baroque Dolphins
  for (let j = 0; j < 4; j++) {
    const a = (j / 4) * Math.PI * 2 + Math.PI / 4;
    const sinA = Math.sin(a);
    const cosA = Math.cos(a);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sinA * 2.02, 2.48, cosA * 2.02),
      new THREE.Vector3(sinA * 2.72, 2.76, cosA * 2.72),
      new THREE.Vector3(sinA * 3.22, 1.96, cosA * 3.22)
    );
    const jetMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.036, 6, false), jetMat);
    fountain.add(jetMesh);
    waterJets.push(jetMesh);
  }

  // 2f. ANCIENT EGYPTIAN RED ASWAN GRANITE OBELISK OF RAMSES II (Obelisco Macuteo — 6.34 m!)
  // Built as 4 crisp trapezoidal hieroglyphic faces with 1:1 UVs (zero seam distortion!)
  const obBaseHalf = 0.52;
  const obTopHalf = 0.33;
  const obShaftH = 5.92;
  const obBaseY = 6.46;

  // Solid granite tapered core
  const obeliskCore = new THREE.Mesh(
    new THREE.CylinderGeometry(obTopHalf * Math.SQRT2, obBaseHalf * Math.SQRT2, obShaftH, 4, 1, false),
    mats.obeliskGraniteMat
  );
  obeliskCore.rotation.y = Math.PI / 4;
  obeliskCore.position.y = obBaseY + obShaftH * 0.5;
  obeliskCore.castShadow = true;
  obeliskCore.receiveShadow = true;
  fountain.add(obeliskCore);

  // Explicit 1:1 UV-mapped trapezoidal granite face plates on all 4 sides for razor-sharp legible hieroglyphs
  const obSlopeAngle = Math.atan2(obBaseHalf - obTopHalf, obShaftH);
  const obFaceMidR = (obBaseHalf + obTopHalf) * 0.5 + 0.008;
  const obFaceGeo = new THREE.PlaneGeometry(1, obShaftH, 1, 1);
  const posAttr = obFaceGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const py = posAttr.getY(i);
    const halfW = py > 0 ? obTopHalf : obBaseHalf;
    posAttr.setX(i, Math.sign(posAttr.getX(i)) * halfW);
  }
  posAttr.needsUpdate = true;
  obFaceGeo.computeVertexNormals();

  for (let f = 0; f < 4; f++) {
    const fa = (f / 4) * Math.PI * 2;
    const faceHolder = new THREE.Group();
    faceHolder.rotation.y = fa;
    fountain.add(faceHolder);

    const face = new THREE.Mesh(obFaceGeo, mats.obeliskGraniteMat);
    face.position.set(0, obBaseY + obShaftH * 0.5, obFaceMidR);
    face.rotation.x = -obSlopeAngle;
    faceHolder.add(face);
  }

  // Tapered Red Granite Pyramidion Apex (y = 12.38 .. 13.02 m)
  const pyramidion = new THREE.Mesh(
    new THREE.ConeGeometry(obTopHalf * Math.SQRT2, 0.68, 4),
    mats.obeliskGraniteMat
  );
  pyramidion.rotation.y = Math.PI / 4;
  pyramidion.position.y = obBaseY + obShaftH + 0.34;
  pyramidion.castShadow = true;
  fountain.add(pyramidion);

  // 2g. TRUE 3D Sculpted Gilded Bronze 8-Pointed Papal Albani Star & Baroque Cross Finial (y = 13.02 .. 14.55 m)
  const finialOrb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), mats.gildedBronzeMat);
  finialOrb.position.y = 13.08;
  fountain.add(finialOrb);

  const starFinial3D = createVolumetricSculptureMesh(
    mats.fountainStarCrossMat,
    {
      width: 0.9,
      height: 1.56,
      depth: 0.24,
      cols: 44,
      rows: 68,
      frontRatio: 0.5,
      reliefStrength: 0.28,
      draperyBack: false,
      mirrorBackTexture: true,
    },
    sculptureCache
  );
  starFinial3D.position.y = 13.08;
  fountain.add(starFinial3D);

  // =========================================================================
  // 3. HISTORIC ROMAN BAROQUE PALAZZI FRAMING PIAZZA DELLA ROTONDA
  // =========================================================================
  interface PalazzoSpec {
    x: number;
    z: number;
    w: number;
    h: number;
    d: number;
    rotY: number;
    warm?: boolean;
  }

  const palazzi: PalazzoSpec[] = [
    // West flank of Piazza della Rotonda
    { x: -43, z: 54, w: 26, h: 19.5, d: 14, rotY: Math.PI / 2 },
    { x: -43, z: 81, w: 26, h: 21.0, d: 14, rotY: Math.PI / 2, warm: true },
    { x: -46, z: 18, w: 28, h: 18.0, d: 14, rotY: Math.PI / 2, warm: true },
    { x: -46, z: -12, w: 28, h: 19.0, d: 14, rotY: Math.PI / 2 },
    // East flank of Piazza della Rotonda
    { x: 43, z: 54, w: 26, h: 20.5, d: 14, rotY: -Math.PI / 2, warm: true },
    { x: 43, z: 81, w: 26, h: 19.0, d: 14, rotY: -Math.PI / 2 },
    { x: 46, z: 18, w: 28, h: 18.5, d: 14, rotY: -Math.PI / 2 },
    { x: 46, z: -12, w: 28, h: 19.5, d: 14, rotY: -Math.PI / 2, warm: true },
    // North backdrop closing Piazza della Rotonda (with Via del Pantheon opening in the middle)
    { x: -21, z: 102, w: 28, h: 20.0, d: 14, rotY: Math.PI, warm: true },
    { x: 21, z: 102, w: 28, h: 21.5, d: 14, rotY: Math.PI },
    // South backdrop behind the Pantheon (Piazza della Minerva / Basilica di Santa Maria sopra Minerva side)
    { x: -24, z: -56, w: 32, h: 19.5, d: 14, rotY: 0 },
    { x: 24, z: -56, w: 32, h: 20.5, d: 14, rotY: 0, warm: true },
  ];

  function createHippedRoofGeometry(w: number, d: number, h: number): THREE.BufferGeometry {
    const hw = w * 0.5;
    const hd = d * 0.5;
    const ridgeHalf = Math.max(0.5, hw - hd * 0.65);

    const positions: number[] = [];
    const uvs: number[] = [];

    const addTri = (
      ax: number, ay: number, az: number,
      bx: number, by: number, bz: number,
      cx: number, cy: number, cz: number,
      uScale: number, vScale: number
    ) => {
      positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
      uvs.push(0, 0, uScale, 0, uScale * 0.5, vScale);
    };

    const addQuad = (
      ax: number, ay: number, az: number,
      bx: number, by: number, bz: number,
      cx: number, cy: number, cz: number,
      dx: number, dy: number, dz: number,
      u1: number, u2: number, vScale: number
    ) => {
      positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
      uvs.push(0, 0, u1, 0, (u1 + u2) * 0.5, vScale);
      positions.push(ax, ay, az, cx, cy, cz, dx, dy, dz);
      uvs.push(0, 0, (u1 + u2) * 0.5, vScale, (u1 - u2) * 0.5, vScale);
    };

    // Front (+Z) trapezoid slope
    addQuad(-hw, 0, hd, hw, 0, hd, ridgeHalf, h, 0, -ridgeHalf, h, 0, w / 6, (ridgeHalf * 2) / 6, h / 3);
    // Back (-Z) trapezoid slope
    addQuad(hw, 0, -hd, -hw, 0, -hd, -ridgeHalf, h, 0, ridgeHalf, h, 0, w / 6, (ridgeHalf * 2) / 6, h / 3);
    // West (-X) hipped triangle
    addTri(-hw, 0, -hd, -hw, 0, hd, -ridgeHalf, h, 0, d / 6, h / 3);
    // East (+X) hipped triangle
    addTri(hw, 0, hd, hw, 0, -hd, ridgeHalf, h, 0, d / 6, h / 3);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  }

  palazzi.forEach((p) => {
    const pg = new THREE.Group();
    pg.position.set(p.x, -0.35, p.z);
    pg.rotation.y = p.rotY;

    const facadeMat = p.warm ? mats.romanPalazzoWarmMat : mats.romanPalazzoMat;
    const body = new THREE.Mesh(new THREE.BoxGeometry(p.w, p.h, p.d), facadeMat);
    body.position.y = p.h * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    pg.add(body);

    // Projecting Roman travertine eaves cornice
    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(p.w + 0.8, 0.75, p.d + 0.8),
      mats.travertineMat
    );
    cornice.position.y = p.h + 0.25;
    pg.add(cornice);

    // Axis-aligned Hipped Roman Terracotta Barrel-Tile Roof (Coppi Romani)
    const roof = new THREE.Mesh(
      createHippedRoofGeometry(p.w + 0.6, p.d + 0.6, 3.6),
      mats.romanRoofTilesMat
    );
    roof.position.y = p.h + 0.62;
    roof.castShadow = true;
    roof.receiveShadow = true;
    pg.add(roof);

    group.add(pg);
  });

  // =========================================================================
  // 4. ROMAN STREET LANTERNS & TRAVERTINE BOLLARDS (PARACARRI)
  // =========================================================================
  const lampPositions: Array<[number, number]> = [
    [-22, 50],
    [22, 50],
    [-22, 74],
    [22, 74],
    [-28, 34],
    [28, 34],
  ];
  const poleGeo = new THREE.CylinderGeometry(0.08, 0.14, 4.8, 8);
  const globeGeo = new THREE.SphereGeometry(0.28, 10, 8);

  lampPositions.forEach(([lx, lz], idx) => {
    const pole = new THREE.Mesh(poleGeo, mats.antiqueBronzeMat);
    pole.position.set(lx, 2.05, lz);
    pole.castShadow = true;
    group.add(pole);

    const globe = new THREE.Mesh(globeGeo, mats.lampGlowMat);
    globe.position.set(lx, 4.65, lz);
    group.add(globe);

    if (idx < 4) {
      const l = new THREE.PointLight(0xffbe68, 0.2, 24, 1.6);
      l.position.set(lx, 4.8, lz);
      group.add(l);
      lampLights.push(l);
    }
  });

  // Classical Roman stone bollards (paracarri) guarding the Pantheon pronaos perimeter
  const bollardGeo = new THREE.CylinderGeometry(0.2, 0.26, 0.92, 10);
  for (let bx = -18; bx <= 18; bx += 4.5) {
    const bollard = new THREE.Mesh(bollardGeo, mats.travertineMat);
    bollard.position.set(bx, 0.1, 49.5);
    bollard.castShadow = true;
    group.add(bollard);
  }

  return {
    group,
    waterJets,
    lampLights,
    dispose: () => {
      sculptureCache.dispose();
      jetMat.dispose();
      splashMat.dispose();
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
    },
  };
}
