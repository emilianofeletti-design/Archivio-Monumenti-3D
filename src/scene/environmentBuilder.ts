import * as THREE from 'three';
import type { MaterialLibrary } from './textures';

export interface EnvironmentObjects {
  group: THREE.Group;
  lampGlowMat: THREE.MeshStandardMaterial;
  waterMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Realistic multi-branch Parisian Plane / Chestnut Tree built with furrowed bark limbs
 * and layered alpha-tested botanical leaf sprig clusters (no geometric sphere/icosahedron blobs).
 */
function createRealisticTree(
  x: number,
  z: number,
  scale: number,
  seed: number,
  mats: MaterialLibrary,
  innerCanopyMat: THREE.Material
): THREE.Group {
  const tree = new THREE.Group();
  tree.position.set(x, -0.06, z);

  // Flared root buttresses anchored cleanly into soil/paving
  const rootFlare = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.62, 1.0, 7), mats.barkMat);
  rootFlare.position.y = 0.5;
  rootFlare.castShadow = true;
  rootFlare.receiveShadow = true;
  tree.add(rootFlare);

  // Slightly leaning tapered main trunk
  const leanX = (seededRand(seed * 3.1) - 0.5) * 0.12;
  const leanZ = (seededRand(seed * 4.7) - 0.5) * 0.12;
  const trunkH = 3.9 + seededRand(seed * 2.3) * 0.7;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, trunkH, 7), mats.barkMat);
  trunk.position.set(leanX * trunkH * 0.35, 0.8 + trunkH / 2, leanZ * trunkH * 0.35);
  trunk.rotation.set(leanZ * 0.45, 0, -leanX * 0.45);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  const forkY = 0.8 + trunkH * 0.84;
  const forkX = leanX * trunkH * 0.65;
  const forkZ = leanZ * trunkH * 0.65;

  // Shared leaf-card plane geometry for layered organic foliage tufts
  const leafCardGeo = new THREE.PlaneGeometry(2.45, 2.45);

  const addLeafTuft = (
    cx: number,
    cy: number,
    cz: number,
    tuftScale: number,
    localSeed: number
  ) => {
    const tuft = new THREE.Group();
    tuft.position.set(cx, cy, cz);
    const matIdx = Math.floor(seededRand(localSeed) * mats.leafMats.length);
    const leafMat = mats.leafMats[matIdx];

    // 3 intersecting angled botanical sprig cards per branch tip create full 3D organic leaf volume
    for (let k = 0; k < 3; k++) {
      const card = new THREE.Mesh(leafCardGeo, leafMat);
      card.rotation.set(
        (seededRand(localSeed + k * 7.1) - 0.5) * 0.85,
        (k * Math.PI) / 3 + seededRand(localSeed + k * 3.3) * 0.5,
        (seededRand(localSeed + k * 5.9) - 0.5) * 0.65
      );
      const s = tuftScale * (0.85 + seededRand(localSeed + k * 9.2) * 0.35);
      card.scale.setScalar(s);
      card.castShadow = true;
      card.receiveShadow = true;
      tuft.add(card);
    }
    tree.add(tuft);
  };

  // Subtle shaded inner foliage core deep inside the branch fork (prevents seeing empty gaps at center)
  const core = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 1), innerCanopyMat);
  core.position.set(forkX, forkY + 1.85, forkZ);
  core.scale.set(1.15, 0.85, 1.15);
  core.castShadow = true;
  tree.add(core);

  // 5 primary ascending limbs + secondary twigs + clustered botanical leaf sprigs
  const branchCount = 5;
  for (let b = 0; b < branchCount; b++) {
    const angle = (b / branchCount) * Math.PI * 2 + seededRand(seed * 11 + b) * 0.55;
    const tilt = 0.42 + seededRand(seed * 17 + b) * 0.36;
    const bLen = 2.6 + seededRand(seed * 23 + b) * 1.1;

    const branchGroup = new THREE.Group();
    branchGroup.position.set(forkX, forkY - 0.25 + (b % 2) * 0.35, forkZ);
    branchGroup.rotation.y = angle;
    branchGroup.rotation.z = -tilt;

    const limb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.16, bLen, 6),
      mats.barkMat
    );
    limb.position.y = bLen / 2;
    limb.castShadow = true;
    branchGroup.add(limb);

    // Secondary forked sub-branch
    const subLen = bLen * 0.58;
    const subLimb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.08, subLen, 5),
      mats.barkMat
    );
    subLimb.position.set(0.32, bLen * 0.68, 0.16);
    subLimb.rotation.set(0.32, 0, -0.58);
    branchGroup.add(subLimb);

    tree.add(branchGroup);

    // Compute world-relative tip of primary limb for organic foliage tufts
    const tipX = forkX + Math.sin(tilt) * Math.cos(angle) * bLen;
    const tipY = forkY - 0.25 + (b % 2) * 0.35 + Math.cos(tilt) * bLen;
    const tipZ = forkZ - Math.sin(tilt) * Math.sin(angle) * bLen;

    addLeafTuft(tipX, tipY, tipZ, 1.18, seed * 31 + b * 7);
    addLeafTuft(
      tipX * 0.68 + forkX * 0.32,
      tipY + 0.55,
      tipZ * 0.68 + forkZ * 0.32,
      1.05,
      seed * 41 + b * 13
    );
  }

  // Crown apex leader branch & top foliage sprigs
  const apexLimb = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.14, 2.3, 6), mats.barkMat);
  apexLimb.position.set(forkX, forkY + 1.1, forkZ);
  tree.add(apexLimb);
  addLeafTuft(forkX, forkY + 2.85, forkZ, 1.32, seed * 73);
  addLeafTuft(forkX + 0.6, forkY + 2.35, forkZ - 0.45, 1.08, seed * 89);

  tree.scale.setScalar(scale);
  return tree;
}

