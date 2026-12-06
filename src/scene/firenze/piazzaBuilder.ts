import * as THREE from 'three';
import { createVolumetricSculptureMesh, Sculpture3DCache } from '../sculpted3D';
import type { FirenzeMaterialLibrary } from './textures';

export interface FirenzePiazzaObjects {
  group: THREE.Group;
  lampLights: THREE.PointLight[];
  interiorLights: THREE.PointLight[];
  dispose: () => void;
}

const COS_PI_8 = Math.cos(Math.PI / 8);
const TAN_PI_8 = Math.tan(Math.PI / 8);

export const CAMPANILE_CENTER_X = 29.5;
export const CAMPANILE_CENTER_Z = 39.0;
export const BAPTISTERY_CENTER_X = 0.0;
export const BAPTISTERY_CENTER_Z = 92.0;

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
 * Creates a watertight axis-aligned Florentine hipped terracotta roof (tetto a padiglione)
 * sized cleanly to width × depth × height with zero diagonal scale/rotation skew.
 */
function createHippedRoofGeometry(w: number, d: number, h: number): THREE.BufferGeometry {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const ridgeX = w > d ? (w - d) * 0.42 : 0;
  const ridgeZ = d > w ? (d - w) * 0.42 : 0;

  // Base rectangle corners + top ridge endpoints + flat bottom underside seal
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
    // East-West ridge (w > d)
    pushQuad(fl, fr, r1, r0, w * 0.08, 1);
    pushQuad(br, bl, r0, r1, w * 0.08, 1);
    pushTri(fr, br, r1, d * 0.08, 1);
    pushTri(bl, fl, r0, d * 0.08, 1);
  } else if (ridgeZ > 0.01) {
    // North-South ridge (d > w) — note r0 is +Z, r1 is -Z
    pushQuad(fr, br, r1, r0, d * 0.08, 1);
    pushQuad(bl, fl, r0, r1, d * 0.08, 1);
    pushTri(fl, fr, r0, w * 0.08, 1);
    pushTri(br, bl, r1, w * 0.08, 1);
  } else {
    // Square pyramidal hipped roof
    pushTri(fl, fr, r0, w * 0.08, 1);
    pushTri(fr, br, r0, d * 0.08, 1);
    pushTri(br, bl, r0, w * 0.08, 1);
    pushTri(bl, fl, r0, d * 0.08, 1);
  }

  // Seal bottom eave soffit
  pushQuad(bl, br, fr, fl, 1, 1);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the 84.7 m Campanile di Giotto (Giotto, Andrea Pisano, Francesco Talenti):
 * - 5 polychrome marble stories with Andrea Pisano & Luca della Robbia relief bands
 * - 16 true 3D Volumetric Prophet & Sibyl marble statues in the second-story niches
 * - Bifora & grand Trifora belfry windows with dark interior recess & bronze bell
 * - Overhanging machicolated cornice (beccatelli) + sealed terracotta hipped roof cap
 */
