import * as THREE from 'three';
import type { MaterialLibrary } from './textures';
import { createVolumetricSculptureMesh, Sculpture3DCache } from './sculpted3D';

let activeCathedralSculptureCache: Sculpture3DCache | null = null;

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
 * ExtrudeGeometry assigns UVs in raw world-unit meters, causing textures with repeat > 1
 * to tile dozens of times per wall and shimmer with sub-pixel moiré. Scaling UVs down
 * brings extruded masonry & lead surfaces into consistent architectural texel density.
 */
function scaleExtrudeUVs(geo: THREE.BufferGeometry, scaleU = 0.075, scaleV = scaleU): void {
  const uv = geo.attributes.uv;
  if (!uv) return;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * scaleU, uv.getY(i) * scaleV);
  }
  uv.needsUpdate = true;
}

function createWallWithPointedArch(
  width: number,
  height: number,
  depth: number,
  openW: number,
  openH: number,
  springY: number,
  mat: THREE.Material
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2, height);
  shape.lineTo(-width / 2, height);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-openW / 2, 0);
  hole.lineTo(openW / 2, 0);
  hole.lineTo(openW / 2, springY);
  hole.quadraticCurveTo(openW / 2, openH - (openH - springY) * 0.2, 0, openH);
  hole.quadraticCurveTo(-openW / 2, openH - (openH - springY) * 0.2, -openW / 2, springY);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 14,
  });
  geo.translate(0, 0, -depth / 2);
  scaleExtrudeUVs(geo, 0.075);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createPointedTympanum(
  openW: number,
  openH: number,
  springY: number,
  mat: THREE.Material
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-openW / 2, springY);
  shape.lineTo(openW / 2, springY);
  shape.quadraticCurveTo(openW / 2, openH - (openH - springY) * 0.2, 0, openH);
  shape.quadraticCurveTo(-openW / 2, openH - (openH - springY) * 0.2, -openW / 2, springY);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 14);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const spanH = Math.max(0.01, openH - springY);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uv.setXY(i, (px + openW / 2) / openW, (py - springY) / spanH);
  }
  uv.needsUpdate = true;

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Creates a dual-sided (front + back) pointed Gothic arch stained-glass pane
 * that fits the exact pointed-arch opening of createWallWithPointedArch
 * and maps the full [0..1]x[0..1] orthographic stained-glass texture without clipping or left-right mirroring.
 */
function createPointedArchGlassPair(
  openW: number,
  openH: number,
  springY: number,
  glassMat: THREE.Material,
  traceryMat?: THREE.Material,
  lancetCount = 2
): THREE.Group {
  const shape = new THREE.Shape();
  shape.moveTo(-openW / 2, 0);
  shape.lineTo(openW / 2, 0);
  shape.lineTo(openW / 2, springY);
  shape.quadraticCurveTo(openW / 2, openH - (openH - springY) * 0.2, 0, openH);
  shape.quadraticCurveTo(-openW / 2, openH - (openH - springY) * 0.2, -openW / 2, springY);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 16);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uv.setXY(i, (px + openW / 2) / openW, py / openH);
  }
  uv.needsUpdate = true;

  const g = new THREE.Group();
  const front = new THREE.Mesh(geo, glassMat);
  front.position.z = 0.04;
  g.add(front);

  const back = new THREE.Mesh(geo, glassMat);
  back.rotation.y = Math.PI;
  back.position.z = -0.04;
  g.add(back);

  // Authentic 3D Rayonnant Stone Mullions (Meneaux) & Upper Six-Lobed Oculus Ring
  if (traceryMat) {
    const mullionH = springY + (openH - springY) * 0.12;
    for (let m = 1; m < lancetCount; m++) {
      const mx = -openW / 2 + (m / lancetCount) * openW;
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, mullionH, 0.18),
        traceryMat
      );
      mullion.position.set(mx, mullionH / 2, 0);
      g.add(mullion);
    }

    // Horizontal iron/stone saddlebars (barlotières) across the lancets
    const bars = 3;
    for (let b = 1; b <= bars; b++) {
      const by = (springY / (bars + 1)) * b;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(openW - 0.12, 0.045, 0.12),
        traceryMat
      );
      bar.position.set(0, by, 0);
      g.add(bar);
    }

    // Upper six-lobed rose oculus stone ring in the pointed arch head
    const oculusR = openW * 0.21;
    const oculusY = springY + (openH - springY) * 0.44;
    const oculusRing = new THREE.Mesh(
      new THREE.TorusGeometry(oculusR, 0.055, 8, 24),
      traceryMat
    );
    oculusRing.position.set(0, oculusY, 0);
    g.add(oculusRing);
  }

  return g;
}

function createWallWithCircleHole(
  width: number,
  height: number,
  depth: number,
  radius: number,
  centerY: number,
  mat: THREE.Material
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2, height);
  shape.lineTo(-width / 2, height);
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, centerY, radius, 0, Math.PI * 2, false);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 32,
  });
  geo.translate(0, 0, -depth / 2);
  scaleExtrudeUVs(geo, 0.075);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createGothicArchPortalFrame(
  openW: number,
  openH: number,
  springY: number,
  depth: number,
  layers: number,
  mat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  for (let i = 0; i < layers; i++) {
    const t = i * 0.36;
    const wOut = openW + 0.85 + t * 2.0;
    const hOut = openH + 0.65 + t * 1.1;
    const wIn = openW + t * 1.38;
    const hIn = openH + t * 0.82;

    const s = new THREE.Shape();
    s.moveTo(-wOut / 2, 0);
    s.lineTo(-wOut / 2, springY);
    s.quadraticCurveTo(-wOut / 2, hOut - 0.6, 0, hOut);
    s.quadraticCurveTo(wOut / 2, hOut - 0.6, wOut / 2, springY);
    s.lineTo(wOut / 2, 0);
    s.lineTo(wIn / 2, 0);
    s.lineTo(wIn / 2, springY);
    s.quadraticCurveTo(wIn / 2, hIn - 0.5, 0, hIn);
    s.quadraticCurveTo(-wIn / 2, hIn - 0.5, -wIn / 2, springY);
    s.lineTo(-wIn / 2, 0);
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: depth / layers,
      bevelEnabled: false,
      curveSegments: 14,
    });
    scaleExtrudeUVs(geo, 0.085);
    const m = new THREE.Mesh(geo, mat);
    m.position.z = i * (depth / layers) * 0.85;
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }
  return group;
}

function createRepeatedReliefPanel(
  width: number,
  height: number,
  mat: THREE.Material,
  repeatX = 1,
  repeatY = 1
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, height, 1, 1);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * repeatX, uv.getY(i) * repeatY);
  }
  uv.needsUpdate = true;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createOpenworkBalustrade(
  length: number,
  height: number,
  depth: number,
  quatrefoilMat: THREE.Material,
  stoneMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  const plinthH = height * 0.18;
  const railH = height * 0.18;
  const panelH = height - plinthH - railH;
  const repeats = Math.max(1, Math.round(length / 3.0));

  // Molded lower stone plinth & upper coping handrail
  addBox(group, length, plinthH, depth, 0, plinthH / 2, 0, stoneMat);
  addBox(group, length + 0.08, railH, depth + 0.08, 0, height - railH / 2, 0, stoneMat);

  // Periodic vertical stone piers dividing the quatrefoil balustrade bays
  const pierCount = Math.max(2, Math.round(length / 3.6));
  for (let i = 0; i <= pierCount; i++) {
    const px = -length / 2 + (i / pierCount) * length;
    addBox(group, 0.24, height, depth + 0.04, px, height / 2, 0, stoneMat);
  }

  // Front & back pierced quatrefoil stonework relief planes
  const frontPanel = createRepeatedReliefPanel(length, panelH, quatrefoilMat, repeats, 1);
  frontPanel.position.set(0, plinthH + panelH / 2, depth / 2 + 0.015);
  group.add(frontPanel);

  const backPanel = createRepeatedReliefPanel(length, panelH, quatrefoilMat, repeats, 1);
  backPanel.rotation.y = Math.PI;
  backPanel.position.set(0, plinthH + panelH / 2, -depth / 2 - 0.015);
  group.add(backPanel);

  return group;
}

/**
 * Authentic Gothic Belfry Lancet Bay (Beffroi) with:
 * - Strictly arch-shaped recessed backing (eliminates dark protruding rectangular corners)
 * - Sloped 3D acoustic abat-son louver slats catching daylight
 * - Slender central stone mullion & carved stone oculus tracery in the pointed apex
 * - Stepped stone archivolts framing the opening
 */
function createBelfryLancetBay(
  width: number,
  height: number,
  springY: number,
  recessMat: THREE.Material,
  slatMat: THREE.Material,
  stoneDetailMat: THREE.Material,
  traceryMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  const hw = width / 2;
  const archH = height - springY;

  // Pointed Gothic arch dark backing fitted strictly inside the pointed opening
  const backShape = new THREE.Shape();
  backShape.moveTo(-hw, 0);
  backShape.lineTo(hw, 0);
  backShape.lineTo(hw, springY);
  backShape.quadraticCurveTo(hw, springY + archH * 0.62, 0, height);
  backShape.quadraticCurveTo(-hw, springY + archH * 0.62, -hw, springY);
  backShape.closePath();

  const backMesh = new THREE.Mesh(new THREE.ShapeGeometry(backShape, 18), recessMat);
  backMesh.position.z = 0.04;
  backMesh.receiveShadow = true;
  group.add(backMesh);

  // Sloped 3D abat-son acoustic louver blades (oak/lead-clad) catching sunlight
  const slatCount = 22;
  const slatPitch = (height - 1.15) / slatCount;
  for (let i = 0; i < slatCount; i++) {
    const sy = 0.55 + i * slatPitch;
    let spanW = width - 0.16;
    if (sy > springY) {
      const t = THREE.MathUtils.clamp((sy - springY) / Math.max(0.01, archH), 0, 1);
      // Match quadratic curve width inside the pointed arch head
      spanW = Math.max(0.24, (width - 0.24) * Math.pow(1 - t, 0.72));
    }
    if (spanW < 0.35) continue;

    const slat = new THREE.Mesh(new THREE.BoxGeometry(spanW, 0.42, 0.28), slatMat);
    slat.position.set(0, sy, 0.18);
    slat.rotation.x = 0.54;
    slat.castShadow = false;
    slat.receiveShadow = true;
    group.add(slat);
  }

  // Slender central Gothic stone mullion dividing the tall belfry bay
  const mullion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, springY + 0.1, 8),
    traceryMat
  );
  mullion.position.set(0, (springY + 0.1) / 2, 0.34);
  group.add(mullion);

  // Mid-height stone transom bar bracing the louvers & mullion
  addBox(group, width - 0.12, 0.22, 0.26, 0, springY * 0.52, 0.32, traceryMat, false);

  // Twin pointed sub-arch ribs springing from central mullion to side jambs
  [-1, 1].forEach((s) => {
    const subArch = new THREE.Mesh(
      new THREE.TorusGeometry(width * 0.24, 0.085, 6, 12, Math.PI),
      traceryMat
    );
    subArch.position.set(s * width * 0.24, springY - 0.05, 0.34);
    group.add(subArch);
  });

  // Carved stone oculus medallion inside the pointed arch apex
  const oculusR = Math.min(width * 0.22, archH * 0.24);
  const oculus = new THREE.Mesh(
    new THREE.TorusGeometry(oculusR, 0.095, 7, 16),
    traceryMat
  );
  oculus.position.set(0, springY + archH * 0.44, 0.35);
  group.add(oculus);

  // Molded stone sill ledge at base of the belfry bay
  addBox(group, width + 0.46, 0.32, 0.72, 0, -0.12, 0.26, stoneDetailMat, false);

  // Deep stepped Gothic stone archivolts framing the pointed opening
  const frame = createGothicArchPortalFrame(width, height, springY, 0.68, 2, stoneDetailMat);
  frame.position.z = 0.02;
  group.add(frame);

  return group;
}

function createPointedGable(
  width: number,
  height: number,
  depth: number,
  mat: THREE.Material,
  reliefMat?: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-width / 2, 0);
  s.lineTo(width / 2, 0);
  s.lineTo(0, height);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  scaleExtrudeUVs(geo, 0.075);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  group.add(m);

  // Molded raking cornice ribs & sculpted Gothic leaf crockets (crochets) along both slopes
  const slopeLen = Math.hypot(width / 2, height);
  const slopeAngle = Math.atan2(height, width / 2);
  [-1, 1].forEach((side) => {
    const rakingBar = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen + 0.2, 0.24, depth + 0.16),
      mat
    );
    rakingBar.position.set((side * width) / 4, height / 2, 0);
    rakingBar.rotation.z = -side * slopeAngle;
    rakingBar.castShadow = true;
    group.add(rakingBar);

    const crocketCount = Math.max(4, Math.min(9, Math.round(slopeLen / 1.25)));
    const crocketGeo = new THREE.SphereGeometry(Math.min(0.24, width * 0.025), 6, 6);
    for (let c = 1; c < crocketCount; c++) {
      const t = c / crocketCount;
      const cx = side * (width / 2) * (1 - t);
      const cy = height * t + 0.14;
      const crocket = new THREE.Mesh(crocketGeo, mat);
      crocket.scale.set(0.85, 1.45, 0.85);
      crocket.position.set(cx, cy, 0);
      group.add(crocket);
    }
  });

  // Sculpted Gothic fleuron finial crowning the gable apex
  const finialH = Math.min(1.65, height * 0.24);
  const finial = new THREE.Mesh(
    new THREE.ConeGeometry(Math.min(0.32, width * 0.032), finialH, 4),
    mat
  );
  finial.position.set(0, height + finialH / 2 - 0.05, 0);
  finial.rotation.y = Math.PI / 4;
  group.add(finial);

  // High-relief Rayonnant Gothic tracery triangle (blind rose medallion & trefoil lancets)
  if (reliefMat) {
    const triGeo = new THREE.BufferGeometry();
    const hw = width * 0.46;
    const hh = height * 0.94;
    const vertices = new Float32Array([-hw, 0.06, 0, hw, 0.06, 0, 0, hh, 0]);
    const normals = new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]);
    const uvs = new Float32Array([0.04, 0.02, 0.96, 0.02, 0.5, 0.96]);
    triGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    triGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    triGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

    const frontRelief = new THREE.Mesh(triGeo, reliefMat);
    frontRelief.position.z = depth / 2 + 0.025;
    group.add(frontRelief);

    const backRelief = new THREE.Mesh(triGeo, reliefMat);
    backRelief.rotation.y = Math.PI;
    backRelief.position.z = -depth / 2 - 0.025;
    group.add(backRelief);
  }

  return group;
}

function createPinnacle(height: number, radius: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const baseH = height * 0.34;
  const spireH = height * 0.66;
  const base = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.85, baseH, radius * 1.85), mat);
  base.position.y = baseH / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const collar = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.08, radius * 0.32, radius * 2.08), mat);
  collar.position.y = baseH;
  g.add(collar);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(radius * 1.15, spireH, 4), mat);
  cone.position.y = baseH + spireH / 2;
  cone.rotation.y = Math.PI / 4;
  cone.castShadow = true;
  g.add(cone);

  // Crockets rising along the pinnacle spire edges
  const crocketGeo = new THREE.SphereGeometry(radius * 0.16, 5, 5);
  for (let step = 1; step <= 3; step++) {
    const frac = step / 4;
    const y = baseH + spireH * frac;
    const r = radius * 1.05 * (1 - frac);
    for (let c = 0; c < 4; c++) {
      const a = c * (Math.PI / 2);
      const cr = new THREE.Mesh(crocketGeo, mat);
      cr.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      g.add(cr);
    }
  }

  const finial = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.24, 6, 6), mat);
  finial.position.y = baseH + spireH + radius * 0.12;
  g.add(finial);
  return g;
}

/**
 * Multi-part sculpted Gothic statue (for Jambs, Trumeau Beau Dieu, Kings, & Apostles).
 * When `withCanopy` is true, a solid architectural back-pier/bracket anchors the canopy
 * continuously from corbel to spirelet so nothing ever floats in mid-air.
 */
type StatueRole =
  | 'beau-dieu'
  | 'vierge-enfant'
  | 'vierge-de-paris'
  | 'saint-denis-cephalophore'
  | 'saint-marcel-dragon'
  | 'king-of-judah'
  | 'apostle-keys'
  | 'apostle-sword'
  | 'apostle-cross'
  | 'apostle-chalice'
  | 'apostle-staff'
  | 'apostle-scroll'
  | 'ecclesia'
  | 'synagoga'
  | 'angel-taper'
  | 'angel-passion'
  | 'saint-genevieve'
  | 'bishop'
  | 'thomas-spire'
  | 'kneeling-king'
  | 'jeanne-d-arc'
  | 'adam-eve'
  | 'generic';

/**
 * Multi-part sculpted Gothic statue with authentic historical iconography and 3D attributes:
 * - Le Beau Dieu (blessing right hand + Book of Life + cruciform halo + lion/dragon pedestal)
 * - La Vierge de Paris & Vierge à l'Enfant (S-curve contrapposto, crown, Christ Child with golden orb, lily scepter, serpent under foot)
 * - Saint Denis Cephalophore (headless neck + holding his own mitred severed head in both hands)
 * - Saint Marcel (bishop mitre + plunging his long crosier into the dragon coiled at his feet)
 * - 28 Kings of Judah (beards, openwork golden fleur-de-lis crowns, royal scepters & orbs)
 * - Ecclesia (crown, cross-staff & chalice) & Synagoga (bowed head with blindfold, broken staff & inverted tablets)
 * - 12 Apostles (keys of St. Peter, sword of St. Paul, cross of St. Andrew, chalice of St. John, pilgrim staff of St. James, architect's rule of St. Thomas / Viollet-le-Duc)
 * - Kneeling Kings Louis XIII & Louis XIV (offering the golden royal crown on a cushion)
 */

/**
 * Multi-part sculpted Gothic statue with authentic historical iconography, 3D curved high-relief
 * displaced sculptural shell (`reliefMat`), grounded architectural socle, and canopy:
 * - Le Beau Dieu (blessing right hand + Book of Life + cruciform halo + lion/dragon pedestal)
 * - La Vierge de Paris & Vierge du Trumeau (S-curve contrapposto, crown, Christ Child with golden orb, lily scepter, serpent under foot)
 * - Saint Denis Cephalophore (headless neck + holding his own mitred severed head in both hands)
 * - Saint Marcel (bishop mitre + plunging his long crosier into the dragon coiled at his feet)
 * - 28 Kings of Judah (David, Solomon, Hezekiah, Jehoshaphat with harps, scrolls, scepters & orbs)
 * - Ecclesia (crown, cross-staff & chalice) & Synagoga (bowed head with blindfold, broken staff & inverted tablets)
 * - 12 Apostles & Spire Statues (St. Peter with keys, St. Thomas / Viollet-le-Duc with hand to brow & EVLD rule)
 * - Kneeling Kings Louis XIII & Louis XIV (offering the golden royal crown on a cushion)
 */
function createGothicStatue(
  height: number,
  mat: THREE.Material,
  accentMat?: THREE.Material,
  withCanopy = false,
  socleHeight = 0,
  role: StatueRole = 'generic',
  glowMat?: THREE.Material,
  reliefMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const gold = accentMat || mat;

  // Optional grounded stone socle column beneath jamb & trumeau statues
  if (socleHeight > 0) {
    const socle = new THREE.Mesh(
      new THREE.BoxGeometry(height * 0.27, socleHeight, height * 0.29),
      mat
    );
    socle.position.y = -socleHeight / 2;
    socle.castShadow = true;
    socle.receiveShadow = true;
    g.add(socle);

    // Molded capital & base rings on socle
    const socleCap = new THREE.Mesh(
      new THREE.BoxGeometry(height * 0.32, height * 0.05, height * 0.34),
      mat
    );
    socleCap.position.y = -height * 0.025;
    g.add(socleCap);
  }

  // Corbel pedestal
  const pedH = height * 0.14;
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(height * 0.155, height * 0.108, pedH, 10),
    mat
  );
  ped.position.y = pedH / 2;
  ped.castShadow = true;
  ped.receiveShadow = true;
  g.add(ped);

  const bodyH = role === 'kneeling-king' ? height * 0.56 : height * 0.66;
  const headR = height * 0.095;

  if (reliefMat && activeCathedralSculptureCache) {
    const isHeroRole =
      height >= 2.05 ||
      role === 'kneeling-king' ||
      role === 'vierge-enfant' ||
      role === 'vierge-de-paris' ||
      role === 'jeanne-d-arc' ||
      role === 'beau-dieu' ||
      role === 'saint-denis-cephalophore' ||
      role === 'saint-marcel-dragon' ||
      role === 'angel-passion' ||
      role === 'angel-taper' ||
      role === 'saint-genevieve' ||
      role === 'ecclesia' ||
      role === 'synagoga';

    const reliefW =
      role === 'kneeling-king'
        ? height * 0.62
        : role === 'angel-taper' || role === 'angel-passion'
          ? height * 0.56
          : height * 0.48;
    const reliefH = height * 0.88;
    const reliefD =
      role === 'kneeling-king'
        ? height * 0.42
        : isHeroRole
          ? height * 0.34
          : height * 0.31;

    // TRUE 3D Watertight Volumetric Sculpted Statue (solid front + sculpted draped back in the round!)
    const statueMesh = createVolumetricSculptureMesh(
      reliefMat,
      {
        width: reliefW,
        height: reliefH,
        depth: reliefD,
        cols: isHeroRole ? 46 : 30,
        rows: isHeroRole ? 82 : 54,
        frontRatio: 0.56,
        reliefStrength: 0.24,
        draperyBack: true,
      },
      activeCathedralSculptureCache
    );
    statueMesh.position.set(0, pedH - 0.015, 0.02);
    g.add(statueMesh);

    // Glowing 3D candle flame on Sainte Geneviève and Anges Céroféraires
    if ((role === 'angel-taper' || role === 'saint-genevieve') && glowMat) {
      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(height * 0.024, 6, 6),
        glowMat
      );
      flame.scale.set(0.8, 1.6, 0.8);
      flame.position.set(0, pedH + height * 0.62, reliefD * 0.62);
      g.add(flame);
    }
  } else {
    // Procedural fallback when no reliefMat is provided (e.g. small organ finial angels)
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(height * 0.112, height * 0.155, bodyH, 10),
      mat
    );
    body.position.y = pedH + bodyH / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const headY = pedH + bodyH + headR * 0.88;
    const head = new THREE.Mesh(new THREE.SphereGeometry(headR, 10, 8), mat);
    head.position.y = headY;
    g.add(head);
  }

  // Optional pointed Gothic canopy anchored by a continuous rear architectural niche column
  if (withCanopy) {
    const canopyBaseY = pedH + bodyH + headR * 2.35;
    const canopyH = height * 0.3;

    // Solid rear niche back-column tying pedestal and canopy together into the facade masonry
    const backPier = new THREE.Mesh(
      new THREE.BoxGeometry(height * 0.16, canopyBaseY + height * 0.08, height * 0.14),
      mat
    );
    backPier.position.set(0, (canopyBaseY + height * 0.08) / 2, -height * 0.14);
    backPier.castShadow = true;
    backPier.receiveShadow = true;
    g.add(backPier);

    // Bracket corbel under the canopy turret
    const canopyBracket = new THREE.Mesh(
      new THREE.BoxGeometry(height * 0.28, height * 0.08, height * 0.32),
      mat
    );
    canopyBracket.position.set(0, canopyBaseY, -height * 0.06);
    g.add(canopyBracket);

    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(height * 0.2, canopyH, 4),
      mat
    );
    canopy.rotation.y = Math.PI / 4;
    canopy.position.set(0, canopyBaseY + canopyH / 2, -height * 0.01);
    canopy.castShadow = true;
    g.add(canopy);
  }

  return g;
}

/**
 * Sculpted Gothic Chimera (Le Stryge / Tower Balustrade Guardians)
 */
function createChimeraSculpture(
  mat: THREE.Material,
  scale = 1.0,
  reliefMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  // Stone plinth seated solidly onto the balustrade coping
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.38, 1.08), mat);
  base.position.y = 0.17;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Crouching hunched torso leaning forward
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.95, 8), mat);
  torso.position.set(0, 0.72, 0.12);
  torso.rotation.x = 0.42;
  torso.castShadow = true;
  g.add(torso);

  [-1, 1].forEach((s) => {
    // Sweeping carved gothic stone wings anchored into torso
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(0.22, 0.95, -0.35, 1.28);
    wingShape.quadraticCurveTo(-0.55, 0.65, -0.24, 0);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.09, bevelEnabled: false });
    const wing = new THREE.Mesh(wingGeo, mat);
    wing.position.set(s * 0.2, 0.62, -0.06);
    wing.rotation.y = Math.PI / 2 - s * 0.36;
    wing.castShadow = true;
    g.add(wing);
  });

  if (reliefMat && activeCathedralSculptureCache) {
    // TRUE 3D Watertight Volumetric Le Stryge Chimera (solid sculpted limestone body, horned head & arms)
    const strygeMesh = createVolumetricSculptureMesh(
      reliefMat,
      {
        width: 1.08,
        height: 1.54,
        depth: 0.58,
        cols: 42,
        rows: 62,
        frontRatio: 0.58,
        reliefStrength: 0.26,
        draperyBack: false,
      },
      activeCathedralSculptureCache
    );
    strygeMesh.position.set(0, 0.34, 0.14);
    g.add(strygeMesh);
  } else {
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 7), mat);
    head.position.set(0, 1.24, 0.42);
    g.add(head);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Projecting Gothic Gargoyle Waterspout embedded deeply into wall masonry
 */
function createGargoyleSpout(mat: THREE.Material, length = 1.9): THREE.Group {
  const g = new THREE.Group();

  // Rear masonry anchor corbel embedded back into wall
  const anchor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.65), mat);
  anchor.position.set(0, -0.04, -0.15);
  g.add(anchor);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, length + 0.25), mat);
  body.position.set(0, 0, length / 2 - 0.1);
  body.castShadow = true;
  g.add(body);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.45), mat);
  head.position.set(0, -0.04, length + 0.12);
  g.add(head);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.34), mat);
  jaw.position.set(0, -0.2, length + 0.26);
  g.add(jaw);

  [-1, 1].forEach((s) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.65), mat);
    fin.position.set(s * 0.2, 0.15, length * 0.6);
    fin.rotation.z = -s * 0.32;
    g.add(fin);
  });

  return g;
}

