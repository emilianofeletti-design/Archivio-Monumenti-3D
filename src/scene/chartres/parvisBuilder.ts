import * as THREE from 'three';
import { createHippedSlateRoofGeometry } from '../sainteChapelle/palaisBuilder';
import type { ChartresMaterialLibrary } from './textures';

export interface ChartresParvisObjects {
  group: THREE.Group;
  lampLights: THREE.PointLight[];
  dispose: () => void;
}

function scaleHouseBoxUVs(geo: THREE.BoxGeometry, w: number, _h: number, d: number): void {
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  if (!norm || !uv) return;

  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const u0 = uv.getX(i);
    const v0 = uv.getY(i);
    if (nx > 0.5) {
      uv.setXY(i, u0 * Math.max(1, Math.round(d / 14)), v0);
    } else if (ny > 0.5) {
      uv.setXY(i, u0, v0);
    } else {
      uv.setXY(i, u0 * Math.max(1, Math.round(w / 14)), v0);
    }
  }
  uv.needsUpdate = true;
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
  receiveShadow = true,
  isTownhouse = false
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  if (isTownhouse) {
    scaleHouseBoxUVs(geo, w, h, d);
  }
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

export function buildChartresParvis(
  mats: ChartresMaterialLibrary
): ChartresParvisObjects {
  const group = new THREE.Group();
  const lampLights: THREE.PointLight[] = [];

  // 1. Expansive Beauce Flagstone Parvis & Cloître Notre-Dame Esplanade
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(170, 230),
    mats.parvisPavingMat
  );
  ground.rotation.x = -Math.PI * 0.5;
  ground.position.set(0, 0, 20);
  ground.receiveShadow = true;
  group.add(ground);

  // Stepped Parvis Forecourt Apron leading to the Royal Portal (Z = 65..74)
  addBox(group, 28.0, 0.32, 9.0, 0, 0.16, 69.2, mats.beauceStoneMat, false, true);

  // 2. Historic Cloître Notre-Dame Half-Timbered & Beauce Limestone Town Houses
  // (using strictly axis-aligned createHippedSlateRoofGeometry — zero 45° diamond overhangs!)
  const houseBlocks: Array<{
    w: number;
    h: number;
    d: number;
    x: number;
    z: number;
    roofH: number;
  }> = [
    // North Cloître Notre-Dame row (X = -63.0)
    { w: 14, h: 12.5, d: 28, x: -63, z: 88, roofH: 4.8 },
    { w: 14, h: 13.8, d: 30, x: -63, z: 56, roofH: 5.2 },
    { w: 14, h: 12.0, d: 28, x: -63, z: 24, roofH: 4.6 },
    { w: 14, h: 13.2, d: 28, x: -63, z: -8, roofH: 5.0 },
    { w: 14, h: 11.8, d: 28, x: -63, z: -40, roofH: 4.5 },
    // South Cloître Notre-Dame row (X = +63.0)
    { w: 14, h: 13.0, d: 28, x: 63, z: 88, roofH: 4.9 },
    { w: 14, h: 12.2, d: 30, x: 63, z: 56, roofH: 4.6 },
    { w: 14, h: 14.0, d: 28, x: 63, z: 24, roofH: 5.3 },
    { w: 14, h: 12.6, d: 28, x: 63, z: -8, roofH: 4.8 },
    { w: 14, h: 11.6, d: 28, x: 63, z: -40, roofH: 4.4 },
    // West Parvis boundary houses facing the Royal Portal (Z = +124.0)
    { w: 32, h: 13.4, d: 14, x: -34, z: 124, roofH: 5.0 },
    { w: 30, h: 14.2, d: 14, x: 0, z: 124, roofH: 5.2 },
    { w: 32, h: 12.8, d: 14, x: 34, z: 124, roofH: 4.8 },
  ];

  for (const hb of houseBlocks) {
    addBox(
      group,
      hb.w,
      hb.h,
      hb.d,
      hb.x,
      hb.h * 0.5,
      hb.z,
      mats.cloitreHouseFacadeMat,
      true,
      true,
      true
    );
    // Stone cornice band & base plinth
    addBox(
      group,
      hb.w + 0.35,
      0.55,
      hb.d + 0.35,
      hb.x,
      0.275,
      hb.z,
      mats.beauceStoneMat
    );
    addBox(
      group,
      hb.w + 0.5,
      0.45,
      hb.d + 0.5,
      hb.x,
      hb.h + 0.2,
      hb.z,
      mats.beauceStoneMat
    );
    // True axis-aligned hipped slate roof flush with the rectangular cornice
    const roofGeo = createHippedSlateRoofGeometry(hb.w + 0.4, hb.d + 0.4, hb.roofH);
    const roofMesh = new THREE.Mesh(roofGeo, mats.houseSlateRoofMat);
    roofMesh.position.set(hb.x, hb.h + 0.42, hb.z);
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    group.add(roofMesh);
  }

  // Eastern Bishop's Palace Garden Terrace Balustrade (Z = -76.5)
  addBox(group, 114.0, 2.2, 1.4, 0, 1.1, -76.5, mats.beauceStoneMat);

  // 3. Wrought-Iron Street Lanterns around the Parvis & Transept Porches
  const lampCoords: Array<[number, number]> = [
    [-18.0, 82.0],
    [18.0, 82.0],
    [-22.0, 104.0],
    [22.0, 104.0],
    [-46.0, 14.0],
    [-46.0, -12.0],
    [46.0, 14.0],
    [46.0, -12.0],
  ];

  for (const [lx, lz] of lampCoords) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.18, 4.4, 10),
      mats.wroughtIronMat
    );
    post.position.set(lx, 2.2, lz);
    post.castShadow = true;
    group.add(post);

    const bulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.18, 0.58, 8),
      mats.candleGlowMat
    );
    bulb.position.set(lx, 4.55, lz);
    group.add(bulb);

    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.36, 0.34, 8),
      mats.wroughtIronMat
    );
    cap.position.set(lx, 4.98, lz);
    group.add(cap);

    const pt = new THREE.PointLight(0xffcb7c, 0, 32, 1.4);
    pt.position.set(lx, 4.6, lz);
    group.add(pt);
    lampLights.push(pt);
  }

  return {
    group,
    lampLights,
    dispose: () => {
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
    },
  };
}
