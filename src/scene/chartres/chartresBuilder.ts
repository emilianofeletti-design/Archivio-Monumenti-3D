import * as THREE from 'three';
import { createVolumetricSculptureMesh, Sculpture3DCache } from '../sculpted3D';
import {
  CHEVET_CENTER_Z,
  CROSSING_CENTER_Z,
  LABYRINTH_CENTER_Z,
  LABYRINTH_RADIUS,
  NAVE_FLOOR_Y,
  NORTH_TOWER_X,
  SOUTH_TOWER_X,
  TOWERS_Z,
  TRANSEPT_EAST_Z,
  TRANSEPT_WEST_Z,
  VAULT_APEX_Y,
  WEST_FACADE_Z,
} from './collision';
import type { ChartresMaterialLibrary } from './textures';

export interface ChartresBuildResult {
  group: THREE.Group;
  interiorLights: THREE.PointLight[];
  sanctuarySpotLight: THREE.SpotLight;
  belleVerriereLight: THREE.PointLight;
  dispose: () => void;
}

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
 * Scales raw world-meter ExtrudeGeometry UVs into crisp architectural masonry texel density.
 */
function scaleExtrudeUVs(geo: THREE.BufferGeometry, scaleU = 0.085, scaleV = scaleU): void {
  const uv = geo.attributes.uv;
  if (!uv) return;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * scaleU, uv.getY(i) * scaleV);
  }
  uv.needsUpdate = true;
}

/**
 * Extruded masonry wall with a true pointed Gothic arch opening.
 */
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
  scaleExtrudeUVs(geo, 0.085);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * True pointed-arch Gothic tympanum ShapeGeometry with UVs mapped cleanly inside the arch head
 * (zero protruding rectangular corners!).
 */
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

  const geo = new THREE.ShapeGeometry(shape, 16);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const spanH = Math.max(0.01, openH - springY);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uv.setXY(
      i,
      THREE.MathUtils.clamp((px + openW / 2) / openW, 0.02, 0.98),
      THREE.MathUtils.clamp((py - springY) / spanH, 0.02, 0.98)
    );
  }
  uv.needsUpdate = true;

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Concentric stepped 3D Gothic pointed-arch archivolts (voussures) for portals and recessed windows.
 */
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
    const t = i * 0.34;
    const wOut = openW + 0.75 + t * 1.65;
    const hOut = openH + 0.55 + t * 0.92;
    const wIn = openW + t * 1.15;
    const hIn = openH + t * 0.68;

    const s = new THREE.Shape();
    s.moveTo(-wOut / 2, 0);
    s.lineTo(-wOut / 2, springY);
    s.quadraticCurveTo(-wOut / 2, hOut - 0.55, 0, hOut);
    s.quadraticCurveTo(wOut / 2, hOut - 0.55, wOut / 2, springY);
    s.lineTo(wOut / 2, 0);
    s.lineTo(wIn / 2, 0);
    s.lineTo(wIn / 2, springY);
    s.quadraticCurveTo(wIn / 2, hIn - 0.45, 0, hIn);
    s.quadraticCurveTo(-wIn / 2, hIn - 0.45, -wIn / 2, springY);
    s.lineTo(-wIn / 2, 0);
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: depth / layers,
      bevelEnabled: false,
      curveSegments: 14,
    });
    scaleExtrudeUVs(geo, 0.09);
    const m = new THREE.Mesh(geo, mat);
    m.position.z = i * (depth / layers) * 0.85;
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }
  return group;
}

/**
 * True 3D triangular pointed Gothic gable (Pignon) with raking cornices, crockets, finial,
 * and optional triangular relief fitted strictly inside the gable triangle.
 */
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
  scaleExtrudeUVs(geo, 0.085);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  group.add(m);

  const slopeLen = Math.hypot(width / 2, height);
  const slopeAngle = Math.atan2(height, width / 2);
  for (const side of [-1, 1]) {
    const rakingBar = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen + 0.24, 0.28, depth + 0.18),
      mat
    );
    rakingBar.position.set((side * width) / 4, height / 2, 0);
    rakingBar.rotation.z = -side * slopeAngle;
    rakingBar.castShadow = true;
    group.add(rakingBar);

    const crocketCount = Math.max(4, Math.min(8, Math.round(slopeLen / 1.3)));
    const crocketGeo = new THREE.SphereGeometry(Math.min(0.24, width * 0.025), 6, 6);
    for (let c = 1; c < crocketCount; c++) {
      const t = c / crocketCount;
      const cx = side * (width / 2) * (1 - t);
      const cy = height * t + 0.16;
      const crocket = new THREE.Mesh(crocketGeo, mat);
      crocket.scale.set(0.85, 1.45, 0.85);
      crocket.position.set(cx, cy, 0);
      group.add(crocket);
    }
  }

  const finialH = Math.min(1.6, height * 0.24);
  const finial = new THREE.Mesh(
    new THREE.ConeGeometry(Math.min(0.32, width * 0.032), finialH, 4),
    mat
  );
  finial.position.set(0, height + finialH / 2 - 0.05, 0);
  finial.rotation.y = Math.PI / 4;
  group.add(finial);

  if (reliefMat) {
    const triGeo = new THREE.BufferGeometry();
    const hw = width * 0.45;
    const hh = height * 0.92;
    const vertices = new Float32Array([-hw, 0.08, 0, hw, 0.08, 0, 0, hh, 0]);
    const normals = new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]);
    const uvs = new Float32Array([0.05, 0.04, 0.95, 0.04, 0.5, 0.95]);
    triGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    triGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    triGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

    const frontRelief = new THREE.Mesh(triGeo, reliefMat);
    frontRelief.position.z = depth / 2 + 0.03;
    group.add(frontRelief);
  }

  return group;
}

/**
 * Multi-part 3D Gothic stone pinnacle (base shaft, collar cornice, crocketed pyramid spirelet, finial).
 */
function createPinnacle(height: number, radius: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const baseH = height * 0.36;
  const spireH = height * 0.64;

  const base = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.8, baseH, radius * 1.8), mat);
  base.position.y = baseH / 2;
  base.castShadow = true;
  g.add(base);

  const collar = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.1, radius * 0.32, radius * 2.1), mat);
  collar.position.y = baseH;
  g.add(collar);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(radius * 1.15, spireH, 4), mat);
  cone.position.y = baseH + spireH / 2;
  cone.rotation.y = Math.PI / 4;
  cone.castShadow = true;
  g.add(cone);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.24, 6, 6), mat);
  finial.position.y = baseH + spireH + radius * 0.12;
  g.add(finial);
  return g;
}

/**
 * True Gothic pointed-arch lancet glass ShapeGeometry with UVs mapped cleanly in [0.02..0.98]
 * (zero rectangular black corners!).
 */
function createPointedLancetGlassGeometry(w: number, h: number): THREE.BufferGeometry {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const springY = hh * 0.52;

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
 * Chartres 12th/13th-century Plate-Tracery Rose Window (Rose à remplage de pierre):
 * Combines luminous dual-sided stained glass with 3D radial limestone wheel colonnettes,
 * 12 outer stone roundels, and a stepped circular stone embrasure so the Rose Window
 * reads as authentic carved limestone plate-tracery from the Parvis while glowing with
 * Chartres Blue stained glass inside and out.
 */
function createPlateTraceryRoseWindow(
  radius: number,
  glassMat: THREE.Material,
  stoneMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const glassGeo = new THREE.CircleGeometry(radius * 0.97, 48);

  const frontGlass = new THREE.Mesh(glassGeo, glassMat);
  frontGlass.position.z = 0.05;
  g.add(frontGlass);

  const backGlass = new THREE.Mesh(glassGeo, glassMat);
  backGlass.rotation.y = Math.PI;
  backGlass.position.z = -0.05;
  g.add(backGlass);

  // Outer stepped circular stone embrasure rings
  const outerFrame1 = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.42, 12, 48),
    stoneMat
  );
  outerFrame1.position.z = 0.22;
  g.add(outerFrame1);

  const outerFrame2 = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.48, 0.36, 12, 48),
    stoneMat
  );
  outerFrame2.position.z = 0.48;
  g.add(outerFrame2);

  // Inner stone wheel ring & central boss ring
  const midRingR = radius * 0.58;
  const innerRingR = radius * 0.22;
  const midRing = new THREE.Mesh(
    new THREE.TorusGeometry(midRingR, 0.22, 10, 36),
    stoneMat
  );
  midRing.position.z = 0.14;
  g.add(midRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(innerRingR, 0.18, 10, 24),
    stoneMat
  );
  innerRing.position.z = 0.14;
  g.add(innerRing);

  // 12 radial stone colonnette spokes + 12 outer plate-tracery roundel rings
  const spokeLen = midRingR - innerRingR;
  const spokeMidR = (midRingR + innerRingR) * 0.5;
  const roundelCenterR = radius * 0.78;
  const roundelR = radius * 0.145;

  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const spoke = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, spokeLen, 8),
      stoneMat
    );
    spoke.position.set(Math.cos(a) * spokeMidR, Math.sin(a) * spokeMidR, 0.14);
    spoke.rotation.z = a - Math.PI * 0.5;
    g.add(spoke);

    const aRoundel = a + Math.PI / 12;
    const roundel = new THREE.Mesh(
      new THREE.TorusGeometry(roundelR, 0.14, 8, 20),
      stoneMat
    );
    roundel.position.set(
      Math.cos(aRoundel) * roundelCenterR,
      Math.sin(aRoundel) * roundelCenterR,
      0.15
    );
    g.add(roundel);
  }

  return g;
}

/**
 * Gothic Belfry Lancet Bay with arch-shaped dark recess, sloped 3D abat-son acoustic louvers,
 * central stone mullion, oculus tracery, and stepped stone archivolts.
 */
function createTowerBelfryLancetBay(
  width: number,
  height: number,
  springY: number,
  recessMat: THREE.Material,
  slatMat: THREE.Material,
  stoneMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const hw = width * 0.5;
  const archH = height - springY;

  const backShape = new THREE.Shape();
  backShape.moveTo(-hw, 0);
  backShape.lineTo(hw, 0);
  backShape.lineTo(hw, springY);
  backShape.quadraticCurveTo(hw, springY + archH * 0.62, 0, height);
  backShape.quadraticCurveTo(-hw, springY + archH * 0.62, -hw, springY);
  backShape.closePath();

  const backMesh = new THREE.Mesh(new THREE.ShapeGeometry(backShape, 16), recessMat);
  backMesh.position.z = 0.03;
  g.add(backMesh);

  // Sloped 3D acoustic louver blades (abat-son)
  const slatCount = Math.max(8, Math.round(height * 1.8));
  const slatPitch = (height - 0.8) / slatCount;
  for (let i = 0; i < slatCount; i++) {
    const sy = 0.4 + i * slatPitch;
    let spanW = width - 0.16;
    if (sy > springY) {
      const t = THREE.MathUtils.clamp((sy - springY) / Math.max(0.01, archH), 0, 1);
      spanW = Math.max(0.2, (width - 0.22) * Math.pow(1 - t, 0.72));
    }
    if (spanW < 0.3) continue;
    const slat = new THREE.Mesh(new THREE.BoxGeometry(spanW, 0.28, 0.22), slatMat);
    slat.position.set(0, sy, 0.14);
    slat.rotation.x = 0.52;
    g.add(slat);
  }

  // Central stone colonnette mullion & upper oculus ring
  const mullion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.11, springY, 8),
    stoneMat
  );
  mullion.position.set(0, springY * 0.5, 0.26);
  g.add(mullion);

  const oculus = new THREE.Mesh(
    new THREE.TorusGeometry(Math.min(width * 0.2, archH * 0.22), 0.08, 7, 16),
    stoneMat
  );
  oculus.position.set(0, springY + archH * 0.42, 0.26);
  g.add(oculus);

  // Stepped Gothic stone archivolts framing the belfry lancet
  const frame = createGothicArchPortalFrame(width, height, springY, 0.55, 2, stoneMat);
  frame.position.z = 0.02;
  g.add(frame);

  return g;
}

/**
 * Chartres' iconic 1194 Spoked-Wheel Flying Buttress (Arc-boutant à roue) built in true 3D open stonework
 * (zero opaque rectangular background planes blocking the sky or clerestory windows!).
 */