function createColumn(
  radius: number,
  height: number,
  mat: THREE.Material,
  detailMat: THREE.Material,
  capitalMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.55, 0.72, radius * 2.55), detailMat);
  plinth.position.y = 0.36;
  plinth.receiveShadow = true;
  g.add(plinth);

  const torusBase = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.08, radius * 0.18, 7, 14), detailMat);
  torusBase.rotation.x = Math.PI / 2;
  torusBase.position.y = 0.78;
  g.add(torusBase);

  const shaftH = Math.max(0.5, height - 1.5);
  const shaftGeo = new THREE.CylinderGeometry(radius, radius * 1.05, shaftH, 18);
  const shaftUV = shaftGeo.attributes.uv;
  if (shaftUV) {
    const uScale = Math.max(1, (2 * Math.PI * radius) / 3.2);
    const vScale = Math.max(1, shaftH / 3.2);
    for (let i = 0; i < shaftUV.count; i++) {
      shaftUV.setXY(i, shaftUV.getX(i) * uScale, shaftUV.getY(i) * vScale);
    }
    shaftUV.needsUpdate = true;
  }
  const shaft = new THREE.Mesh(shaftGeo, mat);
  shaft.position.y = 0.72 + shaftH / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  // Molded astragal necking collar directly below the carved Gothic crocket capital
  const astragal = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.03, radius * 0.085, 6, 16),
    detailMat
  );
  astragal.rotation.x = Math.PI / 2;
  astragal.position.y = height - 0.94;
  g.add(astragal);

  const capGeo = new THREE.CylinderGeometry(radius * 1.52, radius * 1.02, 0.88, 16);
  const capUV = capGeo.attributes.uv;
  if (capUV) {
    for (let i = 0; i < capUV.count; i++) {
      capUV.setXY(i, capUV.getX(i) * 2.0, capUV.getY(i));
    }
    capUV.needsUpdate = true;
  }
  const cap = new THREE.Mesh(capGeo, capitalMat || detailMat);
  cap.position.y = height - 0.5;
  g.add(cap);

  const abacus = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 2.75, 0.24, radius * 2.75),
    detailMat
  );
  abacus.position.y = height - 0.12;
  g.add(abacus);
  return g;
}

/**
 * Museum-Grade Double-Sided Medieval Cathedral Portal Door Leaf:
 * - Exterior face (+Z): Photographic 13th-century Biscornette forged wrought-iron scrollwork over oak planks
 * - Interior face (-Z): Photographic seasoned French oak Gothic linenfold & pointed-trefoil coffered panels
 *   framed by real 3D oak perimeter stiles, forged black-iron reinforcement strap bars, and iron pull ring
 */
function createCathedralPortalDoorLeaf(
  width: number,
  height: number,
  thickness: number,
  exteriorMat: THREE.Material,
  interiorMat: THREE.Material,
  frameMat: THREE.Material,
  ironMat: THREE.Material,
  handleSide: -1 | 0 | 1 = 0
): THREE.Group {
  const g = new THREE.Group();

  // Solid seasoned oak door core
  const core = new THREE.Mesh(new THREE.BoxGeometry(width, height, thickness), frameMat);
  core.castShadow = true;
  core.receiveShadow = true;
  g.add(core);

  // Exterior face (+Z): High-fidelity Biscornette wrought-iron scrollwork & weathered oak relief
  const extPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.max(0.2, width - 0.04), Math.max(0.2, height - 0.04)),
    exteriorMat
  );
  extPlane.position.z = thickness / 2 + 0.008;
  extPlane.receiveShadow = true;
  g.add(extPlane);

  // Interior face (-Z): High-fidelity carved Gothic coffered French oak paneling & wrought-iron lockwork
  const intPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.max(0.2, width - 0.04), Math.max(0.2, height - 0.04)),
    interiorMat
  );
  intPlane.rotation.y = Math.PI;
  intPlane.position.z = -thickness / 2 - 0.008;
  intPlane.receiveShadow = true;
  g.add(intPlane);

  // 3D Molded oak perimeter frame stiles & rails on interior face for real architectural shadow depth
  const stileW = Math.min(0.14, width * 0.065);
  const railH = Math.min(0.18, height * 0.04);
  const trimZ = -thickness / 2 - 0.024;
  [-1, 1].forEach((sx) => {
    const stile = new THREE.Mesh(new THREE.BoxGeometry(stileW, height, 0.036), frameMat);
    stile.position.set(sx * (width / 2 - stileW / 2), 0, trimZ);
    g.add(stile);
  });
  [-1, 1].forEach((sy) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width, railH, 0.036), frameMat);
    rail.position.set(0, sy * (height / 2 - railH / 2), trimZ);
    g.add(rail);
  });

  // 3D Forged black-iron horizontal reinforcement strap bars & iron pull ring on interior face
  const barZ = -thickness / 2 - 0.034;
  [-height * 0.3, height * 0.28].forEach((by) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, 0.1, 0.028), ironMat);
    strap.position.set(0, by, barZ);
    g.add(strap);
  });

  // Heavy wrought-iron lockplate & hanging ring handle on interior face
  const handleX = handleSide === 0 ? 0 : handleSide * (width * 0.34);
  const lockBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.055), ironMat);
  lockBox.position.set(handleX, -height * 0.04, -thickness / 2 - 0.042);
  g.add(lockBox);

  const ringHandle = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 7, 16), ironMat);
  ringHandle.position.set(handleX, -height * 0.1, -thickness / 2 - 0.068);
  g.add(ringHandle);

  return g;
}

function buildFlyingButtressLocal(
  span: number,
  isApse: boolean,
  stoneMat: THREE.Material,
  stoneDetailMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const pierH = isApse ? 25.8 : 26.8;

  const outerPier = new THREE.Mesh(new THREE.BoxGeometry(2.3, pierH, 1.55), stoneMat);
  outerPier.position.set(0, pierH / 2, 0);
  outerPier.castShadow = true;
  outerPier.receiveShadow = true;
  g.add(outerPier);

  const stepBase = new THREE.Mesh(new THREE.BoxGeometry(3.15, 10.5, 2.05), stoneDetailMat);
  stepBase.position.set(0.2, 5.25, 0);
  stepBase.castShadow = true;
  stepBase.receiveShadow = true;
  g.add(stepBase);

  const outerPin = createPinnacle(7.4, 0.88, stoneDetailMat);
  outerPin.position.set(0, pierH - 0.1, 0);
  g.add(outerPin);

  // Projecting gargoyle waterspout embedded into the buttress pier top
  const garg = createGargoyleSpout(stoneDetailMat, 1.85);
  garg.position.set(1.05, pierH - 1.2, 0);
  garg.rotation.y = Math.PI / 2;
  g.add(garg);

  if (!isApse) {
    const midPier = new THREE.Mesh(new THREE.BoxGeometry(1.5, 20.6, 1.2), stoneDetailMat);
    midPier.position.set(-span * 0.45, 10.3, 0);
    midPier.castShadow = true;
    g.add(midPier);

    const midPin = createPinnacle(5.0, 0.58, stoneDetailMat);
    midPin.position.set(-span * 0.45, 20.5, 0);
    g.add(midPin);
  }

  const addCurvedFlyer = (
    yStart: number,
    yMid: number,
    yEnd: number,
    thickness: number,
    withSpandrelColonnettes: boolean
  ) => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0.15, yStart, 0),
      new THREE.Vector3(-span * 0.48, yMid, 0),
      new THREE.Vector3(-span - 0.15, yEnd, 0)
    );
    const segs = 12;
    const pts = curve.getPoints(segs);
    for (let i = 0; i < segs; i++) {
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const len = p1.distanceTo(p2);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(len + 0.18, thickness, 0.88), stoneMat);
      seg.position.copy(p1).add(p2).multiplyScalar(0.5);
      seg.rotation.z = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      seg.castShadow = true;
      seg.receiveShadow = true;
      g.add(seg);
    }

    // Sloped stone rainwater coping channel sitting continuously above the flyer arch
    const topStartY = yStart + 2.35;
    const topEndY = yEnd + 1.35;
    const topSlope = new THREE.Mesh(
      new THREE.BoxGeometry(Math.hypot(span + 0.3, topEndY - topStartY), 0.52, 0.98),
      stoneDetailMat
    );
    topSlope.position.set(-span / 2, (topStartY + topEndY) / 2, 0);
    topSlope.rotation.z = Math.atan2(topEndY - topStartY, -(span + 0.3));
    topSlope.castShadow = true;
    g.add(topSlope);

    // Openwork vertical spandrel colonnettes embedded cleanly into both flyer arch and coping
    if (withSpandrelColonnettes) {
      for (let c = 1; c < segs; c += 2) {
        const pt = pts[c];
        const tFrac = THREE.MathUtils.clamp(-pt.x / span, 0, 1);
        const slopeY = THREE.MathUtils.lerp(topStartY, topEndY, tFrac);
        const gapH = slopeY - pt.y;
        if (gapH > 0.35) {
          const colH = gapH + 0.25;
          const col = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.12, colH, 6),
            stoneDetailMat
          );
          col.position.set(pt.x, pt.y + gapH / 2, 0);
          g.add(col);
        }
      }
    }
  };

  addCurvedFlyer(21.4, 27.6, 30.6, 0.95, true);
  if (!isApse) {
    addCurvedFlyer(14.5, 19.6, 21.8, 0.75, false);
  }

  return g;
}

/**
 * Rayonnant Gothic Rose Window Assembly with Moulded 3D Stone Archivolt Rim
 * Dual front/back circular glass planes (+0.03m / -0.03m) display the full-resolution
 * orthographic Rayonnant stained-glass texture (16/32 spokes on North, 12/24 spokes on West & South)
 * 100% unobstructed by crude boxes, with left-to-right readable Latin inscriptions from both inside and outside.
 */
function createRoseAssembly(
  radius: number,
  glassMat: THREE.Material,
  stoneDetailMat: THREE.Material,
  traceryMat?: THREE.Material,
  variant: 'west' | 'north' | 'south' | 'spandrel' = 'west'
): THREE.Group {
  const g = new THREE.Group();
  const circleGeo = new THREE.CircleGeometry(radius - 0.06, 64);

  const glassFront = new THREE.Mesh(circleGeo, glassMat);
  glassFront.position.z = 0.03;
  g.add(glassFront);

  const glassBack = new THREE.Mesh(circleGeo, glassMat);
  glassBack.rotation.y = Math.PI;
  glassBack.position.z = -0.03;
  g.add(glassBack);

  const outerMold = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.44, 14, 64), stoneDetailMat);
  g.add(outerMold);

  const innerBevel = new THREE.Mesh(
    new THREE.TorusGeometry(radius - 0.16, 0.2, 10, 64),
    stoneDetailMat
  );
  g.add(innerBevel);

  // Authentic 3D Rayonnant Stone Tracery (strictly outside the open central sovereign oculus!)
  if (traceryMat) {
    if (variant === 'spandrel') {
      // Quatrefoil 4-lobed spandrel tracery ring
      for (let q = 0; q < 4; q++) {
        const qa = (q / 4) * Math.PI * 2 + Math.PI / 4;
        const lobe = new THREE.Mesh(
          new THREE.TorusGeometry(radius * 0.34, 0.045, 6, 16),
          traceryMat
        );
        lobe.position.set(Math.cos(qa) * radius * 0.38, Math.sin(qa) * radius * 0.38, 0);
        g.add(lobe);
      }
    } else {
      const rInner = radius * 0.185;
      const rMid = radius * 0.54;
      const rOuter = radius * 0.91;

      // Concentric moulded 3D stone tracery rings
      [
        [rInner, 0.062],
        [rMid, 0.072],
        [rOuter, 0.085],
      ].forEach(([rRing, tubeR]) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(rRing, tubeR, 8, 48), traceryMat);
        g.add(ring);
      });

      const innerSpokes = variant === 'north' ? 16 : 12;
      const outerSpokes = innerSpokes * 2;
      const innerLen = rMid - rInner;
      const outerLen = rOuter - rMid;

      const innerSpokeGeo = new THREE.CylinderGeometry(0.036, 0.042, innerLen, 6);
      for (let i = 0; i < innerSpokes; i++) {
        const a = (i / innerSpokes) * Math.PI * 2;
        const midR = (rInner + rMid) * 0.5;
        const spoke = new THREE.Mesh(innerSpokeGeo, traceryMat);
        spoke.position.set(Math.cos(a) * midR, Math.sin(a) * midR, 0);
        spoke.rotation.z = a - Math.PI / 2;
        g.add(spoke);
      }

      const outerSpokeGeo = new THREE.CylinderGeometry(0.034, 0.04, outerLen, 6);
      const lobeGeo = new THREE.TorusGeometry((Math.PI * rOuter) / outerSpokes, 0.042, 6, 14, Math.PI);
      for (let i = 0; i < outerSpokes; i++) {
        const a = (i / outerSpokes) * Math.PI * 2;
        const midR = (rMid + rOuter) * 0.5;
        const spoke = new THREE.Mesh(outerSpokeGeo, traceryMat);
        spoke.position.set(Math.cos(a) * midR, Math.sin(a) * midR, 0);
        spoke.rotation.z = a - Math.PI / 2;
        g.add(spoke);

        // Outer pointed trefoil arch cusp at the perimeter of each petal
        const aMid = ((i + 0.5) / outerSpokes) * Math.PI * 2;
        const lobe = new THREE.Mesh(lobeGeo, traceryMat);
        lobe.position.set(Math.cos(aMid) * (rOuter - 0.14), Math.sin(aMid) * (rOuter - 0.14), 0);
        lobe.rotation.z = aMid - Math.PI / 2;
        g.add(lobe);
      }
    }
  }

  return g;
}

function scaleRadialUVs(geo: THREE.BufferGeometry, scaleU: number, scaleV: number): void {
  const uv = geo.attributes.uv;
  if (!uv) return;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * scaleU, uv.getY(i) * scaleV);
  }
  uv.needsUpdate = true;
}

/**
 * Ornate Viollet-le-Duc Repoussé Lead & Gilded Iron Roof Ridge Cresting (Crête Faîtière)
 * Genuine 3D cast-lead ridge roll, pierced openwork trefoil arcade, and alternating fleur-de-lis finials.
 */
function createRoofCresting(
  length: number,
  mat: THREE.Material,
  reliefMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  // Cylindrical cast-lead ridge roll (boudin de faîtage) seated continuously along the roof apex
  const ridgeRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, length, 8),
    mat
  );
  ridgeRoll.rotation.x = Math.PI / 2;
  ridgeRoll.position.y = 0.08;
  g.add(ridgeRoll);

  // Horizontal pierced lower & upper Gothic cresting rails
  const lowRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, length), mat);
  lowRail.position.y = 0.28;
  g.add(lowRail);

  const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, length), mat);
  midRail.position.y = 0.68;
  g.add(midRail);

  const finMat = reliefMat ?? mat;
  const baySpacing = 0.9;
  const count = Math.max(2, Math.floor(length / baySpacing));
  const stemGeo = new THREE.CylinderGeometry(0.032, 0.048, 0.92, 6);
  const archGeo = new THREE.TorusGeometry(0.28, 0.04, 6, 12, Math.PI);
  const fleurShape = new THREE.Shape();
  fleurShape.moveTo(0, -0.14);
  fleurShape.quadraticCurveTo(0.22, -0.02, 0.16, 0.22);
  fleurShape.quadraticCurveTo(0.06, 0.14, 0.04, 0.36);
  fleurShape.lineTo(0, 0.52);
  fleurShape.lineTo(-0.04, 0.36);
  fleurShape.quadraticCurveTo(-0.06, 0.14, -0.16, 0.22);
  fleurShape.quadraticCurveTo(-0.22, -0.02, 0, -0.14);
  fleurShape.closePath();
  const fleurGeo = new THREE.ExtrudeGeometry(fleurShape, { depth: 0.06, bevelEnabled: false });
  fleurGeo.translate(0, 0, -0.03);
  fleurGeo.rotateY(Math.PI / 2);

  for (let i = 0; i <= count; i++) {
    const z = -length * 0.48 + (i / Math.max(1, count)) * (length * 0.96);
    const stem = new THREE.Mesh(stemGeo, mat);
    stem.position.set(0, 0.68, z);
    g.add(stem);

    const fleur = new THREE.Mesh(fleurGeo, i % 2 === 0 ? finMat : mat);
    fleur.position.set(0, 1.15, z);
    fleur.scale.setScalar(i % 2 === 0 ? 1.0 : 0.72);
    g.add(fleur);

    if (i < count) {
      const arch = new THREE.Mesh(archGeo, mat);
      arch.position.set(0, 0.36, z + (length * 0.48) / count);
      arch.rotation.y = Math.PI / 2;
      g.add(arch);
    }
  }
  return g;
}

/**
 * Lead-clad Gothic Roof Dormer (Lucarne de Comble en Plomb) with 3D louvered lancet, colonnettes & épi de faîtage
 */
function createLeadDormer(
  leadMat: THREE.Material,
  lucarneMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  // Rear lead-clad housing tucked strictly behind the pointed dormer gable (zero corner protrusion)
  addBox(g, 1.54, 1.95, 2.25, 0, 0.98, -1.12, leadMat);

  // Steep pitched lead dormer roof aligned seamlessly with the gabled elevation
  const dormerCap = createPointedGable(1.74, 1.65, 2.35, leadMat);
  dormerCap.position.set(0, 1.94, -1.16);
  g.add(dormerCap);

  // Dark shadowed interior bay & angled wooden/lead ventilation louvers
  const darkRecessMat = new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.9 });
  addBox(g, 1.06, 1.68, 0.14, 0, 1.02, 0.02, darkRecessMat, false);
  for (let l = 0; l < 6; l++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.055, 0.16), lucarneMat);
    slat.position.set(0, 0.35 + l * 0.24, 0.08);
    slat.rotation.x = 0.45;
    g.add(slat);
  }

  // Flanking molded lead colonnettes & central Gothic mullion dividing twin lancets
  [-0.58, 0, 0.58].forEach((mx, idx) => {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(idx === 1 ? 0.055 : 0.085, idx === 1 ? 0.065 : 0.095, 1.85, 8),
      lucarneMat
    );
    shaft.position.set(mx, 0.96, 0.12);
    g.add(shaft);
  });

  // Molded 3D crocketed front gablet + towering pointed épi de faîtage finial
  const frontGable = createPointedGable(1.78, 1.72, 0.22, lucarneMat);
  frontGable.position.set(0, 1.9, 0.12);
  g.add(frontGable);

  const finial = createPinnacle(1.25, 0.12, leadMat);
  finial.position.set(0, 3.55, 0.12);
  g.add(finial);

  return g;
}

/**
 * Full 3D Sculpted Repoussé Verdigris-Copper Apostle for the Viollet-le-Duc Spire Arêtiers
 * (Genuine 360-degree sculpted statuary with gothic mantle folds, sculpted shoulders, halo & attributes)
 */
function createCopperSpireApostle(
  height: number,
  role: StatueRole,
  copperMat: THREE.Material,
  bronzeAccentMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  // Molded octagonal copper plinth base
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(height * 0.14, height * 0.16, height * 0.07, 8),
    copperMat
  );
  plinth.position.y = height * 0.035;
  plinth.castShadow = true;
  g.add(plinth);

  // Draped Gothic tunic & pleated robe silhouette via LatheGeometry
  const robePts = [
    new THREE.Vector2(height * 0.135, height * 0.07),
    new THREE.Vector2(height * 0.148, height * 0.22),
    new THREE.Vector2(height * 0.122, height * 0.44),
    new THREE.Vector2(height * 0.108, height * 0.62),
    new THREE.Vector2(height * 0.142, height * 0.74),
    new THREE.Vector2(height * 0.065, height * 0.8),
  ];
  const robe = new THREE.Mesh(new THREE.LatheGeometry(robePts, 14), copperMat);
  robe.castShadow = true;
  robe.receiveShadow = true;
  g.add(robe);

  // Sculpted vertical Gothic cloak folds wrapping chest and back 360 degrees
  for (let f = 0; f < 6; f++) {
    const fa = (f / 6) * Math.PI * 2 + 0.35;
    const pleat = new THREE.Mesh(
      new THREE.CylinderGeometry(height * 0.022, height * 0.032, height * 0.56, 6),
      copperMat
    );
    pleat.position.set(Math.sin(fa) * height * 0.115, height * 0.4, Math.cos(fa) * height * 0.115);
    g.add(pleat);
  }

  // Flowing diagonal outer mantle drape wrapping shoulders & torso
  const mantle = new THREE.Mesh(
    new THREE.CylinderGeometry(height * 0.152, height * 0.128, height * 0.42, 10, 1, false, -0.5, Math.PI * 1.45),
    copperMat
  );
  mantle.position.set(0, height * 0.56, -height * 0.01);
  mantle.rotation.z = 0.08;
  g.add(mantle);

  // Sculpted neck, head, beard, hair crown & delicate copper halo disk
  const headR = height * 0.078;
  const headY = height * 0.865;
  const head = new THREE.Mesh(new THREE.SphereGeometry(headR, 10, 8), copperMat);
  head.scale.set(0.92, 1.12, 0.96);
  head.position.set(0, headY, height * 0.012);
  head.castShadow = true;
  g.add(head);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(headR * 1.38, headR * 0.15, 6, 18),
    bronzeAccentMat
  );
  halo.position.set(0, headY + headR * 0.12, -headR * 0.65);
  g.add(halo);

  const beard = new THREE.Mesh(new THREE.ConeGeometry(headR * 0.68, headR * 1.15, 7), copperMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, headY - headR * 0.85, height * 0.055);
  g.add(beard);

  // Sculpted arms & iconic Viollet-le-Duc / Apostle attributes
  const armGeo = new THREE.CylinderGeometry(height * 0.032, height * 0.028, height * 0.26, 7);

  if (role === 'thomas-spire') {
    // Saint Thomas (self-portrait of Viollet-le-Duc): right hand raised to brow gazing UP at the spire!
    head.rotation.x = -0.35;
    const rightArm = new THREE.Mesh(armGeo, copperMat);
    rightArm.position.set(-height * 0.12, height * 0.79, height * 0.06);
    rightArm.rotation.z = 0.62;
    rightArm.rotation.x = -0.65;
    g.add(rightArm);

    const leftArm = new THREE.Mesh(armGeo, copperMat);
    leftArm.position.set(height * 0.12, height * 0.63, height * 0.06);
    leftArm.rotation.z = -0.4;
    leftArm.rotation.x = -0.55;
    g.add(leftArm);

    // Architect's inscribed measuring ruler ("EVLD") held diagonally across the chest
    const ruler = new THREE.Mesh(
      new THREE.BoxGeometry(height * 0.042, height * 0.42, height * 0.016),
      bronzeAccentMat
    );
    ruler.position.set(height * 0.06, height * 0.56, height * 0.13);
    ruler.rotation.z = 0.42;
    g.add(ruler);
  } else {
    const leftArm = new THREE.Mesh(armGeo, copperMat);
    leftArm.position.set(height * 0.13, height * 0.64, height * 0.05);
    leftArm.rotation.z = -0.32;
    leftArm.rotation.x = -0.45;
    g.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, copperMat);
    rightArm.position.set(-height * 0.13, height * 0.66, height * 0.06);
    rightArm.rotation.z = 0.28;
    rightArm.rotation.x = -0.52;
    g.add(rightArm);

    if (role === 'apostle-staff' || role === 'apostle-cross') {
      const staff = new THREE.Mesh(
        new THREE.CylinderGeometry(height * 0.014, height * 0.014, height * 0.88, 6),
        bronzeAccentMat
      );
      staff.position.set(height * 0.16, height * 0.48, height * 0.09);
      g.add(staff);
      if (role === 'apostle-cross') {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(height * 0.2, height * 0.028, height * 0.024),
          bronzeAccentMat
        );
        bar.position.set(height * 0.16, height * 0.84, height * 0.09);
        g.add(bar);
      }
    } else if (role === 'apostle-sword') {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(height * 0.028, height * 0.66, height * 0.012),
        bronzeAccentMat
      );
      blade.position.set(-height * 0.15, height * 0.4, height * 0.11);
      g.add(blade);
      const guard = new THREE.Mesh(
        new THREE.BoxGeometry(height * 0.16, height * 0.025, height * 0.028),
        bronzeAccentMat
      );
      guard.position.set(-height * 0.15, height * 0.68, height * 0.11);
      g.add(guard);
    } else if (role === 'apostle-keys') {
      const keyShaft = new THREE.Mesh(
        new THREE.CylinderGeometry(height * 0.012, height * 0.012, height * 0.28, 6),
        bronzeAccentMat
      );
      keyShaft.position.set(-height * 0.11, height * 0.68, height * 0.14);
      keyShaft.rotation.z = 0.25;
      g.add(keyShaft);
      const keyBow = new THREE.Mesh(
        new THREE.TorusGeometry(height * 0.042, height * 0.01, 6, 10),
        bronzeAccentMat
      );
      keyBow.position.set(-height * 0.08, height * 0.54, height * 0.14);
      g.add(keyBow);
    } else {
      // Gospel book or scroll held against the torso
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(height * 0.14, height * 0.19, height * 0.045),
        bronzeAccentMat
      );
      book.position.set(height * 0.04, height * 0.58, height * 0.14);
      book.rotation.y = -0.25;
      g.add(book);
    }
  }

  return g;
}

/**
 * Full 3D Sculpted Repoussé Copper Evangelist Tetramorph Symbol at the foot of each Spire Arêtier:
 * 0 = Winged Angel (Matthew), 1 = Winged Lion (Mark), 2 = Winged Ox (Luke), 3 = Eagle (John)
 */
function createCopperTetramorph(
  kind: number,
  copperMat: THREE.Material,
  bronzeAccentMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  const makeWingPair = (y: number, z: number, span: number, sweepBack: number) => {
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(span * 0.35, span * 0.85, span, span * 1.05);
    wingShape.quadraticCurveTo(span * 0.82, span * 0.32, span * 0.52, -span * 0.12);
    wingShape.lineTo(0, -span * 0.15);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.06, bevelEnabled: false });

    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(wingGeo, copperMat);
      wing.position.set(side * 0.18, y, z);
      wing.scale.x = side;
      wing.rotation.y = side * sweepBack;
      wing.rotation.z = side * 0.12;
      wing.castShadow = true;
      g.add(wing);
    });
  };

  if (kind === 0) {
    // Winged Angel of St. Matthew
    const angel = createCopperSpireApostle(2.25, 'apostle-scroll', copperMat, bronzeAccentMat);
    g.add(angel);
    makeWingPair(1.38, -0.14, 0.95, -0.42);
    return g;
  }

  if (kind === 3) {
    // Perched Royal Eagle of St. John
    const perch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.22, 8), copperMat);
    perch.position.y = 0.11;
    g.add(perch);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), copperMat);
    torso.scale.set(0.85, 1.38, 0.95);
    torso.position.set(0, 0.82, 0);
    torso.rotation.x = 0.22;
    torso.castShadow = true;
    g.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), copperMat);
    head.position.set(0, 1.44, 0.18);
    g.add(head);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 6), bronzeAccentMat);
    beak.rotation.x = Math.PI * 0.62;
    beak.position.set(0, 1.4, 0.42);
    g.add(beak);

    makeWingPair(1.05, -0.1, 1.15, -0.45);
    return g;
  }

  // Winged Lion (kind === 1) or Winged Ox (kind === 2) in crouching heraldic posture
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.38, 1.25, 10),
    copperMat
  );
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.62, 0);
  body.castShadow = true;
  g.add(body);

  // 4 crouched sculpted legs
  [
    [-0.22, 0.32, 0.44],
    [0.22, 0.32, 0.44],
    [-0.22, 0.28, -0.42],
    [0.22, 0.28, -0.42],
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.62, 7), copperMat);
    leg.position.set(lx, ly, lz);
    g.add(leg);
  });

  // Sculpted chest / mane or bull shoulders + head
  const chest = new THREE.Mesh(new THREE.SphereGeometry(kind === 1 ? 0.44 : 0.4, 10, 8), copperMat);
  chest.position.set(0, 0.84, 0.48);
  g.add(chest);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 9, 8), copperMat);
  head.position.set(0, 1.06, 0.78);
  g.add(head);

  if (kind === 2) {
    // Curved bull horns for St. Luke's Winged Ox
    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36, 6), bronzeAccentMat);
      horn.position.set(side * 0.24, 1.28, 0.82);
      horn.rotation.z = -side * 0.65;
      horn.rotation.x = 0.25;
      g.add(horn);
    });
  }

  // Curved heraldic tail
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.72, 6), copperMat);
  tail.position.set(0, 0.78, -0.68);
  tail.rotation.x = -0.55;
  g.add(tail);

  makeWingPair(0.95, 0.05, 1.08, -0.52);
  return g;
}