function buildCampanileDiGiotto(
  mats: FirenzeMaterialLibrary,
  sculptureCache: Sculpture3DCache
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(CAMPANILE_CENTER_X, 0, CAMPANILE_CENTER_Z);

  const towerW = 14.4;
  const halfW = towerW * 0.5;

  // Stepped marble plinth (Y = 0 .. 1.1 m)
  addBox(g, towerW + 1.4, 0.55, towerW + 1.4, 0, 0.275, 0, mats.carraraMarbleMat, false, true);
  addBox(g, towerW + 0.7, 0.55, towerW + 0.7, 0, 0.825, 0, mats.carraraMarbleMat, true, true);

  // Story 1: Polychrome marble base + Andrea Pisano & Luca della Robbia hexagonal/lozenge reliefs (Y = 1.1 .. 16.5 m)
  addBox(g, towerW, 15.4, towerW, 0, 1.1 + 7.7, 0, mats.marbleWallMat, true);
  for (let f = 0; f < 4; f++) {
    const fh = new THREE.Group();
    fh.rotation.y = f * (Math.PI / 2);
    g.add(fh);
    const reliefBand = new THREE.Mesh(new THREE.PlaneGeometry(towerW - 1.4, 5.2), mats.campanileReliefsMat);
    reliefBand.position.set(0, 8.6, halfW + 0.08);
    fh.add(reliefBand);
  }

  // Molded cornice belt at Y = 16.5 m
  addBox(g, towerW + 0.85, 0.75, towerW + 0.85, 0, 16.5, 0, mats.carraraMarbleMat, true);

  // Story 2: Prophet & Sibyl Niche Story (Y = 16.85 .. 29.2 m) with 16 TRUE 3D Volumetric Statues in bright Carrara Niches!
  addBox(g, towerW - 0.15, 12.4, towerW - 0.15, 0, 23.05, 0, mats.marbleWallMat, true);
  for (let f = 0; f < 4; f++) {
    const fh = new THREE.Group();
    fh.rotation.y = f * (Math.PI / 2);
    g.add(fh);

    // 4 sculpted white Carrara marble niches + true 3D statues per tower face (ZERO black boxes!)
    for (let n = 0; n < 4; n++) {
      const nx = -4.5 + n * 3.0;
      // Warm light pietra serena niche recess + Carrara flanking colonnettes, sill & pointed gable
      addBox(fh, 1.48, 3.85, 0.16, nx, 22.5, halfW + 0.02, mats.pietraSerenaMat, false);
      addBox(fh, 1.72, 0.45, 0.48, nx, 20.36, halfW + 0.14, mats.carraraMarbleMat, true);
      [-0.78, 0.78].forEach((ox) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 3.9, 8), mats.carraraMarbleMat);
        col.position.set(nx + ox, 22.5, halfW + 0.18);
        fh.add(col);
      });
      // Pointed Carrara marble triangular gable (ghimberga) crowning each statue niche
      const gShape = new THREE.Shape();
      gShape.moveTo(-0.88, 0);
      gShape.lineTo(0.88, 0);
      gShape.lineTo(0, 1.15);
      gShape.closePath();
      const nicheGable = new THREE.Mesh(
        new THREE.ExtrudeGeometry(gShape, { depth: 0.24, bevelEnabled: false }),
        mats.carraraMarbleMat
      );
      nicheGable.position.set(nx, 24.42, halfW + 0.06);
      fh.add(nicheGable);

      const statMat =
        n % 3 === 0
          ? mats.statueProphetMat
          : n % 3 === 1
            ? mats.statueSanZanobiMat
            : mats.statueMadonnaMat;
      const stat = createVolumetricSculptureMesh(
        statMat,
        {
          width: 1.24,
          height: 3.12,
          depth: 0.48,
          cols: 38,
          rows: 72,
          frontRatio: 0.56,
          reliefStrength: 0.24,
          draperyBack: true,
        },
        sculptureCache
      );
      stat.position.set(nx, 20.58, halfW + 0.22);
      fh.add(stat);
    }
  }
  addBox(g, towerW + 0.9, 0.75, towerW + 0.9, 0, 29.4, 0, mats.carraraMarbleMat, true);

  // Stories 3 & 4: Twin Gothic Bifora Window Stories (Y = 29.75 .. 54.8 m)
  addBox(g, towerW - 0.25, 25.0, towerW - 0.25, 0, 42.25, 0, mats.marbleWallMat, true);
  for (let f = 0; f < 4; f++) {
    const fh = new THREE.Group();
    fh.rotation.y = f * (Math.PI / 2);
    g.add(fh);
    const upperPanel = new THREE.Mesh(new THREE.PlaneGeometry(towerW - 1.4, 24.4), mats.campanileUpperMat);
    upperPanel.position.set(0, 42.25, halfW - 0.05);
    fh.add(upperPanel);
  }
  addBox(g, towerW + 1.0, 0.85, towerW + 1.0, 0, 54.9, 0, mats.carraraMarbleMat, true);

  // Story 5: True Open 3D Gothic Trifora Belfry Chamber (Y = 55.3 .. 77.4 m) + Stone Mullions & Hanging Campanone Bell
  addBox(g, towerW - 0.4, 0.75, towerW - 0.4, 0, 55.45, 0, mats.carraraMarbleMat, true);
  addBox(g, towerW - 0.4, 0.85, towerW - 0.4, 0, 77.0, 0, mats.carraraMarbleMat, true);
  // Darkened stone belfry chamber floor & soffit to heighten open chamber silhouette contrast
  addBox(g, towerW - 2.6, 0.14, towerW - 2.6, 0, 55.88, 0, mats.darkVoidMat, false, false);
  addBox(g, towerW - 2.6, 0.14, towerW - 2.6, 0, 76.5, 0, mats.darkVoidMat, false, false);

  const bellGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.01, 2.25),
      new THREE.Vector2(0.78, 2.05),
      new THREE.Vector2(0.95, 1.3),
      new THREE.Vector2(1.18, 0.52),
      new THREE.Vector2(1.62, 0),
    ],
    18
  );

  // Heavy bronze belfry yoke beam & monumental Campanone bell suspended cleanly in center of open belfry chamber!
  addBox(g, towerW - 2.8, 0.52, 0.58, 0, 71.2, 0, mats.antiqueBronzeMat, true);
  const campanoneBell = new THREE.Mesh(bellGeo, mats.antiqueBronzeMat);
  campanoneBell.position.set(0, 68.4, 0);
  campanoneBell.castShadow = true;
  g.add(campanoneBell);
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mats.gildedBronzeMat);
  clapper.position.set(0, 68.25, 0);
  g.add(clapper);

  for (let f = 0; f < 4; f++) {
    const fh = new THREE.Group();
    fh.rotation.y = f * (Math.PI / 2);
    g.add(fh);

    // Corner masonry flank piers leaving wide 7.4 m central Trifora opening
    [-5.3, 5.3].forEach((px) => {
      addBox(fh, 3.45, 22.1, 1.55, px, 66.35, halfW - 0.82, mats.marbleWallMat, true);
    });
    // Lower spandrel sill apron (Y = 55.3 .. 59.5) & upper spandrel head (Y = 72.4 .. 77.4)
    addBox(fh, 7.3, 4.2, 1.45, 0, 57.4, halfW - 0.82, mats.marbleWallMat, true);
    addBox(fh, 7.3, 4.9, 1.45, 0, 74.9, halfW - 0.82, mats.marbleWallMat, true);

    // Molded Carrara Trifora sill & twin slender octagonal mullions dividing the open window into 3 lancet lights
    addBox(fh, 7.8, 0.42, 1.72, 0, 59.55, halfW - 0.72, mats.carraraMarbleMat, true);
    [-1.42, 1.42].forEach((mx) => {
      const mullion = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.19, 12.6, 8),
        mats.carraraMarbleMat
      );
      mullion.position.set(mx, 65.9, halfW - 0.35);
      mullion.castShadow = true;
      fh.add(mullion);
    });

    // Pointed Carrara marble arch ring framing the top of the open Trifora window
    const triforaArch = new THREE.Mesh(
      new THREE.TorusGeometry(3.65, 0.28, 8, 24, Math.PI),
      mats.carraraMarbleMat
    );
    triforaArch.scale.set(1, 1.15, 1);
    triforaArch.position.set(0, 69.0, halfW - 0.14);
    fh.add(triforaArch);

    // 3D projecting Carrara triangular gable crowning the open Trifora
    const tGableShape = new THREE.Shape();
    tGableShape.moveTo(-3.9, 0);
    tGableShape.lineTo(3.9, 0);
    tGableShape.lineTo(0, 3.2);
    tGableShape.closePath();
    const tGable = new THREE.Mesh(
      new THREE.ExtrudeGeometry(tGableShape, { depth: 0.36, bevelEnabled: false }),
      mats.carraraMarbleMat
    );
    tGable.position.set(0, 72.8, halfW - 0.12);
    fh.add(tGable);
  }

  // 4 Polygonal Corner Buttress Shafts running cleanly up the full height of the tower (3D relief!)
  [
    [-halfW, -halfW],
    [halfW, -halfW],
    [-halfW, halfW],
    [halfW, halfW],
  ].forEach(([cx, cz]) => {
    const buttress = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.92, 76.8, 8),
      mats.carraraMarbleMat
    );
    buttress.position.set(cx, 39.2, cz);
    buttress.castShadow = true;
    g.add(buttress);
  });

  // Overhanging Machicolated Cornice Gallery (Beccatelli, Y = 77.4 .. 81.4 m)
  addBox(g, towerW + 2.4, 1.35, towerW + 2.4, 0, 78.1, 0, mats.carraraMarbleMat, true);
  for (let f = 0; f < 4; f++) {
    const fh = new THREE.Group();
    fh.rotation.y = f * (Math.PI / 2);
    g.add(fh);
    const beccatelliStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(towerW + 2.1, 2.35),
      mats.campanileCorniceMat
    );
    beccatelliStrip.position.set(0, 78.3, halfW + 1.24);
    fh.add(beccatelliStrip);

    // 3D Carved Stone Corbel Brackets beneath overhanging balcony
    for (let k = -5; k <= 5; k++) {
      addBox(fh, 0.38, 1.35, 0.95, k * 1.32, 77.15, halfW + 0.55, mats.pietraSerenaMat, false);
    }
  }

  // Crown Terrace Deck & Carved White Marble Parapet Balustrade (Y = 78.8 .. 81.8 m)
  addBox(g, towerW + 2.9, 0.75, towerW + 2.9, 0, 79.85, 0, mats.carraraMarbleMat, true);
  for (let f = 0; f < 4; f++) {
    const fh = new THREE.Group();
    fh.rotation.y = f * (Math.PI / 2);
    g.add(fh);
    addBox(fh, towerW + 2.75, 1.45, 0.38, 0, 80.95, halfW + 1.24, mats.bandinelliChoirMat, true);
  }

  // Sealed 4-Sided Pyramidal Terracotta Roof Cap (Y = 81.2 .. 84.8 m — 100% solid from aerial camera!)
  const roofCap = new THREE.Mesh(
    createHippedRoofGeometry(towerW + 0.9, towerW + 0.9, 3.6),
    mats.terracottaRoofMat
  );
  roofCap.position.y = 81.2;
  roofCap.castShadow = true;
  roofCap.receiveShadow = true;
  g.add(roofCap);

  // Top bronze weathervane cross at 84.7 m
  addBox(g, 0.14, 1.8, 0.14, 0, 85.1, 0, mats.gildedBronzeMat, false);
  addBox(g, 0.95, 0.12, 0.12, 0, 85.45, 0, mats.gildedBronzeMat, false);

  return g;
}