function createSpokedWheelFlyingButtress(
  side: number,
  z: number,
  stoneMat: THREE.Material,
  ashlarMat: THREE.Material,
  isChoir = false
): THREE.Group {
  const g = new THREE.Group();
  const s = side < 0 ? -1 : 1;
  const outerBaseX = isChoir ? 24.4 : 19.4;
  const midPierAbsX = isChoir ? 22.3 : 16.4;

  // 1. Massive Outer Stepped Buttress Pier (Y = 0 .. 34.5 m)
  addBox(g, 2.5, 16.0, 2.1, s * outerBaseX, 8.0, z, ashlarMat);
  addBox(g, 2.2, 11.0, 1.85, s * (outerBaseX - 0.2), 21.5, z, ashlarMat);
  addBox(g, 1.9, 8.0, 1.65, s * (outerBaseX - 0.4), 31.0, z, ashlarMat);
  // Sloped stone drip weatherings at setbacks
  addBox(g, 2.65, 0.45, 2.25, s * outerBaseX, 16.0, z, stoneMat);
  addBox(g, 2.35, 0.45, 1.95, s * (outerBaseX - 0.2), 27.0, z, stoneMat);
  addBox(g, 2.1, 0.5, 1.8, s * (outerBaseX - 0.4), 35.0, z, stoneMat);

  // 3D Gothic Pinnacle crowning the outer buttress pier (Y = 35.2 .. 41.2 m)
  const outerPinnacle = createPinnacle(6.0, 0.72, stoneMat);
  outerPinnacle.position.set(s * (outerBaseX - 0.4), 35.2, z);
  g.add(outerPinnacle);

  // 2. Intermediate Aisle/Ambulatory Outer Wall Buttress Pier (Y = 0 .. 17.6 m)
  addBox(g, 1.4, 17.2, 1.5, s * midPierAbsX, 8.6, z, ashlarMat);
  const midPinnacle = createPinnacle(3.4, 0.48, stoneMat);
  midPinnacle.position.set(s * midPierAbsX, 17.2, z);
  g.add(midPinnacle);

  // 3. Three Inclined Stone Flying-Buttress Arches bridging outer pier to clerestory wall (|X| = 8.6)
  const outerFlyerX = outerBaseX - 1.0;
  const innerFlyerX = 8.6;
  const spanX = outerFlyerX - innerFlyerX;
  const riseY = 5.0;
  const flyerLen = Math.hypot(spanX, riseY);
  const flyerAngle = s * Math.atan2(riseY, spanX);
  const midX = s * ((outerFlyerX + innerFlyerX) * 0.5);

  const flyerHeights = [17.8, 22.8, 30.8];
  for (let f = 0; f < flyerHeights.length; f++) {
    const fy = flyerHeights[f];
    const flyer = new THREE.Mesh(
      new THREE.BoxGeometry(flyerLen, f === 2 ? 0.68 : 0.86, 0.88),
      stoneMat
    );
    flyer.position.set(midX, fy, z);
    flyer.rotation.z = -flyerAngle;
    flyer.castShadow = true;
    flyer.receiveShadow = true;
    g.add(flyer);
  }

  // 4. Open 3D Radial Spoked-Wheel Arcade (Chartres' signature "roue" colonnettes)
  // between the lower flyer (Y = 17.8) and middle flyer (Y = 22.8)
  const wheelStep = spanX * 0.28;
  const wheelOffsets = [-wheelStep, 0, wheelStep];
  for (let w = 0; w < wheelOffsets.length; w++) {
    const dx = wheelOffsets[w];
    const wx = midX + s * dx;
    const wy = 20.3 - (dx / spanX) * riseY;
    const wheelR = w === 1 ? 1.85 : 1.55;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(wheelR, 0.16, 8, 24),
      stoneMat
    );
    ring.position.set(wx, wy, z);
    g.add(ring);

    const hub = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.12, 8, 16),
      stoneMat
    );
    hub.position.set(wx, wy, z);
    g.add(hub);

    // 8 Radial 3D stone colonnette spokes inside each open wheel
    for (let k = 0; k < 8; k++) {
      const ang = (k * Math.PI) / 4;
      const spokeLen = wheelR - 0.3;
      const spokeMid = (wheelR + 0.3) * 0.5;
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, spokeLen, 8),
        stoneMat
      );
      spoke.position.set(
        wx + Math.cos(ang) * spokeMid,
        wy + Math.sin(ang) * spokeMid,
        z
      );
      spoke.rotation.z = ang - Math.PI * 0.5;
      g.add(spoke);
    }
  }

  return g;
}

/**
 * Stepped concentric pointed-arch voussures (archivolts above springY only, plus stepped jamb reveals
 * that stay behind the Jamb Statue-Columns so all 12 statue-columns are 100% visible from the Parvis!).
 */
function createPointedArchVoussures(
  openW: number,
  openH: number,
  springY: number,
  depth: number,
  layers: number,
  mat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  for (let i = 0; i < layers; i++) {
    const t = i * 0.24;
    const wOut = openW + 0.45 + t * 1.15;
    const hOut = openH + 0.42 + t * 0.72;
    const wIn = openW + t * 0.85;
    const hIn = openH + t * 0.52;

    const s = new THREE.Shape();
    s.moveTo(-wOut / 2, springY);
    s.quadraticCurveTo(-wOut / 2, hOut - 0.45, 0, hOut);
    s.quadraticCurveTo(wOut / 2, hOut - 0.45, wOut / 2, springY);
    s.lineTo(wIn / 2, springY);
    s.quadraticCurveTo(wIn / 2, hIn - 0.35, 0, hIn);
    s.quadraticCurveTo(-wIn / 2, hIn - 0.35, -wIn / 2, springY);
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: depth / layers,
      bevelEnabled: false,
      curveSegments: 14,
    });
    scaleExtrudeUVs(geo, 0.09);
    const m = new THREE.Mesh(geo, mat);
    m.position.z = i * (depth / layers) * 0.85;
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }
  return group;
}

/**
 * Watertight pointed Gothic rib vault bay extruded cleanly along Z with a pointed-arch extrados
 * (so the vault shell stays 100% inside the clerestory walls and underneath the pitched copper roofs!).
 */
function buildVaultedBayZ(
  spanW: number,
  lengthZ: number,
  springY: number,
  crownY: number,
  vaultMat: THREE.Material,
  ribMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const hw = spanW * 0.5;
  const archH = crownY - springY;
  const thick = 0.26;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.quadraticCurveTo(-hw * 0.52, archH * 0.92, 0, archH);
  shape.quadraticCurveTo(hw * 0.52, archH * 0.92, hw, 0);
  shape.lineTo(hw + thick, 0);
  shape.quadraticCurveTo((hw + thick) * 0.52, (archH + thick) * 0.92, 0, archH + thick);
  shape.quadraticCurveTo(-(hw + thick) * 0.52, (archH + thick) * 0.92, -(hw + thick), 0);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: lengthZ + 0.12,
    bevelEnabled: false,
    curveSegments: 16,
  });
  extrudeGeo.translate(0, springY, -(lengthZ + 0.12) * 0.5);

  const pos = extrudeGeo.attributes.position as THREE.BufferAttribute;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const pz = pos.getZ(i);
    uvs[i * 2] = px / spanW + 0.5;
    uvs[i * 2 + 1] = pz / lengthZ + 0.5;
  }
  extrudeGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

  const shell = new THREE.Mesh(extrudeGeo, vaultMat);
  shell.receiveShadow = true;
  g.add(shell);

  // Transverse pointed arch rib (arc doubleau) at the front edge of the bay
  const ribShape = new THREE.Shape();
  ribShape.moveTo(-hw, 0);
  ribShape.quadraticCurveTo(-hw * 0.52, archH * 0.92, 0, archH);
  ribShape.quadraticCurveTo(hw * 0.52, archH * 0.92, hw, 0);
  ribShape.lineTo(hw - 0.32, 0);
  ribShape.quadraticCurveTo((hw - 0.32) * 0.52, (archH - 0.34) * 0.92, 0, archH - 0.34);
  ribShape.quadraticCurveTo(-(hw - 0.32) * 0.52, (archH - 0.34) * 0.92, -(hw - 0.32), 0);
  ribShape.closePath();

  const transRibGeo = new THREE.ExtrudeGeometry(ribShape, {
    depth: 0.38,
    bevelEnabled: false,
    curveSegments: 14,
  });
  transRibGeo.translate(0, springY, lengthZ * 0.5 - 0.19);
  const transRib = new THREE.Mesh(transRibGeo, ribMat);
  g.add(transRib);

  // Diagonal quadripartite ribs & carved keystone boss
  const diagLen = Math.hypot(spanW * 0.96, lengthZ * 0.96);
  const diagAngle = Math.atan2(spanW * 0.96, lengthZ * 0.96);
  for (const s of [-1, 1]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, diagLen), ribMat);
    rib.position.set(0, crownY - 0.35, 0);
    rib.rotation.y = s * diagAngle;
    g.add(rib);
  }
  const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.36, 12), ribMat);
  boss.position.set(0, crownY - 0.25, 0);
  g.add(boss);

  return g;
}

/**
 * True 4-Way Gothic Crossing Vault (Voûte de la Croisée du Transept):
 * Completely open on all 4 cardinal sides (±X towards North/South Transept Rose Windows,
 * ±Z towards Nave/Choir) up to Y = 37.0 m, with 4 perimeter pointed arch ribs,
 * an upper quadripartite vault canopy, 2 diagonal ribs, and a central floral keystone boss.
 */
function buildFourWayCrossingVault(
  spanX: number,
  spanZ: number,
  springY: number,
  crownY: number,
  vaultMat: THREE.Material,
  ribMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const hx = spanX * 0.5;
  const hz = spanZ * 0.5;
  const archH = crownY - springY;

  // Upper quadripartite vault canopy sealing the Crossing at Y = crownY - 0.25 m
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(spanX + 0.5, 0.45, spanZ + 0.5), vaultMat);
  canopy.position.set(0, crownY - 0.1, 0);
  canopy.receiveShadow = true;
  g.add(canopy);

  // 4 Perimeter Pointed Arch Ribs (arcs doubleaux) framing N, S, E, W of the Crossing
  const makeArchRib = (span: number) => {
    const hw = span * 0.5;
    const s = new THREE.Shape();
    s.moveTo(-hw, 0);
    s.quadraticCurveTo(-hw * 0.52, archH * 0.92, 0, archH);
    s.quadraticCurveTo(hw * 0.52, archH * 0.92, hw, 0);
    s.lineTo(hw - 0.42, 0);
    s.quadraticCurveTo((hw - 0.42) * 0.52, (archH - 0.44) * 0.92, 0, archH - 0.44);
    s.quadraticCurveTo(-(hw - 0.42) * 0.52, (archH - 0.44) * 0.92, -(hw - 0.42), 0);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.48, bevelEnabled: false, curveSegments: 16 });
    geo.translate(0, springY, -0.24);
    return new THREE.Mesh(geo, ribMat);
  };

  for (const sz of [-hz, hz]) {
    const ribZ = makeArchRib(spanX);
    ribZ.position.z = sz;
    g.add(ribZ);
  }
  for (const sx of [-hx, hx]) {
    const ribX = makeArchRib(spanZ);
    ribX.rotation.y = Math.PI * 0.5;
    ribX.position.x = sx;
    g.add(ribX);
  }

  // Diagonal quadripartite ribs & central carved boss
  const diagLen = Math.hypot(spanX * 0.98, spanZ * 0.98);
  const diagAngle = Math.atan2(spanX * 0.98, spanZ * 0.98);
  for (const s of [-1, 1]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, diagLen), ribMat);
    rib.position.set(0, crownY - 0.36, 0);
    rib.rotation.y = s * diagAngle;
    g.add(rib);
  }
  const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.44, 14), ribMat);
  boss.position.set(0, crownY - 0.28, 0);
  g.add(boss);

  return g;
}

/**
 * Watertight pitched copper roof prism along Z axis with gable caps.
 */