/**
 * Iconic Parisian Riverside Weeping Willow (Saule Pleureur) along the eastern tip of Île de la Cité
 */
function createWeepingWillow(
  x: number,
  z: number,
  scale: number,
  seed: number,
  mats: MaterialLibrary
): THREE.Group {
  const willow = new THREE.Group();
  willow.position.set(x, -0.08, z);

  // Gnarled leaning willow trunk
  const root = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 1.1, 7), mats.barkMat);
  root.position.y = 0.55;
  root.castShadow = true;
  willow.add(root);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.46, 3.6, 7), mats.barkMat);
  trunk.position.set(0.25, 2.55, 0.12);
  trunk.rotation.z = -0.14;
  trunk.castShadow = true;
  willow.add(trunk);

  const frondGeo = new THREE.PlaneGeometry(2.2, 4.8);

  // Arching boughs with cascading curtains of weeping willow fronds
  const boughCount = 7;
  for (let i = 0; i < boughCount; i++) {
    const a = (i / boughCount) * Math.PI * 2 + seededRand(seed + i * 5) * 0.35;
    const r = 1.9 + seededRand(seed + i * 9) * 1.1;
    const bY = 4.35 + seededRand(seed + i * 11) * 0.85;

    const bough = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, r * 1.15, 5), mats.barkMat);
    bough.position.set(0.25 + Math.cos(a) * r * 0.45, bY, 0.12 + Math.sin(a) * r * 0.45);
    bough.rotation.y = -a;
    bough.rotation.z = -0.92;
    bough.castShadow = true;
    willow.add(bough);

    // 2 crossed vertical drooping willow frond curtains per bough
    const fx = 0.25 + Math.cos(a) * r;
    const fz = 0.12 + Math.sin(a) * r;
    for (let k = 0; k < 2; k++) {
      const frond = new THREE.Mesh(frondGeo, mats.willowMat);
      frond.position.set(fx, bY - 1.55, fz);
      frond.rotation.y = a + k * (Math.PI / 2) + 0.25;
      frond.castShadow = true;
      willow.add(frond);
    }
  }

  // Crown canopy sprigs at top of willow
  for (let k = 0; k < 3; k++) {
    const topFrond = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.4), mats.willowMat);
    topFrond.position.set(0.25, 5.1, 0.12);
    topFrond.rotation.set(0.22, (k * Math.PI) / 3, 0.12);
    willow.add(topFrond);
  }

  willow.scale.setScalar(scale);
  return willow;
}

/**
 * Classic Parisian Wooden-Slat Park Bench (Banc Davioud)
 */
