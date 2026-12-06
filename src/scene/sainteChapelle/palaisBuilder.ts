import * as THREE from 'three';
import { createVolumetricSculptureMesh, Sculpture3DCache } from '../sculpted3D';
import type { SainteChapelleMaterialLibrary } from './textures';

export interface PalaisCourtyardObjects {
  group: THREE.Group;
  lampLights: THREE.PointLight[];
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
 * Watertight axis-aligned Parisian hipped slate roof (tetto a padiglione)
 * strictly flush with the rectangular cornice below (zero 45° diamond overhangs).
 */
export function createHippedSlateRoofGeometry(
  w: number,
  d: number,
  h: number
): THREE.BufferGeometry {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const ridgeX = w > d ? (w - d) * 0.42 : 0;
  const ridgeZ = d > w ? (d - w) * 0.42 : 0;

  const fl: [number, number, number] = [-hw, 0, hd];
  const fr: [number, number, number] = [hw, 0, hd];
  const br: [number, number, number] = [hw, 0, -hd];
  const bl: [number, number, number] = [-hw, 0, -hd];
  const r0: [number, number, number] = [-ridgeX, h, ridgeZ];
  const r1: [number, number, number] = [ridgeX, h, -ridgeZ];

  const positions: number[] = [];
  const uvs: number[] = [];

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    uScale: number,
    vScale: number
  ) => {
    positions.push(...a, ...b, ...c);
    uvs.push(0, 0, uScale, 0, uScale * 0.5, vScale);
  };

  const pushQuad = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    dPt: [number, number, number],
    uScale: number,
    vScale: number
  ) => {
    positions.push(...a, ...b, ...c, ...a, ...c, ...dPt);
    uvs.push(0, 0, uScale, 0, uScale, vScale, 0, 0, uScale, vScale, 0, vScale);
  };

  if (ridgeX > 0.01) {
    pushQuad(fl, fr, r1, r0, w * 0.08, 1);
    pushQuad(br, bl, r0, r1, w * 0.08, 1);
    pushTri(fr, br, r1, d * 0.08, 1);
    pushTri(bl, fl, r0, d * 0.08, 1);
  } else if (ridgeZ > 0.01) {
    pushQuad(fr, br, r1, r0, d * 0.08, 1);
    pushQuad(bl, fl, r0, r1, d * 0.08, 1);
    pushTri(fl, fr, r0, w * 0.08, 1);
    pushTri(br, bl, r1, w * 0.08, 1);
  } else {
    pushTri(fl, fr, r0, w * 0.08, 1);
    pushTri(fr, br, r0, d * 0.08, 1);
    pushTri(br, bl, r0, w * 0.08, 1);
    pushTri(bl, fl, r0, d * 0.08, 1);
  }

  // Seal soffit underside
  pushQuad(bl, br, fr, fl, 1, 1);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function addPalaisWing(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  z: number,
  mats: SainteChapelleMaterialLibrary
) {
  const wing = new THREE.Group();
  wing.position.set(x, 0, z);
  parent.add(wing);

  addBox(wing, w, h, d, 0, h * 0.5, 0, mats.palaisFacadeMat, true, true);
  // Moulded limestone cornice
  addBox(wing, w + 0.65, 0.55, d + 0.65, 0, h + 0.22, 0, mats.lutetianStoneMat, true, true);

  // Steep Parisian slate hipped roof cleanly seated on top of cornice
  const roofH = Math.min(w, d) * 0.42;
  const roof = new THREE.Mesh(
    createHippedSlateRoofGeometry(w + 0.45, d + 0.45, roofH),
    mats.slateRoofMat
  );
  roof.position.set(0, h + 0.46, 0);
  roof.castShadow = true;
  roof.receiveShadow = true;
  wing.add(roof);
}

function addParisianLamp(
  parent: THREE.Object3D,
  x: number,
  z: number,
  mats: SainteChapelleMaterialLibrary,
  lampLights: THREE.PointLight[]
) {
  const post = new THREE.Group();
  post.position.set(x, 0, z);
  parent.add(post);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.9, 8), mats.wroughtIronMat);
  base.position.y = 0.45;
  post.add(base);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 3.3, 8), mats.wroughtIronMat);
  shaft.position.y = 2.55;
  post.add(shaft);

  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.55, 6), mats.candleGlowMat);
  lantern.position.y = 4.45;
  post.add(lantern);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.32, 6), mats.wroughtIronMat);
  cap.position.y = 4.86;
  post.add(cap);

  const pt = new THREE.PointLight(0xffcb80, 0, 26, 1.35);
  pt.position.set(x, 4.5, z);
  parent.add(pt);
  lampLights.push(pt);
}