function buildPitchedCopperRoofZ(
  widthX: number,
  lengthZ: number,
  eaveY: number,
  ridgeY: number,
  mat: THREE.Material
): THREE.Mesh {
  const hw = widthX * 0.5;
  const h = ridgeY - eaveY;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(0, h);
  shape.lineTo(hw, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: lengthZ,
    bevelEnabled: false,
  });
  geo.translate(0, eaveY, -lengthZ * 0.5);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i) - eaveY;
    const pz = pos.getZ(i);
    uvs[i * 2] = (pz + lengthZ * 0.5) / 16.0;
    uvs[i * 2 + 1] = Math.hypot(px, py) / 12.0;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildChartresCathedral(
  mats: ChartresMaterialLibrary
): ChartresBuildResult {
  const group = new THREE.Group();
  const interiorLights: THREE.PointLight[] = [];
  const sculptureCache = new Sculpture3DCache();

  const lancetGeoTall = createPointedLancetGlassGeometry(2.5, 8.8);
  const lancetGeoAisle = createPointedLancetGlassGeometry(2.2, 6.8);
  const lancetGeoWestCenter = createPointedLancetGlassGeometry(3.2, 9.6);
  const lancetGeoWestSide = createPointedLancetGlassGeometry(2.5, 8.2);
  const lancetGeoBelle = createPointedLancetGlassGeometry(3.2, 8.8);
  const clerestoryOculusGeo = new THREE.CircleGeometry(1.75, 32);

  // =========================================================================
  // 1. CATHEDRAL PLINTH, PAVED FLOOR & WALKABLE 1:1 LABYRINTH (Ø 12.85 m)
  // =========================================================================
  addBox(group, 33.2, NAVE_FLOOR_Y, 56.0, 0, NAVE_FLOOR_Y * 0.5, 37.5, mats.naveFloorMat, false, true);
  addBox(group, 64.6, NAVE_FLOOR_Y, 18.6, 0, NAVE_FLOOR_Y * 0.5, 1.0, mats.naveFloorMat, false, true);
  addBox(group, 44.8, NAVE_FLOOR_Y, 34.6, 0, NAVE_FLOOR_Y * 0.5, -25.0, mats.naveFloorMat, false, true);

  const chevetFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(22.6, 22.6, NAVE_FLOOR_Y, 36),
    mats.naveFloorMat
  );
  chevetFloor.position.set(0, NAVE_FLOOR_Y * 0.5, CHEVET_CENTER_Z);
  chevetFloor.receiveShadow = true;
  group.add(chevetFloor);

  // Walkable 1:1 Circular Pavement Labyrinth (Ø 12.85 m, R = 6.425 m at Z = +33.0)
  const labyrinthMesh = new THREE.Mesh(
    new THREE.CircleGeometry(LABYRINTH_RADIUS, 64),
    mats.labyrinthDiscMat
  );
  labyrinthMesh.rotation.x = -Math.PI * 0.5;
  labyrinthMesh.position.set(0, NAVE_FLOOR_Y + 0.018, LABYRINTH_CENTER_Z);
  labyrinthMesh.receiveShadow = true;
  group.add(labyrinthMesh);

  const labRing = new THREE.Mesh(
    new THREE.RingGeometry(LABYRINTH_RADIUS - 0.05, LABYRINTH_RADIUS + 0.14, 64),
    mats.wroughtIronMat
  );
  labRing.rotation.x = -Math.PI * 0.5;
  labRing.position.set(0, NAVE_FLOOR_Y + 0.014, LABYRINTH_CENTER_Z);
  group.add(labRing);

  // =========================================================================
  // 2. NAVE BAYS, PILIERS CANTONNÉS, 3-STORY ELEVATION & WHEEL BUTTRESSES
  // =========================================================================
  const navePierZs = [52.0, 44.0, 36.0, 28.0, 20.0, 12.0];
  for (let i = 0; i < navePierZs.length; i++) {
    const pz = navePierZs[i];
    const isOctagonalCore = i % 2 === 1;
    for (const side of [-1, 1]) {
      const px = side * 8.2;
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.76, 0.82, 14.2, isOctagonalCore ? 8 : 20),
        mats.beauceStoneMat
      );
      core.position.set(px, NAVE_FLOOR_Y + 7.1, pz);
      core.castShadow = true;
      core.receiveShadow = true;
      group.add(core);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.18, 0.9, 12), mats.beauceStoneMat);
      base.position.set(px, NAVE_FLOOR_Y + 0.45, pz);
      group.add(base);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 0.86, 0.85, 12), mats.beauceStoneMat);
      cap.position.set(px, NAVE_FLOOR_Y + 14.1, pz);
      group.add(cap);

      const colOffsets: Array<[number, number]> = [
        [0.78, 0],
        [-0.78, 0],
        [0, 0.78],
        [0, -0.78],
      ];
      colOffsets.forEach(([ox, oz]) => {
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.24, 14.0, isOctagonalCore ? 14 : 8),
          mats.beauceStoneMat
        );
        col.position.set(px + ox, NAVE_FLOOR_Y + 7.0, pz + oz);
        group.add(col);
      });

      // Vertical vaulting shafts rising to the 37 m quadripartite vault springline
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.32, 13.5, 10),
        mats.beauceStoneMat
      );
      shaft.position.set(px - side * 0.45, 21.2, pz);
      group.add(shaft);

      // True 3D Open Spoked-Wheel Flying Buttress (Arc-boutant à roue)
      group.add(createSpokedWheelFlyingButtress(side, pz, mats.beauceStoneMat, mats.beauceAshlarMat));
    }
  }

  // Quadripartite Vaults, Ground Arches, 3D Triforium & Clerestory/Aisle Windows along the 7 Nave bays
  const naveBayCentersZ = [56.0, 48.0, 40.0, 32.0, 24.0, 16.0];
  for (let b = 0; b < naveBayCentersZ.length; b++) {
    const bz = naveBayCentersZ[b];
    const vaultBay = buildVaultedBayZ(16.6, 8.0, 27.5, VAULT_APEX_Y, mats.quadVaultMat, mats.beauceStoneMat);
    vaultBay.position.set(0, 0, bz);
    group.add(vaultBay);

    for (const side of [-1, 1]) {
      const aisleVault = buildVaultedBayZ(7.8, 8.0, 10.5, 14.8, mats.quadVaultMat, mats.beauceStoneMat);
      aisleVault.position.set(side * 12.1, 0, bz);
      group.add(aisleVault);

      // 1. Ground Arcade Pointed Arch spanning pier-to-pier along Z (Y = 11.2 .. 15.0 m)
      const arcadeArch = createGothicArchPortalFrame(6.2, 3.8, 1.2, 0.72, 2, mats.beauceStoneMat);
      arcadeArch.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      arcadeArch.position.set(side * 8.2, 11.0, bz);
      group.add(arcadeArch);

      // 2. High Clerestory & Triforium Wall above side aisles (X = ±8.4, Y = 14.6 .. 35.0 m)
      addBox(group, 0.75, 20.4, 8.0, side * 8.4, 24.8, bz, mats.beauceAshlarMat);

      // 3. 3D Triforium Colonnette Gallery Band (Y = 14.8 .. 18.4 m) facing the Nave
      addBox(group, 0.45, 0.32, 8.0, side * 8.02, 14.8, bz, mats.beauceStoneMat);
      addBox(group, 0.45, 0.35, 8.0, side * 8.02, 18.4, bz, mats.beauceStoneMat);
      addBox(group, 0.14, 3.3, 7.2, side * 8.12, 16.6, bz, mats.wroughtIronMat);
      for (const tz of [-2.7, -0.9, 0.9, 2.7]) {
        const triCol = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.12, 3.3, 8),
          mats.beauceStoneMat
        );
        triCol.position.set(side * 7.96, 16.6, bz + tz);
        group.add(triCol);
      }

      // 4. Pair of Chartres Blue Clerestory Lancets (Y = 23.4 m) + Plate-Tracery Oculus Rose (Y = 30.8 m)
      // Rendered on BOTH interior (X = ±7.98) and exterior (X = ±8.84) on the 5 open Nave bays east of the Western Towers (b > 0)!
      if (b > 0) {
        const clGlassMat = b % 2 === 0 ? mats.chartresLancetMat : mats.belleVerriereMat;
        for (const lz of [-1.65, 1.65]) {
          const clIn = new THREE.Mesh(lancetGeoTall, clGlassMat);
          clIn.position.set(side * 7.98, 23.4, bz + lz);
          clIn.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
          group.add(clIn);

          const clOut = new THREE.Mesh(lancetGeoTall, clGlassMat);
          clOut.position.set(side * 8.84, 23.4, bz + lz);
          clOut.rotation.y = side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
          group.add(clOut);
        }

        const oculusRoseMat = b % 2 === 0 ? mats.westRoseMat : mats.transeptRoseMat;
        const ocIn = new THREE.Mesh(clerestoryOculusGeo, oculusRoseMat);
        ocIn.position.set(side * 7.98, 30.6, bz);
        ocIn.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        group.add(ocIn);

        const ocOut = new THREE.Mesh(clerestoryOculusGeo, oculusRoseMat);
        ocOut.position.set(side * 8.84, 30.6, bz);
        ocOut.rotation.y = side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        group.add(ocOut);

        const ocFrameOut = new THREE.Mesh(
          new THREE.TorusGeometry(1.82, 0.18, 8, 24),
          mats.beauceStoneMat
        );
        ocFrameOut.position.set(side * 8.88, 30.6, bz);
        ocFrameOut.rotation.y = Math.PI * 0.5;
        group.add(ocFrameOut);

        // 5. Outer Side Aisle Wall (X = ±16.2) with Dual-Sided Aisle Lancet & 3D Stone Archivolt
        addBox(group, 0.9, 15.2, 8.0, side * 16.2, 7.6, bz, mats.beauceAshlarMat);
        const aisleMat = (b + (side > 0 ? 1 : 0)) % 2 === 0 ? mats.chartresLancetMat : mats.belleVerriereMat;
        const aisleGlassIn = new THREE.Mesh(lancetGeoAisle, aisleMat);
        aisleGlassIn.position.set(side * 15.71, 6.8, bz);
        aisleGlassIn.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        group.add(aisleGlassIn);

        const aisleGlassOut = new THREE.Mesh(lancetGeoAisle, aisleMat);
        aisleGlassOut.position.set(side * 16.69, 6.8, bz);
        aisleGlassOut.rotation.y = side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        group.add(aisleGlassOut);

        const aisleArchFrame = createGothicArchPortalFrame(2.3, 6.9, 5.2, 0.45, 2, mats.beauceStoneMat);
        aisleArchFrame.position.set(side * 16.68, 3.35, bz);
        aisleArchFrame.rotation.y = side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        group.add(aisleArchFrame);
      }
    }
  }

  // Seal West Narthex bay (Z = 60.0 .. 65.0) & East Nave transition bay (Z = 9.5 .. 12.0) so there are zero wall/vault gaps
  for (const [endBz, endLen] of [
    [62.5, 5.2],
    [10.8, 2.6],
  ] as const) {
    const endVault = buildVaultedBayZ(16.6, endLen, 27.5, VAULT_APEX_Y, mats.quadVaultMat, mats.beauceStoneMat);
    endVault.position.set(0, 0, endBz);
    group.add(endVault);
    for (const side of [-1, 1]) {
      const endAisleVault = buildVaultedBayZ(7.8, endLen, 10.5, 14.8, mats.quadVaultMat, mats.beauceStoneMat);
      endAisleVault.position.set(side * 12.1, 0, endBz);
      group.add(endAisleVault);
      addBox(group, 0.75, 20.4, endLen, side * 8.4, 24.8, endBz, mats.beauceAshlarMat);
      addBox(group, 0.9, 15.2, endLen, side * 16.2, 7.6, endBz, mats.beauceAshlarMat);
    }
  }

  // Seal Nave ceiling & pitched green verdigris copper roof (Z = +10 .. +65)
  addBox(group, 17.6, 0.8, 55.5, 0, VAULT_APEX_Y + 0.3, 37.5, mats.beauceStoneMat);
  const naveRoof = buildPitchedCopperRoofZ(17.8, 55.2, 37.5, 50.5, mats.copperRoofMat);
  naveRoof.position.set(0, 0, 37.4);
  group.add(naveRoof);

  for (const side of [-1, 1]) {
    addBox(group, 8.4, 0.7, 55.0, side * 12.2, 15.2, 37.5, mats.copperRoofMat);
  }

  // =========================================================================
  // 3. WEST FACADE (FACCIATA FRONTALE): PORTALE REALE, 3 LANCETS, ROSE,
  //    GALLERY OF KINGS, WEST GABLE & ASYMMETRICAL SPIRES (105 m & 113 m)
  // =========================================================================
  // 3A. Lower Royal Portal Wall (Y = 0 .. 11.6 m, X = -8.6 .. +8.6)
  // Central bay (X = -2.85 .. +2.85) has a true pointed-arch portal opening (openW = 3.8, openH = 8.4, springY = 4.8)
  const royalCenterWall = createWallWithPointedArch(
    5.7,
    11.6,
    2.0,
    3.8,
    8.4,
    4.8,
    mats.beauceAshlarMat
  );
  royalCenterWall.position.set(0, 0, WEST_FACADE_Z);
  group.add(royalCenterWall);

  // Central Portal Stepped 3D Pointed-Arch Voussures (above springY = 4.8 m), Pointed Tympanum & Carved Lintel
  const centralVoussures = createPointedArchVoussures(3.8, 8.4, 4.8, 1.5, 4, mats.beauceStoneMat);
  centralVoussures.position.set(0, 0, WEST_FACADE_Z + 0.65);
  group.add(centralVoussures);

  const centralTympanum = createPointedTympanum(3.84, 8.38, 4.8, mats.royalPortalTympanumMat);
  centralTympanum.position.set(0, 0, WEST_FACADE_Z + 0.55);
  group.add(centralTympanum);
  // Carved Apostles Lintel beam at Y = 4.8 m
  addBox(group, 3.9, 0.48, 0.85, 0, 4.8, WEST_FACADE_Z + 0.62, mats.beauceStoneMat);

  // Open central portal oak door leaves swung back into the portal reveal
  for (const side of [-1, 1]) {
    const openLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.65, 2.0), mats.portalOakDoorMat);
    openLeaf.position.set(side * 1.82, 2.33, WEST_FACADE_Z - 0.15);
    group.add(openLeaf);
  }

  // North (X = -5.7) & South (X = +5.7) Lateral Portals of the Royal Portal (Ascension & Incarnation)
  // Both lateral portals also use createWallWithPointedArch so their tympana and oak doors sit in a true 3D recessed embrasure!
  for (const side of [-1, 1]) {
    const px = side * 5.7;
    const lateralPortalWall = createWallWithPointedArch(
      5.8,
      11.6,
      2.0,
      2.7,
      7.4,
      4.3,
      mats.beauceAshlarMat
    );
    lateralPortalWall.position.set(px, 0, WEST_FACADE_Z);
    group.add(lateralPortalWall);

    // Stepped 3D Pointed-Arch Voussures above springY = 4.3 m (zero overlap with Central Portal or Jamb Statues!)
    const sideVoussures = createPointedArchVoussures(2.7, 7.4, 4.3, 1.35, 3, mats.beauceStoneMat);
    sideVoussures.position.set(px, 0, WEST_FACADE_Z + 0.62);
    group.add(sideVoussures);

    // True pointed-arch sculpted tympanum & double register lintel inside the recessed arch opening
    const sideTympanum = createPointedTympanum(2.74, 7.36, 4.3, mats.royalPortalTympanumMat);
    sideTympanum.position.set(px, 0, WEST_FACADE_Z + 0.55);
    group.add(sideTympanum);
    addBox(group, 2.8, 0.44, 0.8, px, 4.3, WEST_FACADE_Z + 0.62, mats.beauceStoneMat);

    // Recessed medieval oak double doors with wrought-iron scrollwork & central battement mullion
    const sideDoor = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 4.15), mats.portalOakDoorMat);
    sideDoor.position.set(px, 2.08, WEST_FACADE_Z + 0.48);
    group.add(sideDoor);
    // Solid backing slab behind lateral door so interior light doesn't leak through closed lateral doors
    addBox(group, 2.75, 4.2, 0.35, px, 2.1, WEST_FACADE_Z + 0.25, mats.darkOakWoodMat);
    addBox(group, 0.14, 4.15, 0.18, px, 2.08, WEST_FACADE_Z + 0.54, mats.darkOakWoodMat);
  }

  // Stepped Portal Embrasure Piers & 12 True 3D Volumetric Jamb Statue-Columns
  // Standing proudly in front of the stepped jambs at Z = WEST_FACADE_Z + 1.25 .. 1.42 (12/12 visible from Parvis!)
  const royalJambXs = [
    -7.65, -7.15, -4.25, -3.75, -2.65, -2.15,
    2.15, 2.65, 3.75, 4.25, 7.15, 7.65,
  ];
  royalJambXs.forEach((jx, idx) => {
    const zOffset = idx % 2 === 0 ? 1.38 : 1.18;
    // Backing jamb colonnette shaft behind each statue-column
    const backShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.24, 4.5, 10),
      mats.beauceStoneMat
    );
    backShaft.position.set(jx, NAVE_FLOOR_Y + 2.25, WEST_FACADE_Z + zOffset - 0.26);
    group.add(backShaft);

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 1.35, 10),
      mats.beauceStoneMat
    );
    pedestal.position.set(jx, NAVE_FLOOR_Y + 0.68, WEST_FACADE_Z + zOffset);
    group.add(pedestal);

    const statueColumn = createVolumetricSculptureMesh(
      mats.jambStatueColumnMat,
      {
        width: 0.62,
        height: 2.75,
        depth: 0.44,
        draperyBack: true,
        mirrorBackTexture: false,
      },
      sculptureCache
    );
    statueColumn.position.set(jx, NAVE_FLOOR_Y + 1.35, WEST_FACADE_Z + zOffset + 0.06);
    group.add(statueColumn);

    // Carved Gothic canopy above each Jamb Statue-Column
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.72, 4), mats.beauceStoneMat);
    canopy.position.set(jx, NAVE_FLOOR_Y + 4.35, WEST_FACADE_Z + zOffset);
    canopy.rotation.y = Math.PI * 0.25;
    group.add(canopy);
  });

  // Molded horizontal stone stringcourse cornice above the Royal Portal at Y = 11.6 m
  addBox(group, 17.4, 0.65, 2.6, 0, 11.6, WEST_FACADE_Z + 0.4, mats.beauceStoneMat);

  // 3B. Middle West Facade (Y = 11.6 .. 33.8 m):
  //     Three 12th-Century Lancets (Y = 12.2 .. 21.8 m) & Grand Plate-Tracery West Rose (Y = 28.0 m)
  addBox(group, 17.2, 22.2, 1.9, 0, 22.7, WEST_FACADE_Z, mats.beauceAshlarMat);

  // Three deeply-framed 12th-century West Lancets:
  // North (X = -4.6, Passion), Center (X = 0, taller Life of Christ!), South (X = +4.6, Tree of Jesse)
  const westLancetSpecs: Array<{ x: number; w: number; h: number; geo: THREE.BufferGeometry; mat: THREE.Material }> = [
    { x: -4.6, w: 2.5, h: 8.2, geo: lancetGeoWestSide, mat: mats.chartresLancetMat },
    { x: 0, w: 3.2, h: 9.6, geo: lancetGeoWestCenter, mat: mats.belleVerriereMat },
    { x: 4.6, w: 2.5, h: 8.2, geo: lancetGeoWestSide, mat: mats.chartresLancetMat },
  ];
  for (const spec of westLancetSpecs) {
    const cy = 12.2 + spec.h * 0.5;
    const lancetOut = new THREE.Mesh(spec.geo, spec.mat);
    lancetOut.position.set(spec.x, cy, WEST_FACADE_Z + 0.98);
    group.add(lancetOut);

    const lancetIn = new THREE.Mesh(spec.geo, spec.mat);
    lancetIn.position.set(spec.x, cy, WEST_FACADE_Z - 0.98);
    lancetIn.rotation.y = Math.PI;
    group.add(lancetIn);

    // Deep stepped 3D stone archivolt frame around each 12th-century West Lancet (exterior & interior)
    const extFrame = createGothicArchPortalFrame(
      spec.w,
      spec.h,
      spec.h * 0.76,
      0.85,
      3,
      mats.beauceStoneMat
    );
    extFrame.position.set(spec.x, 12.2, WEST_FACADE_Z + 0.85);
    group.add(extFrame);

    const intFrame = createGothicArchPortalFrame(
      spec.w,
      spec.h,
      spec.h * 0.76,
      0.65,
      2,
      mats.beauceStoneMat
    );
    intFrame.rotation.y = Math.PI;
    intFrame.position.set(spec.x, 12.2, WEST_FACADE_Z - 0.85);
    group.add(intFrame);
  }

  // Grand Plate-Tracery West Rose Window (Ø 13.0 m, R = 6.0 m) at Y = 28.0 m
  const westRoseGroup = createPlateTraceryRoseWindow(5.9, mats.westRoseMat, mats.beauceStoneMat);
  westRoseGroup.position.set(0, 28.0, WEST_FACADE_Z + 0.95);
  group.add(westRoseGroup);

  const westRoseInterior = createPlateTraceryRoseWindow(5.9, mats.westRoseMat, mats.beauceStoneMat);
  westRoseInterior.rotation.y = Math.PI;
  westRoseInterior.position.set(0, 28.0, WEST_FACADE_Z - 0.95);
  group.add(westRoseInterior);

  // 3C. Upper West Facade: 16-Niche Gallery of Kings (Y = 34.2 .. 38.2 m) & Pointed West Gable (Y = 38.4 .. 50.5 m)
  addBox(group, 17.6, 0.65, 2.7, 0, 34.2, WEST_FACADE_Z + 0.45, mats.beauceStoneMat);
  addBox(group, 16.8, 3.8, 1.5, 0, 36.2, WEST_FACADE_Z + 0.1, mats.beauceAshlarMat);

  // 16 Gothic Pointed-Arch Niches with 17 colonnettes, crocketed gables & 16 3D Royal Statues
  const kingCount = 16;
  const gallerySpanX = 15.6;
  for (let k = 0; k <= kingCount; k++) {
    const kx = -gallerySpanX * 0.5 + (k / kingCount) * gallerySpanX;
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.14, 3.6, 8),
      mats.beauceStoneMat
    );
    col.position.set(kx, 36.1, WEST_FACADE_Z + 1.05);
    group.add(col);

    if (k < kingCount) {
      const nicheX = kx + (gallerySpanX / kingCount) * 0.5;
      const gable = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.95, 4), mats.beauceStoneMat);
      gable.position.set(nicheX, 38.0, WEST_FACADE_Z + 1.08);
      gable.rotation.y = Math.PI * 0.25;
      group.add(gable);

      const kingStatue = createVolumetricSculptureMesh(
        mats.jambStatueColumnMat,
        {
          width: 0.56,
          height: 2.35,
          depth: 0.36,
          draperyBack: true,
          mirrorBackTexture: false,
        },
        sculptureCache
      );
      kingStatue.position.set(nicheX, 34.45, WEST_FACADE_Z + 0.86);
      group.add(kingStatue);
    }
  }

  // Openwork Gothic stone balustrade terrace above the Gallery of Kings (Y = 38.2 .. 39.2 m)
  addBox(group, 17.6, 0.55, 2.6, 0, 38.2, WEST_FACADE_Z + 0.4, mats.beauceStoneMat);
  for (let b = -14; b <= 14; b++) {
    addBox(group, 0.18, 0.95, 0.22, b * 0.56, 38.8, WEST_FACADE_Z + 1.35, mats.beauceStoneMat);
  }
  addBox(group, 17.4, 0.28, 0.42, 0, 39.3, WEST_FACADE_Z + 1.35, mats.beauceStoneMat);

  // True Triangular Pointed West Gable (Pignon Occidental, Y = 38.0 .. 50.5 m) sealing the Nave copper roof!
  const westGable = createPointedGable(17.2, 12.5, 1.6, mats.beauceAshlarMat, mats.transeptPorchGableMat);
  westGable.position.set(0, 38.0, WEST_FACADE_Z - 0.1);
  group.add(westGable);

  // Sculpted Virgin & Child Niche in the center of the West Gable (Y = 40.8 m) + Stone Cross Finial at Apex (Y = 51.4 m)
  const gableVirgin = createVolumetricSculptureMesh(
    mats.viergeDuPilierMat,
    {
      width: 0.95,
      height: 2.4,
      depth: 0.48,
      draperyBack: true,
      mirrorBackTexture: false,
    },
    sculptureCache
  );
  gableVirgin.position.set(0, 40.8, WEST_FACADE_Z + 0.78);
  group.add(gableVirgin);
  addBox(group, 0.36, 2.4, 0.36, 0, 51.4, WEST_FACADE_Z - 0.1, mats.beauceStoneMat);
  addBox(group, 1.35, 0.32, 0.32, 0, 51.8, WEST_FACADE_Z - 0.1, mats.beauceStoneMat);

  // -------------------------------------------------------------------------
  // 3D. TWO DIFFERENTIATED WESTERN TOWER SHAFTS (Hollow Ground-Floor Aisle Bays!)
  //     North Clocher Neuf (X = -14.0, square shaft to Y = 51.0 m)
  //     South Clocher Vieux (X = +14.0, square shaft to Y = 45.0 m)
  // -------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const tx = side < 0 ? NORTH_TOWER_X : SOUTH_TOWER_X;
    const isNorth = side < 0;
    const towerH = isNorth ? 51.0 : 45.0;

    // Ground Floor (Y = 0 .. 15.0 m): Hollow on the interior so the North & South Side Aisles
    // (|X| = 8.6 .. 15.8, Z = 54.4 .. 64.2) are 100% open walkthrough vaulted bays!
    // West front wall of tower at Z = 64.6 (thickness 1.2 m -> Z = 64.0 .. 65.2)
    addBox(group, 10.8, 15.2, 1.2, tx, 7.6, WEST_FACADE_Z - 0.4, mats.beauceAshlarMat);
    // Outer flank wall of tower at |X| = 17.6 (thickness 3.6 m -> |X| = 15.8 .. 19.4)
    addBox(group, 3.6, 15.2, 10.8, side * 17.6, 7.6, TOWERS_Z, mats.beauceAshlarMat);
    // Westernmost Compound Pier at X = ±8.2, Z = 59.8 separating Nave from Narthex Side Aisles
    const narthexPier = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.92, 14.5, 16),
      mats.beauceStoneMat
    );
    narthexPier.position.set(side * 8.2, NAVE_FLOOR_Y + 7.25, TOWERS_Z);
    group.add(narthexPier);

    // Upper solid square tower shaft above side-aisle vault level (Y = 15.0 .. towerH)
    const upperShaftH = towerH - 15.0;
    addBox(
      group,
      10.8,
      upperShaftH,
      10.8,
      tx,
      15.0 + upperShaftH * 0.5,
      TOWERS_Z,
      mats.beauceAshlarMat
    );

    // Massive Stepped Corner Buttresses at bx = -4.75 and +4.75 (leaving center bx = 0 open for central lancets & belfry arches!)
    for (const bx of [-4.75, 4.75]) {
      addBox(group, 1.35, 22.0, 1.35, tx + bx, 11.0, WEST_FACADE_Z + 0.85, mats.beauceStoneMat);
      addBox(group, 1.12, 14.0, 1.0, tx + bx, 29.0, WEST_FACADE_Z + 0.68, mats.beauceStoneMat);
      addBox(
        group,
        0.92,
        towerH - 36.0,
        0.74,
        tx + bx,
        36.0 + (towerH - 36.0) * 0.5,
        WEST_FACADE_Z + 0.54,
        mats.beauceStoneMat
      );
    }
    // Central pilaster strip between twin lancet stories (only between Y = 11.6 and 33.8 on North, or Y = 0 and 43.0 on South)
    if (isNorth) {
      addBox(group, 0.75, 10.0, 0.85, tx, 16.6, WEST_FACADE_Z + 0.62, mats.beauceStoneMat);
      addBox(group, 0.72, 10.0, 0.7, tx, 34.0, WEST_FACADE_Z + 0.55, mats.beauceStoneMat);
    } else {
      addBox(group, 0.95, 22.0, 1.1, tx, 11.0, WEST_FACADE_Z + 0.72, mats.beauceStoneMat);
      addBox(group, 0.82, 21.0, 0.85, tx, 32.5, WEST_FACADE_Z + 0.58, mats.beauceStoneMat);
    }

    // Outer North/South flank buttresses
    for (const bz of [-4.5, 0, 4.5]) {
      addBox(group, 1.2, 28.0, 1.25, tx + side * 5.65, 14.0, TOWERS_Z + bz, mats.beauceStoneMat);
      addBox(
        group,
        0.9,
        towerH - 28.0,
        0.95,
        tx + side * 5.5,
        28.0 + (towerH - 28.0) * 0.5,
        TOWERS_Z + bz,
        mats.beauceStoneMat
      );
    }

    // Molded Horizontal Stringcourse Cornices wrapping each tower
    const corniceYs = isNorth ? [11.6, 21.6, 29.2, 39.2, towerH] : [11.6, 21.6, 32.8, towerH];
    for (const cy of corniceYs) {
      addBox(group, 11.8, 0.52, 11.8, tx, cy, TOWERS_Z, mats.beauceStoneMat);
    }

    if (isNorth) {
      // NORTH TOWER (Clocher Neuf) Authentic Window & Belfry Elevation matching reference photo:
      // Story 1 (Y = 3.2 .. 8.8 m): Single central arched lancet at ox = 0
      const nLowerCenter = createTowerBelfryLancetBay(
        1.7,
        5.4,
        3.8,
        mats.wroughtIronMat,
        mats.darkOakWoodMat,
        mats.beauceStoneMat
      );
      nLowerCenter.position.set(tx, 3.2, WEST_FACADE_Z + 0.25);
      group.add(nLowerCenter);

      // Story 2 (Y = 12.6 .. 19.6 m): Twin arched windows at ox = ±2.35
      for (const ox of [-2.35, 2.35]) {
        const nMid = createTowerBelfryLancetBay(
          1.95,
          6.8,
          4.8,
          mats.wroughtIronMat,
          mats.darkOakWoodMat,
          mats.beauceStoneMat
        );
        nMid.position.set(tx + ox, 12.6, WEST_FACADE_Z + 0.25);
        group.add(nMid);
      }

      // Story 3A (Y = 22.4 .. 28.0 m): Single narrow central lancet at ox = 0
      const nSlit = createTowerBelfryLancetBay(
        1.45,
        5.2,
        3.6,
        mats.wroughtIronMat,
        mats.darkOakWoodMat,
        mats.beauceStoneMat
      );
      nSlit.position.set(tx, 22.4, WEST_FACADE_Z + 0.25);
      group.add(nSlit);

      // Story 3B (Y = 29.8 .. 38.6 m, aligned with Gallery of Kings!): Twin tall deeply-recessed belfry lancets
      for (const ox of [-2.35, 2.35]) {
        const nBelfryLower = createTowerBelfryLancetBay(
          2.15,
          8.6,
          6.0,
          mats.wroughtIronMat,
          mats.darkOakWoodMat,
          mats.beauceStoneMat
        );
        nBelfryLower.position.set(tx + ox, 29.8, WEST_FACADE_Z + 0.25);
        group.add(nBelfryLower);

        const flankBelfry = createTowerBelfryLancetBay(
          2.1,
          8.4,
          5.8,
          mats.wroughtIronMat,
          mats.darkOakWoodMat,
          mats.beauceStoneMat
        );
        flankBelfry.position.set(tx + side * 5.42, 29.8, TOWERS_Z + ox);
        flankBelfry.rotation.y = -Math.PI * 0.5;
        group.add(flankBelfry);
      }

      // Story 4 (Y = 39.8 .. 50.2 m, rising ABOVE the West Gable!):
      // 13th-Century Square Gothic Belfry Stage with huge central twin-lancet pointed arch
      const nUpperBelfry = createTowerBelfryLancetBay(
        4.2,
        9.8,
        6.4,
        mats.wroughtIronMat,
        mats.darkOakWoodMat,
        mats.beauceStoneMat
      );
      nUpperBelfry.position.set(tx, 39.8, WEST_FACADE_Z + 0.28);
      group.add(nUpperBelfry);

      const nFlankUpperBelfry = createTowerBelfryLancetBay(
        4.0,
        9.6,
        6.2,
        mats.wroughtIronMat,
        mats.darkOakWoodMat,
        mats.beauceStoneMat
      );
      nFlankUpperBelfry.position.set(tx + side * 5.42, 39.8, TOWERS_Z);
      nFlankUpperBelfry.rotation.y = -Math.PI * 0.5;
      group.add(nFlankUpperBelfry);
    } else {
      // SOUTH TOWER (Clocher Vieux) Authentic Romanesque-Gothic Elevation matching reference photo:
      for (const ox of [-2.35, 2.35]) {
        // Story 1 (Y = 3.6 .. 9.6 m): Twin tall blind/windowed arches
        const sLower = createTowerBelfryLancetBay(
          1.75,
          5.6,
          3.9,
          mats.wroughtIronMat,
          mats.darkOakWoodMat,
          mats.beauceStoneMat
        );
        sLower.position.set(tx + ox, 3.6, WEST_FACADE_Z + 0.25);
        group.add(sLower);

        // Story 2 (Y = 12.6 .. 19.8 m): Twin arched gallery lancets
        const sMid = createTowerBelfryLancetBay(
          2.05,
          6.8,
          4.8,
          mats.wroughtIronMat,
          mats.darkOakWoodMat,
          mats.beauceStoneMat
        );
        sMid.position.set(tx + ox, 12.6, WEST_FACADE_Z + 0.25);
        group.add(sMid);

        // Story 3 (Y = 22.4 .. 31.6 m): Twin Romanesque-Gothic belfry lancets with colonnette mullions
        const sUpper = createTowerBelfryLancetBay(
          2.2,
          8.8,
          6.2,
          mats.wroughtIronMat,
          mats.darkOakWoodMat,
          mats.beauceStoneMat
        );
        sUpper.position.set(tx + ox, 22.4, WEST_FACADE_Z + 0.25);
        group.add(sUpper);

        // Story 4 (Y = 33.6 .. 43.4 m): Twin upper belfry openings below the octagonal transition
        const sTop = createTowerBelfryLancetBay(
          2.1,
          9.2,
          6.4,
          mats.wroughtIronMat,
          mats.darkOakWoodMat,
          mats.beauceStoneMat
        );
        sTop.position.set(tx + ox, 33.6, WEST_FACADE_Z + 0.25);
        group.add(sTop);

        const sFlankUpper = createTowerBelfryLancetBay(
          2.1,
          8.6,
          6.0,
          mats.wroughtIronMat,
          mats.darkOakWoodMat,
          mats.beauceStoneMat
        );
        sFlankUpper.position.set(tx + side * 5.42, 22.4, TOWERS_Z + ox);
        sFlankUpper.rotation.y = Math.PI * 0.5;
        group.add(sFlankUpper);

        const sFlankTop = createTowerBelfryLancetBay(
          2.1,
          9.0,
          6.3,
          mats.wroughtIronMat,
          mats.darkOakWoodMat,
          mats.beauceStoneMat
        );
        sFlankTop.position.set(tx + side * 5.42, 33.6, TOWERS_Z + ox);
        sFlankTop.rotation.y = Math.PI * 0.5;
        group.add(sFlankTop);
      }
    }
  }

  // -------------------------------------------------------------------------
  // 3E. SOUTH SPIRE: CLOCHER VIEUX (1140–1160, 105 m Romanesque Stone Pyramid)
  // -------------------------------------------------------------------------
  const southTowerZ = TOWERS_Z;
  // 4 Tall Corner Pinnacles at the square-to-octagon transition (Y = 45.0 .. 57.5 m)
  for (const cx of [-4.6, 4.6]) {
    for (const cz of [-4.6, 4.6]) {
      const cornerTurret = createPinnacle(12.5, 1.05, mats.beauceStoneMat);
      cornerTurret.position.set(SOUTH_TOWER_X + cx, 45.0, southTowerZ + cz);
      group.add(cornerTurret);
    }
  }

  // Octagonal Transition Drum (Y = 45.0 .. 55.5 m) with 8 Steep Gabled Lucarnes & Dark Arched Belfry Openings
  const southDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(4.85, 5.4, 10.5, 8),
    mats.beauceAshlarMat
  );
  southDrum.position.set(SOUTH_TOWER_X, 50.25, southTowerZ);
  group.add(southDrum);

  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    const isCardinal = a % 2 === 0;
    const rLucarne = isCardinal ? 4.85 : 4.55;
    const lx = SOUTH_TOWER_X + Math.cos(ang) * rLucarne;
    const lz = southTowerZ + Math.sin(ang) * rLucarne;
    const lucW = isCardinal ? 2.8 : 2.1;
    const lucH = isCardinal ? 7.4 : 5.6;

    const lucarneBody = new THREE.Mesh(
      new THREE.BoxGeometry(lucW, lucH, 1.6),
      mats.beauceAshlarMat
    );
    lucarneBody.position.set(lx, 45.0 + lucH * 0.5, lz);
    lucarneBody.rotation.y = -ang + Math.PI * 0.5;
    group.add(lucarneBody);

    // Dark arched belfry opening inside each cardinal lucarne (matching reference photo!)
    if (isCardinal) {
      const lucOpening = createTowerBelfryLancetBay(
        1.55,
        5.8,
        3.9,
        mats.wroughtIronMat,
        mats.darkOakWoodMat,
        mats.beauceStoneMat
      );
      lucOpening.position.set(
        SOUTH_TOWER_X + Math.cos(ang) * (rLucarne + 0.72),
        45.4,
        southTowerZ + Math.sin(ang) * (rLucarne + 0.72)
      );
      lucOpening.rotation.y = -ang + Math.PI * 0.5;
      group.add(lucOpening);
    }

    const lucarneGable = createPointedGable(
      lucW + 0.2,
      isCardinal ? 6.8 : 5.2,
      1.65,
      mats.beauceStoneMat
    );
    lucarneGable.position.set(lx, 45.0 + lucH, lz);
    lucarneGable.rotation.y = -ang + Math.PI * 0.5;
    group.add(lucarneGable);
  }

  // 105 m Octagonal Stone Pyramid with seamless high-relief imbricated fish-scales + 8 3D stone corner ribs (arêtes)
  const southSpireH = 52.5;
  const southSpireBaseY = 53.0;
  const southSpireR = 4.9;
  const southSpire = new THREE.Mesh(
    new THREE.ConeGeometry(southSpireR, southSpireH, 8),
    mats.clocherVieuxScalesMat
  );
  southSpire.position.set(SOUTH_TOWER_X, southSpireBaseY + southSpireH * 0.5, southTowerZ);
  southSpire.castShadow = true;
  group.add(southSpire);

  // 8 3D stone arris ribs along the octagonal edges of Clocher Vieux
  const southRibLen = Math.hypot(southSpireR, southSpireH);
  const southRibTilt = Math.atan2(southSpireR, southSpireH);
  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    const ribHolder = new THREE.Group();
    ribHolder.position.set(SOUTH_TOWER_X, southSpireBaseY + southSpireH, southTowerZ);
    ribHolder.rotation.y = -ang;
    const ribMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.18, southRibLen, 6),
      mats.beauceStoneMat
    );
    ribMesh.position.set(southSpireR * 0.5, -southSpireH * 0.5, 0);
    ribMesh.rotation.z = southRibTilt;
    ribHolder.add(ribMesh);
    group.add(ribHolder);
  }

  addBox(group, 0.36, 3.2, 0.36, SOUTH_TOWER_X, 105.6, southTowerZ, mats.gildedGoldMat);
  addBox(group, 1.45, 0.32, 0.32, SOUTH_TOWER_X, 106.2, southTowerZ, mats.gildedGoldMat);

  // -------------------------------------------------------------------------
  // 3F. NORTH SPIRE: CLOCHER NEUF (Jehan de Beauce, 1507–1513, 113 m Flamboyant Spire)
  // -------------------------------------------------------------------------
  const northTowerZ = TOWERS_Z;
  // Open Flamboyant Gothic Belfry Stage (Y = 51.0 .. 66.0 m) with 4 corner buttress piers,
  // 4 open pointed Gothic arches, crocketed gables, corner pinnacles, and visible 3D Bronze Bell!
  for (const cx of [-4.1, 4.1]) {
    for (const cz of [-4.1, 4.1]) {
      addBox(
        group,
        2.0,
        15.0,
        2.0,
        NORTH_TOWER_X + cx,
        58.5,
        northTowerZ + cz,
        mats.clocherNeufTraceryMat
      );
      const pin = createPinnacle(9.5, 0.9, mats.beauceStoneMat);
      pin.position.set(NORTH_TOWER_X + cx * 1.1, 66.0, northTowerZ + cz * 1.1);
      group.add(pin);
    }
  }

  // 4 Open Pointed Gothic Belfry Arches & Crocketed Flamboyant Gables on N, S, E, W faces of Clocher Neuf
  const belfryFaces: Array<[number, number, number]> = [
    [0, 4.15, 0],
    [0, -4.15, Math.PI],
    [-4.15, 0, -Math.PI * 0.5],
    [4.15, 0, Math.PI * 0.5],
  ];
  for (const [fx, fz, rotY] of belfryFaces) {
    const archFrame = createGothicArchPortalFrame(5.2, 13.2, 8.8, 1.2, 3, mats.beauceStoneMat);
    archFrame.position.set(NORTH_TOWER_X + fx, 51.0, northTowerZ + fz);
    archFrame.rotation.y = rotY;
    group.add(archFrame);

    const belfryGable = createPointedGable(6.8, 5.6, 0.9, mats.clocherNeufTraceryMat);
    belfryGable.position.set(NORTH_TOWER_X + fx, 64.2, northTowerZ + fz);
    belfryGable.rotation.y = rotY;
    group.add(belfryGable);
  }

  // Physical 3D Bronze Cathedral Bell suspended inside the open North Belfry at Y = 58.2 m
  const bellBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 1.48, 2.25, 20),
    mats.bronzeBellMat
  );
  bellBody.position.set(NORTH_TOWER_X, 58.2, northTowerZ);
  group.add(bellBody);
  const bellLip = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.16, 10, 24),
    mats.bronzeBellMat
  );
  bellLip.rotation.x = Math.PI * 0.5;
  bellLip.position.set(NORTH_TOWER_X, 57.1, northTowerZ);
  group.add(bellLip);
  addBox(group, 3.6, 0.58, 0.68, NORTH_TOWER_X, 59.6, northTowerZ, mats.darkOakWoodMat);

  // Upper Two-Tier Flamboyant Octagonal Lantern (Y = 66.0 .. 79.0 m) with 8 radial pinnacles & flying buttress flyers
  const northLanternLower = new THREE.Mesh(
    new THREE.CylinderGeometry(3.9, 4.5, 7.2, 8),
    mats.clocherNeufTraceryMat
  );
  northLanternLower.position.set(NORTH_TOWER_X, 69.6, northTowerZ);
  group.add(northLanternLower);

  const northLanternUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(3.3, 3.8, 6.2, 8),
    mats.clocherNeufTraceryMat
  );
  northLanternUpper.position.set(NORTH_TOWER_X, 76.1, northTowerZ);
  group.add(northLanternUpper);

  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    const px = NORTH_TOWER_X + Math.cos(ang) * 4.45;
    const pz = northTowerZ + Math.sin(ang) * 4.45;
    const lanPin = createPinnacle(6.4, 0.56, mats.beauceStoneMat);
    lanPin.position.set(px, 72.0, pz);
    group.add(lanPin);
  }

  // Slender Flamboyant Openwork Spire Cone (Y = 79.0 .. 113.4 m) with 8 3D crocketed stone ribs
  const northSpireH = 34.4;
  const northSpireBaseY = 79.0;
  const northSpireR = 3.45;
  const northSpire = new THREE.Mesh(
    new THREE.ConeGeometry(northSpireR, northSpireH, 8),
    mats.clocherNeufTraceryMat
  );
  northSpire.position.set(NORTH_TOWER_X, northSpireBaseY + northSpireH * 0.5, northTowerZ);
  northSpire.castShadow = true;
  group.add(northSpire);

  const northRibLen = Math.hypot(northSpireR, northSpireH);
  const northRibTilt = Math.atan2(northSpireR, northSpireH);
  const spireCrocketGeo = new THREE.SphereGeometry(0.22, 6, 6);
  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    const ribHolder = new THREE.Group();
    ribHolder.position.set(NORTH_TOWER_X, northSpireBaseY + northSpireH, northTowerZ);
    ribHolder.rotation.y = -ang;
    const ribMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.16, northRibLen, 6),
      mats.beauceStoneMat
    );
    ribMesh.position.set(northSpireR * 0.5, -northSpireH * 0.5, 0);
    ribMesh.rotation.z = northRibTilt;
    ribHolder.add(ribMesh);

    for (let c = 1; c <= 7; c++) {
      const t = c / 8;
      const crocket = new THREE.Mesh(spireCrocketGeo, mats.beauceStoneMat);
      crocket.position.set(northSpireR * t + 0.14, -northSpireH * t, 0);
      ribHolder.add(crocket);
    }
    group.add(ribHolder);
  }

  // Golden Sun & Cross crowning Clocher Neuf at Y = 114.0 m
  addBox(group, 0.38, 3.6, 0.38, NORTH_TOWER_X, 114.2, northTowerZ, mats.gildedGoldMat);
  addBox(group, 1.6, 0.35, 0.35, NORTH_TOWER_X, 115.0, northTowerZ, mats.gildedGoldMat);

  // =========================================================================
  // 4. L'ANGE AU CADRAN (12th-Century Freestanding Angel with Sundial at SW Corner)
  // =========================================================================
  addBox(group, 2.2, 2.4, 2.2, 19.6, 1.2, 66.4, mats.beauceStoneMat);
  const angeAuCadranMesh = createVolumetricSculptureMesh(
    mats.angeAuCadranMat,
    {
      width: 1.18,
      height: 2.95,
      depth: 0.62,
      draperyBack: true,
      mirrorBackTexture: false,
    },
    sculptureCache
  );
  angeAuCadranMesh.position.set(19.6, 2.4, 66.4);
  angeAuCadranMesh.rotation.y = 0.25;
  group.add(angeAuCadranMesh);

  // =========================================================================
  // 5. NORTH & SOUTH TRANSEPT ARMS, 3-BAY SCULPTED PORCHES & ROSE WINDOWS
  // =========================================================================
  // 4 Great Crossing Piers at X = ±8.2, Z = +9.5 and -7.5
  for (const cx of [-8.2, 8.2]) {
    for (const cz of [9.5, -7.5]) {
      const cPier = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.28, 27.5, 16),
        mats.beauceStoneMat
      );
      cPier.position.set(cx, 13.75, cz);
      group.add(cPier);
    }
  }

  // True 4-Way Crossing Vault open on all 4 cardinal sides (±X towards Transept Roses, ±Z towards Nave/Choir)
  const crossingVault = buildFourWayCrossingVault(
    16.6,
    17.5,
    27.5,
    VAULT_APEX_Y,
    mats.quadVaultMat,
    mats.beauceStoneMat
  );
  crossingVault.position.set(0, 0, CROSSING_CENTER_Z);
  group.add(crossingVault);

  for (const txBay of [-28.0, -20.0, -12.0, 12.0, 20.0, 28.0]) {
    const trVault = buildVaultedBayZ(17.6, 8.0, 27.5, VAULT_APEX_Y, mats.quadVaultMat, mats.beauceStoneMat);
    trVault.rotation.y = Math.PI * 0.5;
    trVault.position.set(txBay, 0, CROSSING_CENTER_Z);
    group.add(trVault);
  }

  addBox(group, 64.4, 0.9, 18.4, 0, VAULT_APEX_Y + 0.3, CROSSING_CENTER_Z, mats.beauceStoneMat);
  const transeptRoof = buildPitchedCopperRoofZ(18.2, 64.2, 37.5, 50.2, mats.copperRoofMat);
  transeptRoof.rotation.y = Math.PI * 0.5;
  transeptRoof.position.set(0, 0, CROSSING_CENTER_Z);
  group.add(transeptRoof);

  // 1860 Emile Martin Crossing Flèche at (0, 1.0) rising to Y = 75.0 m
  const flecheBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.5, 8.5, 8),
    mats.copperRoofMat
  );
  flecheBase.position.set(0, 52.5, CROSSING_CENTER_Z);
  group.add(flecheBase);
  const flecheSpire = new THREE.Mesh(
    new THREE.ConeGeometry(2.1, 18.0, 8),
    mats.copperRoofMat
  );
  flecheSpire.position.set(0, 65.5, CROSSING_CENTER_Z);
  group.add(flecheSpire);
  addBox(group, 0.28, 2.6, 0.28, 0, 75.2, CROSSING_CENTER_Z, mats.gildedGoldMat);

  for (const side of [-1, 1]) {
    const tx = side * 32.0;
    const faceRotY = side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;

    // Transept 3-Portal Ground Wall (Y = 0 .. 11.2 m):
    // Central Bay (Z = 1.0) has a true pointed-arch portal opening so you can walk through!
    const trCenterPortalWall = createWallWithPointedArch(
      5.2,
      11.2,
      1.4,
      3.8,
      8.8,
      5.2,
      mats.beauceAshlarMat
    );
    trCenterPortalWall.rotation.y = faceRotY;
    trCenterPortalWall.position.set(tx, 0, CROSSING_CENTER_Z);
    group.add(trCenterPortalWall);

    // Open central transept oak door leaves swung back into the reveal
    for (const dSide of [-1, 1]) {
      const trLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.6, 4.9, 0.22), mats.portalOakDoorMat);
      trLeaf.position.set(tx - side * 0.2, 2.45, CROSSING_CENTER_Z + dSide * 1.82);
      group.add(trLeaf);
    }

    // Lateral Transept Portal Bays (Z = -4.0 and Z = +6.0) with recessed pointed-arch openings & closed oak doors
    for (const bz of [-5.0, 5.0]) {
      const trSideWall = createWallWithPointedArch(
        4.9,
        11.2,
        1.4,
        3.2,
        8.2,
        4.8,
        mats.beauceAshlarMat
      );
      trSideWall.rotation.y = faceRotY;
      trSideWall.position.set(tx, 0, CROSSING_CENTER_Z + bz);
      group.add(trSideWall);

      const trSideDoor = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 4.7), mats.portalOakDoorMat);
      trSideDoor.rotation.y = faceRotY;
      trSideDoor.position.set(tx + side * 0.35, 2.35, CROSSING_CENTER_Z + bz);
      group.add(trSideDoor);
      addBox(group, 0.4, 4.75, 3.2, tx, 2.38, CROSSING_CENTER_Z + bz, mats.darkOakWoodMat);
    }

    // Outer flanking wall corners (Z = -8.25 and Z = +10.25) & upper Transept Rose/Lancet wall (Y = 11.2 .. 37.2 m)
    addBox(group, 1.4, 37.2, 2.2, tx, 18.6, -8.3, mats.beauceAshlarMat);
    addBox(group, 1.4, 37.2, 2.2, tx, 18.6, 10.3, mats.beauceAshlarMat);
    addBox(group, 1.4, 26.0, 18.4, tx, 24.2, CROSSING_CENTER_Z, mats.beauceAshlarMat);

    // Triangular Stone Transept Roof Gable (Y = 37.2 .. 50.4 m) + Flanking Octagonal Corner Turrets
    const transeptGable = createPointedGable(18.2, 13.0, 1.4, mats.beauceAshlarMat);
    transeptGable.position.set(tx, 37.2, CROSSING_CENTER_Z);
    transeptGable.rotation.y = faceRotY;
    group.add(transeptGable);

    for (const tz of [TRANSEPT_WEST_Z, TRANSEPT_EAST_Z]) {
      const cornerTower = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.65, 42.0, 8),
        mats.beauceAshlarMat
      );
      cornerTower.position.set(tx, 21.0, tz);
      group.add(cornerTower);
      const cornerSpire = createPinnacle(11.0, 1.1, mats.beauceStoneMat);
      cornerSpire.position.set(tx, 42.0, tz);
      group.add(cornerSpire);
    }

    // Transept West Wall at Z = +10.0:
    // OPEN over the Nave Side Aisles (|X| = 8.2 .. 16.2, Y = 0 .. 14.6 m) with a pointed Gothic arch!
    const aisleTransitionArch = createWallWithPointedArch(
      8.0,
      15.2,
      1.1,
      6.4,
      13.6,
      9.2,
      mats.beauceAshlarMat
    );
    aisleTransitionArch.position.set(side * 12.2, 0, TRANSEPT_WEST_Z);
    group.add(aisleTransitionArch);
    // Upper wall above Nave Side Aisle roof (|X| = 8.2 .. 16.2, Y = 15.2 .. 37.2 m)
    addBox(group, 8.0, 22.0, 1.1, side * 12.2, 26.2, TRANSEPT_WEST_Z, mats.beauceAshlarMat);
    // Outer Transept West Wall outside the Nave Side Aisles (|X| = 16.2 .. 32.0, Y = 0 .. 37.2 m)
    addBox(group, 15.8, 37.2, 1.1, side * 24.1, 18.6, TRANSEPT_WEST_Z, mats.beauceAshlarMat);

    // Transept East Wall at Z = -8.0:
    // OPEN over BOTH the Inner Choir Ambulatory (|X| = 8.2 .. 14.8) and Outer Choir Ambulatory (|X| = 14.8 .. 22.2)
    // so you can walk and look straight into the Double Ambulatory and Vierge du Pilier!
    const innerAmbArch = createWallWithPointedArch(
      6.6,
      15.2,
      1.1,
      5.4,
      13.6,
      9.2,
      mats.beauceAshlarMat
    );
    innerAmbArch.position.set(side * 11.5, 0, TRANSEPT_EAST_Z);
    group.add(innerAmbArch);

    const outerAmbArch = createWallWithPointedArch(
      7.4,
      15.2,
      1.1,
      6.0,
      13.6,
      9.2,
      mats.beauceAshlarMat
    );
    outerAmbArch.position.set(side * 18.5, 0, TRANSEPT_EAST_Z);
    group.add(outerAmbArch);

    // Upper wall above Choir Double Ambulatory roof (|X| = 8.2 .. 22.2, Y = 15.2 .. 37.2 m)
    addBox(group, 14.0, 22.0, 1.1, side * 15.2, 26.2, TRANSEPT_EAST_Z, mats.beauceAshlarMat);
    // Outer Transept East Wall outside the Choir Double Ambulatory (|X| = 22.2 .. 32.0, Y = 0 .. 37.2 m)
    addBox(group, 9.8, 37.2, 1.1, side * 27.1, 18.6, TRANSEPT_EAST_Z, mats.beauceAshlarMat);

    // North & South Transept Plate-Tracery Rose Windows (Y = 26.8 m, R = 5.0 m) on both interior & exterior
    const tRoseIn = createPlateTraceryRoseWindow(5.0, mats.transeptRoseMat, mats.beauceStoneMat);
    tRoseIn.position.set(tx - side * 0.78, 26.8, CROSSING_CENTER_Z);
    tRoseIn.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    group.add(tRoseIn);

    const tRoseOut = createPlateTraceryRoseWindow(5.0, mats.transeptRoseMat, mats.beauceStoneMat);
    tRoseOut.position.set(tx + side * 0.78, 26.8, CROSSING_CENTER_Z);
    tRoseOut.rotation.y = faceRotY;
    group.add(tRoseOut);

    // 5 Stained-Glass Lancets below each Transept Rose (Y = 17.6 m, completely clear above the Porch Gables!)
    const transeptLancetGeo = createPointedLancetGlassGeometry(1.85, 6.6);
    for (const lz of [-4.8, -2.4, 0, 2.4, 4.8]) {
      const tLancetIn = new THREE.Mesh(transeptLancetGeo, mats.chartresLancetMat);
      tLancetIn.position.set(tx - side * 0.76, 17.6, CROSSING_CENTER_Z + lz);
      tLancetIn.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      group.add(tLancetIn);

      const tLancetOut = new THREE.Mesh(transeptLancetGeo, mats.chartresLancetMat);
      tLancetOut.position.set(tx + side * 0.76, 17.6, CROSSING_CENTER_Z + lz);
      tLancetOut.rotation.y = faceRotY;
      group.add(tLancetOut);
    }

    // Monumental 3-Bay Projecting Sculpted Transept Porch (X = ±32.0 .. ±37.6, roof at Y = 9.2 m)
    const porchCenterX = side * 34.8;
    addBox(group, 6.2, 0.55, 17.6, porchCenterX, 0.27, CROSSING_CENTER_Z, mats.beauceStoneMat);
    addBox(group, 5.8, 0.85, 16.8, porchCenterX, 9.2, CROSSING_CENTER_Z, mats.beauceStoneMat);

    // 3 Vaulted Porch Bays with Open 3D Gothic Archivolts & True Triangular Pointed Gables (Y = 9.4 .. 13.2 m)!
    for (const bz of [-5.0, 0, 5.0]) {
      const porchArch = createGothicArchPortalFrame(4.1, 8.6, 5.0, 1.3, 3, mats.beauceStoneMat);
      porchArch.position.set(side * 37.3, 0.55, CROSSING_CENTER_Z + bz);
      porchArch.rotation.y = faceRotY;
      group.add(porchArch);

      const porchGable = createPointedGable(
        5.0,
        3.8,
        0.95,
        mats.beauceStoneMat,
        mats.transeptPorchGableMat
      );
      porchGable.position.set(side * 37.35, 9.4, CROSSING_CENTER_Z + bz);
      porchGable.rotation.y = faceRotY;
      group.add(porchGable);

      // Sculpted Pointed Tympanum & Lintel on the inner transept portal wall behind each porch bay
      const porchTymp = createPointedTympanum(
        bz === 0 ? 3.8 : 3.2,
        bz === 0 ? 8.8 : 8.2,
        bz === 0 ? 5.2 : 4.8,
        mats.royalPortalTympanumMat
      );
      porchTymp.position.set(side * 32.72, 0, CROSSING_CENTER_Z + bz);
      porchTymp.rotation.y = faceRotY;
      group.add(porchTymp);
      addBox(
        group,
        0.75,
        0.45,
        bz === 0 ? 3.9 : 3.3,
        side * 32.5,
        bz === 0 ? 5.2 : 4.8,
        CROSSING_CENTER_Z + bz,
        mats.beauceStoneMat
      );
    }

    // Outer porch colonnette clusters, pinnacles & 3D volumetric jamb statues
    for (const pz of [-7.4, -2.5, 2.5, 7.4]) {
      const porchCol = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.48, 8.8, 12),
        mats.beauceStoneMat
      );
      porchCol.position.set(side * 37.2, 4.9, CROSSING_CENTER_Z + pz);
      group.add(porchCol);

      const porchPin = createPinnacle(3.4, 0.48, mats.beauceStoneMat);
      porchPin.position.set(side * 37.2, 9.6, CROSSING_CENTER_Z + pz);
      group.add(porchPin);

      const porchStatue = createVolumetricSculptureMesh(
        mats.jambStatueColumnMat,
        {
          width: 0.74,
          height: 2.75,
          depth: 0.48,
          draperyBack: true,
          mirrorBackTexture: false,
        },
        sculptureCache
      );
      porchStatue.position.set(side * 36.4, 1.4, CROSSING_CENTER_Z + pz);
      porchStatue.rotation.y = faceRotY;
      group.add(porchStatue);
    }
  }

  // =========================================================================
  // 6. CHOIR, DOUBLE AMBULATORY, CLÔTURE DU CHŒUR, HIGH ALTAR & SCULPTURES
  // =========================================================================
  // 6A. Choir Piers & Spoked-Wheel Flying Buttresses at the bay divisions (Z = [-11.8, -21.0, -30.2, -39.4])
  //     leaving the Choir bay centers (including Belle Verrière at Z = -16.5) 100% clear!
  const choirPierZs = [-11.8, -21.0, -30.2, -39.4];
  for (const cpz of choirPierZs) {
    for (const side of [-1, 1]) {
      const cPier = new THREE.Mesh(
        new THREE.CylinderGeometry(0.76, 0.82, 14.5, 16),
        mats.beauceStoneMat
      );
      cPier.position.set(side * 8.2, NAVE_FLOOR_Y + 7.25, cpz);
      group.add(cPier);

      const ambPier = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.62, 14.2, 14),
        mats.beauceStoneMat
      );
      ambPier.position.set(side * 14.8, NAVE_FLOOR_Y + 7.1, cpz);
      group.add(ambPier);

      // Spoked-wheel flying buttress at each Choir pier line (isChoir = true -> outer pier at |X| = 24.4)
      group.add(
        createSpokedWheelFlyingButtress(side, cpz, mats.beauceStoneMat, mats.beauceAshlarMat, true)
      );
    }
  }

  // 6B. 4 Choir Bays centered at Z = [-11.8.. -> -16.4, -25.6, -34.8] + transition bays at -9.8 & -41.0
  const choirBayCentersZ = [-16.4, -25.6, -34.8];
  for (let b = 0; b < choirBayCentersZ.length; b++) {
    const bz = choirBayCentersZ[b];
    const choirVault = buildVaultedBayZ(16.6, 9.2, 27.5, VAULT_APEX_Y, mats.quadVaultMat, mats.beauceStoneMat);
    choirVault.position.set(0, 0, bz);
    group.add(choirVault);

    for (const side of [-1, 1]) {
      // Stone Quadripartite Vaults over Inner Ambulatory (X = ±11.5) & Outer Ambulatory (X = ±18.5)
      const innerAmbVault = buildVaultedBayZ(6.6, 9.2, 10.5, 14.8, mats.quadVaultMat, mats.beauceStoneMat);
      innerAmbVault.position.set(side * 11.5, 0, bz);
      group.add(innerAmbVault);

      const outerAmbVault = buildVaultedBayZ(7.4, 9.2, 10.5, 14.8, mats.quadVaultMat, mats.beauceStoneMat);
      outerAmbVault.position.set(side * 18.5, 0, bz);
      group.add(outerAmbVault);

      // Choir Ground Arcade Pointed Arch & 3D Triforium Colonnette Gallery spanning pier-to-pier
      const choirArch = createGothicArchPortalFrame(6.8, 3.8, 1.2, 0.72, 2, mats.beauceStoneMat);
      choirArch.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      choirArch.position.set(side * 8.2, 11.0, bz);
      group.add(choirArch);

      // Outer Choir Wall at X = ±22.2 & Ambulatory Copper Roof at Y = 15.35 m (above the 14.8 m stone vaults!)
      addBox(group, 0.9, 15.6, 9.3, side * 22.2, 7.8, bz, mats.beauceAshlarMat);
      addBox(group, 14.2, 0.65, 9.3, side * 15.2, 15.45, bz, mats.copperRoofMat);
      addBox(group, 0.75, 20.4, 9.3, side * 8.4, 24.8, bz, mats.beauceAshlarMat);

      addBox(group, 0.45, 0.32, 9.2, side * 8.02, 14.8, bz, mats.beauceStoneMat);
      addBox(group, 0.45, 0.35, 9.2, side * 8.02, 18.4, bz, mats.beauceStoneMat);
      for (const tz of [-3.0, -1.0, 1.0, 3.0]) {
        const triCol = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.12, 3.3, 8),
          mats.beauceStoneMat
        );
        triCol.position.set(side * 7.96, 16.6, bz + tz);
        group.add(triCol);
      }

      // Paired Dual-Sided Choir Clerestory Lancets (bz ± 1.75) + Oculus Rose (bz) between the flying buttresses!
      for (const lz of [-1.75, 1.75]) {
        const clIn = new THREE.Mesh(lancetGeoTall, mats.chartresLancetMat);
        clIn.position.set(side * 7.98, 23.4, bz + lz);
        clIn.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        group.add(clIn);

        const clOut = new THREE.Mesh(lancetGeoTall, mats.chartresLancetMat);
        clOut.position.set(side * 8.84, 23.4, bz + lz);
        clOut.rotation.y = side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        group.add(clOut);
      }

      const chOcIn = new THREE.Mesh(clerestoryOculusGeo, mats.transeptRoseMat);
      chOcIn.position.set(side * 7.98, 30.6, bz);
      chOcIn.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      group.add(chOcIn);

      const chOcOut = new THREE.Mesh(clerestoryOculusGeo, mats.transeptRoseMat);
      chOcOut.position.set(side * 8.84, 30.6, bz);
      chOcOut.rotation.y = side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      group.add(chOcOut);

      // Famous NOTRE-DAME DE LA BELLE VERRIÈRE at South Choir Ambulatory Bay 1 (side = +1, Z = -16.5)
      if (side > 0 && b === 0) {
        const belleIn = new THREE.Mesh(lancetGeoBelle, mats.belleVerriereMat);
        belleIn.position.set(21.65, 8.2, -16.5);
        belleIn.rotation.y = -Math.PI * 0.5;
        group.add(belleIn);

        const belleOut = belleIn.clone();
        belleOut.position.x = 22.7;
        belleOut.rotation.y = Math.PI * 0.5;
        group.add(belleOut);
      } else {
        const ambGlassIn = new THREE.Mesh(lancetGeoAisle, mats.chartresLancetMat);
        ambGlassIn.position.set(side * 21.68, 7.2, bz);
        ambGlassIn.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        group.add(ambGlassIn);

        const ambGlassOut = new THREE.Mesh(lancetGeoAisle, mats.chartresLancetMat);
        ambGlassOut.position.set(side * 22.7, 7.2, bz);
        ambGlassOut.rotation.y = side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        group.add(ambGlassOut);
      }
    }
  }

  // Seal Choir West & East transition bays (Z = -9.9, len = 3.8 and Z = -40.8, len = 3.2)
  for (const [endBz, endLen] of [
    [-9.9, 3.8],
    [-40.8, 3.2],
  ] as const) {
    const endChoirVault = buildVaultedBayZ(16.6, endLen, 27.5, VAULT_APEX_Y, mats.quadVaultMat, mats.beauceStoneMat);
    endChoirVault.position.set(0, 0, endBz);
    group.add(endChoirVault);
    for (const side of [-1, 1]) {
      const endInnerAmb = buildVaultedBayZ(6.6, endLen, 10.5, 14.8, mats.quadVaultMat, mats.beauceStoneMat);
      endInnerAmb.position.set(side * 11.5, 0, endBz);
      group.add(endInnerAmb);
      const endOuterAmb = buildVaultedBayZ(7.4, endLen, 10.5, 14.8, mats.quadVaultMat, mats.beauceStoneMat);
      endOuterAmb.position.set(side * 18.5, 0, endBz);
      group.add(endOuterAmb);

      addBox(group, 0.9, 15.6, endLen, side * 22.2, 7.8, endBz, mats.beauceAshlarMat);
      addBox(group, 14.2, 0.65, endLen, side * 15.2, 15.45, endBz, mats.copperRoofMat);
      addBox(group, 0.75, 20.4, endLen, side * 8.4, 24.8, endBz, mats.beauceAshlarMat);
    }
  }

  // Seal Choir Vaults & Pitched Copper Roof (Z = -42 .. -8)
  addBox(group, 17.2, 0.8, 36.0, 0, VAULT_APEX_Y + 0.3, -25.0, mats.beauceStoneMat);
  const choirRoof = buildPitchedCopperRoofZ(17.8, 35.5, 37.5, 50.5, mats.copperRoofMat);
  choirRoof.position.set(0, 0, -25.0);
  group.add(choirRoof);

  // Semicircular Eastern Chevet & Radiating Chapels around (0, -42.0)
  const chevetSegments = 9;
  const chevetR = 22.2;
  for (let s = 0; s < chevetSegments; s++) {
    const a0 = (s / chevetSegments) * Math.PI;
    const a1 = ((s + 1) / chevetSegments) * Math.PI;
    const amid = (a0 + a1) * 0.5;
    const cx = Math.cos(amid) * chevetR;
    const cz = CHEVET_CENTER_Z - Math.sin(amid) * chevetR;
    const segW = 2 * chevetR * Math.sin(Math.PI / (chevetSegments * 2)) + 0.4;

    const wall = new THREE.Mesh(new THREE.BoxGeometry(segW, 16.5, 0.95), mats.beauceAshlarMat);
    wall.position.set(cx, 8.25, cz);
    wall.rotation.y = amid - Math.PI * 0.5;
    group.add(wall);

    const glassMat = s % 2 === 0 ? mats.belleVerriereMat : mats.chartresLancetMat;
    const lancetIn = new THREE.Mesh(lancetGeoAisle, glassMat);
    lancetIn.position.set(
      Math.cos(amid) * (chevetR - 0.55),
      7.8,
      CHEVET_CENTER_Z - Math.sin(amid) * (chevetR - 0.55)
    );
    lancetIn.rotation.y = amid - Math.PI * 0.5;
    group.add(lancetIn);

    const lancetOut = new THREE.Mesh(lancetGeoAisle, glassMat);
    lancetOut.position.set(
      Math.cos(amid) * (chevetR + 0.55),
      7.8,
      CHEVET_CENTER_Z - Math.sin(amid) * (chevetR + 0.55)
    );
    lancetOut.rotation.y = amid + Math.PI * 0.5;
    group.add(lancetOut);

    // High Chevet Clerestory wall & dual-sided lancets at R = 8.4
    const clX = Math.cos(amid) * 8.4;
    const clZ = CHEVET_CENTER_Z - Math.sin(amid) * 8.4;
    const clWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 21.5, 0.75), mats.beauceAshlarMat);
    clWall.position.set(clX, 26.5, clZ);
    clWall.rotation.y = amid - Math.PI * 0.5;
    group.add(clWall);

    const clGlassIn = new THREE.Mesh(lancetGeoTall, mats.belleVerriereMat);
    clGlassIn.position.set(Math.cos(amid) * 7.95, 24.5, CHEVET_CENTER_Z - Math.sin(amid) * 7.95);
    clGlassIn.rotation.y = amid - Math.PI * 0.5;
    group.add(clGlassIn);

    const clGlassOut = new THREE.Mesh(lancetGeoTall, mats.belleVerriereMat);
    clGlassOut.position.set(Math.cos(amid) * 8.85, 24.5, CHEVET_CENTER_Z - Math.sin(amid) * 8.85);
    clGlassOut.rotation.y = amid + Math.PI * 0.5;
    group.add(clGlassOut);
  }

  // Semicircular Eastern Chevet Ambulatory Annulus Ceiling (R = 8.4 .. 22.4 ONLY for Z <= CHEVET_CENTER_Z,
  // leaving the central 37.4 m Choir and Sanctuary 100% open to the High Vaults!)
  const chevetAnnulusShape = new THREE.Shape();
  chevetAnnulusShape.absarc(0, 0, 22.4, 0, Math.PI, false);
  chevetAnnulusShape.lineTo(-8.3, 0);
  chevetAnnulusShape.absarc(0, 0, 8.3, Math.PI, 0, true);
  chevetAnnulusShape.closePath();

  const chevetVaultGeo = new THREE.ExtrudeGeometry(chevetAnnulusShape, {
    depth: 0.55,
    bevelEnabled: false,
    curveSegments: 24,
  });
  scaleExtrudeUVs(chevetVaultGeo, 0.06);
  const chevetVaultMesh = new THREE.Mesh(chevetVaultGeo, mats.quadVaultMat);
  chevetVaultMesh.rotation.x = -Math.PI * 0.5;
  chevetVaultMesh.position.set(0, 14.75, CHEVET_CENTER_Z);
  group.add(chevetVaultMesh);

  const chevetCopperRoofGeo = new THREE.ExtrudeGeometry(chevetAnnulusShape, {
    depth: 0.65,
    bevelEnabled: false,
    curveSegments: 24,
  });
  scaleExtrudeUVs(chevetCopperRoofGeo, 0.06);
  const chevetCopperRoofMesh = new THREE.Mesh(chevetCopperRoofGeo, mats.copperRoofMat);
  chevetCopperRoofMesh.rotation.x = -Math.PI * 0.5;
  chevetCopperRoofMesh.position.set(0, 15.32, CHEVET_CENTER_Z);
  group.add(chevetCopperRoofMesh);

  const highApseCeiling = new THREE.Mesh(
    new THREE.CylinderGeometry(8.6, 8.6, 0.9, 24),
    mats.quadVaultMat
  );
  highApseCeiling.position.set(0, VAULT_APEX_Y, CHEVET_CENTER_Z);
  group.add(highApseCeiling);

  const apseCopperCone = new THREE.Mesh(
    new THREE.ConeGeometry(9.0, 13.0, 20),
    mats.copperRoofMat
  );
  apseCopperCone.position.set(0, 44.0, CHEVET_CENTER_Z);
  group.add(apseCopperCone);

  // -------------------------------------------------------------------------
  // RENAISSANCE SCULPTED CLÔTURE DU CHŒUR (Jehan de Beauce Choir Screen)
  // Built with pure white sculpted relief walls + 3D stone plinths & 3D openwork pinnacles!
  // -------------------------------------------------------------------------
  const addClotureSegment = (
    w: number,
    d: number,
    x: number,
    z: number,
    rotY = 0
  ) => {
    const segGroup = new THREE.Group();
    segGroup.position.set(x, NAVE_FLOOR_Y, z);
    segGroup.rotation.y = rotY;

    // Molded Renaissance stone base plinth (Y = 0 .. 0.65 m)
    addBox(segGroup, w + 0.16, 0.65, d + 0.16, 0, 0.325, 0, mats.beauceStoneMat);
    // White sculpted Tonnerre limestone high-relief wall (Y = 0.65 .. 5.15 m)
    addBox(segGroup, w, 4.5, d, 0, 2.9, 0, mats.clotureChoirMat);
    // Upper molded cornice & 3D openwork Flamboyant Gothic pinnacles (Y = 5.15 .. 6.85 m)
    addBox(segGroup, w + 0.22, 0.34, d + 0.22, 0, 5.32, 0, mats.beauceStoneMat);

    const span = Math.max(w, d);
    const alongZ = d > w;
    const pinCount = Math.max(2, Math.round(span / 2.2));
    for (let p = 0; p <= pinCount; p++) {
      const offset = -span * 0.5 + (p / pinCount) * span;
      const pin = createPinnacle(1.65, 0.22, mats.beauceStoneMat);
      pin.position.set(alongZ ? 0 : offset, 5.48, alongZ ? offset : 0);
      segGroup.add(pin);
    }
    group.add(segGroup);
  };

  // West Screen wings at Z = -10.5 (leaving wide central sanctuary gate |X| <= 3.6 open)
  addClotureSegment(4.8, 0.85, -6.0, -10.5);
  addClotureSegment(4.8, 0.85, 6.0, -10.5);
  // Lateral Choir Screen walls at X = ±8.4 from Z = -10.5 to -41.5
  for (const side of [-1, 1]) {
    addClotureSegment(0.85, 11.6, side * 8.4, -16.3);
    addClotureSegment(0.85, 15.6, side * 8.4, -33.7);
  }
  // Curved Eastern Clôture around R = 8.4 at Z = -42.0
  for (let s = 0; s < 7; s++) {
    const amid = ((s + 0.5) / 7) * Math.PI;
    addClotureSegment(
      3.85,
      0.82,
      Math.cos(amid) * 8.4,
      CHEVET_CENTER_Z - Math.sin(amid) * 8.4,
      amid - Math.PI * 0.5
    );
  }

  // Carved Oak Choir Stalls (Stalles du Chœur) flanking the interior of the Choir (X = ±6.4, Z = -14 .. -28)
  for (const side of [-1, 1]) {
    addBox(group, 1.4, 1.15, 13.5, side * 6.5, NAVE_FLOOR_Y + 0.58, -21.0, mats.darkOakWoodMat);
    addBox(group, 0.45, 2.85, 13.6, side * 7.1, NAVE_FLOOR_Y + 1.42, -21.0, mats.portalOakDoorMat);
  }

  // -------------------------------------------------------------------------
  // NOTRE-DAME DE SOUS-TERRE / VIERGE DU PILIER SHRINE (-10.8, -11.5)
  // -------------------------------------------------------------------------
  addBox(group, 3.4, 0.24, 3.4, -10.8, NAVE_FLOOR_Y + 0.12, -11.5, mats.beauceStoneMat);
  const pilierBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.78, 2.3, 16),
    mats.beauceStoneMat
  );
  pilierBase.position.set(-10.8, NAVE_FLOOR_Y + 1.15, -11.5);
  group.add(pilierBase);

  const viergeDuPilierMesh = createVolumetricSculptureMesh(
    mats.viergeDuPilierMat,
    {
      width: 0.96,
      height: 2.45,
      depth: 0.56,
      draperyBack: true,
      mirrorBackTexture: false,
    },
    sculptureCache
  );
  viergeDuPilierMesh.position.set(-10.8, NAVE_FLOOR_Y + 2.3, -11.5);
  group.add(viergeDuPilierMesh);

  // Sculpted Gothic Stone Canopy Baldachin above Vierge du Pilier
  const pilierCanopy = createPinnacle(2.4, 0.68, mats.beauceStoneMat);
  pilierCanopy.position.set(-10.8, NAVE_FLOOR_Y + 5.05, -11.5);
  group.add(pilierCanopy);

  // Votive candle rack in front of Vierge du Pilier
  addBox(group, 1.6, 0.95, 0.45, -10.8, NAVE_FLOOR_Y + 0.48, -9.95, mats.wroughtIronMat);
  for (let c = -2; c <= 2; c++) {
    const flame = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, 0.18, 8),
      mats.candleGlowMat
    );
    flame.position.set(-10.8 + c * 0.28, NAVE_FLOOR_Y + 1.05, -9.95);
    group.add(flame);
  }

  // -------------------------------------------------------------------------
  // HIGH ALTAR (0, -33.5) & BRIDAN'S ASSOMPTION DE LA VIERGE (0, -36.8)
  // -------------------------------------------------------------------------
  addBox(group, 8.6, 0.45, 7.2, 0, NAVE_FLOOR_Y + 0.22, -35.0, mats.beauceStoneMat);
  addBox(group, 4.2, 1.25, 1.6, 0, NAVE_FLOOR_Y + 1.05, -33.5, mats.highAltarFrontMat);
  for (const cx of [-1.7, -1.15, -0.6, 0.6, 1.15, 1.7]) {
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.12, 0.72, 10),
      mats.gildedGoldMat
    );
    stick.position.set(cx, NAVE_FLOOR_Y + 2.04, -33.5);
    group.add(stick);
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8),
      mats.candleGlowMat
    );
    candle.position.set(cx, NAVE_FLOOR_Y + 2.56, -33.5);
    group.add(candle);
  }
  addBox(group, 0.14, 1.35, 0.14, 0, NAVE_FLOOR_Y + 2.35, -33.5, mats.gildedGoldMat);
  addBox(group, 0.68, 0.12, 0.12, 0, NAVE_FLOOR_Y + 2.68, -33.5, mats.gildedGoldMat);

  // Monumental Carrara Marble Pedestal & Bridan's L'Assomption de la Vierge (1773) at (0, -36.8)
  addBox(group, 3.4, 2.4, 2.2, 0, NAVE_FLOOR_Y + 1.65, -36.8, mats.beauceStoneMat);
  const assomptionMesh = createVolumetricSculptureMesh(
    mats.assomptionBridanMat,
    {
      width: 2.85,
      height: 4.65,
      depth: 1.15,
      draperyBack: true,
      mirrorBackTexture: false,
    },
    sculptureCache
  );
  assomptionMesh.position.set(0, NAVE_FLOOR_Y + 2.85, -36.8);
  group.add(assomptionMesh);

  // =========================================================================
  // 7. INTERIOR ILLUMINATION (Labyrinth, Crossing, Belle Verrière & Sanctuary)
  // =========================================================================
  const lightPositions: Array<[number, number, number, number]> = [
    [0, 18.0, 50.0, 0xfff0d6],
    [0, 14.0, LABYRINTH_CENTER_Z, 0xffe8c4],
    [0, 20.0, CROSSING_CENTER_Z, 0xdce8ff],
    [-22.0, 14.0, CROSSING_CENTER_Z, 0xd8e6ff],
    [22.0, 14.0, CROSSING_CENTER_Z, 0xd8e6ff],
    [-12.5, 9.5, -11.5, 0xffdca4],
    [0, 16.0, -24.0, 0xfff0d4],
    [0, 14.0, -44.0, 0xdce8ff],
  ];
  lightPositions.forEach(([lx, ly, lz, hex]) => {
    const pt = new THREE.PointLight(hex, 3.0, 48, 1.35);
    pt.position.set(lx, ly, lz);
    group.add(pt);
    interiorLights.push(pt);
  });

  const belleVerriereLight = new THREE.PointLight(0x689eff, 4.2, 26, 1.3);
  belleVerriereLight.position.set(18.5, 9.5, -16.5);
  group.add(belleVerriereLight);

  const sanctuarySpotLight = new THREE.SpotLight(0xfff1d0, 95, 42, Math.PI / 3.4, 0.5, 1.1);
  sanctuarySpotLight.position.set(0, 16.5, -25.0);
  sanctuarySpotLight.target.position.set(0, 4.8, -36.8);
  group.add(sanctuarySpotLight);
  group.add(sanctuarySpotLight.target);

  return {
    group,
    interiorLights,
    sanctuarySpotLight,
    belleVerriereLight,
    dispose: () => {
      sculptureCache.dispose();
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
    },
  };
}