function createParisianBench(
  x: number,
  y: number,
  z: number,
  rotY: number,
  woodMat: THREE.Material,
  ironMat: THREE.Material
): THREE.Group {
  const b = new THREE.Group();
  b.position.set(x, y, z);
  b.rotation.y = rotY;

  // Cast-iron legs grounded cleanly to y = 0
  [-0.85, 0.85].forEach((lx) => {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.08), ironMat);
    legF.position.set(lx, 0.23, 0.22);
    b.add(legF);
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), ironMat);
    legB.position.set(lx, 0.43, -0.22);
    b.add(legB);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.52), ironMat);
    arm.position.set(lx, 0.45, 0);
    b.add(arm);
  });

  // Wooden seat & backrest slats
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.07, 0.46), woodMat);
  seat.position.set(0, 0.48, 0.02);
  seat.castShadow = true;
  b.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.34, 0.06), woodMat);
  back.position.set(0, 0.78, -0.2);
  back.rotation.x = -0.14;
  back.castShadow = true;
  b.add(back);

  return b;
}

/**
 * Neo-Gothic Fontaine de la Vierge centerpiece in Square Jean-XXIII
 */
function createFontaineDeLaVierge(
  x: number,
  z: number,
  mats: MaterialLibrary,
  waterMat: THREE.Material
): THREE.Group {
  const f = new THREE.Group();
  f.position.set(x, 0.14, z);

  // Stepped octagonal stone basin grounded firmly on the gravel plaza
  const step = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.45, 0.24, 8), mats.stoneDetailMat);
  step.position.y = 0.12;
  step.receiveShadow = true;
  f.add(step);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.6, 0.78, 8), mats.stoneMat);
  rim.position.y = 0.56;
  rim.castShadow = true;
  rim.receiveShadow = true;
  f.add(rim);

  const pool = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.05, 0.12, 8), waterMat);
  pool.position.y = 0.88;
  f.add(pool);

  // Central carved pedestal & Gothic canopy spirelet
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.82, 2.6, 6), mats.stoneDetailMat);
  core.position.y = 1.9;
  core.castShadow = true;
  f.add(core);

  const upperBasin = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 0.65, 0.55, 8),
    mats.stoneDetailMat
  );
  upperBasin.position.y = 3.1;
  f.add(upperBasin);

  // 3 slender Gothic colonnettes holding the pinnacle canopy
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.1, 2.35, 6),
      mats.stoneDetailMat
    );
    col.position.set(Math.cos(a) * 0.72, 4.45, Math.sin(a) * 0.72);
    f.add(col);
  }

  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.05, 3.6, 6), mats.stoneDetailMat);
  spire.position.y = 7.35;
  spire.castShadow = true;
  f.add(spire);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), mats.goldMat);
  finial.position.y = 9.25;
  f.add(finial);

  return f;
}

/**
 * Arched Masonry Parisian Bridge spanning cleanly quay-to-quay with grounded river piers
 */