/**
 * Builds the 1:1 Octagonal Battistero di San Giovanni (Florence Baptistery):
 * - 3-tier Romanesque Carrara white & Prato green marble exterior
 * - Lorenzo Ghiberti's Golden Porta del Paradiso facing East straight at the Cathedral doors
 * - Walkable open North & South portals into interior with Coppo di Marcovaldo Golden Mosaic Dome
 * - Completely sealed octagonal white Carrara marble pyramidal roof + Lanternina + Golden Orb
 */
function buildBattisteroSanGiovanni(
  mats: FirenzeMaterialLibrary,
  interiorLights: THREE.PointLight[],
  sculptureCache: Sculpture3DCache
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(BAPTISTERY_CENTER_X, 0, BAPTISTERY_CENTER_Z);

  const apothemOut = 15.6;
  const apothemIn = 13.8;
  const sideW_Out = 2 * apothemOut * TAN_PI_8;
  const sideW_In = 2 * apothemIn * TAN_PI_8;
  const wallH = 21.8;

  // Stepped marble stylobate & interior Cosmatesque marble floor
  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(16.9, 17.3, 0.64, 8), mats.carraraMarbleMat);
  baseDisc.rotation.y = Math.PI / 8;
  baseDisc.position.y = 0.32;
  baseDisc.receiveShadow = true;
  g.add(baseDisc);

  const intFloor = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 14.5, 0.68, 8), mats.marbleFloorMat);
  intFloor.rotation.y = Math.PI / 8;
  intFloor.position.y = 0.34;
  intFloor.receiveShadow = true;
  g.add(intFloor);

  // Central Octagonal Marble Baptismal Font inside the Baptistery
  const font = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.55, 1.25, 8), mats.carraraMarbleMat);
  font.rotation.y = Math.PI / 8;
  font.position.y = 1.28;
  g.add(font);
  const fontRim = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.24, 8, 8), mats.verdePratoMat);
  fontRim.rotation.order = 'YXZ';
  fontRim.rotation.y = Math.PI / 8;
  fontRim.rotation.x = Math.PI / 2;
  fontRim.position.y = 1.92;
  g.add(fontRim);

  // 8 Romanesque Octagonal Marble Faces:
  // Face 4 (-Z) = East face pointing straight at Santa Maria del Fiore -> Ghiberti's Porta del Paradiso!
  // Faces 2 (+X, South) & 6 (-X, North) -> Open entrance portals so visitors can explore inside!
  // Face 0 (+Z, West interior) -> Scarsella Altar & Byzantine Frescoed Apse Chapel!
  for (let s = 0; s < 8; s++) {
    const faceHolder = new THREE.Group();
    faceHolder.rotation.y = s * (Math.PI / 4);
    g.add(faceHolder);

    const isEastParadiso = s === 4;
    const isWestScarsella = s === 0;
    const isWalkablePortal = s === 2 || s === 6;

    if (isWalkablePortal) {
      // Lower portal jamb walls framing open 3.4 m entrance doorway (|x| <= 1.7, y <= 5.8)
      [-4.2, 4.2].forEach((px) => {
        addBox(faceHolder, 5.1, 5.8, 1.85, px, 2.9, (apothemIn + apothemOut) * 0.5, mats.baptisteryWallMat, true);
      });
      // Sculpted Carrara marble portal jambs, Classical lintel pediment & swung-open bronze door leaves
      [-1.82, 1.82].forEach((jx) => {
        addBox(faceHolder, 0.42, 5.7, 2.05, jx, 2.85, (apothemIn + apothemOut) * 0.5, mats.carraraMarbleMat, true);
        const dir = jx < 0 ? 1 : -1;
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.52, 5.35, 0.14), mats.bronzeDoorMat);
        leaf.position.set(jx + dir * 0.36, 2.78, apothemIn + 0.18);
        leaf.rotation.y = dir * 1.32;
        faceHolder.add(leaf);
      });
      addBox(faceHolder, 4.35, 0.48, 2.15, 0, 5.9, (apothemIn + apothemOut) * 0.5 + 0.1, mats.carraraMarbleMat, true);
      const pedShape = new THREE.Shape();
      pedShape.moveTo(-2.25, 0);
      pedShape.lineTo(2.25, 0);
      pedShape.lineTo(0, 1.15);
      pedShape.closePath();
      const pedMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(pedShape, { depth: 0.45, bevelEnabled: false }),
        mats.carraraMarbleMat
      );
      pedMesh.position.set(0, 6.14, apothemOut - 0.15);
      faceHolder.add(pedMesh);

      // Upper wall above portal
      addBox(
        faceHolder,
        sideW_Out + 0.35,
        wallH - 5.8,
        1.85,
        0,
        5.8 + (wallH - 5.8) * 0.5,
        (apothemIn + apothemOut) * 0.5,
        mats.baptisteryWallMat,
        true
      );
    } else {
      addBox(
        faceHolder,
        sideW_Out + 0.35,
        wallH,
        1.85,
        0,
        wallH * 0.5,
        (apothemIn + apothemOut) * 0.5,
        mats.baptisteryWallMat,
        true
      );
    }

    // Interior Lower Romanesque Marble Wall & Columned Pilasters (Y = 0.65 .. 12.8 m)
    if (!isWalkablePortal) {
      addBox(faceHolder, sideW_In + 0.3, 12.2, 0.25, 0, 6.75, apothemIn + 0.12, mats.marbleWallMat, false);
      [-sideW_In * 0.34, 0, sideW_In * 0.34].forEach((cx) => {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.29, 10.6, 10), mats.carraraMarbleMat);
        pil.position.set(cx, 6.4, apothemIn - 0.12);
        faceHolder.add(pil);
      });
    }

    // Interior Upper Matroneo Triforium Gallery (Y = 12.8 .. 17.5 m) & Golden Byzantine Mosaic Drum Frieze (Y = 17.5 .. 21.6 m)
    const matroneo = new THREE.Mesh(new THREE.PlaneGeometry(sideW_In + 0.2, 4.4), mats.baptisteryIntWallMat);
    matroneo.rotation.y = Math.PI;
    matroneo.position.set(0, 15.1, apothemIn - 0.04);
    faceHolder.add(matroneo);
    addBox(faceHolder, sideW_In + 0.35, 0.36, 0.38, 0, 12.85, apothemIn - 0.08, mats.carraraMarbleMat, false);
    addBox(faceHolder, sideW_In + 0.35, 0.34, 0.38, 0, 17.45, apothemIn - 0.08, mats.carraraMarbleMat, false);

    const mosaicBand = new THREE.Mesh(new THREE.PlaneGeometry(sideW_In + 0.2, 4.0), mats.chapelFrescoMatC);
    mosaicBand.rotation.y = Math.PI;
    mosaicBand.position.set(0, 19.6, apothemIn - 0.04);
    faceHolder.add(mosaicBand);

    // West Interior Scarsella Chapel & Furnished Altar (s === 0)
    if (isWestScarsella) {
      addBox(faceHolder, 5.4, 9.8, 0.26, 0, 5.5, apothemIn - 0.08, mats.carraraMarbleMat, false);
      const scarsellaFresco = new THREE.Mesh(
        new THREE.PlaneGeometry(4.6, 6.2),
        mats.chapelFrescoMatA
      );
      scarsellaFresco.rotation.y = Math.PI;
      scarsellaFresco.position.set(0, 6.2, apothemIn - 0.24);
      faceHolder.add(scarsellaFresco);
      const scarsellaLunette = new THREE.Mesh(
        new THREE.CircleGeometry(2.3, 20, 0, Math.PI),
        mats.chapelFrescoMatC
      );
      scarsellaLunette.rotation.y = Math.PI;
      scarsellaLunette.position.set(0, 9.45, apothemIn - 0.24);
      faceHolder.add(scarsellaLunette);

      // Baptistery Altar Table, Paliotto, Cross & Candlesticks
      addBox(faceHolder, 3.6, 0.2, 1.8, 0, 0.78, apothemIn - 0.75, mats.rossoMaremmaMat, false);
      addBox(faceHolder, 2.9, 1.1, 1.05, 0, 1.43, apothemIn - 0.75, mats.carraraMarbleMat, true);
      const bPaliotto = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.78), mats.highAltarPanelMat);
      bPaliotto.rotation.y = Math.PI;
      bPaliotto.position.set(0, 1.43, apothemIn - 1.3);
      faceHolder.add(bPaliotto);
      addBox(faceHolder, 0.06, 0.72, 0.05, 0, 2.38, apothemIn - 0.55, mats.gildedBronzeMat, false);
      addBox(faceHolder, 0.36, 0.06, 0.05, 0, 2.52, apothemIn - 0.55, mats.gildedBronzeMat, false);
      [-0.78, 0.78].forEach((cx) => {
        addBox(faceHolder, 0.14, 0.48, 0.14, cx, 2.22, apothemIn - 0.55, mats.gildedBronzeMat, false);
        const bFlame = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), mats.candleGlowMat);
        bFlame.scale.set(0.7, 1.4, 0.7);
        bFlame.position.set(cx, 2.72, apothemIn - 0.55);
        faceHolder.add(bFlame);
      });
    }

    // Lorenzo Ghiberti's Gleaming Golden Porta del Paradiso on the East face (-Z) with carved colonnettes & Baptism triad!
    if (isEastParadiso) {
      addBox(faceHolder, 4.8, 6.4, 0.45, 0, 3.6, apothemOut + 0.1, mats.verdePratoMat, true);
      const paradiso = new THREE.Mesh(new THREE.PlaneGeometry(3.85, 5.45), mats.portaParadisoMat);
      paradiso.position.set(0, 3.45, apothemOut + 0.35);
      faceHolder.add(paradiso);

      [-2.32, 2.32].forEach((cx) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 5.9, 10), mats.carraraMarbleMat);
        col.position.set(cx, 3.6, apothemOut + 0.35);
        faceHolder.add(col);
      });
      addBox(faceHolder, 5.3, 0.45, 0.85, 0, 6.62, apothemOut + 0.32, mats.carraraMarbleMat, true);
      [
        [-1.08, mats.statueProphetMat, 0.92, 1.95],
        [0, mats.statueSanZanobiMat, 1.02, 2.15],
        [1.08, mats.statueMadonnaMat, 0.92, 1.9],
      ].forEach(([sx, sMat, sw, sh]) => {
        const fig = createVolumetricSculptureMesh(
          sMat as THREE.Material,
          {
            width: sw as number,
            height: sh as number,
            depth: 0.42,
            cols: 34,
            rows: 64,
            frontRatio: 0.55,
            reliefStrength: 0.24,
            draperyBack: true,
          },
          sculptureCache
        );
        fig.position.set(sx as number, 6.85, apothemOut + 0.35);
        faceHolder.add(fig);
      });
    }

    // 8 Solid Corner Verde di Prato Pilaster Columns sealing octagon vertices cleanly
    const cHolder = new THREE.Group();
    cHolder.rotation.y = (s + 0.5) * (Math.PI / 4);
    g.add(cHolder);
    addBox(
      cHolder,
      1.95,
      wallH + 0.5,
      2.35,
      0,
      wallH * 0.5,
      ((apothemIn + apothemOut) * 0.5) / COS_PI_8,
      mats.verdePratoMat,
      true
    );
  }

  // Warm Interior Baptistery Lights illuminating the golden Byzantine mosaic dome & Scarsella altar
  const baptDomeLight = new THREE.PointLight(0xffdf9e, 3.4, 34, 1.15);
  baptDomeLight.position.set(0, 14.5, 0);
  g.add(baptDomeLight);
  interiorLights.push(baptDomeLight);

  const baptAltarLight = new THREE.PointLight(0xffdfb0, 2.6, 22, 1.25);
  baptAltarLight.position.set(0, 4.2, 6.0);
  g.add(baptAltarLight);
  interiorLights.push(baptAltarLight);

  // Interior Coppo di Marcovaldo Golden Byzantine Mosaic Octagonal Dome (Y = 21.2 .. 28.5 m)
  const innerDome = new THREE.Mesh(
    new THREE.ConeGeometry(apothemIn / COS_PI_8 + 0.3, 7.6, 8, 1, true),
    mats.baptisteryMosaicMat
  );
  innerDome.rotation.y = Math.PI / 8;
  innerDome.position.y = 24.8;
  g.add(innerDome);

  // Exterior Completely Sealed White Carrara Marble Octagonal Pyramidal Roof (Y = 21.8 .. 29.5 m)
  const extRoof = new THREE.Mesh(
    new THREE.ConeGeometry(apothemOut / COS_PI_8 + 0.65, 7.8, 8),
    mats.carraraMarbleMat
  );
  extRoof.rotation.y = Math.PI / 8;
  extRoof.position.y = 25.6;
  extRoof.castShadow = true;
  extRoof.receiveShadow = true;
  g.add(extRoof);

  // Overhanging Baptistery White Marble Cornice Ring
  const roofCornice = new THREE.Mesh(
    new THREE.CylinderGeometry(apothemOut / COS_PI_8 + 0.9, apothemOut / COS_PI_8 + 0.5, 0.75, 8),
    mats.carraraMarbleMat
  );
  roofCornice.rotation.y = Math.PI / 8;
  roofCornice.position.y = wallH;
  g.add(roofCornice);

  // Crown Lanternina + Golden Orb & Cross (Y = 29.2 .. 33.4 m)
  const lantBody = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.25, 2.4, 8), mats.carraraMarbleMat);
  lantBody.rotation.y = Math.PI / 8;
  lantBody.position.y = 30.2;
  g.add(lantBody);
  const lantCone = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.85, 8), mats.carraraMarbleMat);
  lantCone.rotation.y = Math.PI / 8;
  lantCone.position.y = 32.3;
  g.add(lantCone);
  const lantOrb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), mats.gildedBronzeMat);
  lantOrb.position.y = 33.45;
  g.add(lantOrb);

  return g;
}