export function buildPalaisCourtyard(
  mats: SainteChapelleMaterialLibrary
): PalaisCourtyardObjects {
  const group = new THREE.Group();
  const lampLights: THREE.PointLight[] = [];
  const sculptureCache = new Sculpture3DCache();

  // 1. Cobblestone Cour du Mai & Cour de la Sainte-Chapelle paving
  const paving = new THREE.Mesh(new THREE.PlaneGeometry(118, 128), mats.courtyardPavingMat);
  paving.rotation.x = -Math.PI / 2;
  paving.position.set(0, 0.0, 14);
  paving.receiveShadow = true;
  group.add(paving);

  // Outer Seine Island slate apron
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), mats.darkLeadMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(0, -0.06, 14);
  apron.receiveShadow = true;
  group.add(apron);

  // 2. Surrounding Classical Parisian Palais de la Cité Courtyard Wings
  // North Wing (Cour de la Sainte-Chapelle North border)
  addPalaisWing(group, 13.5, 17.5, 86.0, -27.2, 13.0, mats);
  // South Wing (Palais de Justice South wing)
  addPalaisWing(group, 13.5, 17.5, 86.0, 27.2, 13.0, mats);
  // East Wing behind the Apse (Galerie Mercière / Palais de la Cité East wing)
  addPalaisWing(group, 68.0, 18.2, 14.0, 0, -29.8, mats);

  // West Courtyard Entrance Pavilions flanking open Cour du Mai wrought-iron Grille (Z = +57.5)
  addPalaisWing(group, 17.5, 16.0, 9.5, -18.5, 57.5, mats);
  addPalaisWing(group, 17.5, 16.0, 9.5, 18.5, 57.5, mats);

  // Iconic gilded-spear wrought-iron Cour du Mai grille piers at Z = +54.5
  [-9.8, -4.6, 4.6, 9.8].forEach((gx) => {
    addBox(group, 1.15, 5.4, 1.15, gx, 2.7, 54.5, mats.lutetianStoneMat, true, true);
    const urn = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), mats.gildedGoldMat);
    urn.position.set(gx, 5.65, 54.5);
    group.add(urn);
  });
  [-7.2, 7.2].forEach((fx) => {
    for (let r = -2.1; r <= 2.1; r += 0.35) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.2, 6), mats.wroughtIronMat);
      bar.position.set(fx + r, 2.1, 54.5);
      group.add(bar);
      const spear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), mats.gildedGoldMat);
      spear.position.set(fx + r, 4.3, 54.5);
      group.add(spear);
    }
  });

  // 3. Honor Statue of Saint Louis IX (holding the Sainte-Chapelle model) on Limestone Plinth
  const plinth = new THREE.Group();
  plinth.position.set(9.5, 0, 31.0);
  group.add(plinth);
  addBox(plinth, 2.6, 0.45, 2.6, 0, 0.225, 0, mats.lutetianStoneMat, true, true);
  addBox(plinth, 1.8, 1.65, 1.8, 0, 1.275, 0, mats.lutetianStoneMat, true, true);
  addBox(plinth, 2.1, 0.25, 2.1, 0, 2.2, 0, mats.lutetianStoneMat, true, true);

  const louisStatue = createVolumetricSculptureMesh(
    mats.saintLouisStatueMat,
    {
      width: 1.48,
      height: 3.1,
      depth: 0.76,
      cols: 42,
      rows: 80,
      frontRatio: 0.56,
      reliefStrength: 0.24,
      draperyBack: true,
    },
    sculptureCache
  );
  louisStatue.position.set(0, 2.32, 0);
  louisStatue.rotation.y = -0.35;
  plinth.add(louisStatue);

  // 4. Ornate Parisian Courtyard Lamps along the approach to West Parvis
  const lampCoords: Array<[number, number]> = [
    [-12.5, 45.0],
    [12.5, 45.0],
    [-12.5, 28.0],
    [12.5, 28.0],
    [-12.5, 10.0],
    [12.5, 10.0],
  ];
  lampCoords.forEach(([lx, lz]) => addParisianLamp(group, lx, lz, mats, lampLights));

  return {
    group,
    lampLights,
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