function createArchedStoneBridge(
  spanLength: number,
  width: number,
  archCount: number,
  mats: MaterialLibrary,
  ironMat: THREE.Material,
  lampGlowMat: THREE.Material
): THREE.Group {
  const bGroup = new THREE.Group();
  const deckTopY = 0.05;
  const bottomY = -4.2;

  // Extruded masonry bridge spandrel profile with real semicircular stone arches
  const shape = new THREE.Shape();
  shape.moveTo(-spanLength / 2, bottomY);
  shape.lineTo(-spanLength / 2, deckTopY);
  shape.lineTo(spanLength / 2, deckTopY);
  shape.lineTo(spanLength / 2, bottomY);

  const pierW = 3.2;
  const usable = spanLength - pierW * (archCount + 1);
  const archSpan = usable / archCount;
  const archR = Math.min(archSpan / 2, 3.0);
  const archSpringY = -3.35;

  // Trace arch cutouts right-to-left along the bottom profile
  for (let i = archCount - 1; i >= 0; i--) {
    const cx = -spanLength / 2 + pierW + i * (archSpan + pierW) + archSpan / 2;
    shape.lineTo(cx + archSpan / 2, bottomY);
    shape.lineTo(cx + archSpan / 2, archSpringY);
    shape.absellipse(cx, archSpringY, archSpan / 2, archR, 0, Math.PI, false, 0);
    shape.lineTo(cx - archSpan / 2, bottomY);
  }
  shape.closePath();

  const bridgeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: false,
    curveSegments: 16,
  });
  bridgeGeo.translate(0, 0, -width / 2);
  const bridgeUv = bridgeGeo.attributes.uv;
  if (bridgeUv) {
    for (let i = 0; i < bridgeUv.count; i++) {
      bridgeUv.setXY(i, bridgeUv.getX(i) * 0.065, bridgeUv.getY(i) * 0.065);
    }
    bridgeUv.needsUpdate = true;
  }
  const bridgeBody = new THREE.Mesh(bridgeGeo, mats.stoneDetailMat);
  bridgeBody.castShadow = true;
  bridgeBody.receiveShadow = true;
  bGroup.add(bridgeBody);

  // Paved roadway top surface
  const roadway = new THREE.Mesh(
    new THREE.BoxGeometry(spanLength + 2.0, 0.2, width - 1.2),
    mats.parvisMat
  );
  roadway.position.y = deckTopY + 0.06;
  roadway.receiveShadow = true;
  bGroup.add(roadway);

  // Molded stone parapets along both sides of the bridge
  [-width / 2 + 0.38, width / 2 - 0.38].forEach((pz) => {
    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(spanLength + 1.4, 1.08, 0.72),
      mats.stoneMat
    );
    parapet.position.set(0, deckTopY + 0.56, pz);
    parapet.castShadow = true;
    parapet.receiveShadow = true;
    bGroup.add(parapet);

    // Bridge-mounted cast-iron lampposts at pier midpoints
    for (let i = 1; i < archCount; i++) {
      const lx = -spanLength / 2 + pierW / 2 + i * (archSpan + pierW);
      const lamp = createParisianLamp(lx, pz, ironMat, lampGlowMat, deckTopY + 1.05, 0.78);
      bGroup.add(lamp);
    }
  });

  // Cutwater stone pier noses projecting slightly beyond bridge faces
  for (let i = 1; i < archCount; i++) {
    const px = -spanLength / 2 + pierW / 2 + i * (archSpan + pierW);
    const nose = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.85, 4.4, 6),
      mats.stoneDetailMat
    );
    nose.position.set(px, -2.0, 0);
    nose.scale.set(0.85, 1, (width + 2.4) / 3.4);
    bGroup.add(nose);
  }

  return bGroup;
}

function createParisianLamp(
  x: number,
  z: number,
  ironMat: THREE.Material,
  glowMat: THREE.Material,
  baseY = 0,
  scale = 1.0
): THREE.Group {
  const lamp = new THREE.Group();
  lamp.position.set(x, baseY, z);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.9, 8), ironMat);
  base.position.y = 0.45;
  lamp.add(base);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 4.1, 8), ironMat);
  post.position.y = 2.9;
  post.castShadow = true;
  lamp.add(post);

  const lanternFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.55, 6), glowMat);
  lanternFrame.position.y = 5.15;
  lamp.add(lanternFrame);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.35, 6), ironMat);
  cap.position.y = 5.58;
  lamp.add(cap);

  lamp.scale.setScalar(scale);
  return lamp;
}