/**
 * Builds Piazza del Duomo & Piazza San Giovanni:
 * - Large Tuscan Pietra Forte flagged precinct
 * - Giotto's Campanile & Battistero di San Giovanni
 * - Loggia del Bigallo, Archbishop's Palace & Florentine Renaissance Palazzi
 * - Colonna di San Zanobi, Marzocco Heraldic Lions & 3D Wrought-Iron Street Lanterns
 */
export function buildPiazzaDelDuomo(mats: FirenzeMaterialLibrary): FirenzePiazzaObjects {
  const group = new THREE.Group();
  const lampLights: THREE.PointLight[] = [];
  const interiorLights: THREE.PointLight[] = [];
  const sculptureCache = new Sculpture3DCache();

  // 1. Piazza del Duomo & Piazza San Giovanni Pietra Forte Flagstone Pavement
  const piazzaGround = new THREE.Mesh(new THREE.PlaneGeometry(340, 380), mats.piazzaPavingMat);
  piazzaGround.rotation.x = -Math.PI / 2;
  piazzaGround.position.set(0, -0.02, -10);
  piazzaGround.receiveShadow = true;
  group.add(piazzaGround);

  // 2. Giotto's Campanile & Baptistery of San Giovanni
  group.add(buildCampanileDiGiotto(mats, sculptureCache));
  group.add(buildBattisteroSanGiovanni(mats, interiorLights, sculptureCache));

  // 3. Pair of True 3D Volumetric Marzocco Heraldic Lions flanking the Cathedral-Baptistery Piazza axis
  [-15.2, 15.2].forEach((lx, idx) => {
    addBox(group, 1.35, 1.25, 1.35, lx, 0.625, 64.5, mats.pietraSerenaMat, true);
    const marzocco = createVolumetricSculptureMesh(
      mats.marzoccoLionMat,
      {
        width: 1.05,
        height: 1.55,
        depth: 0.72,
        cols: 42,
        rows: 62,
        frontRatio: 0.56,
        reliefStrength: 0.25,
        draperyBack: false,
        mirrorBackTexture: true,
      },
      sculptureCache
    );
    marzocco.position.set(lx, 1.25, 64.5);
    marzocco.rotation.y = idx === 0 ? 0.35 : -0.35;
    group.add(marzocco);
  });

  // 4. Colonna di San Zanobi (Commemorative Cipollino Marble Column North of the Baptistery)
  const colZanobi = new THREE.Group();
  colZanobi.position.set(-18.5, 0, 74.5);
  group.add(colZanobi);
  addBox(colZanobi, 1.6, 0.9, 1.6, 0, 0.45, 0, mats.pietraSerenaMat, true);
  const zShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 6.4, 14), mats.verdePratoMat);
  zShaft.position.y = 4.1;
  zShaft.castShadow = true;
  colZanobi.add(zShaft);
  const zCap = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.32, 0.55, 12), mats.carraraMarbleMat);
  zCap.position.y = 7.45;
  colZanobi.add(zCap);
  addBox(colZanobi, 0.1, 0.9, 0.1, 0, 8.15, 0, mats.gildedBronzeMat, false);
  addBox(colZanobi, 0.52, 0.08, 0.08, 0, 8.32, 0, mats.gildedBronzeMat, false);

  // 5. Loggia del Bigallo & Corner Palazzo at South-West Piazza Edge
  const bigallo = new THREE.Group();
  bigallo.position.set(36.0, 0, 82.0);
  bigallo.rotation.y = -Math.PI / 2;
  group.add(bigallo);
  addBox(bigallo, 18.0, 14.5, 11.5, 0, 7.25, 0, mats.palazzoFacadeMat, true);
  const loggiaFace = new THREE.Mesh(new THREE.PlaneGeometry(17.6, 7.4), mats.bigalloLoggiaMat);
  loggiaFace.position.set(0, 3.7, 5.82);
  bigallo.add(loggiaFace);
  // Sealed hipped terracotta roof fitted strictly to Bigallo cornice (18.0 × 11.5 m)
  const bigRoof = new THREE.Mesh(
    createHippedRoofGeometry(18.8, 12.3, 3.4),
    mats.terracottaRoofMat
  );
  bigRoof.position.set(0, 14.5, 0);
  bigRoof.castShadow = true;
  bigRoof.receiveShadow = true;
  bigallo.add(bigRoof);

  // 6. Florentine Renaissance Palazzi Framing Piazza del Duomo & Piazza San Giovanni
  const palazzi: Array<{ x: number; z: number; w: number; h: number; d: number; ry: number; warm: boolean }> = [
    // West backdrop palazzi behind Baptistery (facing East toward Duomo)
    { x: -24, z: 130, w: 38, h: 17.5, d: 14, ry: Math.PI, warm: false },
    { x: 20, z: 130, w: 40, h: 18.5, d: 14, ry: Math.PI, warm: true },
    // North street palazzi flanking Piazza del Duomo
    { x: -48, z: 72, w: 14, h: 17.0, d: 46, ry: Math.PI / 2, warm: true },
    { x: -48, z: 18, w: 14, h: 16.5, d: 48, ry: Math.PI / 2, warm: false },
    { x: -48, z: -38, w: 14, h: 18.0, d: 52, ry: Math.PI / 2, warm: true },
    // South street palazzi behind Campanile & Cathedral South flank
    { x: 52, z: 22, w: 14, h: 17.5, d: 46, ry: -Math.PI / 2, warm: false },
    { x: 52, z: -34, w: 14, h: 18.0, d: 52, ry: -Math.PI / 2, warm: true },
    // East backdrop palazzi behind the East Tribune
    { x: -28, z: -120, w: 46, h: 17.0, d: 14, ry: 0, warm: true },
    { x: 26, z: -120, w: 46, h: 17.5, d: 14, ry: 0, warm: false },
  ];

  palazzi.forEach((p) => {
    const pMat = p.warm ? mats.palazzoWarmMat : mats.palazzoFacadeMat;
    addBox(group, p.w, p.h, p.d, p.x, p.h * 0.5, p.z, pMat, true, true);
    // Axis-aligned Florentine hipped terracotta roof seated flush atop palazzo walls
    const roof = new THREE.Mesh(
      createHippedRoofGeometry(p.w + 0.9, p.d + 0.9, 3.4),
      mats.terracottaRoofMat
    );
    roof.position.set(p.x, p.h, p.z);
    roof.castShadow = true;
    roof.receiveShadow = true;
    group.add(roof);
  });

  // 7. Procedural 3D Florentine Wrought-Iron Street Lanterns aligned along Piazza & palazzo sidewalks
  const lanternCoords: Array<[number, number]> = [
    [-22, 60],
    [22, 60],
    [-22, 84],
    [22, 84],
    [-38, 42],
    [43, 16],
    [-38, -12],
    [43, -28],
  ];
  const postGeo = new THREE.CylinderGeometry(0.08, 0.13, 4.6, 8);
  const cageGeo = new THREE.CylinderGeometry(0.28, 0.18, 0.62, 6);
  const capGeo = new THREE.ConeGeometry(0.34, 0.32, 6);

  lanternCoords.forEach(([lx, lz], idx) => {
    const post = new THREE.Mesh(postGeo, mats.antiqueBronzeMat);
    post.position.set(lx, 2.3, lz);
    post.castShadow = true;
    group.add(post);

    const glass = new THREE.Mesh(cageGeo, mats.lanternGlassGlowMat);
    glass.position.set(lx, 4.88, lz);
    group.add(glass);

    const cap = new THREE.Mesh(capGeo, mats.antiqueBronzeMat);
    cap.position.set(lx, 5.34, lz);
    group.add(cap);

    if (idx < 4) {
      const l = new THREE.PointLight(0xffb85c, 0.2, 26, 1.5);
      l.position.set(lx, 5.0, lz);
      group.add(l);
      lampLights.push(l);
    }
  });

  return {
    group,
    lampLights,
    interiorLights,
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