export function buildNotreDameCathedral(mats: MaterialLibrary): THREE.Group {
  const cathedral = new THREE.Group();
  cathedral.name = 'NotreDameCathedral';
  const sculptureCache = new Sculpture3DCache();
  activeCathedralSculptureCache = sculptureCache;
  cathedral.userData.sculptureCache = sculptureCache;

  // 1. Polished Marble Floor & Base (4 strictly non-overlapping zones at y = 0.08 to prevent Z-fighting)
  const naveFloor = new THREE.Mesh(new THREE.PlaneGeometry(43.5, 58), mats.floorMat);
  naveFloor.rotation.x = -Math.PI / 2;
  naveFloor.position.set(0, 0.08, 33);
  naveFloor.receiveShadow = true;
  cathedral.add(naveFloor);

  const transeptFloor = new THREE.Mesh(new THREE.PlaneGeometry(48, 14), mats.floorMat);
  transeptFloor.rotation.x = -Math.PI / 2;
  transeptFloor.position.set(0, 0.08, -3);
  transeptFloor.receiveShadow = true;
  cathedral.add(transeptFloor);

  const choirFloor = new THREE.Mesh(new THREE.PlaneGeometry(43.5, 30), mats.floorMat);
  choirFloor.rotation.x = -Math.PI / 2;
  choirFloor.position.set(0, 0.08, -25);
  choirFloor.receiveShadow = true;
  cathedral.add(choirFloor);

  const apseFloor = new THREE.Mesh(new THREE.CircleGeometry(22.2, 32, 0, Math.PI), mats.floorMat);
  apseFloor.rotation.x = -Math.PI / 2;
  apseFloor.position.set(0, 0.08, -40);
  apseFloor.receiveShadow = true;
  cathedral.add(apseFloor);

  // Subtle Stained-Glass Colored Light Pools projected onto the Transept/Crossing Floor
  const northLightPool = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), mats.roseLightPoolNorthMat);
  northLightPool.rotation.x = -Math.PI / 2;
  northLightPool.position.set(-9, 0.14, -3);
  cathedral.add(northLightPool);

  const southLightPool = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), mats.roseLightPoolSouthMat);
  southLightPool.rotation.x = -Math.PI / 2;
  southLightPool.position.set(9, 0.14, -3);
  cathedral.add(southLightPool);

  // 2. West Facade, Sculpted Portals, Biscornette Ironwork, Kings, Chimeras & 69m Towers
  const wf = new THREE.Group();
  cathedral.add(wf);

  // Central Portal (Portale del Giudizio Universale — non-overlapping width 14.4)
  const centerLower = createWallWithPointedArch(14.4, 14.5, 2.2, 5.8, 9.5, 5.2, mats.stoneMat);
  centerLower.position.set(0, 0, 63.0);
  wf.add(centerLower);

  const centerPortal = createGothicArchPortalFrame(5.8, 9.5, 5.2, 3.0, 6, mats.stoneDetailMat);
  centerPortal.position.set(0, 0, 63.05);
  wf.add(centerPortal);

  // Sculpted Last Judgment Tympanum & Carved Lintel
  const centerTympanum = createPointedTympanum(5.85, 9.48, 5.2, mats.tympanumMat);
  centerTympanum.position.set(0, 0, 63.35);
  wf.add(centerTympanum);
  addBox(wf, 5.9, 0.55, 1.25, 0, 5.22, 63.45, mats.stoneDetailMat);

  // Central Trumeau Pillar (grounded y=0..5.2) with Le Beau Dieu (Christ Teaching, blessing right hand & Book of Life)
  addBox(wf, 0.72, 5.2, 0.85, 0, 2.6, 63.45, mats.stoneDetailMat);
  const beauDieu = createGothicStatue(
    2.9,
    mats.stoneDetailMat,
    mats.goldMat,
    true,
    1.35,
    'beau-dieu',
    undefined,
    mats.statueMats.beauDieu
  );
  beauDieu.position.set(0, 1.35, 63.92);
  wf.add(beauDieu);

  // Open central oak doors: Exterior Biscornette wrought-iron scrollwork (+Z) & Interior carved Gothic oak paneling (-Z)
  const openDoorL = createCathedralPortalDoorLeaf(
    2.45,
    5.0,
    0.22,
    mats.portalDoorExtLeftMat,
    mats.portalDoorIntLeftMat,
    mats.darkWoodMat,
    mats.bronzeMat,
    1
  );
  openDoorL.position.set(-2.68, 2.5, 61.48);
  openDoorL.rotation.y = Math.PI / 2 - 0.26;
  wf.add(openDoorL);

  const openDoorR = createCathedralPortalDoorLeaf(
    2.45,
    5.0,
    0.22,
    mats.portalDoorExtRightMat,
    mats.portalDoorIntRightMat,
    mats.darkWoodMat,
    mats.bronzeMat,
    -1
  );
  openDoorR.position.set(2.68, 2.5, 61.48);
  openDoorR.rotation.y = -(Math.PI / 2 - 0.26);
  wf.add(openDoorR);

  // Interior West Facade (Controfacciata) Gothic Rear Portal Surround (Arrière-voussure), Lintel & Blind Dado Arcading
  const centerIntArch = createGothicArchPortalFrame(5.8, 9.5, 5.2, 0.65, 2, mats.interiorStoneMat);
  centerIntArch.rotation.y = Math.PI;
  centerIntArch.position.set(0, 0, 61.92);
  wf.add(centerIntArch);
  const centerIntTymp = createPointedTympanum(5.76, 9.42, 5.2, mats.interiorStoneMat);
  centerIntTymp.rotation.y = Math.PI;
  centerIntTymp.position.set(0, 0, 62.08);
  wf.add(centerIntTymp);
  addBox(wf, 5.9, 0.48, 0.72, 0, 5.22, 62.08, mats.stoneDetailMat);

  [-1, 1].forEach((side) => {
    const cfDado = new THREE.Mesh(new THREE.PlaneGeometry(3.85, 5.2), mats.interiorBlindArcadeMat);
    cfDado.rotation.y = Math.PI;
    cfDado.position.set(side * 5.05, 2.8, 61.86);
    wf.add(cfDado);
  });

  // All 12 Apostles on the Splayed Central Portal Jambs (6 per side) with high-relief sculpted figures
  const leftApostleRoles: StatueRole[] = [
    'apostle-keys',
    'apostle-cross',
    'apostle-staff',
    'apostle-chalice',
    'apostle-scroll',
    'apostle-sword',
  ];
  const rightApostleRoles: StatueRole[] = [
    'apostle-sword',
    'apostle-scroll',
    'apostle-cross',
    'apostle-staff',
    'apostle-chalice',
    'apostle-scroll',
  ];
  const apostleReliefCycle = [
    mats.statueMats.saintPierre,
    mats.statueMats.kingSalomon,
    mats.statueMats.beauDieu,
    mats.statueMats.kingJosaphat,
    mats.statueMats.saintPierre,
    mats.statueMats.kingDavid,
  ];
  [-1, 1].forEach((side) => {
    const roles = side < 0 ? leftApostleRoles : rightApostleRoles;
    for (let j = 0; j < 6; j++) {
      const statue = createGothicStatue(
        2.58,
        mats.stoneDetailMat,
        mats.goldMat,
        true,
        1.08,
        roles[j],
        undefined,
        apostleReliefCycle[(j + (side > 0 ? 2 : 0)) % apostleReliefCycle.length]
      );
      statue.position.set(side * (3.08 + j * 0.38), 1.05, 63.48 + j * 0.36);
      statue.rotation.y = -side * 0.45;
      wf.add(statue);
    }

    // Carved Central Portal Soubassement Dado Reliefs (Virtues & Vices in Quatrefoil Medallions)
    const centralSoubassement = createRepeatedReliefPanel(
      2.65,
      0.95,
      mats.portalSoubassementMat,
      1,
      1
    );
    centralSoubassement.position.set(side * 4.02, 0.52, 64.42);
    centralSoubassement.rotation.y = -side * 0.45;
    wf.add(centralSoubassement);
  });

  // Lateral Portals (Portail de la Vierge on North side=-1 / Portail Sainte-Anne on South side=1)
  [-1, 1].forEach((side) => {
    const tx = side * 14.5;
    const towerLower = createWallWithPointedArch(14.4, 14.5, 2.42, 4.8, 8.6, 4.8, mats.stoneMat);
    towerLower.position.set(tx, 0, 63.0);
    wf.add(towerLower);

    const sidePortal = createGothicArchPortalFrame(4.8, 8.6, 4.8, 2.5, 5, mats.stoneDetailMat);
    sidePortal.position.set(tx, 0, 63.08);
    wf.add(sidePortal);

    // Dedicated orthographic sculpted tympanum for Virgin Portal (North) & St. Anne Portal (South)
    const sideTympMat = side < 0 ? mats.tympanumVirginMat : mats.tympanumStAnneMat;
    const sideTympanum = createPointedTympanum(4.85, 8.58, 4.8, sideTympMat);
    sideTympanum.position.set(tx, 0, 63.28);
    wf.add(sideTympanum);
    addBox(wf, 4.9, 0.48, 1.1, tx, 4.8, 63.35, mats.stoneDetailMat);

    // High-Fidelity Double-Sided Oak Portal Doors: Exterior Biscornette (+Z) & Interior Coffered Gothic Oak (-Z)
    const sideDoorL = createCathedralPortalDoorLeaf(
      2.3,
      4.76,
      0.34,
      mats.portalDoorExtLeftMat,
      mats.portalDoorIntLeftMat,
      mats.darkWoodMat,
      mats.bronzeMat,
      1
    );
    sideDoorL.position.set(tx - 1.16, 2.38, 62.62);
    wf.add(sideDoorL);

    const sideDoorR = createCathedralPortalDoorLeaf(
      2.3,
      4.76,
      0.34,
      mats.portalDoorExtRightMat,
      mats.portalDoorIntRightMat,
      mats.darkWoodMat,
      mats.bronzeMat,
      -1
    );
    sideDoorR.position.set(tx + 1.16, 2.38, 62.62);
    wf.add(sideDoorR);

    // Molded oak central meeting astragal (battement) on the interior side of the lateral double doors
    addBox(wf, 0.14, 4.76, 0.1, tx, 2.38, 62.42, mats.darkWoodMat, false);

    // Interior West Aisle Gothic Rear Portal Surround (Arrière-voussure), Stone Lintel & Flanking Blind Dado Arcading
    const sideIntArch = createGothicArchPortalFrame(4.8, 8.6, 4.8, 0.65, 2, mats.interiorStoneMat);
    sideIntArch.rotation.y = Math.PI;
    sideIntArch.position.set(tx, 0, 61.82);
    wf.add(sideIntArch);
    const sideIntTymp = createPointedTympanum(4.78, 8.54, 4.8, mats.interiorStoneMat);
    sideIntTymp.rotation.y = Math.PI;
    sideIntTymp.position.set(tx, 0, 62.12);
    wf.add(sideIntTymp);
    addBox(wf, 4.9, 0.44, 0.72, tx, 4.8, 62.08, mats.stoneDetailMat);

    [-4.65, 4.65].forEach((ox) => {
      const sideDado = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 5.4), mats.interiorBlindArcadeMat);
      sideDado.rotation.y = Math.PI;
      sideDado.position.set(tx + ox, 2.85, 61.76);
      wf.add(sideDado);
    });
    const sideIntFrieze = createRepeatedReliefPanel(14.2, 0.54, mats.interiorFriezeMat, 3, 1);
    sideIntFrieze.rotation.y = Math.PI;
    sideIntFrieze.position.set(tx, 10.62, 61.76);
    wf.add(sideIntFrieze);

    // Grounded Side Trumeau Pillar (y=0..4.8) & Trumeau Statue:
    // - North (Portail de la Vierge): Virgin & Child crushing the Serpent of Eden
    // - South (Portail Sainte-Anne): Bishop Saint Marcel plunging his crosier into the dragon
    addBox(wf, 0.62, 4.8, 0.72, tx, 2.4, 63.22, mats.stoneDetailMat);
    const trumeauRole: StatueRole = side < 0 ? 'vierge-enfant' : 'saint-marcel-dragon';
    const trumeauRelief =
      side < 0 ? mats.statueMats.viergeTrumeau : mats.statueMats.saintMarcel;
    const sideTrumeau = createGothicStatue(
      2.58,
      mats.stoneDetailMat,
      mats.goldMat,
      true,
      1.25,
      trumeauRole,
      undefined,
      trumeauRelief
    );
    sideTrumeau.position.set(tx, 1.25, 63.52);
    wf.add(sideTrumeau);

    // 8 Specific Jamb Statues per Lateral Portal (4 on left jamb, 4 on right jamb):
    // - Virgin Portal left jamb: Emperor Constantine, Angel, Saint Denis Cephalophore (holding his severed head!), Angel
    // - Virgin Portal right jamb: St. John the Baptist, St. Stephen, Saint Genevieve (with candle), Pope St. Sylvester
    // - St. Anne Portal jambs: King David, King Solomon, St. Peter, St. Paul, St. Germanus, etc.
    const virginLeftRoles: StatueRole[] = [
      'king-of-judah',
      'angel-taper',
      'saint-denis-cephalophore',
      'angel-taper',
    ];
    const virginLeftMats = [
      mats.statueMats.kingDavid,
      mats.statueMats.angeCeroferaire,
      mats.statueMats.saintDenis,
      mats.statueMats.angeCeroferaire,
    ];
    const virginRightRoles: StatueRole[] = [
      'apostle-cross',
      'apostle-scroll',
      'saint-genevieve',
      'bishop',
    ];
    const virginRightMats = [
      mats.statueMats.saintPierre,
      mats.statueMats.beauDieu,
      mats.statueMats.sainteGenevieve,
      mats.statueMats.saintMarcel,
    ];
    const stAnneLeftRoles: StatueRole[] = [
      'king-of-judah',
      'king-of-judah',
      'apostle-keys',
      'apostle-sword',
    ];
    const stAnneLeftMats = [
      mats.statueMats.kingDavid,
      mats.statueMats.kingSalomon,
      mats.statueMats.saintPierre,
      mats.statueMats.kingEzechias,
    ];
    const stAnneRightRoles: StatueRole[] = [
      'bishop',
      'ecclesia',
      'king-of-judah',
      'apostle-scroll',
    ];
    const stAnneRightMats = [
      mats.statueMats.saintMarcel,
      mats.statueMats.ecclesia,
      mats.statueMats.kingJosaphat,
      mats.statueMats.saintPierre,
    ];

    [-1, 1].forEach((js) => {
      const jambRoles =
        side < 0
          ? js < 0
            ? virginLeftRoles
            : virginRightRoles
          : js < 0
            ? stAnneLeftRoles
            : stAnneRightRoles;
      const jambMats =
        side < 0
          ? js < 0
            ? virginLeftMats
            : virginRightMats
          : js < 0
            ? stAnneLeftMats
            : stAnneRightMats;
      for (let k = 0; k < 4; k++) {
        const st = createGothicStatue(
          2.38,
          mats.stoneDetailMat,
          mats.goldMat,
          true,
          1.05,
          jambRoles[k],
          mats.candleGlowMat,
          jambMats[k]
        );
        st.position.set(tx + js * (2.56 + k * 0.36), 1.02, 63.44 + k * 0.35);
        st.rotation.y = -js * 0.42;
        wf.add(st);
      }

      // Carved Lateral Portal Soubassement Dado Reliefs (Labors of the Months & Zodiac Medallions)
      const sideSoubassement = createRepeatedReliefPanel(
        1.85,
        0.92,
        mats.portalSoubassementMat,
        1,
        1
      );
      sideSoubassement.position.set(tx + js * 3.12, 0.5, 64.02);
      sideSoubassement.rotation.y = -js * 0.42;
      wf.add(sideSoubassement);
    });

    // Portal Gable embedded deeply into the portal archivolts & facade with Rayonnant blind tracery
    const portalGable = createPointedGable(
      7.2,
      4.9,
      2.2,
      mats.stoneDetailMat,
      mats.gothicGableMat
    );
    portalGable.position.set(tx, 9.2, 64.25);
    wf.add(portalGable);
  });

  // Central Portal Gable deeply embedded back into the central facade masonry with Rayonnant blind tracery
  const centerGable = createPointedGable(
    8.6,
    4.8,
    2.6,
    mats.stoneDetailMat,
    mats.gothicGableMat
  );
  centerGable.position.set(0, 9.75, 64.45);
  wf.add(centerGable);

  // Gallery of Kings (28 Kings of Judah firmly seated on the 14.8m cornice with full-height colonnettes, crowns, scepters & orbs)
  addBox(wf, 44.2, 0.85, 3.6, 0, 14.4, 63.25, mats.stoneDetailMat);
  const kingsLowerFrieze = createRepeatedReliefPanel(44.2, 0.78, mats.foliateFriezeMat, 9, 1);
  kingsLowerFrieze.position.set(0, 14.4, 65.07);
  wf.add(kingsLowerFrieze);
  addBox(wf, 43.5, 4.4, 2.5, 0, 16.7, 62.95, mats.stoneMat);

  const kingMatsCycle = [
    mats.statueMats.kingDavid,
    mats.statueMats.kingSalomon,
    mats.statueMats.kingEzechias,
    mats.statueMats.kingJosaphat,
  ];
  const nicheColGeo = new THREE.CylinderGeometry(0.085, 0.085, 4.05, 6);
  for (let i = 0; i < 28; i++) {
    const kx = -20.2 + i * (40.4 / 27);
    const king = createGothicStatue(
      2.95,
      mats.stoneDetailMat,
      mats.goldMat,
      true,
      0,
      'king-of-judah',
      undefined,
      kingMatsCycle[i % 4]
    );
    // Seated flush onto lower cornice top (14.4 + 0.425 = 14.825)
    king.position.set(kx, 14.8, 64.32);
    wf.add(king);

    const nicheCol = new THREE.Mesh(nicheColGeo, mats.stoneDetailMat);
    nicheCol.position.set(kx + 0.74, 16.78, 64.5);
    wf.add(nicheCol);
  }
  // Leftmost closing colonnette for symmetric framing
  const firstNicheCol = new THREE.Mesh(nicheColGeo, mats.stoneDetailMat);
  firstNicheCol.position.set(-20.2 - 0.74, 16.78, 64.5);
  wf.add(firstNicheCol);

  addBox(wf, 44.4, 1.0, 3.8, 0, 19.1, 63.4, mats.stoneDetailMat);
  const kingsUpperFrieze = createRepeatedReliefPanel(44.4, 0.88, mats.foliateFriezeMat, 9, 1);
  kingsUpperFrieze.position.set(0, 19.1, 65.32);
  wf.add(kingsUpperFrieze);

  // Openwork Pierced Gothic Quatrefoil Balustrade at the 19.6m Virgin & Rose Gallery level
  const roseBalustrade = createOpenworkBalustrade(
    43.8,
    1.15,
    0.48,
    mats.balustradeQuatrefoilMat,
    mats.stoneDetailMat
  );
  roseBalustrade.position.set(0, 19.6, 65.12);
  wf.add(roseBalustrade);

  // West Rose Window level (with 3D Rayonnant stone tracery spokes & concentric rings)
  const roseWall = createWallWithCircleHole(14.4, 15.5, 2.2, 4.85, 7.5, mats.stoneMat);
  roseWall.position.set(0, 19.2, 63.0);
  wf.add(roseWall);

  const westRose = createRoseAssembly(
    4.85,
    mats.westRoseMat,
    mats.stoneDetailMat,
    mats.traceryStoneMat,
    'west'
  );
  westRose.position.set(0, 26.7, 63.15);
  wf.add(westRose);

  // Virgin & Child (Vierge à l'Enfant) flanked by two Candlestick-Bearing Angels (Anges Céroféraires)
  // plus Adam & Eve on the lateral buttress projections at the 19.6m balustrade level
  const virginStatue = createGothicStatue(
    3.6,
    mats.stoneDetailMat,
    mats.goldMat,
    false,
    0,
    'vierge-enfant',
    undefined,
    mats.statueMats.viergeTrumeau
  );
  virginStatue.position.set(0, 19.58, 64.55);
  wf.add(virginStatue);
  [-1.9, 1.9].forEach((ax) => {
    const angel = createGothicStatue(
      2.9,
      mats.stoneDetailMat,
      mats.goldMat,
      false,
      0,
      'angel-taper',
      mats.candleGlowMat,
      mats.statueMats.angeCeroferaire
    );
    angel.position.set(ax, 19.58, 64.5);
    wf.add(angel);
  });
  [-7.25, 7.25].forEach((bx, idx) => {
    const adamEve = createGothicStatue(
      2.75,
      mats.stoneDetailMat,
      undefined,
      true,
      0,
      'adam-eve',
      undefined,
      idx === 0 ? mats.statueMats.saintPierre : mats.statueMats.sainteGenevieve
    );
    adamEve.position.set(bx, 19.58, 65.45);
    wf.add(adamEve);
  });

  [-1, 1].forEach((side) => {
    const tx = side * 14.5;
    addBox(wf, 14.4, 15.5, 2.42, tx, 27.0, 62.95, mats.stoneMat);
    [-2.3, 2.3].forEach((dx) => {
      const wfGlass = createPointedArchGlassPair(
        2.6,
        10.6,
        7.5,
        mats.lancetMat,
        mats.traceryStoneMat,
        2
      );
      wfGlass.position.set(tx + dx, 21.2, 64.18);
      wf.add(wfGlass);
      const frame = createGothicArchPortalFrame(2.6, 10.6, 7.5, 0.75, 2, mats.stoneDetailMat);
      frame.position.set(tx + dx, 21.2, 63.92);
      wf.add(frame);
    });
  });

  // Grand Gallery (Colonnade of Chimeras — 46m level)
  addBox(wf, 44.2, 0.9, 3.4, 0, 34.8, 63.3, mats.stoneDetailMat);
  const grandLowerFrieze = createRepeatedReliefPanel(44.2, 0.82, mats.foliateFriezeMat, 9, 1);
  grandLowerFrieze.position.set(0, 34.8, 65.02);
  wf.add(grandLowerFrieze);
  addBox(wf, 43.5, 9.4, 1.8, 0, 39.8, 62.3, mats.stoneMat);
  const grandColGeo = new THREE.CylinderGeometry(0.16, 0.16, 8.6, 7);
  const grandCapGeo = new THREE.BoxGeometry(0.46, 0.34, 0.46);
  const grandColStep = 41.0 / 23;
  for (let i = 0; i < 24; i++) {
    const gx = -20.5 + i * grandColStep;
    const col = new THREE.Mesh(grandColGeo, mats.stoneDetailMat);
    col.position.set(gx, 39.5, 64.25);
    col.castShadow = true;
    wf.add(col);
    const cap = new THREE.Mesh(grandCapGeo, mats.stoneDetailMat);
    cap.position.set(gx, 43.82, 64.25);
    wf.add(cap);
    // Pointed Gothic arcade header linking each pair of slender Grand Gallery columns
    if (i < 23) {
      const archMidX = gx + grandColStep / 2;
      const archRing = new THREE.Mesh(
        new THREE.TorusGeometry(grandColStep * 0.48, 0.11, 6, 12, Math.PI),
        mats.stoneDetailMat
      );
      archRing.position.set(archMidX, 43.1, 64.25);
      wf.add(archRing);
    }
  }
  addBox(wf, 44.6, 1.2, 3.8, 0, 44.6, 63.3, mats.stoneDetailMat);
  const grandUpperFrieze = createRepeatedReliefPanel(44.6, 1.05, mats.foliateFriezeMat, 9, 1);
  grandUpperFrieze.position.set(0, 44.6, 65.22);
  wf.add(grandUpperFrieze);

  // Gallery of Chimeras Openwork Quatrefoil Front Balustrade & Sculpted Chimeras (including Le Stryge!)
  const chimeraBalustrade = createOpenworkBalustrade(
    44.6,
    1.35,
    0.58,
    mats.balustradeQuatrefoilMat,
    mats.stoneDetailMat
  );
  chimeraBalustrade.position.set(0, 45.18, 64.92);
  wf.add(chimeraBalustrade);
  const chimeraXs = [-21.4, -17.5, -13.5, -9.2, -5.0, 0, 5.0, 9.2, 13.5, 17.5, 21.4];
  chimeraXs.forEach((cx, idx) => {
    const isStryge = idx === 0;
    const ch = createChimeraSculpture(
      mats.stoneDetailMat,
      isStryge ? 1.55 : 1.15,
      mats.statueMats.leStryge
    );
    // Seated flush on balustrade top (45.85 + 0.675 = 46.525)
    ch.position.set(cx, 46.48, 64.92);
    ch.rotation.y = isStryge ? -0.35 : (idx - 5) * 0.04;
    wf.add(ch);
  });

  // 4 Main West Facade Buttresses with Corner Gargoyle Waterspouts at 45m AND
  // the 4 Monumental Gothic Buttress Niche Statues at Portal Level:
  // St. Stephen (x=-21.2), Ecclesia (x=-7.25), Synagoga (x=7.25), and St. Denis (x=21.2)!
  const buttressNicheRoles: StatueRole[] = [
    'apostle-scroll',
    'ecclesia',
    'synagoga',
    'saint-denis-cephalophore',
  ];
  const buttressNicheMats = [
    mats.statueMats.saintPierre,
    mats.statueMats.ecclesia,
    mats.statueMats.synagoga,
    mats.statueMats.saintDenis,
  ];
  [-21.2, -7.25, 7.25, 21.2].forEach((bx, bIdx) => {
    addBox(wf, 2.25, 45.2, 3.85, bx, 22.6, 63.65, mats.stoneDetailMat);
    const spout = createGargoyleSpout(mats.stoneDetailMat, 2.2);
    spout.position.set(bx, 44.5, 65.4);
    wf.add(spout);

    // Rayonnant Blind Arcade Wall Panels recessed into the monumental West Facade buttress faces
    const lowerButtressTracery = createRepeatedReliefPanel(1.92, 5.4, mats.blindArcadeMat, 1, 1);
    lowerButtressTracery.position.set(bx, 10.6, 65.6);
    wf.add(lowerButtressTracery);

    const upperButtressTracery = createRepeatedReliefPanel(1.92, 11.2, mats.blindArcadeMat, 1, 2);
    upperButtressTracery.position.set(bx, 27.2, 65.6);
    wf.add(upperButtressTracery);

    // Sculpted Buttress Tabernacle Niche & Monumental Statue (Ecclesia / Synagoga / St. Stephen / St. Denis)
    const nicheStatue = createGothicStatue(
      2.85,
      mats.stoneDetailMat,
      mats.goldMat,
      true,
      1.6,
      buttressNicheRoles[bIdx],
      undefined,
      buttressNicheMats[bIdx]
    );
    nicheStatue.position.set(bx, 1.6, 65.62);
    wf.add(nicheStatue);
  });

  // North & South Bell Towers (69m) — rear body butts cleanly behind facade wall (z=50.6..61.75) to eliminate Z-fighting
  [-1, 1].forEach((side) => {
    const tx = side * 14.75;
    addBox(wf, 13.9, 44.6, 11.1, tx, 22.3, 56.2, mats.stoneMat);

    const towerUpper = new THREE.Group();
    towerUpper.position.set(tx, 45.0, 58.0);
    wf.add(towerUpper);

    // Projecting wrap-around stone gallery cornice & walkway floor at base of upper tower (45m level)
    addBox(towerUpper, 15.8, 1.15, 13.6, 0, -0.42, 0, mats.stoneDetailMat);
    // Continuous wrap-around openwork quatrefoil stone balustrade parapet supporting side & rear chimeras
    const sideBalOuter = createOpenworkBalustrade(
      13.4,
      1.32,
      0.56,
      mats.balustradeQuatrefoilMat,
      mats.stoneDetailMat
    );
    sideBalOuter.rotation.y = Math.PI / 2;
    sideBalOuter.position.set(side * 7.55, 0.12, 0);
    towerUpper.add(sideBalOuter);

    const sideBalInner = createOpenworkBalustrade(
      13.4,
      1.32,
      0.56,
      mats.balustradeQuatrefoilMat,
      mats.stoneDetailMat
    );
    sideBalInner.rotation.y = Math.PI / 2;
    sideBalInner.position.set(-side * 7.55, 0.12, 0);
    towerUpper.add(sideBalInner);

    const rearBal = createOpenworkBalustrade(
      15.6,
      1.32,
      0.56,
      mats.balustradeQuatrefoilMat,
      mats.stoneDetailMat
    );
    rearBal.position.set(0, 0.12, -6.45);
    towerUpper.add(rearBal);

    addBox(towerUpper, 13.4, 23.6, 11.4, 0, 11.8, 0, mats.stoneMat);

    [-6.25, 6.25].forEach((cx) => {
      [-5.25, 5.25].forEach((cz) => {
        addBox(towerUpper, 1.9, 23.2, 1.9, cx, 11.6, cz, mats.stoneDetailMat);
        const pin = createPinnacle(4.4, 0.58, mats.stoneDetailMat);
        pin.position.set(cx, 24.35, cz);
        towerUpper.add(pin);
      });
    });

    // Side balustrade chimeras seated firmly on top of the projecting stone parapet (y = 1.4)
    [-4.4, 0, 4.4].forEach((cz) => {
      const sideChimera = createChimeraSculpture(
        mats.stoneDetailMat,
        1.25,
        mats.statueMats.leStryge
      );
      sideChimera.position.set(side * 7.55, 1.4, cz);
      sideChimera.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      towerUpper.add(sideChimera);
    });

    // Front (West) and Rear (East) Twin Pointed Belfry Lancets with 3D Sloped Abat-Son Louvers & Stone Tracery
    [-2.85, 2.85].forEach((dx) => {
      const frontBelfry = createBelfryLancetBay(
        2.8,
        15.6,
        11.8,
        mats.louverMat,
        mats.leadMat,
        mats.stoneDetailMat,
        mats.traceryStoneMat
      );
      frontBelfry.position.set(dx, 4.2, 5.7);
      towerUpper.add(frontBelfry);

      const rearBelfry = createBelfryLancetBay(
        2.8,
        15.6,
        11.8,
        mats.louverMat,
        mats.leadMat,
        mats.stoneDetailMat,
        mats.traceryStoneMat
      );
      rearBelfry.rotation.y = Math.PI;
      rearBelfry.position.set(dx, 4.2, -5.7);
      towerUpper.add(rearBelfry);
    });

    // Outer & Inner Lateral Twin Pointed Belfry Lancets with matching stone archivolts & louvers
    [-2.35, 2.35].forEach((dz) => {
      const rightBelfry = createBelfryLancetBay(
        2.4,
        15.6,
        11.8,
        mats.louverMat,
        mats.leadMat,
        mats.stoneDetailMat,
        mats.traceryStoneMat
      );
      rightBelfry.rotation.y = Math.PI / 2;
      rightBelfry.position.set(6.7, 4.2, dz);
      towerUpper.add(rightBelfry);

      const leftBelfry = createBelfryLancetBay(
        2.4,
        15.6,
        11.8,
        mats.louverMat,
        mats.leadMat,
        mats.stoneDetailMat,
        mats.traceryStoneMat
      );
      leftBelfry.rotation.y = -Math.PI / 2;
      leftBelfry.position.set(-6.7, 4.2, dz);
      towerUpper.add(leftBelfry);
    });

    addBox(towerUpper, 14.5, 1.3, 12.5, 0, 23.85, 0, mats.stoneDetailMat);
    [-5.9, 5.9].forEach((bz) => {
      const topBalFB = createOpenworkBalustrade(
        13.8,
        1.15,
        0.42,
        mats.balustradeQuatrefoilMat,
        mats.stoneDetailMat
      );
      topBalFB.position.set(0, 24.45, bz);
      towerUpper.add(topBalFB);
    });
    [-6.7, 6.7].forEach((bx) => {
      const topBalLR = createOpenworkBalustrade(
        11.8,
        1.15,
        0.42,
        mats.balustradeQuatrefoilMat,
        mats.stoneDetailMat
      );
      topBalLR.rotation.y = Math.PI / 2;
      topBalLR.position.set(bx, 24.45, 0);
      towerUpper.add(topBalLR);
    });
  });

  // Monumental Interior Grand Orgue (François Thierry 1733 / Clicquot 1788 / Cavaillé-Coll 1868 — ~8,000 pipes)
  const organGroup = new THREE.Group();
  organGroup.position.set(0, 11.8, 59.9);
  wf.add(organGroup);

  // Grounded Gothic Stone & Oak Tribune Arcade underneath the organ (3 arches spanning the west narthex)
  [-5.8, -2.15, 2.15, 5.8].forEach((px) => {
    const tribPier = createColumn(
      0.46,
      11.4,
      mats.interiorStoneMat,
      mats.stoneDetailMat,
      mats.interiorCapitalMat
    );
    tribPier.position.set(px, -11.8, -1.75);
    organGroup.add(tribPier);
    addBox(organGroup, 0.92, 1.05, 4.4, px, -0.75, 0.35, mats.stoneDetailMat);
  });

  // Molded stone tribune platform & Louis XV carved oak & 24k gilded gallery parapet flanking Positif de dos
  addBox(organGroup, 13.4, 1.2, 4.8, 0, 0, 0.1, mats.stoneDetailMat);
  addBox(organGroup, 13.4, 0.22, 0.5, 0, 0.72, -2.15, mats.darkWoodMat);
  addBox(organGroup, 13.4, 0.2, 0.46, 0, 1.88, -2.15, mats.darkWoodMat);
  addBox(organGroup, 13.45, 0.12, 0.52, 0, 2.02, -2.15, mats.goldMat);

  // Louis XV carved oak & gilded gallery front panels flanking the Positif de dos
  [-4.25, 4.25].forEach((gx) => {
    addBox(organGroup, 4.45, 1.06, 0.24, gx, 1.32, -2.15, mats.darkWoodMat, false);
    const parPanel = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 1.0), mats.organCaseworkMat);
    parPanel.rotation.y = Math.PI;
    parPanel.position.set(gx, 1.32, -2.29);
    organGroup.add(parPanel);
  });

  // Helper to add a gleaming silver-tin Montre organ pipe with conical foot, chamfered mouth/labium & bevel lip
  const addOrganPipe = (
    parent: THREE.Object3D,
    px: number,
    baseY: number,
    pz: number,
    radius: number,
    totalH: number
  ) => {
    const footH = Math.min(0.72, totalH * 0.19);
    const bodyH = Math.max(0.35, totalH - footH);
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 0.26, footH, 10),
      mats.organPipeMat
    );
    foot.position.set(px, baseY + footH / 2, pz);
    parent.add(foot);

    // Authentic chamfered dark mouth (labium) & brass upper lip accent
    const mouth = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.04, radius * 1.04, 0.085, 10),
      mats.bronzeMat
    );
    mouth.position.set(px, baseY + footH + 0.04, pz);
    parent.add(mouth);

    const upperLip = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.02, radius * 1.06, 0.055, 10),
      mats.goldMat
    );
    upperLip.position.set(px, baseY + footH + 0.11, pz);
    parent.add(upperLip);

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, bodyH, 12),
      mats.organPipeMat
    );
    body.position.set(px, baseY + footH + bodyH / 2, pz);
    parent.add(body);
  };

  // Positif de dos (sculpted forward miniature Louis XV organ case centered on the tribune railing)
  const positif = new THREE.Group();
  positif.position.set(0, 0.65, -2.45);
  organGroup.add(positif);
  addBox(positif, 3.85, 2.75, 1.05, 0, 1.38, 0.2, mats.darkWoodMat);
  addBox(positif, 4.05, 0.24, 1.22, 0, 2.82, 0.18, mats.goldMat);
  // Carved Louis XV gilded oak panels on Positif de dos front face & flanking flats
  const posFront = new THREE.Mesh(new THREE.PlaneGeometry(3.75, 2.55), mats.organCaseworkMat);
  posFront.rotation.y = Math.PI;
  posFront.position.set(0, 1.38, -0.34);
  positif.add(posFront);
  [-0.72, 0.72].forEach((pfx) => {
    for (let pp = -2; pp <= 2; pp++) {
      const ph = 1.68 + (2 - Math.abs(pp)) * 0.12;
      addOrganPipe(positif, pfx + pp * 0.12, 0.52, -0.44, 0.04, ph);
    }
    const posFlatShade = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.34), mats.organPipeShadeMat);
    posFlatShade.rotation.y = Math.PI;
    posFlatShade.position.set(pfx, 2.38, -0.48);
    positif.add(posFlatShade);
  });

  [-1.45, 0, 1.45].forEach((tx, idx) => {
    const th = idx === 1 ? 2.55 : 2.15;
    addBox(positif, 0.85, 0.42, 0.85, tx, 0.22, -0.35, mats.darkWoodMat);
    addBox(positif, 0.92, 0.26, 0.92, tx, 0.55 + th, -0.35, mats.goldMat);
    for (let p = -2; p <= 2; p++) {
      const a = (p / 2) * 0.85;
      addOrganPipe(
        positif,
        tx + Math.sin(a) * 0.34,
        0.44,
        -0.46 - Math.cos(a) * 0.22,
        0.055,
        th * (0.9 + Math.cos(a) * 0.1)
      );
    }
    // Pierced gilded acanthus pipe shade curving across top of each Positif pipe tower
    const pShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.42, 12, 1, true, Math.PI * 0.55, Math.PI * 0.9),
      mats.organPipeShadeMat
    );
    pShade.position.set(tx, 0.36 + th, -0.36);
    positif.add(pShade);

    // Sculpted 24k gilded baroque angel finial atop central Positif turret (TRUE 3D Volumetric)
    if (idx === 1) {
      const pAngel = createVolumetricSculptureMesh(
        mats.organFinialAngelMat,
        {
          width: 0.78,
          height: 1.28,
          depth: 0.34,
          cols: 42,
          rows: 68,
          frontRatio: 0.5,
          reliefStrength: 0.24,
          draperyBack: false,
          mirrorBackTexture: true,
        },
        sculptureCache
      );
      pAngel.rotation.y = Math.PI;
      pAngel.position.set(tx, 0.66 + th, -0.36);
      positif.add(pAngel);
    }
  });

  // 5-Manual Cavaillé-Coll Organist Console (ivory/ebony manuals, drawknob stop-jambs, music desk & bench)
  addBox(organGroup, 2.25, 1.38, 1.02, 0, 1.28, -0.95, mats.darkWoodMat);
  for (let m = 0; m < 5; m++) {
    addBox(
      organGroup,
      1.38,
      0.045,
      0.13,
      0,
      1.36 + m * 0.085,
      -1.42 + m * 0.068,
      mats.altarMarbleMat,
      false
    );
  }
  // Twin terraced stop-jamb wings with porcelain drawknobs
  [-0.92, 0.92].forEach((sx) => {
    const jamb = addBox(organGroup, 0.34, 0.62, 0.42, sx, 1.62, -1.24, mats.darkWoodMat, false);
    jamb.rotation.y = sx > 0 ? -0.35 : 0.35;
  });
  // Illuminated music desk & organist oak bench
  const musicDesk = addBox(organGroup, 1.1, 0.42, 0.04, 0, 1.96, -1.04, mats.naveOakWoodMat, false);
  musicDesk.rotation.x = -0.25;
  addBox(organGroup, 1.55, 0.08, 0.38, 0, 1.12, -1.86, mats.naveOakWoodMat, false);

  // Main Louis XV Dark Oak Buffet Casing clad in photographic carved oak & 24k gilded rocaille paneling
  addBox(organGroup, 12.6, 2.35, 2.05, 0, 1.78, 0.92, mats.darkWoodMat);
  const buffetBaseFront = new THREE.Mesh(
    new THREE.PlaneGeometry(12.45, 2.22),
    mats.organCaseworkMat
  );
  buffetBaseFront.rotation.y = Math.PI;
  buffetBaseFront.position.set(0, 1.78, -0.125);
  organGroup.add(buffetBaseFront);

  addBox(organGroup, 12.8, 0.26, 2.25, 0, 3.05, 0.88, mats.goldMat);
  addBox(organGroup, 12.4, 8.6, 1.75, 0, 7.35, 1.08, mats.darkWoodMat);
  // Carved dark-oak & gilded backing visible cleanly behind the silver-tin pipe ranks
  const buffetUpperBack = new THREE.Mesh(
    new THREE.PlaneGeometry(12.2, 8.2),
    mats.organCaseworkMat
  );
  buffetUpperBack.rotation.y = Math.PI;
  buffetUpperBack.position.set(0, 7.35, 0.19);
  organGroup.add(buffetUpperBack);
  addBox(organGroup, 12.85, 0.42, 2.1, 0, 11.75, 0.96, mats.goldMat);

  // 18 Horizontal Brass "En Chamade" Trumpet Pipes with flared 3D trumpet bells projecting into the nave
  const chamadeBellGeo = new THREE.CylinderGeometry(0.115, 0.058, 0.26, 10, 1, true);
  mats.goldMat.side = THREE.DoubleSide;
  for (let c = -9; c <= 9; c++) {
    if (c === 0) continue;
    const cx = c * 0.56;
    const len = 1.38 - Math.abs(c) * 0.055;
    const chamade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.022, len, 8),
      mats.goldMat
    );
    chamade.rotation.x = Math.PI / 2;
    chamade.position.set(cx, 3.24, -0.18 - len / 2);
    organGroup.add(chamade);

    // Flared brass trumpet bell (pavillon) at the projecting nave tip
    const bell = new THREE.Mesh(chamadeBellGeo, mats.goldMat);
    bell.rotation.x = -Math.PI / 2;
    bell.position.set(cx, 3.24, -0.18 - len - 0.1);
    organGroup.add(bell);
  }

  // Authentic 18th-Century Gilded Rococo Sunburst Clock Dial (Horloge du Grand Orgue) with Roman Numerals I–XII
  const clockDial = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.78), mats.organClockMat);
  clockDial.rotation.y = Math.PI;
  clockDial.position.set(0, 2.04, -0.22);
  organGroup.add(clockDial);

  // 5 Sculpted Semicircular Projecting Pipe Towers (Outer 32ft Bass, Intermediate, & Soaring Central Tower)
  const organTowers: Array<[number, number, number, number, number]> = [
    [-5.25, 1.72, 9.6, 5, 0.145],
    [-2.62, 1.28, 7.4, 5, 0.11],
    [0.0, 1.85, 10.6, 7, 0.135],
    [2.62, 1.28, 7.4, 5, 0.11],
    [5.25, 1.72, 9.6, 5, 0.145],
  ];

  organTowers.forEach(([ox, ow, oh, pipeCount, pipeR]) => {
    // Sculpted corbelled oak tower base with gilded acanthus molding
    const corbel = new THREE.Mesh(
      new THREE.CylinderGeometry(ow * 0.58, ow * 0.28, 1.15, 12),
      mats.darkWoodMat
    );
    corbel.position.set(ox, 2.55, -0.12);
    organGroup.add(corbel);
    const baseRing = new THREE.Mesh(
      new THREE.CylinderGeometry(ow * 0.62, ow * 0.6, 0.26, 12),
      mats.goldMat
    );
    baseRing.position.set(ox, 3.16, -0.12);
    organGroup.add(baseRing);

    // Semicircular array of gleaming silver-tin Montre pipes
    for (let p = 0; p < pipeCount; p++) {
      const frac = pipeCount === 1 ? 0 : p / (pipeCount - 1) - 0.5;
      const angle = frac * Math.PI * 0.85;
      const px = ox + Math.sin(angle) * (ow * 0.46);
      const pz = -0.14 - Math.cos(angle) * (ow * 0.42);
      const ph = oh * (0.88 + Math.cos(angle) * 0.12);
      addOrganPipe(organGroup, px, 3.24, pz, pipeR, ph);
    }

    // Pierced 24k Gilded Baroque Acanthus Pipe Shade (Claire-voie dorée) curving gracefully across top of tower pipes
    const towerShade = new THREE.Mesh(
      new THREE.CylinderGeometry(ow * 0.58, ow * 0.58, 0.92, 16, 1, true, Math.PI * 0.54, Math.PI * 0.92),
      mats.organPipeShadeMat
    );
    towerShade.position.set(ox, 3.12 + oh - 0.25, -0.12);
    organGroup.add(towerShade);

    // Projecting molded oak & gilded tower crown entablature
    const crownCap = new THREE.Mesh(
      new THREE.CylinderGeometry(ow * 0.68, ow * 0.6, 0.54, 12),
      mats.darkWoodMat
    );
    crownCap.position.set(ox, 3.45 + oh, -0.12);
    organGroup.add(crownCap);
    const goldCrest = new THREE.Mesh(
      new THREE.CylinderGeometry(ow * 0.72, ow * 0.68, 0.22, 12),
      mats.goldMat
    );
    goldCrest.position.set(ox, 3.82 + oh, -0.12);
    organGroup.add(goldCrest);

    // Sculpted 24k Gilded Baroque Trumpeting Angel atop Flaming Urn (TRUE 3D Volumetric Sculpture)
    const finialH = ox === 0 ? 2.65 : 2.15;
    const finialW = finialH * 0.64;
    const finialAngel = createVolumetricSculptureMesh(
      mats.organFinialAngelMat,
      {
        width: finialW,
        height: finialH,
        depth: ox === 0 ? 0.52 : 0.44,
        cols: 44,
        rows: 72,
        frontRatio: 0.5,
        reliefStrength: 0.25,
        draperyBack: false,
        mirrorBackTexture: true,
      },
      sculptureCache
    );
    finialAngel.rotation.y = Math.PI;
    finialAngel.position.set(ox, 3.91 + oh, -0.14);
    organGroup.add(finialAngel);
  });

  // 4 Two-Tier Intermediate Pipe Flats (Plates-faces) with pierced gilded acanthus pipe shades (claire-voies)
  const pipeFlats: Array<[number, number, number]> = [
    [-3.95, 1.05, 7.6],
    [-1.32, 1.15, 8.2],
    [1.32, 1.15, 8.2],
    [3.95, 1.05, 7.6],
  ];

  pipeFlats.forEach(([fx, fw, fh]) => {
    const tierH = fh * 0.46;
    // Lower tier pipes
    for (let p = 0; p < 7; p++) {
      const frac = p / 6 - 0.5;
      const ph = tierH * (0.78 + (1 - Math.abs(frac) * 1.4) * 0.22);
      addOrganPipe(organGroup, fx + frac * fw, 3.24, 0.12, 0.062, ph);
    }
    // Lower tier pierced 24k gilded acanthus pipe shade (claire-voie)
    const lowerShade = new THREE.Mesh(
      new THREE.PlaneGeometry(fw + 0.18, 0.62),
      mats.organPipeShadeMat
    );
    lowerShade.rotation.y = Math.PI;
    lowerShade.position.set(fx, 3.24 + tierH - 0.22, -0.02);
    organGroup.add(lowerShade);

    // Carved Louis XV gilded oak transom dividing lower & upper pipe flats
    addBox(organGroup, fw + 0.24, 0.34, 0.56, fx, 3.24 + tierH + 0.18, 0.16, mats.darkWoodMat);
    const transomFace = new THREE.Mesh(
      new THREE.PlaneGeometry(fw + 0.22, 0.32),
      mats.organCaseworkMat
    );
    transomFace.rotation.y = Math.PI;
    transomFace.position.set(fx, 3.24 + tierH + 0.18, -0.13);
    organGroup.add(transomFace);
    addBox(organGroup, fw + 0.28, 0.12, 0.62, fx, 3.24 + tierH + 0.38, 0.16, mats.goldMat);

    // Upper tier pipes
    for (let p = 0; p < 7; p++) {
      const frac = p / 6 - 0.5;
      const ph = tierH * (0.8 + (1 - Math.abs(frac) * 1.3) * 0.2);
      addOrganPipe(organGroup, fx + frac * fw, 3.24 + tierH + 0.44, 0.12, 0.056, ph);
    }
    // Upper tier pierced 24k gilded acanthus pipe shade (claire-voie)
    const upperShade = new THREE.Mesh(
      new THREE.PlaneGeometry(fw + 0.2, 0.78),
      mats.organPipeShadeMat
    );
    upperShade.rotation.y = Math.PI;
    upperShade.position.set(fx, 3.24 + fh + 0.04, -0.02);
    organGroup.add(upperShade);
    addBox(organGroup, fw + 0.26, 0.22, 0.54, fx, 3.24 + fh + 0.46, 0.16, mats.goldMat);
  });

  // 3. Nave (8 bays) & Choir (5 bays) with Sexpartite Vaults & Gilded Keystones (flush with 33.0m vault shell)
  const keystoneGeo = new THREE.CylinderGeometry(0.58, 0.46, 0.32, 10);

  const buildBaySection = (zCenter: number) => {
    const bayLen = 6.0;
    const upperShaftGeo = new THREE.CylinderGeometry(0.28, 0.3, 15.8, 12);
    const upperShaftUV = upperShaftGeo.attributes.uv;
    if (upperShaftUV) {
      for (let i = 0; i < upperShaftUV.count; i++) {
        upperShaftUV.setXY(i, upperShaftUV.getX(i), upperShaftUV.getY(i) * 2.8);
      }
      upperShaftUV.needsUpdate = true;
    }
    const tribuneBayGeo = new THREE.PlaneGeometry(4.78, 7.25);
    const friezeStripGeo = new THREE.PlaneGeometry(bayLen, 0.54);
    const blindDadoGeo = new THREE.PlaneGeometry(3.35, 3.85);
    const vaultBossGeo = new THREE.PlaneGeometry(1.75, 1.75);

    [-1, 1].forEach((side) => {
      const colInner = createColumn(
        0.58,
        10.5,
        mats.interiorStoneMat,
        mats.stoneDetailMat,
        mats.interiorCapitalMat
      );
      colInner.position.set(side * 6.5, 0, zCenter - bayLen / 2);
      cathedral.add(colInner);

      const shaftUpper = new THREE.Mesh(upperShaftGeo, mats.clusteredPierMat);
      shaftUpper.position.set(side * 6.5, 18.4, zCenter - bayLen / 2);
      cathedral.add(shaftUpper);

      // Molded shaft ring (bague) at clerestory sill & carved Gothic crocket capital at vault springing
      const shaftRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.075, 6, 12),
        mats.stoneDetailMat
      );
      shaftRing.rotation.x = Math.PI / 2;
      shaftRing.position.set(side * 6.5, 19.0, zCenter - bayLen / 2);
      cathedral.add(shaftRing);

      const upperCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.3, 0.68, 12),
        mats.interiorCapitalMat
      );
      upperCap.position.set(side * 6.5, 25.35, zCenter - bayLen / 2);
      cathedral.add(upperCap);

      const colOuter = createColumn(
        0.46,
        10.3,
        mats.interiorStoneMat,
        mats.stoneDetailMat,
        mats.interiorCapitalMat
      );
      colOuter.position.set(side * 12.4, 0, zCenter - bayLen / 2);
      cathedral.add(colOuter);

      const arcadeWall = createWallWithPointedArch(
        bayLen,
        10.6,
        0.9,
        4.6,
        9.4,
        5.2,
        mats.interiorStoneMat
      );
      arcadeWall.rotation.y = Math.PI / 2;
      arcadeWall.position.set(side * 6.5, 0, zCenter);
      cathedral.add(arcadeWall);

      const tribuneWall = createWallWithPointedArch(
        bayLen,
        8.4,
        0.85,
        4.2,
        6.8,
        3.6,
        mats.interiorStoneMat
      );
      tribuneWall.rotation.y = Math.PI / 2;
      tribuneWall.position.set(side * 6.5, 10.6, zCenter);
      cathedral.add(tribuneWall);

      // Photographic 2024 restored Gothic Tribune Gallery Bay (triple colonnette sub-arcade + quatrefoil oculus + sunlit cream vaulted gallery)
      // Recessed cleanly behind the 0.85m stone arch reveal so zero black holes ever appear in the upper gallery
      const tribuneBacking = new THREE.Mesh(tribuneBayGeo, mats.interiorTribuneBayMat);
      tribuneBacking.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      tribuneBacking.position.set(side * 6.95, 14.22, zCenter);
      cathedral.add(tribuneBacking);

      // Continuous Carved Vine-Leaf Interior Stringcourse Friezes along Tribune & Clerestory Sills
      [10.62, 19.02].forEach((fy) => {
        const frieze = new THREE.Mesh(friezeStripGeo, mats.interiorFriezeMat);
        frieze.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        frieze.position.set(side * 6.02, fy, zCenter);
        cathedral.add(frieze);
      });

      const clerestoryWall = createWallWithPointedArch(
        bayLen,
        14.0,
        1.0,
        3.8,
        11.4,
        7.6,
        mats.interiorStoneMat
      );
      clerestoryWall.rotation.y = Math.PI / 2;
      clerestoryWall.position.set(side * 6.5, 19.0, zCenter);
      cathedral.add(clerestoryWall);

      // Nave bays (zCenter > 0) use 1965 Jacques Le Chevallier non-figurative stained glass (2-lancet bifora);
      // Choir bays (zCenter < 0) use 19th-century Viollet-le-Duc / Steinheil figurative saint windows (3-lancet trifora).
      const isNaveBay = zCenter > 0;
      const bayGlassMat = isNaveBay ? mats.lancetMat : mats.choirLancetMat;
      const bayLancetCount = isNaveBay ? 2 : 3;

      const clGlassPair = createPointedArchGlassPair(
        3.8,
        11.4,
        7.6,
        bayGlassMat,
        mats.traceryStoneMat,
        bayLancetCount
      );
      clGlassPair.rotation.y = Math.PI / 2;
      clGlassPair.position.set(side * 6.5, 19.0, zCenter);
      cathedral.add(clGlassPair);

      const chapelWall = createWallWithPointedArch(
        bayLen,
        11.4,
        0.95,
        3.4,
        8.8,
        5.2,
        mats.stoneMat
      );
      chapelWall.rotation.y = Math.PI / 2;
      chapelWall.position.set(side * 21.75, 0, zCenter);
      cathedral.add(chapelWall);

      const chapGlassPair = createPointedArchGlassPair(
        3.4,
        8.8,
        5.2,
        bayGlassMat,
        mats.traceryStoneMat,
        bayLancetCount
      );
      chapGlassPair.rotation.y = Math.PI / 2;
      chapGlassPair.position.set(side * 21.75, 0, zCenter);
      cathedral.add(chapGlassPair);

      const chapGable = createPointedGable(
        5.6,
        4.2,
        0.65,
        mats.stoneDetailMat,
        mats.gothicGableMat
      );
      chapGable.rotation.y = Math.PI / 2;
      chapGable.position.set(side * 21.75, 11.2, zCenter);
      cathedral.add(chapGable);

      // 14th-Century Bas-Reliefs of the North Choir Exterior Wall (c. 1320 by Jean Ravy):
      // Dormition, Funeral, Assumption in Mandorla, Coronation of the Virgin, & Miracle of Theophilus
      if (side < 0 && zCenter < 0 && zCenter !== -19) {
        addBox(cathedral, 0.22, 1.95, 4.4, -22.28, 1.35, zCenter, mats.stoneDetailMat);
        const northRelief = createRepeatedReliefPanel(
          4.15,
          1.68,
          mats.northChoirReliefsMat,
          1,
          1
        );
        northRelief.rotation.y = -Math.PI / 2;
        northRelief.position.set(-22.41, 1.35, zCenter);
        cathedral.add(northRelief);
      }

      addBox(
        cathedral,
        3.6,
        10.2,
        0.65,
        side * 19.95,
        5.1,
        zCenter - bayLen / 2,
        mats.interiorStoneMat
      );

      // Interior Gothic Blind Dado Arcading (Arcatures Aveugles) on both sides of each chapel divider pier
      [-1, 1].forEach((dirZ) => {
        const dado = new THREE.Mesh(blindDadoGeo, mats.interiorBlindArcadeMat);
        dado.position.set(side * 19.95, 2.15, zCenter - bayLen / 2 + dirZ * 0.345);
        if (dirZ < 0) dado.rotation.y = Math.PI;
        cathedral.add(dado);
      });

      const buttress = buildFlyingButtressLocal(14.7, false, mats.stoneMat, mats.stoneDetailMat);
      buttress.position.set(side * 21.2, 0, zCenter - bayLen / 2);
      buttress.rotation.y = side > 0 ? 0 : Math.PI;
      cathedral.add(buttress);
    });

    // Transverse & Diagonal Rib Vaults reaching peak y = 32.9m (flush against 33.0m vaultShell!)
    const vaultCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-6.45, 25.5, zCenter),
      new THREE.Vector3(0, 40.3, zCenter),
      new THREE.Vector3(6.45, 25.5, zCenter)
    );
    cathedral.add(
      new THREE.Mesh(new THREE.TubeGeometry(vaultCurve, 16, 0.26, 6, false), mats.stoneDetailMat)
    );

    const diag1 = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-6.45, 25.5, zCenter - bayLen / 2),
      new THREE.Vector3(0, 40.3, zCenter),
      new THREE.Vector3(6.45, 25.5, zCenter + bayLen / 2)
    );
    const diag2 = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(6.45, 25.5, zCenter - bayLen / 2),
      new THREE.Vector3(0, 40.3, zCenter),
      new THREE.Vector3(-6.45, 25.5, zCenter + bayLen / 2)
    );
    cathedral.add(
      new THREE.Mesh(new THREE.TubeGeometry(diag1, 14, 0.19, 6, false), mats.stoneDetailMat)
    );
    cathedral.add(
      new THREE.Mesh(new THREE.TubeGeometry(diag2, 14, 0.19, 6, false), mats.stoneDetailMat)
    );

    // Gilded Gothic Keystone (Chiave di Volta Dorata) seated directly into the 32.9m vault crown
    // paired with photographic carved limestone & 24k gilded floral rosette boss medallion facing downward
    const keystone = new THREE.Mesh(keystoneGeo, mats.goldMat);
    keystone.position.set(0, 32.85, zCenter);
    cathedral.add(keystone);

    const vaultBoss = new THREE.Mesh(vaultBossGeo, mats.vaultKeystoneMat);
    vaultBoss.rotation.x = Math.PI / 2;
    vaultBoss.position.set(0, 32.64, zCenter);
    cathedral.add(vaultBoss);
  };

  [49, 43, 37, 31, 25, 19, 13, 7].forEach(buildBaySection);
  [-13, -19, -25, -31, -37].forEach(buildBaySection);

  // Continuous single-span aisle ceiling slabs, tribune roofs, & aisle roofs (eliminates all bay-seam Z-fighting!)
  const wingSpans: Array<[number, number]> = [
    [28, 48],   // Nave: z = 4..52
    [-25, 30],  // Choir: z = -40..-10
  ];
  wingSpans.forEach(([zMid, len]) => {
    [-1, 1].forEach((side) => {
      addBox(cathedral, 5.9, 0.5, len, side * 9.45, 10.5, zMid, mats.interiorStoneMat, false);
      addBox(cathedral, 5.9, 0.5, len, side * 15.35, 10.2, zMid, mats.interiorStoneMat, false);
      addBox(cathedral, 3.6, 0.5, len, side * 20.0, 10.0, zMid, mats.interiorStoneMat, false);

      const tribuneRoof = new THREE.Mesh(
        new THREE.BoxGeometry(6.4, 0.42, len),
        mats.leadMat
      );
      tribuneRoof.position.set(side * 9.6, 16.4, zMid);
      tribuneRoof.rotation.z = side * -0.44;
      tribuneRoof.castShadow = true;
      tribuneRoof.receiveShadow = true;
      cathedral.add(tribuneRoof);

      const aisleRoof = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.42, len), mats.leadMat);
      aisleRoof.position.set(side * 17.0, 11.6, zMid);
      aisleRoof.rotation.z = side * -0.22;
      aisleRoof.castShadow = true;
      aisleRoof.receiveShadow = true;
      cathedral.add(aisleRoof);

      // Continuous Exterior Foliate Cornice Friezes & Openwork Quatrefoil Roof Balustrades along Nave & Choir
      const chapFrieze = createRepeatedReliefPanel(
        len,
        0.68,
        mats.foliateFriezeMat,
        Math.round(len / 4.5),
        1
      );
      chapFrieze.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      chapFrieze.position.set(side * 22.25, 11.05, zMid);
      cathedral.add(chapFrieze);

      const clerestoryFrieze = createRepeatedReliefPanel(
        len,
        0.72,
        mats.foliateFriezeMat,
        Math.round(len / 4.5),
        1
      );
      clerestoryFrieze.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      clerestoryFrieze.position.set(side * 7.02, 32.65, zMid);
      cathedral.add(clerestoryFrieze);

      const clerestoryBalustrade = createOpenworkBalustrade(
        len,
        1.05,
        0.38,
        mats.balustradeQuatrefoilMat,
        mats.stoneDetailMat
      );
      clerestoryBalustrade.rotation.y = Math.PI / 2;
      clerestoryBalustrade.position.set(side * 6.85, 33.0, zMid);
      cathedral.add(clerestoryBalustrade);
    });
  });

  // La Porte Rouge (c. 1270 by Pierre de Montreuil) on the North Choir Exterior Wall (x = -22.25, z = -19.0):
  // Reserved for the Cathedral Chapter canons; features vine-leaf archivolts, Coronation of the Virgin tympanum
  // flanked by kneeling King Saint Louis IX & Queen Marguerite of Provence, and crimson-red wrought-iron doors
  const porteRougeGroup = new THREE.Group();
  porteRougeGroup.position.set(-22.25, 0, -19.0);
  porteRougeGroup.rotation.y = -Math.PI / 2;
  cathedral.add(porteRougeGroup);

  addBox(porteRougeGroup, 4.6, 7.4, 1.15, 0, 3.7, 0.45, mats.stoneMat);
  const prFrame = createGothicArchPortalFrame(3.2, 6.2, 3.4, 1.35, 3, mats.stoneDetailMat);
  prFrame.position.set(0, 0, 0.42);
  porteRougeGroup.add(prFrame);

  const prRelief = createRepeatedReliefPanel(3.15, 6.05, mats.porteRougeMat, 1, 1);
  prRelief.position.set(0, 3.05, 1.05);
  porteRougeGroup.add(prRelief);

  const prGable = createPointedGable(4.8, 3.8, 1.35, mats.stoneDetailMat, mats.gothicGableMat);
  prGable.position.set(0, 6.4, 0.52);
  porteRougeGroup.add(prGable);

  [-1.95, 1.95].forEach((px) => {
    const prPin = createPinnacle(3.4, 0.34, mats.stoneDetailMat);
    prPin.position.set(px, 6.2, 0.55);
    porteRougeGroup.add(prPin);

    const prSoub = createRepeatedReliefPanel(0.95, 0.85, mats.studentSoubassementMat, 1, 1);
    prSoub.position.set(px, 0.48, 1.06);
    porteRougeGroup.add(prSoub);
  });

  // High-Fidelity Interior Face of La Porte Rouge inside the North Choir Ambulatory (carmine oak + iron hardware)
  const prInteriorDoor = createCathedralPortalDoorLeaf(
    2.55,
    4.1,
    0.26,
    mats.porteRougeIntMat,
    mats.porteRougeIntMat,
    mats.darkWoodMat,
    mats.goldMat,
    0
  );
  prInteriorDoor.position.set(-21.24, 2.12, -19.0);
  prInteriorDoor.rotation.y = -Math.PI / 2;
  cathedral.add(prInteriorDoor);
  const prIntSurround = createGothicArchPortalFrame(2.75, 5.2, 3.8, 0.48, 2, mats.interiorStoneMat);
  prIntSurround.position.set(-21.22, 0.08, -19.0);
  prIntSurround.rotation.y = Math.PI / 2;
  cathedral.add(prIntSurround);

  // Longitudinal central vault ridge rib flush against the vault crown (32.92m), extending over the Grand Orgue narthex bay
  addBox(cathedral, 0.26, 0.26, 101.0, 0, 32.92, 10.8, mats.stoneDetailMat, false);

  // Continuous central nave + narthex vault shell (z = -40 .. +61.6, sealing completely above the Grand Orgue!)
  const vaultShell = new THREE.Mesh(
    new THREE.CylinderGeometry(6.6, 6.6, 101.6, 18, 1, true, -Math.PI / 2, Math.PI),
    mats.vaultMat
  );
  vaultShell.rotation.x = Math.PI / 2;
  vaultShell.scale.set(1.0, 1.0, 1.12);
  vaultShell.position.set(0, 25.6, 10.8);
  cathedral.add(vaultShell);

  // Main pitched lead gable roof (La Forêt — z = -40 .. +62.2, embedded flush into the West Grand Gallery wall!)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-6.85, 33.0);
  roofShape.lineTo(6.85, 33.0);
  roofShape.lineTo(0, 43.2);
  roofShape.closePath();
  const mainRoofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 102.2, bevelEnabled: false });
  scaleExtrudeUVs(mainRoofGeo, 0.045);
  const mainRoof = new THREE.Mesh(mainRoofGeo, mats.leadMat);
  mainRoof.position.set(0, 0, -40);
  mainRoof.castShadow = true;
  mainRoof.receiveShadow = true;
  cathedral.add(mainRoof);

  // West roof stone gable end (pignon ouest) and flat leaded side terrace decks sealing the gap between the West Towers above the Grand Orgue
  const westGableGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 0.85, bevelEnabled: false });
  scaleExtrudeUVs(westGableGeo, 0.08);
  const westGable = new THREE.Mesh(westGableGeo, mats.stoneMat);
  westGable.position.set(0, 0, 61.35);
  westGable.castShadow = true;
  westGable.receiveShadow = true;
  cathedral.add(westGable);

  // Solid limestone vault ceiling slab + flat leaded side walkways bridging the roof eaves to the inner faces of the North & South towers
  addBox(cathedral, 16.4, 0.72, 12.2, 0, 32.85, 56.4, mats.vaultMat, false);
  [-1, 1].forEach((side) => {
    addBox(cathedral, 2.45, 0.65, 12.2, side * 7.2, 33.2, 56.4, mats.leadMat);
  });

  // Ornate Gothic Repoussé Lead Roof Ridge Cresting split cleanly around the Spire crossing (extending to West Gable)
  const naveCrest = createRoofCresting(56.4, mats.spireLeadMat, mats.roofCrestingMat);
  naveCrest.position.set(0, 43.1, 33.2);
  cathedral.add(naveCrest);
  const choirCrest = createRoofCresting(29, mats.spireLeadMat, mats.roofCrestingMat);
  choirCrest.position.set(0, 43.1, -25.5);
  cathedral.add(choirCrest);

  // Lead Rainwater Gutters (Chéneaux en plomb) along the Nave, Narthex & Choir eaves
  [-1, 1].forEach((side) => {
    addBox(cathedral, 0.56, 0.42, 101.6, side * 6.45, 33.18, 10.8, mats.leadMat);
  });

  // Lead-Clad Gothic Roof Dormers (Lucarnes de comble en plomb) along the Nave & Choir roof pitches
  [54, 46, 34, 22, 10, -16, -28].forEach((lz) => {
    [-1, 1].forEach((side) => {
      const dormer = createLeadDormer(mats.leadMat, mats.roofLucarneMat);
      dormer.position.set(side * 4.55, 35.1, lz);
      dormer.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      cathedral.add(dormer);
    });
  });

  // 4. Transept, Giant North/South Rose Windows & 96m Viollet-le-Duc Spire
  const tr = new THREE.Group();
  tr.position.set(0, 0, -3);
  cathedral.add(tr);

  // 4 Monumental Clustered Gothic Crossing Piers (Faisceaux de Colonnettes) with proportional stone courses,
  // octagonal limestone plinths, molded shaft rings (bagues), and carved 12th-century crocket capital drums
  const crossingPierGeo = new THREE.CylinderGeometry(1.16, 1.24, 31.8, 24);
  const cpUV = crossingPierGeo.attributes.uv;
  if (cpUV) {
    for (let i = 0; i < cpUV.count; i++) {
      cpUV.setXY(i, cpUV.getX(i) * 2.0, cpUV.getY(i) * 4.2);
    }
    cpUV.needsUpdate = true;
  }
  const crossingCapGeo = new THREE.CylinderGeometry(1.44, 1.22, 1.05, 20);
  const cCapUV = crossingCapGeo.attributes.uv;
  if (cCapUV) {
    for (let i = 0; i < cCapUV.count; i++) {
      cCapUV.setXY(i, cCapUV.getX(i) * 3.0, cCapUV.getY(i));
    }
    cCapUV.needsUpdate = true;
  }

  [-6.5, 6.5].forEach((px) => {
    [-7.0, 7.0].forEach((pz) => {
      const pier = new THREE.Mesh(crossingPierGeo, mats.clusteredPierMat);
      pier.position.set(px, 16.9, pz);
      pier.castShadow = true;
      pier.receiveShadow = true;
      tr.add(pier);

      // Molded octagonal base plinth & torus collar
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.56, 1.68, 1.15, 8),
        mats.stoneDetailMat
      );
      plinth.position.set(px, 0.58, pz);
      plinth.receiveShadow = true;
      tr.add(plinth);

      const baseRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.32, 0.14, 8, 20),
        mats.stoneDetailMat
      );
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.set(px, 1.22, pz);
      tr.add(baseRing);

      // Lower arcade carved Gothic crocket capital drum & abacus (y = 10.45m)
      const capLow = new THREE.Mesh(crossingCapGeo, mats.interiorCapitalMat);
      capLow.position.set(px, 10.45, pz);
      tr.add(capLow);
      const abacusLow = new THREE.Mesh(
        new THREE.CylinderGeometry(1.56, 1.52, 0.24, 8),
        mats.stoneDetailMat
      );
      abacusLow.position.set(px, 11.05, pz);
      tr.add(abacusLow);

      // Mid-height sculpted stone shaft ring (bague) at clerestory sill (y = 19.0m)
      const midRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.24, 0.12, 8, 20),
        mats.stoneDetailMat
      );
      midRing.rotation.x = Math.PI / 2;
      midRing.position.set(px, 19.0, pz);
      tr.add(midRing);

      // Upper vault-springing carved Gothic crocket capital drum (y = 25.35m)
      const capHigh = new THREE.Mesh(crossingCapGeo, mats.interiorCapitalMat);
      capHigh.position.set(px, 25.35, pz);
      tr.add(capHigh);
    });
  });

  // Crossing diagonal stone ribs uniting all 4 piers at the 32.9m golden crossing keystone
  const crossDiag1 = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-6.5, 25.5, -7.0),
    new THREE.Vector3(0, 40.3, 0),
    new THREE.Vector3(6.5, 25.5, 7.0)
  );
  const crossDiag2 = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(6.5, 25.5, -7.0),
    new THREE.Vector3(0, 40.3, 0),
    new THREE.Vector3(-6.5, 25.5, 7.0)
  );
  tr.add(new THREE.Mesh(new THREE.TubeGeometry(crossDiag1, 16, 0.28, 6, false), mats.stoneDetailMat));
  tr.add(new THREE.Mesh(new THREE.TubeGeometry(crossDiag2, 16, 0.28, 6, false), mats.stoneDetailMat));

  // Crossing golden vault keystone embedded flush at the vault intersection (32.88m)
  // paired with grand 2.35m carved limestone & 24k gilded floral rosette boss medallion
  const crossingKeystone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.74, 0.38, 12),
    mats.goldMat
  );
  crossingKeystone.position.set(0, 32.88, 0);
  tr.add(crossingKeystone);

  const crossingBoss = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 2.35),
    mats.vaultKeystoneMat
  );
  crossingBoss.rotation.x = Math.PI / 2;
  crossingBoss.position.set(0, 32.64, 0);
  tr.add(crossingBoss);

  [-1, 1].forEach((side) => {
    const fx = side * 24.0;
    const lowerWall = createWallWithPointedArch(14.6, 12.0, 1.6, 5.2, 8.8, 5.0, mats.stoneMat);
    lowerWall.rotation.y = Math.PI / 2;
    lowerWall.position.set(fx, 0, 0);
    tr.add(lowerWall);

    const portal = createGothicArchPortalFrame(5.2, 8.8, 5.0, 2.1, 4, mats.stoneDetailMat);
    portal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    portal.position.set(fx, 0, 0);
    tr.add(portal);

    // Dedicated Orthographic Tympanums for North Transept (Portail du Cloître, 1250: Nativity & Miracle of Theophilus)
    // and South Transept (Portail Saint-Étienne, 1260: Preaching, Stoning & Entombment of Saint Stephen)
    const trTympMat = side < 0 ? mats.tympanumCloitreMat : mats.tympanumStEtienneMat;
    const trTymp = createPointedTympanum(5.25, 8.78, 5.0, trTympMat);
    trTymp.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    trTymp.position.set(fx + side * 0.85, 0, 0);
    tr.add(trTymp);

    // Transept Portal Trumeau Pillar & Historical Trumeau Statues:
    // - North Transept (Portail du Cloître): Famous c. 1250 Virgin of the Trumeau (survived the Revolution!)
    // - South Transept (Portail Saint-Étienne): Saint Stephen Martyr holding the Gospel book
    addBox(tr, 0.72, 5.0, 0.65, fx + side * 0.72, 2.5, 0, mats.stoneDetailMat);
    const trTrumeau = createGothicStatue(
      2.65,
      mats.stoneDetailMat,
      mats.goldMat,
      true,
      1.25,
      side < 0 ? 'vierge-enfant' : 'apostle-scroll',
      undefined,
      side < 0 ? mats.statueMats.viergeTrumeau : mats.statueMats.saintPierre
    );
    trTrumeau.position.set(fx + side * 1.12, 1.25, 0);
    trTrumeau.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    tr.add(trTrumeau);

    // Transept Portal Jamb Statues (3 per side) & University of Paris Student-Life Soubassement Reliefs
    const trJambMats =
      side < 0
        ? [mats.statueMats.kingDavid, mats.statueMats.kingSalomon, mats.statueMats.kingEzechias]
        : [mats.statueMats.saintMarcel, mats.statueMats.saintPierre, mats.statueMats.saintDenis];
    [-1, 1].forEach((zs) => {
      for (let j = 0; j < 3; j++) {
        const trJamb = createGothicStatue(
          2.35,
          mats.stoneDetailMat,
          mats.goldMat,
          true,
          1.05,
          side < 0 ? 'king-of-judah' : 'bishop',
          undefined,
          trJambMats[j]
        );
        trJamb.position.set(fx + side * (0.95 + j * 0.35), 1.05, zs * (2.75 + j * 0.38));
        trJamb.rotation.y = (side > 0 ? Math.PI / 2 : -Math.PI / 2) - zs * side * 0.38;
        tr.add(trJamb);
      }

      // Carved Soubassement Reliefs: La Vie des Étudiants de l'Université de Paris (Jean de Chelles, 1258)
      const trSoub = createRepeatedReliefPanel(1.65, 0.9, mats.studentSoubassementMat, 1, 1);
      trSoub.position.set(fx + side * 1.32, 0.5, zs * 3.15);
      trSoub.rotation.y = (side > 0 ? Math.PI / 2 : -Math.PI / 2) - zs * side * 0.38;
      tr.add(trSoub);

      // Rayonnant Blind Arcade Wall Panels flanking the Transept Portals (exterior)
      const trBlindArcade = createRepeatedReliefPanel(2.35, 6.8, mats.blindArcadeMat, 1, 1);
      trBlindArcade.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      trBlindArcade.position.set(fx + side * 0.83, 6.2, zs * 5.05);
      tr.add(trBlindArcade);

      // Interior Gothic Blind Dado Arcading (Arcatures Aveugles) flanking the inside of each Transept Portal
      const trIntDado = new THREE.Mesh(
        new THREE.PlaneGeometry(4.15, 5.6),
        mats.interiorBlindArcadeMat
      );
      trIntDado.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      trIntDado.position.set(fx - side * 0.84, 3.05, zs * 5.02);
      tr.add(trIntDado);
    });

    // Interior Carved Vine-Leaf Stringcourse Frieze below the Transept Claire-voie Gallery
    const trIntFrieze = new THREE.Mesh(
      new THREE.PlaneGeometry(14.2, 0.56),
      mats.interiorFriezeMat
    );
    trIntFrieze.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    trIntFrieze.position.set(fx - side * 0.84, 11.95, 0);
    tr.add(trIntFrieze);

    // Interior Gothic Rear Portal Surround (Arrière-voussure) & Stone Lintel on both Transept Portals
    const trIntArch = createGothicArchPortalFrame(5.2, 8.8, 5.0, 0.65, 2, mats.interiorStoneMat);
    trIntArch.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    trIntArch.position.set(fx - side * 0.82, 0, 0);
    tr.add(trIntArch);
    const trIntTymp = createPointedTympanum(5.16, 8.74, 5.0, mats.interiorStoneMat);
    trIntTymp.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    trIntTymp.position.set(fx - side * 0.62, 0, 0);
    tr.add(trIntTymp);
    addBox(tr, 0.72, 0.46, 5.28, fx - side * 0.62, 5.04, 0, mats.stoneDetailMat);

    if (side > 0) {
      // South Transept Portal (Portail Saint-Étienne) open inward with high-fidelity double-sided oak & Biscornette doors
      const trDoorL = createCathedralPortalDoorLeaf(
        2.25,
        5.0,
        0.22,
        mats.portalDoorExtLeftMat,
        mats.portalDoorIntLeftMat,
        mats.darkWoodMat,
        mats.bronzeMat,
        -1
      );
      trDoorL.position.set(fx - 1.25, 2.5, -2.38);
      trDoorL.rotation.y = 0.24;
      tr.add(trDoorL);

      const trDoorR = createCathedralPortalDoorLeaf(
        2.25,
        5.0,
        0.22,
        mats.portalDoorExtRightMat,
        mats.portalDoorIntRightMat,
        mats.darkWoodMat,
        mats.bronzeMat,
        1
      );
      trDoorR.position.set(fx - 1.25, 2.5, 2.38);
      trDoorR.rotation.y = Math.PI - 0.24;
      tr.add(trDoorR);
    } else {
      // North Transept Portal (Portail du Cloître) closed double doors: Exterior Biscornette (-X) & Interior Coffered Gothic Oak (+X)
      const northDoorL = createCathedralPortalDoorLeaf(
        2.48,
        5.0,
        0.34,
        mats.portalDoorExtLeftMat,
        mats.portalDoorIntLeftMat,
        mats.darkWoodMat,
        mats.bronzeMat,
        -1
      );
      northDoorL.position.set(fx + 0.16, 2.5, 1.25);
      northDoorL.rotation.y = -Math.PI / 2;
      tr.add(northDoorL);

      const northDoorR = createCathedralPortalDoorLeaf(
        2.48,
        5.0,
        0.34,
        mats.portalDoorExtRightMat,
        mats.portalDoorIntRightMat,
        mats.darkWoodMat,
        mats.bronzeMat,
        1
      );
      northDoorR.position.set(fx + 0.16, 2.5, -1.25);
      northDoorR.rotation.y = -Math.PI / 2;
      tr.add(northDoorR);

      // Molded oak central meeting astragal facing inside the North Transept
      addBox(tr, 0.1, 5.0, 0.14, fx + 0.36, 2.5, 0, mats.darkWoodMat, false);
    }

    // Transept portal gable deeply embedded into the portal archivolts with Rayonnant crocketed blind tracery
    const trGablePortal = createPointedGable(
      7.0,
      5.3,
      2.1,
      mats.stoneDetailMat,
      mats.gothicGableMat
    );
    trGablePortal.rotation.y = Math.PI / 2;
    trGablePortal.position.set(fx + side * 0.88, 8.1, 0);
    tr.add(trGablePortal);

    // Glazed Claire-voie Lancet Gallery (y = 12.0..16.2m) directly beneath the Transept Rose Window:
    // - North: Crowned Kings of Judah + Royal Shields of France (Fleurs-de-lis) & Castile (Castles)
    // - South: 4 Major Prophets carrying the 4 Evangelists on their shoulders + Apostles
    const claireVoieMat = side < 0 ? mats.northClaireVoieMat : mats.southClaireVoieMat;
    addBox(tr, 1.65, 4.2, 1.1, fx, 14.1, -6.75, mats.stoneMat);
    addBox(tr, 1.65, 4.2, 1.1, fx, 14.1, 6.75, mats.stoneMat);
    addBox(tr, 1.75, 0.45, 14.6, fx, 12.1, 0, mats.stoneDetailMat);
    addBox(tr, 1.75, 0.48, 14.6, fx, 16.15, 0, mats.stoneDetailMat);

    // High-Relief Carved Foliate Cornice Friezes framing the Transept Claire-voie Gallery
    [12.1, 16.15].forEach((fy) => {
      const trFrieze = createRepeatedReliefPanel(14.6, 0.44, mats.foliateFriezeMat, 3, 1);
      trFrieze.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      trFrieze.position.set(fx + side * 0.9, fy, 0);
      tr.add(trFrieze);
    });

    const cvPlaneGeo = new THREE.PlaneGeometry(12.4, 3.85);
    const cvIn = new THREE.Mesh(cvPlaneGeo, claireVoieMat);
    cvIn.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    cvIn.position.set(fx - side * 0.05, 14.12, 0);
    tr.add(cvIn);

    const cvOut = new THREE.Mesh(cvPlaneGeo, claireVoieMat);
    cvOut.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    cvOut.position.set(fx + side * 0.05, 14.12, 0);
    tr.add(cvOut);

    // 9 Slender 3D Rayonnant Gothic Mullion Colonnettes & 8 Pointed Trefoil Arch Heads
    // aligned cleanly to the 8 lancet bays of the Claire-voie texture (z = -6.2 .. +6.2)
    const cvColGeo = new THREE.CylinderGeometry(0.055, 0.062, 3.85, 6);
    const bayW = 12.4 / 8;
    for (let i = 0; i <= 8; i++) {
      const cz = -6.2 + i * bayW;
      const cvCol = new THREE.Mesh(cvColGeo, mats.traceryStoneMat);
      cvCol.position.set(fx, 14.12, cz);
      tr.add(cvCol);

      if (i < 8) {
        const archZ = cz + bayW / 2;
        const archRing = new THREE.Mesh(
          new THREE.TorusGeometry(bayW * 0.46, 0.045, 6, 12, Math.PI),
          mats.traceryStoneMat
        );
        archRing.rotation.y = Math.PI / 2;
        archRing.position.set(fx, 15.62, archZ);
        tr.add(archRing);
      }
    }

    // Upper Rose Window Wall (y = 16.2..33.0m) with 12.9m diameter circular opening
    const roseWall = createWallWithCircleHole(14.6, 16.8, 1.6, 6.25, 8.35, mats.stoneMat);
    roseWall.rotation.y = Math.PI / 2;
    roseWall.position.set(fx, 16.2, 0);
    tr.add(roseWall);

    const roseMat = side < 0 ? mats.northRoseMat : mats.southRoseMat;
    const roseVariant = side < 0 ? 'north' : 'south';
    const roseObj = createRoseAssembly(
      6.25,
      roseMat,
      mats.stoneDetailMat,
      mats.traceryStoneMat,
      roseVariant
    );
    roseObj.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    roseObj.position.set(fx, 24.55, 0);
    tr.add(roseObj);

    // Dual-Sided Glazed Corner Spandrel Quatrefoil Roses (Écoinçons ajourés) visible from BOTH inside and outside
    [-4.95, 4.95].forEach((sz) => {
      [-0.78, 0.78].forEach((faceOffset) => {
        const spandrelRose = createRoseAssembly(
          1.12,
          roseMat,
          mats.stoneDetailMat,
          mats.traceryStoneMat,
          'spandrel'
        );
        spandrelRose.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        spandrelRose.position.set(fx + faceOffset, 18.2, sz);
        tr.add(spandrelRose);
      });
    });

    // Openwork Pierced Quatrefoil Balustrade & Monumental Rayonnant Roof Gable by Pierre de Montreuil
    const trTopBalustrade = createOpenworkBalustrade(
      14.6,
      1.1,
      0.42,
      mats.balustradeQuatrefoilMat,
      mats.stoneDetailMat
    );
    trTopBalustrade.rotation.y = Math.PI / 2;
    trTopBalustrade.position.set(fx + side * 0.82, 32.9, 0);
    tr.add(trTopBalustrade);

    const topGable = createPointedGable(
      14.8,
      12.8,
      1.4,
      mats.stoneMat,
      mats.transeptGableMat
    );
    topGable.rotation.y = Math.PI / 2;
    topGable.position.set(fx, 32.95, 0);
    tr.add(topGable);

    [-7.2, 7.2].forEach((tz) => {
      addBox(tr, 2.4, 38.0, 2.4, fx, 19.0, tz, mats.stoneDetailMat);
      const turretPin = createPinnacle(10.8, 1.0, mats.stoneDetailMat);
      turretPin.position.set(fx, 37.9, tz);
      tr.add(turretPin);

      const trGarg = createGargoyleSpout(mats.stoneDetailMat, 1.9);
      trGarg.position.set(fx + side * 1.1, 35.5, tz);
      trGarg.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      tr.add(trGarg);
    });

    // Lateral Transept walls (wz = ±7.0): 2024 restored interior Lutetian limestone masonry articulated with
    // Gothic blind dado arcading (lower level), sunlit photographic tribune bays (middle level), engaged clustered shafts,
    // carved vine-leaf stringcourses, and two pointed-arch Clerestory stained-glass bays above
    const trWallPierGeo = new THREE.CylinderGeometry(0.32, 0.35, 18.8, 12);
    const trPierUV = trWallPierGeo.attributes.uv;
    if (trPierUV) {
      for (let i = 0; i < trPierUV.count; i++) {
        trPierUV.setXY(i, trPierUV.getX(i), trPierUV.getY(i) * 3.2);
      }
      trPierUV.needsUpdate = true;
    }

    [-7.0, 7.0].forEach((wz) => {
      addBox(tr, 17.5, 19.0, 1.1, side * 15.25, 9.5, wz, mats.interiorStoneMat);
      const faceZ = wz - Math.sign(wz) * 0.58;
      const faceRotY = wz > 0 ? Math.PI : 0;

      // Engaged Clustered Gothic Pier Colonnettes dividing the lateral transept wall bays
      [7.15, 15.25, 23.35].forEach((px) => {
        const wallCol = new THREE.Mesh(trWallPierGeo, mats.clusteredPierMat);
        wallCol.position.set(side * px, 9.4, wz - Math.sign(wz) * 0.42);
        tr.add(wallCol);

        [10.45, 18.75].forEach((cy) => {
          const wCap = new THREE.Mesh(
            new THREE.CylinderGeometry(0.5, 0.34, 0.72, 12),
            mats.interiorCapitalMat
          );
          wCap.position.set(side * px, cy, wz - Math.sign(wz) * 0.42);
          tr.add(wCap);
        });
      });

      // Continuous Interior Carved Vine-Leaf Stringcourse Friezes across the 17.5m lateral transept wall
      [10.62, 18.95].forEach((fy) => {
        const latFrieze = createRepeatedReliefPanel(16.8, 0.54, mats.interiorFriezeMat, 3, 1);
        latFrieze.position.set(side * 15.25, fy, faceZ - Math.sign(wz) * 0.02);
        latFrieze.rotation.y = faceRotY;
        tr.add(latFrieze);
      });

      [10.9, 19.6].forEach((bx) => {
        // Lower Level: Interior Gothic Blind Dado Arcading (Arcatures Aveugles)
        const latDado = new THREE.Mesh(
          new THREE.PlaneGeometry(7.25, 8.2),
          mats.interiorBlindArcadeMat
        );
        latDado.position.set(side * bx, 4.45, faceZ);
        latDado.rotation.y = faceRotY;
        tr.add(latDado);

        // Middle Level: Sunlit Gothic Tribune Gallery Bay (Triple Colonnettes & Quatrefoil Oculus)
        const latTribune = new THREE.Mesh(
          new THREE.PlaneGeometry(6.85, 7.4),
          mats.interiorTribuneBayMat
        );
        latTribune.position.set(side * bx, 14.78, faceZ);
        latTribune.rotation.y = faceRotY;
        tr.add(latTribune);

        const trClWall = createWallWithPointedArch(
          8.75,
          14.0,
          1.1,
          3.8,
          11.4,
          7.6,
          mats.interiorStoneMat
        );
        trClWall.position.set(side * bx, 19.0, wz);
        tr.add(trClWall);

        const trClGlass = createPointedArchGlassPair(
          3.8,
          11.4,
          7.6,
          mats.choirLancetMat,
          mats.traceryStoneMat,
          3
        );
        trClGlass.position.set(side * bx, 19.0, wz);
        tr.add(trClGlass);
      });
    });
  });

  const trRoofShape = new THREE.Shape();
  trRoofShape.moveTo(-7.2, 33.0);
  trRoofShape.lineTo(7.2, 33.0);
  trRoofShape.lineTo(0, 43.2);
  trRoofShape.closePath();
  const trRoofGeo = new THREE.ExtrudeGeometry(trRoofShape, { depth: 48.0, bevelEnabled: false });
  scaleExtrudeUVs(trRoofGeo, 0.045);
  const trRoof = new THREE.Mesh(trRoofGeo, mats.leadMat);
  trRoof.rotation.y = Math.PI / 2;
  trRoof.position.set(-24.0, 0, 0);
  trRoof.castShadow = true;
  trRoof.receiveShadow = true;
  tr.add(trRoof);

  // Transept Lead Rainwater Gutters & Roof Dormers (Lucarnes)
  [-1, 1].forEach((zs) => {
    addBox(tr, 48.0, 0.42, 0.56, 0, 33.18, zs * 6.75, mats.leadMat);
    [-16.5, 16.5].forEach((lx) => {
      const trDormer = createLeadDormer(mats.leadMat, mats.roofLucarneMat);
      trDormer.position.set(lx, 35.1, zs * 4.75);
      trDormer.rotation.y = zs > 0 ? 0 : Math.PI;
      tr.add(trDormer);
    });
  });

  // Transept ridge cresting split cleanly outside the Spire base (zero overlap)
  [-15.75, 15.75].forEach((cx) => {
    const trCrestSeg = createRoofCresting(15.5, mats.spireLeadMat, mats.roofCrestingMat);
    trCrestSeg.rotation.y = Math.PI / 2;
    trCrestSeg.position.set(cx, 43.1, 0);
    tr.add(trCrestSeg);
  });

  // Viollet-le-Duc Spire (La Flèche — 96 m) — Full High-Fidelity Lead Tracery, Scalloped Shingles & Sculpted Crockets
  const spire = new THREE.Group();
  spire.position.set(0, 41.5, 0);
  tr.add(spire);

  // Heavy lower crossing drum clad in high-fidelity blind-tracery Gothic lead panels (local y = -5.5 .. 10.5)
  const baseOctGeo = new THREE.CylinderGeometry(3.6, 4.9, 16.0, 8);
  scaleRadialUVs(baseOctGeo, 8, 1);
  const baseOct = new THREE.Mesh(baseOctGeo, mats.spireBaseDrumMat);
  baseOct.position.y = 2.5;
  baseOct.castShadow = true;
  baseOct.receiveShadow = true;
  spire.add(baseOct);

  // 8 Vertical molded lead corner ribs around the lower octagonal crossing drum
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const baseRib = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.24, 15.8, 6),
      mats.leadMat
    );
    baseRib.position.set(Math.cos(a) * 4.28, 2.5, Math.sin(a) * 4.28);
    spire.add(baseRib);
  }

  // 4 Stepped Diagonal Hip Buttresses (Arêtiers) deeply rooted into the crossing roof valleys (y = -8.5)
  // clad in photographic standing-seam lead supporting every Apostle & Evangelist statue
  const apostleStepYs = [3.1, 1.55, 0.0];
  const apostleStepRs = [4.55, 5.85, 7.15];
  const roofRootY = -8.5;
  const spireApostleRoles: StatueRole[][] = [
    ['thomas-spire', 'apostle-cross', 'apostle-scroll'],
    ['apostle-keys', 'apostle-sword', 'apostle-staff'],
    ['apostle-chalice', 'apostle-cross', 'apostle-scroll'],
    ['apostle-staff', 'apostle-sword', 'apostle-chalice'],
  ];

  for (let k = 0; k < 4; k++) {
    const a = k * (Math.PI / 2) + Math.PI / 4;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);

    // Continuous sloped standing-seam lead hip spine connecting baseOct down into the crossing roof valley
    const hipSpine = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.2, 1.25), mats.leadMat);
    hipSpine.position.set(cosA * 6.2, -3.2, sinA * 6.2);
    hipSpine.rotation.y = -a;
    hipSpine.rotation.z = -0.58;
    hipSpine.castShadow = true;
    spire.add(hipSpine);

    // 3 Grounded stepped pedestals + 3 Apostles in verdigris copper per diagonal hip
    for (let s = 0; s < 3; s++) {
      const r = apostleStepRs[s];
      const topY = apostleStepYs[s];
      const pedH = topY - roofRootY;

      const stepPed = new THREE.Mesh(
        new THREE.BoxGeometry(1.38, pedH, 1.38),
        mats.leadMat
      );
      stepPed.position.set(cosA * r, roofRootY + pedH / 2, sinA * r);
      stepPed.rotation.y = -a;
      stepPed.castShadow = true;
      spire.add(stepPed);

      const stepCap = new THREE.Mesh(
        new THREE.BoxGeometry(1.56, 0.24, 1.56),
        mats.spireLeadMat
      );
      stepCap.position.set(cosA * r, topY - 0.1, sinA * r);
      stepCap.rotation.y = -a;
      spire.add(stepCap);

      const isThomas = k === 0 && s === 0;
      const apostle = createCopperSpireApostle(
        2.95,
        spireApostleRoles[k][s],
        mats.copperPatinaMat,
        mats.bronzeMat
      );
      apostle.position.set(cosA * r, topY, sinA * r);
      if (isThomas) {
        apostle.rotation.y = -a - Math.PI / 2;
      } else {
        apostle.rotation.y = -a + Math.PI / 2;
      }
      spire.add(apostle);
    }

    // Grounded Lower Evangelist Pedestal & Full 3D Sculpted Copper Tetramorph Symbol
    const evR = 8.4;
    const evTopY = -1.65;
    const evPedH = evTopY - roofRootY;

    const evPed = new THREE.Mesh(new THREE.BoxGeometry(1.45, evPedH, 1.55), mats.leadMat);
    evPed.position.set(cosA * evR, roofRootY + evPedH / 2, sinA * evR);
    evPed.rotation.y = -a;
    evPed.castShadow = true;
    spire.add(evPed);

    const evCap = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.24, 1.72), mats.spireLeadMat);
    evCap.position.set(cosA * evR, evTopY - 0.08, sinA * evR);
    evCap.rotation.y = -a;
    spire.add(evCap);

    const tetramorph = createCopperTetramorph(k, mats.copperPatinaMat, mats.bronzeMat);
    tetramorph.position.set(cosA * evR, evTopY, sinA * evR);
    tetramorph.rotation.y = -a + Math.PI / 2;
    spire.add(tetramorph);
  }

  // Openwork Octagonal Stage 1 with 1:1 per-face Photographic Repoussé Lead Gothic Tracery
  const stage1Geo = new THREE.CylinderGeometry(2.7, 3.3, 9.0, 8);
  scaleRadialUVs(stage1Geo, 8, 1);
  const stage1 = new THREE.Mesh(stage1Geo, mats.spireStage1Mat);
  stage1.position.y = 14.5;
  stage1.castShadow = true;
  stage1.receiveShadow = true;
  spire.add(stage1);

  // Stage 1 molded cornice collar supporting the 8 outer columns & pinnacles
  const stage1BaseRing = new THREE.Mesh(
    new THREE.CylinderGeometry(3.72, 3.88, 0.9, 8),
    mats.leadMat
  );
  stage1BaseRing.position.y = 10.2;
  spire.add(stage1BaseRing);

  const stage1TopRing = new THREE.Mesh(
    new THREE.CylinderGeometry(3.15, 2.88, 0.65, 8),
    mats.leadMat
  );
  stage1TopRing.position.y = 19.0;
  spire.add(stage1TopRing);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.23, 9.8, 8),
      mats.leadMat
    );
    col.position.set(Math.cos(a) * 3.15, 14.8, Math.sin(a) * 3.15);
    spire.add(col);

    const pin = createPinnacle(4.2, 0.34, mats.leadMat);
    pin.position.set(Math.cos(a) * 3.15, 19.5, Math.sin(a) * 3.15);
    spire.add(pin);

    // Pointed gothic gablet with lead shingle relief embedded cleanly into each stage1 face
    const faceA = a + Math.PI / 8;
    const gablet = createPointedGable(2.15, 3.5, 0.65, mats.spireBaseDrumMat);
    gablet.position.set(Math.cos(faceA) * 2.74, 17.5, Math.sin(faceA) * 2.74);
    gablet.rotation.y = Math.PI / 2 - faceA;
    spire.add(gablet);
  }

  // Openwork Stage 2 with 1:1 per-face Photographic Repoussé Lead Belfry Arcade
  const stage2Geo = new THREE.CylinderGeometry(1.85, 2.5, 7.5, 8);
  scaleRadialUVs(stage2Geo, 8, 1);
  const stage2 = new THREE.Mesh(stage2Geo, mats.spireDrumStage2Mat);
  stage2.position.y = 22.8;
  stage2.castShadow = true;
  stage2.receiveShadow = true;
  spire.add(stage2);

  const stage2Cornice = new THREE.Mesh(
    new THREE.CylinderGeometry(2.42, 2.18, 0.68, 8),
    mats.leadMat
  );
  stage2Cornice.position.y = 26.2;
  spire.add(stage2Cornice);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const col2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.17, 7.6, 8),
      mats.leadMat
    );
    col2.position.set(Math.cos(a) * 2.12, 22.6, Math.sin(a) * 2.12);
    spire.add(col2);

    const pin2 = createPinnacle(3.1, 0.25, mats.leadMat);
    pin2.position.set(Math.cos(a) * 2.12, 26.25, Math.sin(a) * 2.12);
    spire.add(pin2);
  }

  // Crocketed Spire Needle clad in Pure Scalloped Lead Shingles (Écailles de plomb) rising to 96m
  const needleGeo = new THREE.ConeGeometry(1.95, 24.5, 8);
  scaleRadialUVs(needleGeo, 8, 7);
  const needle = new THREE.Mesh(needleGeo, mats.spireShinglesMat);
  needle.position.y = 38.6;
  needle.castShadow = true;
  needle.receiveShadow = true;
  spire.add(needle);

  // 8 Continuous 3D Tapered Molded Lead Edge Ribs (Arêtiers) climbing all 8 octagonal corners of the spire needle
  const ribLen = Math.hypot(1.88, 24.4);
  const ribTilt = Math.atan2(1.88, 24.4);
  for (let j = 0; j < 8; j++) {
    const a = (j / 8) * Math.PI * 2 + Math.PI / 8;
    const ribHolder = new THREE.Group();
    ribHolder.rotation.y = -a;
    const ribMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.125, ribLen, 6),
      mats.spireLeadMat
    );
    ribMesh.position.set(0.98, 38.6, 0);
    ribMesh.rotation.z = ribTilt;
    ribHolder.add(ribMesh);
    spire.add(ribHolder);
  }

  // Sculpted Gothic Foliate Crockets (Crochets en plomb repoussé) climbing all 8 arêtiers in cohesive patinated lead
  const crocketLeafShape = new THREE.Shape();
  crocketLeafShape.moveTo(0, -0.12);
  crocketLeafShape.quadraticCurveTo(0.19, -0.03, 0.26, 0.14);
  crocketLeafShape.quadraticCurveTo(0.17, 0.24, 0.06, 0.17);
  crocketLeafShape.lineTo(0, 0.07);
  crocketLeafShape.closePath();
  const crocketGeo = new THREE.ExtrudeGeometry(crocketLeafShape, {
    depth: 0.085,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  crocketGeo.translate(0, 0, -0.0425);

  for (let h = 27.6; h <= 49.0; h += 1.85) {
    const t = (h - 26.5) / 24.5;
    const rad = 1.9 * (1 - t) + 0.14;
    const s = 1.0 - t * 0.44;
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * Math.PI * 2 + Math.PI / 8;
      const crocket = new THREE.Mesh(crocketGeo, mats.spireLeadMat);
      crocket.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad);
      crocket.rotation.y = -a;
      crocket.scale.setScalar(s);
      spire.add(crocket);
    }
  }

  // Refined Gilded Finial Orb, Slender Crown of Thorns, Continuous Cross & 2024 Flame-Winged Golden Reliquary Rooster
  const finialOrb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mats.goldMat);
  finialOrb.position.y = 50.85;
  spire.add(finialOrb);

  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.065, 8, 18), mats.goldMat);
  crown.rotation.x = Math.PI / 2;
  crown.position.y = 50.92;
  spire.add(crown);

  // Continuous golden cross shaft anchored deeply into the needle tip (50.3 .. 54.35)
  addBox(spire, 0.16, 4.05, 0.16, 0, 52.32, 0, mats.goldMat);
  addBox(spire, 1.55, 0.16, 0.16, 0, 52.85, 0, mats.goldMat);

  // 2024 Golden Flame-Winged Rooster (Coq doré de Philippe Villeneuve) in TRUE 3D gleaming gold
  const coqGroup = new THREE.Group();
  coqGroup.position.set(0, 54.45, 0);
  spire.add(coqGroup);
  const coqHub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.45, 8), mats.goldMat);
  coqHub.position.y = 0.1;
  coqGroup.add(coqHub);
  const coqBody = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mats.goldMat);
  coqBody.scale.set(0.68, 0.92, 1.38);
  coqBody.position.set(0, 0.52, 0.04);
  coqGroup.add(coqBody);
  const coqNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.52, 8), mats.goldMat);
  coqNeck.position.set(0, 0.88, 0.34);
  coqNeck.rotation.x = 0.38;
  coqGroup.add(coqNeck);
  const coqHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mats.goldMat);
  coqHead.position.set(0, 1.16, 0.46);
  coqGroup.add(coqHead);
  const coqBeak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 6), mats.goldMat);
  coqBeak.rotation.x = Math.PI * 0.52;
  coqBeak.position.set(0, 1.15, 0.64);
  coqGroup.add(coqBeak);
  // Stylized phoenix-flame crest & fanned flame wings + upright tail plumes
  const flameWingShape = new THREE.Shape();
  flameWingShape.moveTo(0, 0);
  flameWingShape.quadraticCurveTo(0.28, 0.58, 0.14, 1.18);
  flameWingShape.quadraticCurveTo(0.42, 0.88, 0.48, 1.36);
  flameWingShape.quadraticCurveTo(0.62, 0.68, 0.44, 0.08);
  flameWingShape.closePath();
  const flameWingGeo = new THREE.ExtrudeGeometry(flameWingShape, { depth: 0.06, bevelEnabled: false });
  flameWingGeo.rotateY(Math.PI / 2);
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(flameWingGeo, mats.goldMat);
    wing.position.set(side * 0.16, 0.52, -0.05);
    wing.rotation.z = side * -0.28;
    wing.rotation.y = side * 0.18;
    coqGroup.add(wing);
  });
  const tailGeo = new THREE.ExtrudeGeometry(flameWingShape, { depth: 0.08, bevelEnabled: false });
  tailGeo.rotateY(Math.PI / 2);
  const coqTail = new THREE.Mesh(tailGeo, mats.goldMat);
  coqTail.position.set(-0.04, 0.58, -0.26);
  coqTail.rotation.x = -0.35;
  coqTail.scale.set(0.95, 1.05, 1.15);
  coqGroup.add(coqTail);
  const coqComb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.28), mats.goldMat);
  coqComb.position.set(0, 1.32, 0.44);
  coqGroup.add(coqComb);

  // 5. Apse & Eastern Chevet with Sweeping Flying Buttresses & Radiating Vault Ribs
  const apse = new THREE.Group();
  apse.position.set(0, 0, -40);
  cathedral.add(apse);

  const apseUpperShaftGeo = new THREE.CylinderGeometry(0.28, 0.3, 22.5, 12);
  const apseShaftUV = apseUpperShaftGeo.attributes.uv;
  if (apseShaftUV) {
    for (let i = 0; i < apseShaftUV.count; i++) {
      apseShaftUV.setXY(i, apseShaftUV.getX(i), apseShaftUV.getY(i) * 3.8);
    }
    apseShaftUV.needsUpdate = true;
  }

  [-60, -30, 0, 30, 60].forEach((deg) => {
    const a = (deg * Math.PI) / 180;
    const sx = Math.sin(a);
    const cz = -Math.cos(a);

    const innerCol = createColumn(
      0.55,
      10.5,
      mats.interiorStoneMat,
      mats.stoneDetailMat,
      mats.interiorCapitalMat
    );
    innerCol.position.set(sx * 6.5, 0, cz * 6.5);
    apse.add(innerCol);

    const upperShaft = new THREE.Mesh(apseUpperShaftGeo, mats.clusteredPierMat);
    upperShaft.position.set(sx * 6.5, 21.75, cz * 6.5);
    apse.add(upperShaft);

    const apseUpperCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.3, 0.68, 12),
      mats.interiorCapitalMat
    );
    apseUpperCap.position.set(sx * 6.5, 25.4, cz * 6.5);
    apse.add(apseUpperCap);

    // Radiating Gothic apse vault rib converging to the central apse keystone at 32.85m
    const apseRib = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sx * 6.4, 26.2, cz * 6.4),
      new THREE.Vector3(sx * 3.1, 32.8, cz * 3.1),
      new THREE.Vector3(0, 32.85, 0)
    );
    apse.add(
      new THREE.Mesh(new THREE.TubeGeometry(apseRib, 12, 0.2, 6, false), mats.stoneDetailMat)
    );

    const fb = buildFlyingButtressLocal(14.0, true, mats.stoneMat, mats.stoneDetailMat);
    fb.position.set(sx * 20.5, 0, cz * 20.5);
    fb.rotation.y = Math.PI / 2 - a;
    apse.add(fb);
  });

  const apseKeystone = new THREE.Mesh(keystoneGeo, mats.goldMat);
  apseKeystone.position.set(0, 32.85, 0);
  apse.add(apseKeystone);

  const apseBoss = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.95), mats.vaultKeystoneMat);
  apseBoss.rotation.x = Math.PI / 2;
  apseBoss.position.set(0, 32.64, 0);
  apse.add(apseBoss);

  const apseTribBayGeo = new THREE.PlaneGeometry(2.95, 7.25);
  const apseFriezeGeo = new THREE.PlaneGeometry(3.75, 0.52);

  [-75, -45, -15, 15, 45, 75].forEach((deg) => {
    const a = (deg * Math.PI) / 180;
    const sx = Math.sin(a);
    const cz = -Math.cos(a);

    const ambCol = createColumn(
      0.45,
      10.2,
      mats.interiorStoneMat,
      mats.stoneDetailMat,
      mats.interiorCapitalMat
    );
    ambCol.position.set(sx * 12.4, 0, cz * 12.4);
    apse.add(ambCol);

    const clSeg = createWallWithPointedArch(3.8, 14.0, 0.95, 2.3, 11.2, 7.2, mats.interiorStoneMat);
    clSeg.position.set(sx * 6.6, 19.0, cz * 6.6);
    clSeg.rotation.y = -a;
    apse.add(clSeg);

    const clGlass = createPointedArchGlassPair(
      2.3,
      11.2,
      7.2,
      mats.choirLancetMat,
      mats.traceryStoneMat,
      3
    );
    clGlass.position.set(sx * 6.6, 19.0, cz * 6.6);
    clGlass.rotation.y = -a;
    apse.add(clGlass);

    const tribSeg = createWallWithPointedArch(3.8, 8.5, 0.85, 2.4, 6.8, 3.6, mats.interiorStoneMat);
    tribSeg.position.set(sx * 6.6, 10.5, cz * 6.6);
    tribSeg.rotation.y = -a;
    apse.add(tribSeg);

    // Sunlit Photographic Gothic Tribune Gallery behind every Apse arch (zero black openings!)
    const apseTribBacking = new THREE.Mesh(apseTribBayGeo, mats.interiorTribuneBayMat);
    apseTribBacking.position.set(sx * 7.06, 14.15, cz * 7.06);
    apseTribBacking.rotation.y = -a;
    apse.add(apseTribBacking);

    [10.58, 19.02].forEach((fy) => {
      const aFrieze = new THREE.Mesh(apseFriezeGeo, mats.interiorFriezeMat);
      aFrieze.position.set(sx * 6.14, fy, cz * 6.14);
      aFrieze.rotation.y = -a;
      apse.add(aFrieze);
    });

    const chapSeg = createWallWithPointedArch(11.4, 11.4, 0.95, 4.6, 8.8, 5.2, mats.stoneMat);
    chapSeg.position.set(sx * 21.6, 0, cz * 21.6);
    chapSeg.rotation.y = -a;
    apse.add(chapSeg);

    const chapGlass = createPointedArchGlassPair(
      4.6,
      8.8,
      5.2,
      mats.choirLancetMat,
      mats.traceryStoneMat,
      3
    );
    chapGlass.position.set(sx * 21.6, 0, cz * 21.6);
    chapGlass.rotation.y = -a;
    apse.add(chapGlass);
  });

  const apseCone = new THREE.Mesh(
    new THREE.ConeGeometry(6.9, 10.2, 12, 1, false, Math.PI / 2, Math.PI),
    mats.leadMat
  );
  apseCone.position.y = 38.1;
  apseCone.castShadow = true;
  apseCone.receiveShadow = true;
  apse.add(apseCone);

  // Radial standing-seam lead ribs (ourlets de plomb) converging up the Apse half-cone roof
  for (let deg = -80; deg <= 80; deg += 20) {
    const a = (deg * Math.PI) / 180;
    const ribVec = new THREE.Vector3(-Math.sin(a) * 6.85, -10.1, -Math.cos(a) * 6.85);
    const ribLen = ribVec.length();
    const rib = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, ribLen, 6),
      mats.leadMat
    );
    rib.position.set(
      Math.sin(a) * 3.45,
      33.05 + 5.05,
      -Math.cos(a) * 3.45
    );
    rib.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      ribVec.clone().normalize().negate()
    );
    apse.add(rib);
  }

  // Monumental 12-Meter Croix du Chevet & Poinçon en Plomb (1860 Viollet-le-Duc / 2024 Restoration) in True 3D
  const chevetPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.45, 1.85, 8),
    mats.spireLeadMat
  );
  chevetPedestal.position.y = 43.05;
  apse.add(chevetPedestal);

  const chevetCross = new THREE.Group();
  chevetCross.position.y = 43.95;
  apse.add(chevetCross);
  // Tapering octagonal lead shaft & crossarm
  const crossPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 8.6, 8), mats.spireLeadMat);
  crossPost.position.y = 4.3;
  crossPost.castShadow = true;
  chevetCross.add(crossPost);
  const crossArm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.65, 8), mats.spireLeadMat);
  crossArm.rotation.z = Math.PI / 2;
  crossArm.position.y = 6.2;
  crossArm.castShadow = true;
  chevetCross.add(crossArm);
  // Pierced Gothic halo ring & diagonal gilded sunburst rays at the crossing
  const crossHalo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 8, 24), mats.goldMat);
  crossHalo.position.y = 6.2;
  chevetCross.add(crossHalo);
  [Math.PI / 4, (3 * Math.PI) / 4].forEach((ra) => {
    const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.55, 6), mats.goldMat);
    ray.position.y = 6.2;
    ray.rotation.z = ra;
    chevetCross.add(ray);
  });
  // Gilded floriated fleur-de-lis terminals on top and both horizontal arms
  [
    [0, 8.75, 0],
    [-1.95, 6.2, Math.PI / 2],
    [1.95, 6.2, -Math.PI / 2],
  ].forEach(([tx, ty, rz]) => {
    const fin = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), mats.goldMat);
    fin.position.set(tx, ty, 0);
    fin.rotation.z = rz;
    fin.scale.set(0.85, 1.4, 0.85);
    chevetCross.add(fin);
  });

  const tribCone = new THREE.Mesh(
    new THREE.CylinderGeometry(6.6, 12.8, 5.8, 18, 1, true, Math.PI / 2, Math.PI),
    mats.leadMat
  );
  tribCone.position.y = 16.5;
  tribCone.castShadow = true;
  apse.add(tribCone);

  const ambCone = new THREE.Mesh(
    new THREE.CylinderGeometry(12.6, 22.3, 2.6, 18, 1, true, Math.PI / 2, Math.PI),
    mats.leadMat
  );
  ambCone.position.y = 11.4;
  ambCone.castShadow = true;
  apse.add(ambCone);

  const apseVault = new THREE.Mesh(
    new THREE.SphereGeometry(6.5, 16, 10, Math.PI, Math.PI, 0, Math.PI / 2),
    mats.vaultMat
  );
  apseVault.position.y = 26.5;
  apse.add(apseVault);

  // 6. Interior Furnishings & Sculptural Masterpieces:
  // - La Vierge de Paris (Vierge du Pilier, 14th c.) at the southeast crossing pillar
  // - Polychrome & Gilded 14th-century Clôture du Chœur (Choir Screen by Pierre de Chelles & Jean Ravy)
  // - 2024 Guillaume Bardet Bronze High Altar
  // - Sanctuary Vœu de Louis XIII: Coustou Pietà, Couturier Golden Glory Cross with sunburst rays,
  //   kneeling Louis XIII & Louis XIV offering the crown, and 6 Bronze Angels of the Passion
  const furn = new THREE.Group();
  cathedral.add(furn);

  // LA VIERGE DE PARIS (Notre-Dame de Paris / Vierge du Pilier, 14th c.)
  // Standing on her Gothic column pedestal against the southeast crossing pier (x = 5.3, z = -9.5)
  const viergePillarGroup = new THREE.Group();
  viergePillarGroup.position.set(5.25, 0.08, -9.5);
  furn.add(viergePillarGroup);

  const viergePedestal = createColumn(
    0.36,
    1.85,
    mats.interiorStoneMat,
    mats.stoneDetailMat,
    mats.interiorCapitalMat
  );
  viergePillarGroup.add(viergePedestal);

  // Standing cleanly free in front of the clustered southeast crossing pier (no oversized white cone canopy)
  const viergeDeParis = createGothicStatue(
    2.28,
    mats.interiorStoneMat,
    mats.goldMat,
    false,
    0,
    'vierge-de-paris',
    undefined,
    mats.statueMats.viergeDeParis
  );
  viergeDeParis.position.set(0, 1.85, 0);
  viergeDeParis.rotation.y = -0.35;
  viergePillarGroup.add(viergeDeParis);

  // Sculpted tiered wrought-iron votive candle stand (porte-cierges) in front of La Vierge de Paris
  const votiveStand = new THREE.Group();
  votiveStand.position.set(-0.35, 0, 0.95);
  viergePillarGroup.add(votiveStand);
  [-0.58, 0.58].forEach((lx) => {
    addBox(votiveStand, 0.055, 0.86, 0.42, lx, 0.43, 0, mats.bronzeMat, false);
  });
  addBox(votiveStand, 1.24, 0.06, 0.48, 0, 0.84, 0, mats.bronzeMat, false);
  addBox(votiveStand, 1.18, 0.04, 0.22, 0, 1.02, -0.1, mats.goldMat, false);
  const votiveCupGeo = new THREE.CylinderGeometry(0.032, 0.026, 0.075, 8);
  const votiveFlameGeo = new THREE.ConeGeometry(0.015, 0.055, 6);
  for (let row = 0; row < 2; row++) {
    const ry = row === 0 ? 0.9 : 1.07;
    const rz = row === 0 ? 0.1 : -0.1;
    for (let vc = -3; vc <= 3; vc++) {
      const cup = new THREE.Mesh(votiveCupGeo, mats.altarMarbleMat);
      cup.position.set(vc * 0.16, ry, rz);
      votiveStand.add(cup);
      const vFlame = new THREE.Mesh(votiveFlameGeo, mats.candleGlowMat);
      vFlame.position.set(vc * 0.16, ry + 0.065, rz);
      votiveStand.add(vFlame);
    }
  }

  // 2024 Guillaume Bardet Sculpted Cast-Bronze Baptismal Font (Baptistère) on the Central Nave Axis
  const baptistery = new THREE.Group();
  baptistery.position.set(0, 0.08, 48.2);
  furn.add(baptistery);
  const bapStep = new THREE.Mesh(
    new THREE.CylinderGeometry(1.52, 1.62, 0.12, 32),
    mats.interiorStoneMat
  );
  bapStep.position.y = 0.06;
  bapStep.receiveShadow = true;
  baptistery.add(bapStep);
  const bapProfile = [
    new THREE.Vector2(0.01, 0.12),
    new THREE.Vector2(0.54, 0.12),
    new THREE.Vector2(0.56, 0.22),
    new THREE.Vector2(0.58, 0.46),
    new THREE.Vector2(0.76, 0.78),
    new THREE.Vector2(0.94, 1.02),
    new THREE.Vector2(0.96, 1.08),
    new THREE.Vector2(0.84, 1.08),
    new THREE.Vector2(0.68, 0.86),
    new THREE.Vector2(0.01, 0.84),
  ];
  const bapBasin = new THREE.Mesh(new THREE.LatheGeometry(bapProfile, 32), mats.bardetBronzeMat);
  bapBasin.castShadow = true;
  bapBasin.receiveShadow = true;
  baptistery.add(bapBasin);
  const bapRimGold = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.018, 8, 32), mats.goldMat);
  bapRimGold.rotation.x = Math.PI / 2;
  bapRimGold.position.y = 1.08;
  baptistery.add(bapRimGold);
  const bapWater = new THREE.Mesh(
    new THREE.CircleGeometry(0.82, 28),
    new THREE.MeshStandardMaterial({
      color: 0x3b6476,
      roughness: 0.08,
      metalness: 0.72,
      normalMap: mats.waterNormalTex,
      normalScale: new THREE.Vector2(0.25, 0.25),
    })
  );
  bapWater.rotation.x = -Math.PI / 2;
  bapWater.position.y = 0.99;
  baptistery.add(bapWater);

  // Interior Devotional Statues of Sainte Jeanne d'Arc (South Transept/Ambulatory) & Saint Denis (North Transept/Ambulatory)
  const jeanneGroup = createGothicStatue(
    2.35,
    mats.altarMarbleMat,
    mats.goldMat,
    false,
    1.15,
    'jeanne-d-arc',
    undefined,
    mats.statueMats.jeanneDArc
  );
  jeanneGroup.position.set(10.5, 1.23, -10.8);
  jeanneGroup.rotation.y = -Math.PI / 2;
  furn.add(jeanneGroup);

  const stDenisInt = createGothicStatue(
    2.35,
    mats.altarMarbleMat,
    mats.goldMat,
    false,
    1.15,
    'saint-denis-cephalophore',
    undefined,
    mats.statueMats.saintDenis
  );
  stDenisInt.position.set(-10.5, 1.23, -10.8);
  stDenisInt.rotation.y = Math.PI / 2;
  furn.add(stDenisInt);

  // Stepped marble sanctuary dais extending continuously from the High Altar through the Apse Pietà
  addBox(furn, 11.6, 0.34, 31.2, 0, 0.25, -29.2, mats.stoneDetailMat);
  addBox(furn, 10.6, 0.34, 29.5, 0, 0.59, -29.6, mats.altarMarbleMat);
  // Brushed gilded-bronze stair nosing along the western sanctuary steps
  addBox(furn, 11.62, 0.035, 0.07, 0, 0.425, -13.6, mats.goldMat, false);
  addBox(furn, 10.62, 0.035, 0.07, 0, 0.765, -14.85, mats.goldMat, false);
  // Inlaid Languedoc red-breccia marble liturgical border strip framing the sanctuary pavement
  addBox(furn, 8.8, 0.016, 0.24, 0, 0.768, -15.35, mats.languedocMarbleMat, false);
  addBox(furn, 8.8, 0.016, 0.24, 0, 0.768, -38.8, mats.languedocMarbleMat, false);
  [-4.3, 4.3].forEach((bx) => {
    addBox(furn, 0.24, 0.016, 23.6, bx, 0.768, -27.1, mats.languedocMarbleMat, false);
  });

  // 2024 Monumental High Altar by Guillaume Bardet (cast patinated dark bronze chalice-bowl + embroidered linen cloth)
  const altarGroup = new THREE.Group();
  altarGroup.position.set(0, 0.76, -16.5);
  furn.add(altarGroup);

  // Two-tiered elliptical pale Lutetian limestone altar predella platform with gilded step rim
  const predellaLow = new THREE.Mesh(
    new THREE.CylinderGeometry(3.18, 3.32, 0.14, 32),
    mats.stoneDetailMat
  );
  predellaLow.scale.set(1.22, 1, 0.88);
  predellaLow.position.y = 0.07;
  predellaLow.receiveShadow = true;
  altarGroup.add(predellaLow);

  const predellaTop = new THREE.Mesh(
    new THREE.CylinderGeometry(2.68, 2.8, 0.12, 32),
    mats.altarMarbleMat
  );
  predellaTop.scale.set(1.2, 1, 0.84);
  predellaTop.position.y = 0.2;
  predellaTop.receiveShadow = true;
  altarGroup.add(predellaTop);

  // Sculpted flaring hammered dark-bronze liturgical altar body (LatheGeometry with photographic Bardet bronze patina)
  const altarProfile = [
    new THREE.Vector2(0.01, 0.26),
    new THREE.Vector2(1.06, 0.26),
    new THREE.Vector2(1.09, 0.32),
    new THREE.Vector2(1.03, 0.42),
    new THREE.Vector2(1.1, 0.64),
    new THREE.Vector2(1.26, 0.92),
    new THREE.Vector2(1.48, 1.18),
    new THREE.Vector2(1.66, 1.34),
    new THREE.Vector2(1.7, 1.4),
    new THREE.Vector2(1.62, 1.44),
    new THREE.Vector2(0.01, 1.44),
  ];
  const altarBowl = new THREE.Mesh(new THREE.LatheGeometry(altarProfile, 36), mats.bardetBronzeMat);
  altarBowl.scale.set(1.18, 1, 0.74);
  altarBowl.castShadow = true;
  altarBowl.receiveShadow = true;
  altarGroup.add(altarBowl);

  // Subtle gilded bronze collar bead at base and upper rim of the chalice-bowl
  const altarBaseBead = new THREE.Mesh(
    new THREE.TorusGeometry(1.07, 0.022, 8, 36),
    mats.goldMat
  );
  altarBaseBead.rotation.x = Math.PI / 2;
  altarBaseBead.scale.set(1.18, 0.74, 1);
  altarBaseBead.position.y = 0.29;
  altarGroup.add(altarBaseBead);

  // Sculpted 3D white embroidered liturgical altar cloth (nappe d'autel) draped over the bronze mensa
  const clothTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.71, 1.72, 0.045, 36),
    mats.bardetClothMat
  );
  clothTop.scale.set(1.19, 1, 0.75);
  clothTop.position.y = 1.455;
  clothTop.receiveShadow = true;
  altarGroup.add(clothTop);

  // Overhanging embroidered elliptical altar cloth valance hugging the flared bronze mensa seamlessly
  mats.bardetClothMat.side = THREE.DoubleSide;
  const clothValance = new THREE.Mesh(
    new THREE.CylinderGeometry(1.72, 1.75, 0.21, 36, 1, true),
    mats.bardetClothMat
  );
  clothValance.scale.set(1.19, 1, 0.75);
  clothValance.position.y = 1.365;
  altarGroup.add(clothValance);

  // Recessed brushed-gold Latin cross relief inlaid cleanly into front & rear faces of the bronze bowl
  [1, -1].forEach((dir) => {
    const crossGroup = new THREE.Group();
    crossGroup.position.set(0, 0.88, dir * 0.945);
    crossGroup.rotation.x = dir * -0.45;
    addBox(crossGroup, 0.1, 0.66, 0.04, 0, 0, 0, mats.bronzeMat, false);
    addBox(crossGroup, 0.44, 0.1, 0.04, 0, 0.12, 0, mats.bronzeMat, false);
    addBox(crossGroup, 0.065, 0.62, 0.05, 0, 0, dir * 0.012, mats.goldMat, false);
    addBox(crossGroup, 0.4, 0.065, 0.05, 0, 0.12, dir * 0.012, mats.goldMat, false);
    altarGroup.add(crossGroup);
  });

  // 6 Tall Sculpted Fluted Gilded-Bronze Bardet Altar Candlesticks (LatheGeometry + drip pans + ivory wax tapers)
  const candlestickProfile = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.115, 0.0),
    new THREE.Vector2(0.11, 0.03),
    new THREE.Vector2(0.068, 0.08),
    new THREE.Vector2(0.036, 0.13),
    new THREE.Vector2(0.03, 0.66),
    new THREE.Vector2(0.055, 0.7),
    new THREE.Vector2(0.105, 0.73),
    new THREE.Vector2(0.095, 0.75),
    new THREE.Vector2(0.034, 0.75),
    new THREE.Vector2(0.034, 0.79),
    new THREE.Vector2(0.01, 0.79),
  ];
  const candlestickGeo = new THREE.LatheGeometry(candlestickProfile, 16);
  const taperWaxGeo = new THREE.CylinderGeometry(0.028, 0.03, 0.42, 10);
  const flameGeo = new THREE.ConeGeometry(0.018, 0.065, 8);

  [-1.52, -1.1, -0.68, 0.68, 1.1, 1.52].forEach((cx) => {
    const stick = new THREE.Mesh(candlestickGeo, mats.goldMat);
    stick.position.set(cx, 1.47, -0.58);
    stick.castShadow = true;
    altarGroup.add(stick);

    const taper = new THREE.Mesh(taperWaxGeo, mats.altarMarbleMat);
    taper.position.set(cx, 1.47 + 0.78 + 0.21, -0.58);
    altarGroup.add(taper);

    const flame = new THREE.Mesh(flameGeo, mats.candleGlowMat);
    flame.position.set(cx, 1.47 + 0.78 + 0.44, -0.58);
    altarGroup.add(flame);
  });

  // TRUE 3D Watertight Volumetric Cast-Bronze & Gold Bardet Altar Crucifix
  const crucifixGroup = new THREE.Group();
  crucifixGroup.position.set(0, 1.47, -0.62);
  altarGroup.add(crucifixGroup);
  const crucifixFoot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.135, 0.14, 16),
    mats.bardetBronzeMat
  );
  crucifixFoot.position.y = 0.07;
  crucifixGroup.add(crucifixFoot);
  const crucifix3D = createVolumetricSculptureMesh(
    mats.bardetCrucifixMat,
    {
      width: 0.68,
      height: 1.18,
      depth: 0.14,
      cols: 40,
      rows: 66,
      frontRatio: 0.5,
      reliefStrength: 0.24,
      draperyBack: false,
      mirrorBackTexture: true,
    },
    sculptureCache
  );
  crucifix3D.position.set(0, 0.12, 0);
  crucifixGroup.add(crucifix3D);

  // Guillaume Bardet Sculpted Cast-Bronze Ambo (Lectern) with 3D Open Illuminated Gospel Lectionary
  const ambo = new THREE.Group();
  ambo.position.set(3.45, 0.76, -15.2);
  ambo.rotation.y = -0.22;
  furn.add(ambo);

  const amboProfile = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.39, 0.06),
    new THREE.Vector2(0.24, 0.18),
    new THREE.Vector2(0.16, 0.55),
    new THREE.Vector2(0.15, 0.95),
    new THREE.Vector2(0.22, 1.24),
    new THREE.Vector2(0.36, 1.38),
    new THREE.Vector2(0.01, 1.38),
  ];
  const amboColumn = new THREE.Mesh(new THREE.LatheGeometry(amboProfile, 24), mats.bardetBronzeMat);
  amboColumn.scale.set(1.1, 1, 0.82);
  amboColumn.castShadow = true;
  amboColumn.receiveShadow = true;
  ambo.add(amboColumn);

  const amboDesk = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.58), mats.bardetBronzeMat);
  amboDesk.position.set(0, 1.44, 0.04);
  amboDesk.rotation.x = 0.26;
  amboDesk.castShadow = true;
  ambo.add(amboDesk);

  // 3D Open Illuminated Gospel Lectionary with gold-edged pages & silk liturgical ribbons
  const lectionary = new THREE.Group();
  lectionary.position.set(0, 1.5, 0.05);
  lectionary.rotation.x = 0.26;
  ambo.add(lectionary);
  addBox(lectionary, 0.72, 0.03, 0.44, 0, 0, 0, mats.goldMat, false);
  const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.045, 0.4), mats.altarMarbleMat);
  leftPage.position.set(-0.17, 0.032, 0);
  leftPage.rotation.z = -0.08;
  lectionary.add(leftPage);
  const rightPage = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.045, 0.4), mats.altarMarbleMat);
  rightPage.position.set(0.17, 0.032, 0);
  rightPage.rotation.z = 0.08;
  lectionary.add(rightPage);
  addBox(lectionary, 0.025, 0.24, 0.008, 0.02, -0.08, 0.22, mats.goldMat, false);
  addBox(lectionary, 0.022, 0.22, 0.008, -0.02, -0.07, 0.225, mats.redMarbleMat, false);

  // Guillaume Bardet Sculpted Bronze Cathedra (Archbishop's Throne) with Gilded Archiepiscopal Crest
  const cathedra = new THREE.Group();
  cathedra.position.set(-3.55, 0.76, -15.4);
  cathedra.rotation.y = 0.38;
  furn.add(cathedra);
  addBox(cathedra, 1.12, 0.14, 0.94, 0, 0.07, 0, mats.stoneDetailMat);
  // Sculpted bronze legs, seat, flaring armrests, and tapered throne backrest
  [-0.4, 0.4].forEach((lx) => {
    addBox(cathedra, 0.1, 0.92, 0.74, lx, 0.6, 0, mats.bardetBronzeMat);
    addBox(cathedra, 0.14, 0.08, 0.78, lx * 1.04, 1.06, 0.02, mats.bardetBronzeMat);
  });
  addBox(cathedra, 0.82, 0.12, 0.72, 0, 0.62, 0.02, mats.bardetBronzeMat);
  addBox(cathedra, 0.74, 0.06, 0.64, 0, 0.69, 0.03, mats.redMarbleMat, false);
  addBox(cathedra, 0.82, 1.48, 0.11, 0, 1.36, -0.32, mats.bardetBronzeMat);
  addBox(cathedra, 0.84, 0.07, 0.14, 0, 2.12, -0.32, mats.goldMat, false);
  // Gilded Diocesan Coat-of-Arms Crest embedded in the upper Cathedra backrest
  const crestMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.34), mats.bardetCrestMat);
  crestMesh.position.set(0, 1.78, -0.255);
  cathedra.add(crestMesh);

  // =================================================================================================
  // SANCTUARY BAROQUE MASTER ALTAR OF THE VŒU DE LOUIS XIII (1715–1723)
  // & MARC COUTURIER'S GOLDEN GLORY CROSS (LA CROIX GLORIEUSE, 1993)
  // =================================================================================================
  const gloryCross = new THREE.Group();
  gloryCross.position.set(0, 0.76, -42.2);
  furn.add(gloryCross);

  // Broad white Carrara marble sanctuary altar step & wide gilded baroque retable bench behind the Pietà
  addBox(gloryCross, 9.8, 0.22, 3.4, 0, 0.11, 0.65, mats.altarMarbleMat);
  addBox(gloryCross, 9.4, 1.38, 0.88, 0, 0.91, -0.25, mats.altarMarbleMat);
  addBox(gloryCross, 9.6, 0.14, 1.02, 0, 1.66, -0.25, mats.altarMarbleMat);
  // Languedoc red-marble & gilded-bronze inlaid front panels along the wide sanctuary retable bench
  [-3.35, 3.35].forEach((rx) => {
    addBox(gloryCross, 2.35, 0.94, 0.05, rx, 0.92, 0.21, mats.languedocMarbleMat, false);
    addBox(gloryCross, 2.46, 0.06, 0.07, rx, 1.4, 0.22, mats.goldMat, false);
    addBox(gloryCross, 2.46, 0.06, 0.07, rx, 0.44, 0.22, mats.goldMat, false);
  });

  // 1723 Baroque Veined-Marble Master Altar Pedestal supporting Nicolas Coustou's Pietà
  // Stepped dark Languedoc marble sub-plinth + Carrara marble body + photographic Baroque front relief
  addBox(gloryCross, 4.92, 0.24, 2.36, 0, 0.34, 1.05, mats.languedocMarbleMat);
  addBox(gloryCross, 4.58, 1.46, 2.02, 0, 1.19, 1.05, mats.altarMarbleMat);
  // Photographic Languedoc crimson-breccia marble panels recessed on both side faces
  [-2.3, 2.3].forEach((sx) => {
    addBox(gloryCross, 0.05, 1.02, 1.42, sx, 1.18, 1.05, mats.languedocMarbleMat, false);
    addBox(gloryCross, 0.07, 0.06, 1.52, sx, 1.72, 1.05, mats.goldMat, false);
    addBox(gloryCross, 0.07, 0.06, 1.52, sx, 0.64, 1.05, mats.goldMat, false);
  });
  // Ultra-High-Fidelity Photographic Baroque Marble Front Elevation (Fluted Pilasters + Languedoc Antependium)
  const baroqueFrontGeo = new THREE.PlaneGeometry(4.62, 1.52, 36, 20);
  const baroqueFrontMesh = new THREE.Mesh(baroqueFrontGeo, mats.baroqueAltarFrontMat);
  baroqueFrontMesh.position.set(0, 1.18, 2.075);
  baroqueFrontMesh.castShadow = true;
  baroqueFrontMesh.receiveShadow = true;
  gloryCross.add(baroqueFrontMesh);

  // Molded Carrara marble altar table cornice
  addBox(gloryCross, 4.86, 0.16, 2.28, 0, 1.98, 1.05, mats.altarMarbleMat);

  // Upper Stepped Baroque Rocaille Cartouche & Acanthus Volute Gradine directly beneath the Pietà
  addBox(gloryCross, 3.62, 0.72, 1.56, 0, 2.42, 1.02, mats.altarMarbleMat);
  addBox(gloryCross, 3.84, 0.12, 1.72, 0, 2.82, 1.02, mats.altarMarbleMat);
  const cartoucheGeo = new THREE.PlaneGeometry(4.28, 1.08, 40, 20);
  const cartoucheFront = new THREE.Mesh(cartoucheGeo, mats.baroqueAltarCartoucheMat);
  cartoucheFront.position.set(0, 2.42, 1.84);
  cartoucheFront.castShadow = true;
  cartoucheFront.receiveShadow = true;
  gloryCross.add(cartoucheFront);

  // Sculpted Nicolas Coustou Marble Pietà (1723 — Virgin cradling the reclining body of Christ)
  // TRUE 3D Watertight Full-In-The-Round Volumetric Carrara Marble Masterpiece atop the Baroque Master Altar
  const pietaGroup = new THREE.Group();
  pietaGroup.position.set(0, 2.88, 1.02);
  gloryCross.add(pietaGroup);

  const pieta3DMesh = createVolumetricSculptureMesh(
    mats.statueMats.pietaCoustou,
    {
      width: 2.58,
      height: 2.72,
      depth: 1.02,
      cols: 64,
      rows: 68,
      frontRatio: 0.58,
      reliefStrength: 0.28,
      draperyBack: true,
    },
    sculptureCache
  );
  pieta3DMesh.position.set(0, -0.02, 0.08);
  pietaGroup.add(pieta3DMesh);

  // 6 Monumental 18th-Century Baroque Gilded-Bronze Sanctuary Floor Candelabras (True 3D Turned LatheGeometry)
  const baroqueCandProfile = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.25, 0.14),
    new THREE.Vector2(0.14, 0.34),
    new THREE.Vector2(0.18, 0.52),
    new THREE.Vector2(0.09, 0.72),
    new THREE.Vector2(0.065, 1.18),
    new THREE.Vector2(0.135, 1.36),
    new THREE.Vector2(0.068, 1.54),
    new THREE.Vector2(0.055, 1.78),
    new THREE.Vector2(0.185, 1.92),
    new THREE.Vector2(0.11, 1.98),
    new THREE.Vector2(0.045, 2.0),
  ];
  const baroqueCandLatheGeo = new THREE.LatheGeometry(baroqueCandProfile, 18);
  const baroqueWaxGeo = new THREE.CylinderGeometry(0.042, 0.048, 0.42, 10);
  const baroqueFlameGeo = new THREE.ConeGeometry(0.032, 0.11, 8);
  [-4.15, -3.35, -2.55, 2.55, 3.35, 4.15].forEach((cx) => {
    const candGroup = new THREE.Group();
    candGroup.position.set(cx, 1.73, 0.02);
    gloryCross.add(candGroup);

    const candShaft = new THREE.Mesh(baroqueCandLatheGeo, mats.goldMat);
    candShaft.castShadow = true;
    candShaft.receiveShadow = true;
    candGroup.add(candShaft);

    const wax = new THREE.Mesh(baroqueWaxGeo, mats.altarMarbleMat);
    wax.position.y = 2.18;
    candGroup.add(wax);

    const flame = new THREE.Mesh(baroqueFlameGeo, mats.candleGlowMat);
    flame.position.y = 2.44;
    candGroup.add(flame);
  });

  // Grounded Marc Couturier Golden Glory Cross (La Croix Glorieuse, 1993)
  // Rising majestically above the Pietà with foliate finials, INRI titulus, sculpted Golden Corpus & Sunburst Glory
  addBox(gloryCross, 1.4, 1.72, 0.96, 0, 0.86, -0.35, mats.altarMarbleMat);
  const glorySupportRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.09, 3.8, 10),
    mats.goldMat
  );
  glorySupportRod.position.set(0, 3.55, -0.35);
  gloryCross.add(glorySupportRod);
  // Twin fine golden suspension cables rising from the cross arms to the 32m apse vault crown
  [-1.65, 1.65].forEach((wx) => {
    const wire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 22.0, 5),
      mats.goldMat
    );
    wire.position.set(wx, 20.6, -0.35);
    gloryCross.add(wire);
  });

  const gloryCrossAssembly = new THREE.Group();
  gloryCrossAssembly.position.set(0, 8.75, -0.35);
  gloryCross.add(gloryCrossAssembly);

  // TRUE 3D Watertight Volumetric Sculpted Gold Croix Glorieuse (solid golden cross, corpus & sunburst rays)
  const glory3DMesh = createVolumetricSculptureMesh(
    mats.gloryCrossReliefMat,
    {
      width: 5.15,
      height: 7.25,
      depth: 0.44,
      cols: 54,
      rows: 74,
      frontRatio: 0.5,
      reliefStrength: 0.28,
      draperyBack: false,
      mirrorBackTexture: true,
    },
    sculptureCache
  );
  glory3DMesh.position.set(0, -3.625, 0);
  gloryCrossAssembly.add(glory3DMesh);

  // Kneeling royal Carrara marble statues of Louis XIV (left, by Coysevox) & Louis XIII (right, by Guillaume Coustou)
  // Mounted on tiered Baroque Carrara & Languedoc Red-Breccia Marble pedestals with gilded bronze trim
  [-3.55, 3.55].forEach((kx) => {
    const ped = new THREE.Group();
    ped.position.set(kx, 0, 1.95);
    ped.rotation.y = kx > 0 ? -0.58 : 0.58;
    gloryCross.add(ped);

    addBox(ped, 1.54, 0.24, 1.54, 0, 0.12, 0, mats.altarMarbleMat);
    addBox(ped, 1.34, 1.24, 1.34, 0, 0.86, 0, mats.altarMarbleMat);
    // Languedoc crimson-breccia marble recessed panels on all 4 faces with gilded trim
    addBox(ped, 1.0, 0.92, 1.38, 0, 0.86, 0, mats.languedocMarbleMat, false);
    addBox(ped, 1.38, 0.92, 1.0, 0, 0.86, 0, mats.languedocMarbleMat, false);
    addBox(ped, 1.4, 0.06, 1.4, 0, 1.42, 0, mats.goldMat, false);
    addBox(ped, 1.4, 0.06, 1.4, 0, 0.3, 0, mats.goldMat, false);
    addBox(ped, 1.52, 0.16, 1.52, 0, 1.56, 0, mats.altarMarbleMat);

    const kingStatue = createGothicStatue(
      2.22,
      mats.altarMarbleMat,
      mats.goldMat,
      false,
      0,
      'kneeling-king',
      undefined,
      kx < 0 ? mats.statueMats.louisXIV : mats.statueMats.louisXIII
    );
    kingStatue.position.set(0, 1.64, 0);
    ped.add(kingStatue);
  });

  // 18th-Century Black Wrought-Iron & Gilded-Bronze Sanctuary Choir Grilles (Grilles du Chœur)
  // Curving gracefully between the semicircular Apse piers behind the Pietà & Baroque candelabras
  const grilleAngles = [-68, -41, -14, 14, 41, 68];
  const grilleRadius = 5.45;
  for (let gi = 0; gi < grilleAngles.length - 1; gi++) {
    const a1 = (grilleAngles[gi] * Math.PI) / 180;
    const a2 = (grilleAngles[gi + 1] * Math.PI) / 180;
    const x1 = Math.sin(a1) * grilleRadius;
    const z1 = -40 - Math.cos(a1) * grilleRadius;
    const x2 = Math.sin(a2) * grilleRadius;
    const z2 = -40 - Math.cos(a2) * grilleRadius;
    const segLen = Math.hypot(x2 - x1, z2 - z1);
    const midX = (x1 + x2) * 0.5;
    const midZ = (z1 + z2) * 0.5;
    const segAngle = Math.atan2(x2 - x1, z2 - z1);

    const grilleBay = new THREE.Group();
    grilleBay.position.set(midX, 0.76, midZ);
    grilleBay.rotation.y = segAngle - Math.PI / 2;
    furn.add(grilleBay);

    // Molded Lutetian limestone dwarf curb wall grounding the wrought-iron grille
    addBox(grilleBay, segLen, 0.44, 0.24, 0, 0.22, 0, mats.stoneDetailMat);
    addBox(grilleBay, segLen + 0.04, 0.06, 0.28, 0, 0.46, 0, mats.altarMarbleMat, false);
    // Openwork photographic forged-iron & gilded fleur-de-lis sanctuary grille panel
    const grilleMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(segLen, 3.35),
      mats.sanctuaryGrilleMat
    );
    grilleMesh.position.set(0, 0.48 + 1.675, 0);
    grilleBay.add(grilleMesh);
  }

  // 6 Dark-Bronze Angels of the Passion (Anges de la Passion, 1715) mounted on the Sanctuary Apse columns
  [-60, -30, -10, 10, 30, 60].forEach((deg) => {
    const a = (deg * Math.PI) / 180;
    const ax = Math.sin(a) * 5.65;
    const az = -40 - Math.cos(a) * 5.65;
    const passionAngel = createGothicStatue(
      1.95,
      mats.bronzeMat,
      mats.goldMat,
      false,
      0.45,
      'angel-passion',
      undefined,
      mats.statueMats.angeCeroferaire
    );
    passionAngel.position.set(ax, 3.4, az);
    passionAngel.rotation.y = -a;
    furn.add(passionAngel);
  });

  // High-Fidelity Solid French Oak Nave Pews (Chêne de France) grounded cleanly to the marble floor (y = 0.08):
  // Photographic Gothic linenfold & pointed-trefoil carved backrest panels (both front & rear faces),
  // sculpted trefoil bench end-standards (jouées de banc), contoured oak seats with bullnose edge,
  // rear hymnal book ledges, dark-bronze accent rails, and solid oak liturgical kneeler rails (agenouilloirs)
  const pewW = 3.84;
  const pewSeatGeo = new THREE.BoxGeometry(pewW - 0.12, 0.055, 0.44);
  const pewBullnoseGeo = new THREE.CylinderGeometry(0.028, 0.028, pewW - 0.12, 8);
  const pewBackCoreGeo = new THREE.BoxGeometry(pewW - 0.14, 0.56, 0.055);
  const pewBackPanelGeo = new THREE.PlaneGeometry(pewW - 0.18, 0.52);
  const pewTopRailGeo = new THREE.BoxGeometry(pewW - 0.06, 0.068, 0.095);
  const pewBronzeBarGeo = new THREE.BoxGeometry(pewW - 0.22, 0.02, 0.022);
  const pewBookLedgeGeo = new THREE.BoxGeometry(pewW - 0.2, 0.032, 0.125);
  const pewBookLipGeo = new THREE.BoxGeometry(pewW - 0.2, 0.042, 0.018);
  const pewEndCoreGeo = new THREE.BoxGeometry(0.092, 0.88, 0.56);
  const pewEndPlinthGeo = new THREE.BoxGeometry(0.145, 0.085, 0.62);
  const pewEndCapGeo = new THREE.BoxGeometry(0.135, 0.064, 0.61);
  const pewEndReliefGeo = new THREE.PlaneGeometry(0.49, 0.78);
  const pewMidLegGeo = new THREE.BoxGeometry(0.068, 0.42, 0.36);
  const pewKneelerGeo = new THREE.BoxGeometry(pewW - 0.24, 0.044, 0.145);
  const pewKneelerFootGeo = new THREE.BoxGeometry(0.048, 0.135, 0.12);

  for (let z = 44; z >= 8; z -= 2.4) {
    [-1, 1].forEach((side) => {
      const pew = new THREE.Group();
      pew.position.set(side * 3.8, 0.08, z);

      // Contoured solid French oak seat plank & rounded front bullnose
      const seat = new THREE.Mesh(pewSeatGeo, mats.naveOakWoodMat);
      seat.position.set(0, 0.43, -0.02);
      seat.rotation.x = 0.04;
      seat.receiveShadow = true;
      pew.add(seat);

      const bullnose = new THREE.Mesh(pewBullnoseGeo, mats.naveOakWoodMat);
      bullnose.rotation.z = Math.PI / 2;
      bullnose.position.set(0, 0.438, -0.24);
      pew.add(bullnose);

      // Recessed intermediate solid oak under-seat support legs
      [-0.66, 0.66].forEach((lx) => {
        const midLeg = new THREE.Mesh(pewMidLegGeo, mats.naveOakWoodMat);
        midLeg.position.set(lx, 0.21, 0.0);
        pew.add(midLeg);
      });

      // Gently reclined sculpted oak backrest with photographic Gothic trefoil & linenfold panels on BOTH sides
      const backGroup = new THREE.Group();
      backGroup.position.set(0, 0.72, 0.21);
      backGroup.rotation.x = -0.085;
      pew.add(backGroup);

      const backCore = new THREE.Mesh(pewBackCoreGeo, mats.naveOakWoodMat);
      backCore.castShadow = true;
      backCore.receiveShadow = true;
      backGroup.add(backCore);

      // Front backrest relief (facing altar -Z)
      const backFront = new THREE.Mesh(pewBackPanelGeo, mats.navePewBackMat);
      backFront.rotation.y = Math.PI;
      backFront.position.z = -0.032;
      backGroup.add(backFront);

      // Rear backrest relief (facing nave entrance +Z)
      const backRear = new THREE.Mesh(pewBackPanelGeo, mats.navePewBackMat);
      backRear.position.z = 0.032;
      backGroup.add(backRear);

      // Molded oak top coping rail & dark patinated bronze liturgical accent bar
      const topRail = new THREE.Mesh(pewTopRailGeo, mats.naveOakWoodMat);
      topRail.position.set(0, 0.305, 0);
      backGroup.add(topRail);

      [-0.038, 0.038].forEach((bz) => {
        const bronzeBar = new THREE.Mesh(pewBronzeBarGeo, mats.bronzeMat);
        bronzeBar.position.set(0, 0.235, bz);
        backGroup.add(bronzeBar);
      });

      // Rear solid oak hymnal / missal prayer book shelf (porte-livres)
      const bookLedge = new THREE.Mesh(pewBookLedgeGeo, mats.naveOakWoodMat);
      bookLedge.position.set(0, 0.04, 0.09);
      backGroup.add(bookLedge);
      const bookLip = new THREE.Mesh(pewBookLipGeo, mats.naveOakWoodMat);
      bookLip.position.set(0, 0.068, 0.145);
      backGroup.add(bookLip);

      // Sculpted Gothic Bench End-Standards (Jouées de Banc) at left & right ends
      [-1, 1].forEach((endSide) => {
        const ex = endSide * (pewW / 2 - 0.055);
        const endPlinth = new THREE.Mesh(pewEndPlinthGeo, mats.naveOakWoodMat);
        endPlinth.position.set(ex, 0.042, 0.02);
        pew.add(endPlinth);

        const endCore = new THREE.Mesh(pewEndCoreGeo, mats.naveOakWoodMat);
        endCore.position.set(ex, 0.49, 0.02);
        endCore.castShadow = true;
        endCore.receiveShadow = true;
        pew.add(endCore);

        const endCap = new THREE.Mesh(pewEndCapGeo, mats.naveOakWoodMat);
        endCap.position.set(ex, 0.96, 0.02);
        pew.add(endCap);

        // Photographic carved Gothic pointed-trefoil tracery panels on outer & inner cheek faces
        const outerRelief = new THREE.Mesh(pewEndReliefGeo, mats.navePewEndMat);
        outerRelief.rotation.y = endSide > 0 ? Math.PI / 2 : -Math.PI / 2;
        outerRelief.position.set(ex + endSide * 0.051, 0.49, 0.02);
        pew.add(outerRelief);

        const innerRelief = new THREE.Mesh(pewEndReliefGeo, mats.navePewEndMat);
        innerRelief.rotation.y = endSide > 0 ? -Math.PI / 2 : Math.PI / 2;
        innerRelief.position.set(ex - endSide * 0.051, 0.49, 0.02);
        pew.add(innerRelief);
      });

      // Solid French oak liturgical kneeler rail (agenouilloir) on grounded bronze/oak feet
      const kneeler = new THREE.Mesh(pewKneelerGeo, mats.naveOakWoodMat);
      kneeler.position.set(0, 0.145, 0.42);
      kneeler.receiveShadow = true;
      pew.add(kneeler);
      [-1.58, -0.52, 0.52, 1.58].forEach((kx) => {
        const kFoot = new THREE.Mesh(pewKneelerFootGeo, mats.bronzeMat);
        kFoot.position.set(kx, 0.068, 0.42);
        pew.add(kFoot);
      });

      furn.add(pew);
    });
  }

  // 1710–1714 Carved Dark-Oak Baroque Choir Stalls (Stalles du Chœur & Boiseries by Dugoulon, Le Goupil & Taupin)
  // AND 14th-Century Polychrome Sculpted Clôture du Chœur (outside, facing ambulatory!)
  [-1, 1].forEach((side) => {
    const inward = -side; // points toward center choir axis (x = 0)
    // Solid grained French oak choir wall structural core
    addBox(furn, 0.82, 3.2, 22.0, side * 5.68, 1.68, -26.0, mats.naveOakWoodMat);
    // Molded oak & gilded dentil top cornice running the full 22m length
    addBox(furn, 1.12, 0.18, 22.2, side * 5.56, 3.34, -26.0, mats.naveOakWoodMat);
    addBox(furn, 1.18, 0.09, 22.24, side * 5.54, 3.46, -26.0, mats.goldMat);

    // Sculpted Baroque carved oak end-cheeks (jouées) & gilded moldings capping both West & East choir stall ends
    [
      { z: -14.98, rotY: 0 },
      { z: -37.02, rotY: Math.PI },
    ].forEach(({ z: ez, rotY }) => {
      const endCheek = new THREE.Mesh(
        new THREE.PlaneGeometry(0.76, 2.95),
        mats.organCaseworkMat
      );
      endCheek.position.set(side * 5.68, 1.72, ez);
      endCheek.rotation.y = rotY;
      furn.add(endCheek);
      addBox(furn, 0.86, 0.08, 0.06, side * 5.68, 3.22, ez, mats.goldMat, false);
      addBox(furn, 0.86, 0.08, 0.06, side * 5.68, 0.24, ez, mats.goldMat, false);

      // Prie-dieu end cheek panel facing the crossing & sanctuary
      const pdEnd = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.78), mats.organCaseworkMat);
      pdEnd.position.set(side * 4.38, 1.06, ez + (rotY === 0 ? -0.32 : 0.32));
      pdEnd.rotation.y = rotY;
      furn.add(pdEnd);
    });

    // High-Fidelity Photographic 1710 Carved Oak Boiseries facing inward toward the High Altar & Choir
    const boiseriePanel = new THREE.Mesh(
      new THREE.PlaneGeometry(21.8, 2.95),
      mats.choirStallsBoiserieMat
    );
    boiseriePanel.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    boiseriePanel.position.set(side * 5.25, 1.88, -26.0);
    boiseriePanel.receiveShadow = true;
    furn.add(boiseriePanel);

    // 3D Carved Oak Choir Seating Tier, Kneeling Desks (Prie-Dieu) & Rhythmic Stall Armrest Dividers
    addBox(furn, 0.56, 0.48, 21.8, side * 5.02, 0.88, -26.0, mats.naveOakWoodMat, false);
    addBox(furn, 0.58, 0.08, 21.8, side * 4.98, 1.14, -26.0, mats.naveOakWoodMat, false);
    // Front choir prie-dieu reading desk rail facing the altar with carved oak front relief
    addBox(furn, 0.36, 0.86, 21.4, side * 4.38, 1.06, -26.0, mats.naveOakWoodMat, false);
    const pdFront = createRepeatedReliefPanel(21.2, 0.76, mats.organCaseworkMat, 8, 1);
    pdFront.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    pdFront.position.set(side * 4.19, 1.06, -26.0);
    furn.add(pdFront);
    addBox(furn, 0.44, 0.07, 21.44, side * 4.38, 1.5, -26.0, mats.goldMat, false);
    // Individual carved wooden misericord stall armrests every 1.2m
    for (let sz = -15.6; sz >= -36.4; sz -= 1.2) {
      addBox(
        furn,
        0.54,
        0.58,
        0.09,
        side * 5.02 + inward * 0.06,
        1.22,
        sz,
        mats.naveOakWoodMat,
        false
      );
    }

    // Stone Dado Base & Polychrome High-Relief Biblical Scenes of the Clôture du Chœur (outer ambulatory face)
    addBox(furn, 0.26, 1.1, 22.0, side * 6.22, 0.63, -26.0, mats.stoneDetailMat);
    const numPanels = 5;
    const panelLen = 21.6 / numPanels;
    for (let p = 0; p < numPanels; p++) {
      const pz = -15.2 - (p + 0.5) * panelLen;
      const reliefPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(panelLen - 0.18, 1.92),
        mats.clotureChoeurMat
      );
      reliefPanel.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      reliefPanel.position.set(side * 6.36, 2.12, pz);
      furn.add(reliefPanel);

      // 3D Gothic Trefoil Gable & Crocketed Pinnacle framing each polychrome relief scene
      const gable = createPointedGable(panelLen * 0.48, 0.68, 0.18, mats.stoneDetailMat);
      gable.rotation.y = Math.PI / 2;
      gable.position.set(side * 6.32, 3.08, pz - panelLen * 0.24);
      furn.add(gable);
      const gable2 = createPointedGable(panelLen * 0.48, 0.68, 0.18, mats.stoneDetailMat);
      gable2.rotation.y = Math.PI / 2;
      gable2.position.set(side * 6.32, 3.08, pz + panelLen * 0.24);
      furn.add(gable2);

      const dividerPin = createPinnacle(1.45, 0.14, mats.stoneDetailMat);
      dividerPin.position.set(side * 6.32, 2.95, pz - panelLen * 0.5);
      furn.add(dividerPin);
    }
  });

  // 6 Monumental Viollet-le-Duc Gothic Revival Pierced Gilded-Bronze Corona Lucis Chandeliers (Couronnes de Lumière)
  // Suspended cleanly from the 33.0m vault crowns with pierced trefoil/quatrefoil corona bands, fleur-de-lis cresting,
  // 12 sculpted brass drip pans (bobèches), ivory wax tapers, warm teardrop flames, and central gilded finial drops
  const chandelierZs = [43, 31, 19, 7, -19, -31];
  const chainGeo = new THREE.CylinderGeometry(0.032, 0.032, 19.6, 6);
  const spokeGeo = new THREE.CylinderGeometry(0.02, 0.02, 2.08, 5);
  const hubGeo = new THREE.SphereGeometry(0.16, 10, 8);
  const coronaBandGeo = new THREE.CylinderGeometry(1.56, 1.56, 0.62, 28, 1, true);
  const ringTopGeo = new THREE.TorusGeometry(1.56, 0.045, 7, 28);
  const ringBotGeo = new THREE.TorusGeometry(1.56, 0.055, 7, 28);
  const innerRingGeo = new THREE.TorusGeometry(0.72, 0.032, 6, 18);
  const pendantGeo = new THREE.ConeGeometry(0.14, 0.42, 8);
  const bobecheGeo = new THREE.CylinderGeometry(0.11, 0.055, 0.08, 10);
  const waxCandleGeo = new THREE.CylinderGeometry(0.032, 0.035, 0.38, 8);
  const chFlameGeo = new THREE.ConeGeometry(0.024, 0.09, 7);

  chandelierZs.forEach((cz) => {
    const ch = new THREE.Group();
    ch.position.set(0, 12.2, cz);

    // Central gilded brass hub & hanging finial drop (cul-de-lampe)
    const hub = new THREE.Mesh(hubGeo, mats.goldMat);
    hub.position.y = 1.48;
    ch.add(hub);

    const dropStem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.65, 6), mats.goldMat);
    dropStem.position.y = 0.65;
    ch.add(dropStem);
    const pendant = new THREE.Mesh(pendantGeo, mats.goldMat);
    pendant.rotation.x = Math.PI;
    pendant.position.y = -0.35;
    ch.add(pendant);

    const innerRing = new THREE.Mesh(innerRingGeo, mats.goldMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.0;
    ch.add(innerRing);

    // Main chain reaching from hub (13.68m world) all the way into vault crown (33.15m world)
    const chain = new THREE.Mesh(chainGeo, mats.bronzeMat);
    chain.position.y = 1.48 + 19.6 / 2;
    ch.add(chain);

    // 6 angled gilded-bronze suspension chains joining the hub to the outer corona ring
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      const spoke = new THREE.Mesh(spokeGeo, mats.goldMat);
      spoke.position.set(Math.cos(a) * 0.78, 0.78, Math.sin(a) * 0.78);
      spoke.rotation.order = 'YXZ';
      spoke.rotation.y = -a;
      spoke.rotation.z = Math.atan2(1.56, 1.48);
      ch.add(spoke);
    }

    // Viollet-le-Duc Pierced Gilded-Bronze Gothic Corona Band (trefoil arches, quatrefoils & fleur-de-lis cresting)
    const coronaBand = new THREE.Mesh(coronaBandGeo, mats.coronaChandelierMat);
    coronaBand.position.y = 0.04;
    ch.add(coronaBand);

    const topRim = new THREE.Mesh(ringTopGeo, mats.goldMat);
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = 0.24;
    ch.add(topRim);

    const botRim = new THREE.Mesh(ringBotGeo, mats.goldMat);
    botRim.rotation.x = Math.PI / 2;
    botRim.position.y = -0.24;
    ch.add(botRim);

    // 12 Sculpted Brass Bobèches, Ivory Wax Candles & Glowing Teardrop Flames around the Corona Ring
    for (let c = 0; c < 12; c++) {
      const a = (c / 12) * Math.PI * 2;
      const cx = Math.cos(a) * 1.58;
      const czPos = Math.sin(a) * 1.58;

      const bobeche = new THREE.Mesh(bobecheGeo, mats.goldMat);
      bobeche.position.set(cx, 0.3, czPos);
      ch.add(bobeche);

      const candle = new THREE.Mesh(waxCandleGeo, mats.altarMarbleMat);
      candle.position.set(cx, 0.52, czPos);
      ch.add(candle);

      const flame = new THREE.Mesh(chFlameGeo, mats.candleGlowMat);
      flame.position.set(cx, 0.75, czPos);
      ch.add(flame);
    }
    furn.add(ch);
  });

  activeCathedralSculptureCache = null;
  return cathedral;
}