export function buildParisEnvironment(mats: MaterialLibrary): EnvironmentObjects {
  const group = new THREE.Group();
  group.name = 'ParisEnvironment';

  const localMats: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };

  // Deep riverbed beneath the Seine
  const groundMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b4445,
      roughness: 0.96,
      metalness: 0.0,
    })
  );
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(960, 960), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -3.9;
  group.add(ground);

  // Shared nature/park accent materials
  const innerCanopyMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x264424,
      roughness: 0.92,
      metalness: 0.0,
    })
  );
  const soilMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3d2e22,
      roughness: 0.96,
    })
  );
  const flowerMats = [
    track(new THREE.MeshStandardMaterial({ color: 0xc95f76, roughness: 0.8 })),
    track(new THREE.MeshStandardMaterial({ color: 0x9b7cc4, roughness: 0.8 })),
    track(new THREE.MeshStandardMaterial({ color: 0xe2c76b, roughness: 0.8 })),
    track(new THREE.MeshStandardMaterial({ color: 0xebe4d8, roughness: 0.8 })),
  ];
  const benchWoodMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x5c4129,
      roughness: 0.84,
    })
  );
  const ironMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1d2624,
      roughness: 0.45,
      metalness: 0.72,
    })
  );
  const lampGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff0cc,
      emissive: 0xffb85c,
      emissiveIntensity: 0.4,
      roughness: 0.25,
    })
  );

  // 1. Île de la Cité Island Slab, Stone Embankment Walls & Quay Parapets (x: -56..52, z: -135..161)
  const island = new THREE.Mesh(new THREE.BoxGeometry(108, 4.0, 296), mats.parvisMat);
  island.position.set(-2, -2.01, 13);
  island.receiveShadow = true;
  group.add(island);

  const quayEdge = new THREE.Mesh(new THREE.BoxGeometry(110.2, 0.58, 298.2), mats.stoneDetailMat);
  quayEdge.position.set(-2, -0.32, 13);
  quayEdge.receiveShadow = true;
  group.add(quayEdge);

  // Low riverside stone parapet walls along the Île de la Cité quays
  const eastParapet = new THREE.Mesh(new THREE.BoxGeometry(108, 0.82, 0.65), mats.stoneDetailMat);
  eastParapet.position.set(-2, 0.4, -135.2);
  eastParapet.castShadow = true;
  group.add(eastParapet);

  // Point Zéro des Routes de France — High-Fidelity Photographic Cast-Bronze Compass Star & Octagonal Limestone Slab
  const ptZeroSlab = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 2.35), mats.pointZeroMat);
  ptZeroSlab.rotation.x = -Math.PI / 2;
  ptZeroSlab.position.set(0, 0.045, 96);
  ptZeroSlab.receiveShadow = true;
  group.add(ptZeroSlab);

  // 2. Normal-mapped Rippling Seine River surrounding Île de la Cité
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x245168,
      normalMap: mats.waterNormalTex,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.14,
      metalness: 0.68,
    })
  );

  const seinePlane = new THREE.Mesh(new THREE.PlaneGeometry(540, 860), waterMat);
  seinePlane.rotation.x = -Math.PI / 2;
  seinePlane.position.set(0, -2.5, 0);
  group.add(seinePlane);

  // 3. Solid Grounded Left Bank (Rive Gauche, x = 124..284) & Right Bank (Rive Droite, x = -288..-128)
  const buildBankEmbankment = (centerX: number, innerEdgeX: number, dirToRiver: number) => {
    // Solid stone landmass rising from riverbed (-3.9) up to street boulevard level (0.0)
    const bank = new THREE.Mesh(new THREE.BoxGeometry(160, 4.0, 760), mats.parvisMat);
    bank.position.set(centerX, -2.01, 0);
    bank.receiveShadow = true;
    group.add(bank);

    // Dressed stone embankment retaining wall facing the Seine
    const quayWall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4.3, 760), mats.stoneDetailMat);
    quayWall.position.set(innerEdgeX - dirToRiver * 0.6, -2.1, 0);
    quayWall.receiveShadow = true;
    group.add(quayWall);

    // Stone riverside parapet wall along the boulevard quay
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.92, 760), mats.stoneMat);
    parapet.position.set(innerEdgeX + dirToRiver * 0.15, 0.45, 0);
    parapet.castShadow = true;
    parapet.receiveShadow = true;
    group.add(parapet);

    // Boulevard plane trees & Parisian lamps lining the embankment promenade
    for (let z = -150; z <= 150; z += 36) {
      if (Math.abs(z + 56) < 15 || Math.abs(z - 68) < 15 || Math.abs(z - 8) < 15) continue;
      const treeX = innerEdgeX - dirToRiver * 9.5;
      group.add(
        createRealisticTree(
          treeX,
          z,
          0.95 + seededRand(Math.abs(z) + centerX) * 0.25,
          Math.abs(z * 0.37) + (dirToRiver > 0 ? 100 : 200),
          mats,
          innerCanopyMat
        )
      );
      group.add(createParisianLamp(innerEdgeX - dirToRiver * 2.5, z + 10, ironMat, lampGlowMat));
    }
  };

  // Rive Gauche (South Bank, +X) & Rive Droite (North Bank, -X)
  buildBankEmbankment(204, 124, -1);
  buildBankEmbankment(-208, -128, 1);

  // 4. Square Jean-XXIII Gardens east of the Apse (Textured Turf, Gravel Paths, Hedges, Flowers, Fountain & Benches)
  // Raised stone lawn curb & lush textured grass meadow
  const parkCurb = new THREE.Mesh(new THREE.BoxGeometry(78.6, 0.24, 66.6), mats.stoneDetailMat);
  parkCurb.position.set(-2, 0.04, -99);
  parkCurb.receiveShadow = true;
  group.add(parkCurb);

  const parkTurf = new THREE.Mesh(new THREE.BoxGeometry(77.4, 0.22, 65.4), mats.grassMat);
  parkTurf.position.set(-2, 0.07, -99);
  parkTurf.receiveShadow = true;
  group.add(parkTurf);

  // Stabilized Parisian gravel cross-paths (4 strictly non-overlapping arms + central plaza at y = 0.22)
  const walkY = 0.22;
  const plazaR = 9.6;

  const fountainPlaza = new THREE.Mesh(new THREE.CircleGeometry(plazaR, 32), mats.gravelMat);
  fountainPlaza.rotation.x = -Math.PI / 2;
  fountainPlaza.position.set(-2, walkY, -99);
  fountainPlaza.receiveShadow = true;
  group.add(fountainPlaza);

  const armZLen = 33.1 - plazaR;
  [-1, 1].forEach((dir) => {
    const armZ = new THREE.Mesh(new THREE.PlaneGeometry(6.2, armZLen), mats.gravelMat);
    armZ.rotation.x = -Math.PI / 2;
    armZ.position.set(-2, walkY, -99 + dir * (plazaR + armZLen / 2));
    armZ.receiveShadow = true;
    group.add(armZ);
  });

  const armXLen = 39.1 - plazaR;
  [-1, 1].forEach((dir) => {
    const armX = new THREE.Mesh(new THREE.PlaneGeometry(armXLen, 5.4), mats.gravelMat);
    armX.rotation.x = -Math.PI / 2;
    armX.position.set(-2 + dir * (plazaR + armXLen / 2), walkY, -99);
    armX.receiveShadow = true;
    group.add(armX);
  });

  // Neo-Gothic Fontaine de la Vierge centerpiece
  group.add(createFontaineDeLaVierge(-2, -99, mats, waterMat));

  // Trimmed boxwood hedges & colorful flowerbeds framing the 4 lawn quadrants
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].forEach(([qx, qz], qIdx) => {
    const cx = -2 + qx * 20.5;
    const cz = -99 + qz * 16.5;

    // Low trimmed boxwood border hedges along the gravel walkways
    const hedgeAlongZ = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, 23.0), mats.hedgeMat);
    hedgeAlongZ.position.set(-2 + qx * 4.2, 0.54, cz);
    hedgeAlongZ.castShadow = true;
    hedgeAlongZ.receiveShadow = true;
    group.add(hedgeAlongZ);

    const hedgeAlongX = new THREE.Mesh(new THREE.BoxGeometry(28.0, 0.82, 0.95), mats.hedgeMat);
    hedgeAlongX.position.set(cx, 0.54, -99 + qz * 3.8);
    hedgeAlongX.castShadow = true;
    hedgeAlongX.receiveShadow = true;
    group.add(hedgeAlongX);

    // Sculpted flowerbed ellipse with rose/lavender/gold blossom clusters
    const bedX = -2 + qx * 13.5;
    const bedZ = -99 + qz * 11.2;
    const soilBed = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.65, 0.16, 14), soilMat);
    soilBed.position.set(bedX, 0.22, bedZ);
    group.add(soilBed);

    for (let f = 0; f < 14; f++) {
      const fa = (f / 14) * Math.PI * 2 + qIdx;
      const fr = 0.7 + seededRand(qIdx * 30 + f) * 2.2;
      const bloom = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.32 + seededRand(f * 13 + qIdx) * 0.22, 0),
        flowerMats[(f + qIdx) % flowerMats.length]
      );
      bloom.position.set(
        bedX + Math.cos(fa) * fr,
        0.44 + seededRand(f * 7 + qIdx) * 0.18,
        bedZ + Math.sin(fa) * fr
      );
      bloom.scale.set(1.2, 0.85, 1.2);
      group.add(bloom);
    }

    // Parisian wooden-slat park benches facing the central fountain esplanade
    const benchAngle = Math.atan2(qz, qx) + Math.PI;
    group.add(
      createParisianBench(
        -2 + qx * 7.6,
        0.19,
        -99 + qz * 7.6,
        -benchAngle + Math.PI / 2,
        benchWoodMat,
        ironMat
      )
    );
  });

  // Wrought-iron perimeter park railings along the outer Square Jean-XXIII curb
  [-41.1, 37.1].forEach((fx) => {
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 66.2), ironMat);
    railTop.position.set(fx, 1.25, -99);
    group.add(railTop);
    for (let pz = -131; pz <= -67; pz += 3.2) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.28, 5), ironMat);
      post.position.set(fx, 0.64, pz);
      group.add(post);
    }
  });

  // 5. Realistic Multi-Branch Parisian Plane & Chestnut Trees on Île de la Cité
  const treeCoords: Array<[number, number, number]> = [
    // Square Jean-XXIII lush tree canopy
    [-31, -76, 1.12],
    [-22, -84, 0.98],
    [-33, -98, 1.16],
    [-25, -114, 1.06],
    [-14, -121, 0.95],
    [16, -77, 1.08],
    [28, -86, 1.02],
    [25, -104, 1.14],
    [18, -118, 1.0],
    [30, -120, 0.94],
    // Quai flanks along Nave & Transept
    [-39, 18, 1.05],
    [-40, -18, 1.1],
    [-39, 46, 0.96],
    [37, 26, 1.0],
    [38, -22, 1.08],
    [37, 50, 0.94],
    // Parvis flanking avenues
    [-40, 86, 1.04],
    [-40, 112, 1.08],
    [-40, 136, 0.98],
    [38, 86, 0.96],
    [38, 112, 1.05],
    [38, 136, 1.0],
  ];

  treeCoords.forEach(([tx, tz, sc], idx) => {
    group.add(createRealisticTree(tx, tz, sc, idx + 1, mats, innerCanopyMat));
  });

  // Iconic Weeping Willows overhanging the eastern prow of Square Jean-XXIII & Seine quays
  const willowCoords: Array<[number, number, number]> = [
    [-30, -129, 1.18],
    [-2, -131, 1.25],
    [26, -129, 1.15],
    [45, -72, 1.02],
    [-49, -74, 1.04],
  ];
  willowCoords.forEach(([wx, wz, sc], idx) => {
    group.add(createWeepingWillow(wx, wz, sc, idx * 19 + 7, mats));
  });

  // Parisian benches along the Parvis & riverside promenade
  [-32, 32].forEach((bx) => {
    [82, 108].forEach((bz) => {
      group.add(
        createParisianBench(bx, 0.01, bz, bx > 0 ? -Math.PI / 2 : Math.PI / 2, benchWoodMat, ironMat)
      );
    });
  });

  // 6. Parisian Cast-Iron Streetlamps along Parvis, Quays & Square Jean-XXIII
  const lampCoords: Array<[number, number]> = [
    [-22, 82],
    [22, 82],
    [-22, 106],
    [22, 106],
    [-22, 130],
    [22, 130],
    [-38, 40],
    [38, 40],
    [-38, -45],
    [38, -45],
    [-12, -82],
    [8, -82],
    [-12, -116],
    [8, -116],
  ];
  lampCoords.forEach(([lx, lz]) => {
    group.add(createParisianLamp(lx, lz, ironMat, lampGlowMat));
  });

  // 7. Arched Masonry Bridges spanning cleanly quay-to-quay across the Seine
  // South Arm (Île x = 52 .. Rive Gauche x = 124 => span = 74m centered at x = 88)
  const pontArcheveche = createArchedStoneBridge(75, 12.2, 3, mats, ironMat, lampGlowMat);
  pontArcheveche.position.set(88, 0, -56);
  pontArcheveche.rotation.y = 0.08;
  group.add(pontArcheveche);

  const pontAuDouble = createArchedStoneBridge(74, 13.0, 2, mats, ironMat, lampGlowMat);
  pontAuDouble.position.set(88, 0, 68);
  pontAuDouble.rotation.y = -0.04;
  group.add(pontAuDouble);

  // North Arm (Île x = -56 .. Rive Droite x = -128 => span = 74m centered at x = -92)
  const pontArcole = createArchedStoneBridge(74, 13.5, 3, mats, ironMat, lampGlowMat);
  pontArcole.position.set(-92, 0, 8);
  group.add(pontArcole);

  // 8. Grounded Left & Right Bank Haussmannian Paris Blocks (seated flush at y = 0.0 on the boulevards!)
  for (let i = -4; i <= 4; i++) {
    const bz = i * 44;
    const hVar = 20.5 + (Math.abs(i * 7) % 3) * 2.4;

    [
      { bx: 156, side: 1 },
      { bx: -160, side: -1 },
    ].forEach(({ bx }) => {
      // Main limestone Haussmannian block resting directly on the embankment pavement (y = 0..hVar)
      const block = new THREE.Mesh(new THREE.BoxGeometry(28, hVar, 38), mats.parisFacadeMat);
      block.position.set(bx, hVar / 2, bz);
      block.castShadow = true;
      block.receiveShadow = true;
      group.add(block);

      // Molded projecting limestone top cornice separating facade and mansard roof
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(29.2, 0.72, 39.2), mats.stoneDetailMat);
      cornice.position.set(bx, hVar + 0.15, bz);
      group.add(cornice);

      // Sloped axis-aligned Parisian zinc/slate Mansard roof seated flush onto the cornice (zero chamfer skew)
      const mansardH = 4.6;
      const bw = 28.6;
      const bd = 38.6;
      const tw = 22.0;
      const td = 32.0;
      const mPos = [
        // Four sloped mansard trapezoids + flat upper deck
        -bw * 0.5, 0, bd * 0.5,   bw * 0.5, 0, bd * 0.5,   tw * 0.5, mansardH, td * 0.5,
        -bw * 0.5, 0, bd * 0.5,   tw * 0.5, mansardH, td * 0.5,  -tw * 0.5, mansardH, td * 0.5,
         bw * 0.5, 0, bd * 0.5,   bw * 0.5, 0, -bd * 0.5,  tw * 0.5, mansardH, -td * 0.5,
         bw * 0.5, 0, bd * 0.5,   tw * 0.5, mansardH, -td * 0.5,  tw * 0.5, mansardH, td * 0.5,
         bw * 0.5, 0, -bd * 0.5, -bw * 0.5, 0, -bd * 0.5, -tw * 0.5, mansardH, -td * 0.5,
         bw * 0.5, 0, -bd * 0.5, -tw * 0.5, mansardH, -td * 0.5,  tw * 0.5, mansardH, -td * 0.5,
        -bw * 0.5, 0, -bd * 0.5, -bw * 0.5, 0, bd * 0.5,  -tw * 0.5, mansardH, td * 0.5,
        -bw * 0.5, 0, -bd * 0.5, -tw * 0.5, mansardH, td * 0.5, -tw * 0.5, mansardH, -td * 0.5,
        -tw * 0.5, mansardH, td * 0.5, tw * 0.5, mansardH, td * 0.5, tw * 0.5, mansardH, -td * 0.5,
        -tw * 0.5, mansardH, td * 0.5, tw * 0.5, mansardH, -td * 0.5, -tw * 0.5, mansardH, -td * 0.5,
      ];
      const mUvs = [
        0, 0, 3, 0, 2.6, 1, 0, 0, 2.6, 1, 0.4, 1,
        0, 0, 4, 0, 3.6, 1, 0, 0, 3.6, 1, 0.4, 1,
        0, 0, 3, 0, 2.6, 1, 0, 0, 2.6, 1, 0.4, 1,
        0, 0, 4, 0, 3.6, 1, 0, 0, 3.6, 1, 0.4, 1,
        0, 0, 2, 0, 2, 2, 0, 0, 2, 2, 0, 2,
      ];
      const mGeo = new THREE.BufferGeometry();
      mGeo.setAttribute('position', new THREE.Float32BufferAttribute(mPos, 3));
      mGeo.setAttribute('uv', new THREE.Float32BufferAttribute(mUvs, 2));
      mGeo.computeVertexNormals();
      const mansard = new THREE.Mesh(mGeo, mats.parisRoofMat);
      mansard.position.set(bx, hVar + 0.45, bz);
      group.add(mansard);

      // Classic Parisian terracotta/stone chimney stacks on the mansard ridge
      [-10, 10].forEach((cz) => {
        const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 2.4), mats.stoneMat);
        chimney.position.set(bx, hVar + mansardH + 0.85, bz + cz);
        group.add(chimney);
      });
    });
  }

  return {
    group,
    lampGlowMat,
    waterMat,
    dispose: () => {
      localMats.forEach((m) => m.dispose());
    },
  };
}
