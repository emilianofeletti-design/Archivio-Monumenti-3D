import * as THREE from 'three';

const MIN_Y = 1.65;
const MAX_Y = 92;
const WORLD_LIMIT_X = 95;
const WORLD_LIMIT_Z_MIN = -68;
const WORLD_LIMIT_Z_MAX = 115;

// Inner rotunda clear radius & outer rotunda wall radius
const R_INNER = 21.65;
const R_INNER_WALK = 20.2;
const R_OUTER_WALL = 28.4;

interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
}

interface CylinderCollider {
  x: number;
  z: number;
  r: number;
  minY: number;
  maxY: number;
}

const SOLID_BOXES: BoxCollider[] = [
  // Pronaos roof, entablature & triangular pediment sky solid (free walking underneath y < 14.0)
  { minX: -18.0, maxX: 18.0, minZ: 30.4, maxZ: 45.8, minY: 14.0, maxY: 25.8 },
  // Avancorpo second pediment & upper gable rising above Pronaos
  { minX: -17.8, maxX: 17.8, minZ: 21.8, maxZ: 31.2, minY: 31.2, maxY: 38.6 },
  // Pronaos travertine bollards row (paracarri) guarding front steps
  { minX: -18.6, maxX: 18.6, minZ: 49.0, maxZ: 50.0, minY: 0, maxY: 1.9 },
  // 12 Historic Roman Baroque Palazzi framing Piazza della Rotonda
  { minX: -50.4, maxX: -35.6, minZ: 40.6, maxZ: 67.4, minY: 0, maxY: 24.0 },
  { minX: -50.4, maxX: -35.6, minZ: 67.6, maxZ: 94.4, minY: 0, maxY: 25.5 },
  { minX: -53.4, maxX: -38.6, minZ: 3.6, maxZ: 32.4, minY: 0, maxY: 22.5 },
  { minX: -53.4, maxX: -38.6, minZ: -26.4, maxZ: 2.4, minY: 0, maxY: 23.5 },
  { minX: 35.6, maxX: 50.4, minZ: 40.6, maxZ: 67.4, minY: 0, maxY: 25.0 },
  { minX: 35.6, maxX: 50.4, minZ: 67.6, maxZ: 94.4, minY: 0, maxY: 23.5 },
  { minX: 38.6, maxX: 53.4, minZ: 3.6, maxZ: 32.4, minY: 0, maxY: 23.0 },
  { minX: 38.6, maxX: 53.4, minZ: -26.4, maxZ: 2.4, minY: 0, maxY: 24.0 },
  { minX: -35.4, maxX: -6.6, minZ: 94.6, maxZ: 109.4, minY: 0, maxY: 24.5 },
  { minX: 6.6, maxX: 35.4, minZ: 94.6, maxZ: 109.4, minY: 0, maxY: 26.0 },
  { minX: -40.4, maxX: -7.6, minZ: -63.4, maxZ: -48.6, minY: 0, maxY: 24.0 },
  { minX: 7.6, maxX: 40.4, minZ: -63.4, maxZ: -48.6, minY: 0, maxY: 25.0 },
];

const PRONAOS_COLUMNS: CylinderCollider[] = [
  // Front row (z = 44.2)
  ...[-15.4, -11.0, -6.6, -2.2, 2.2, 6.6, 11.0, 15.4].map((x) => ({
    x,
    z: 44.2,
    r: 1.05,
    minY: 0,
    maxY: 14.5,
  })),
  // Inner portico rows (z = 39.2, 34.2)
  ...[39.2, 34.2].flatMap((z) =>
    [-15.4, -6.6, 6.6, 15.4].map((x) => ({
      x,
      z,
      r: 1.05,
      minY: 0,
      maxY: 14.5,
    }))
  ),
];

// 14 Exedra Columns (2 columns per bay for b = 1..7)
const EXEDRA_COLUMNS: CylinderCollider[] = [];
for (let b = 1; b < 8; b++) {
  const bayAngle = b * (Math.PI / 4);
  const sinA = Math.sin(bayAngle);
  const cosA = Math.cos(bayAngle);
  const colOffsets = b === 4 ? [-4.8, 4.8] : [-2.35, 2.35];
  colOffsets.forEach((cx) => {
    const cz = R_INNER - 0.15;
    EXEDRA_COLUMNS.push({
      x: cx * cosA + cz * sinA,
      z: -cx * sinA + cz * cosA,
      r: 0.92,
      minY: 0,
      maxY: 12.2,
    });
  });
}

// 8 Structural Pier Aediculae & Raphael's Tomb (keeps close-up viewing clear without clipping inside marble)
const PIER_AEDICULAE: CylinderCollider[] = [];
for (let i = 0; i < 8; i++) {
  const pierAngle = (i + 0.5) * (Math.PI / 4);
  const rAed = R_INNER - 0.8;
  PIER_AEDICULAE.push({
    x: Math.sin(pierAngle) * rAed,
    z: Math.cos(pierAngle) * rAed,
    r: i === 1 ? 2.3 : 1.9,
    minY: 0,
    maxY: 9.2,
  });
}

function pushOutOfBox(pos: THREE.Vector3, box: BoxCollider) {
  if (pos.y < box.minY || pos.y > box.maxY) return;
  if (pos.x < box.minX || pos.x > box.maxX || pos.z < box.minZ || pos.z > box.maxZ) return;

  const dl = pos.x - box.minX;
  const dr = box.maxX - pos.x;
  const db = pos.z - box.minZ;
  const df = box.maxZ - pos.z;
  const minD = Math.min(dl, dr, db, df);

  if (minD === dl) pos.x = box.minX - 0.02;
  else if (minD === dr) pos.x = box.maxX + 0.02;
  else if (minD === db) pos.z = box.minZ - 0.02;
  else pos.z = box.maxZ + 0.02;
}

function pushOutOfCylinder(pos: THREE.Vector3, cyl: CylinderCollider) {
  if (pos.y < cyl.minY || pos.y > cyl.maxY) return;
  const dx = pos.x - cyl.x;
  const dz = pos.z - cyl.z;
  const dist = Math.hypot(dx, dz);
  if (dist < cyl.r) {
    if (dist > 0.001) {
      const s = cyl.r / dist;
      pos.x = cyl.x + dx * s;
      pos.z = cyl.z + dz * s;
    } else {
      pos.z = cyl.z + cyl.r;
    }
  }
}

/**
 * Resolves camera collisions for 1:1 scale Pantheon di Roma:
 * - Allows free walking through the wide central bronze entrance vestibule (|x| <= 3.1, z = 19..32)
 * - Allows free walking beneath the 16-column Pronaos and across Piazza della Rotonda
 * - Blocks Fontana & perimeter bollards, Pronaos columns/roof, exterior Baroque Palazzi,
 *   pier Aediculae / Raphael's Tomb, High Altar dais, Royal Tombs and exedra columns
 */
export function resolvePantheonCollision(pos: THREE.Vector3): void {
  pos.x = Math.max(-WORLD_LIMIT_X, Math.min(WORLD_LIMIT_X, pos.x));
  pos.z = Math.max(WORLD_LIMIT_Z_MIN, Math.min(WORLD_LIMIT_Z_MAX, pos.z));
  pos.y = Math.max(MIN_Y, Math.min(MAX_Y, pos.y));

  // Above dome roof, allow free aerial flight (avoid clipping inside dome shell)
  if (pos.y > 44.5) {
    return;
  }

  // Keep camera out of the central Fontana del Pantheon basin & perimeter bollards at (0, -0.35, 63.5)
  if (pos.y < 10.5) {
    const fdx = pos.x;
    const fdz = pos.z - 63.5;
    const fDist = Math.hypot(fdx, fdz);
    if (fDist < 7.15) {
      const safe = fDist > 0.001 ? 7.15 / fDist : 1;
      pos.x = fDist > 0.001 ? fdx * safe : 7.15;
      pos.z = fDist > 0.001 ? 63.5 + fdz * safe : 63.5;
    }
  }

  // Solid boxes (Pronaos upper volume, Avancorpo pediment, bollards, 12 Roman Palazzi)
  for (let i = 0; i < SOLID_BOXES.length; i++) {
    pushOutOfBox(pos, SOLID_BOXES[i]);
  }

  // 16 Granite Pronaos Columns
  for (let i = 0; i < PRONAOS_COLUMNS.length; i++) {
    pushOutOfCylinder(pos, PRONAOS_COLUMNS[i]);
  }

  // Entrance corridor through the Avancorpo & open Bronze Doors (|x| <= 3.2, z = 18..33, y <= 11.8)
  const inEntrancePassage =
    Math.abs(pos.x) <= 3.2 && pos.z >= 18.0 && pos.z <= 33.5 && pos.y <= 11.8;

  if (inEntrancePassage) {
    return;
  }

  // Prevent clipping through the solid Avancorpo forebuilding wings (z = 21..31.2, 3.2 < |x| < 17.8)
  if (pos.y < 32.5 && pos.z > 20.5 && pos.z < 31.4 && Math.abs(pos.x) < 17.8) {
    if (Math.abs(pos.x) <= 5.5) {
      pos.x = Math.sign(pos.x || 1) * 3.15;
    } else if (pos.z > 26.0) {
      pos.z = 31.45;
    } else {
      pos.x = Math.sign(pos.x) * 17.85;
    }
  }

  // Interior architectural furniture & exedra columns
  for (let i = 0; i < EXEDRA_COLUMNS.length; i++) {
    pushOutOfCylinder(pos, EXEDRA_COLUMNS[i]);
  }
  for (let i = 0; i < PIER_AEDICULAE.length; i++) {
    pushOutOfCylinder(pos, PIER_AEDICULAE[i]);
  }

  // High Altar mensa & presbytery statues inside South Apse (bay b=4)
  if (pos.y < 9.5 && pos.z < -20.8 && Math.abs(pos.x) < 5.0) {
    pos.z = Math.max(pos.z, -21.1);
  }

  // Cylindrical 6m-thick Rotunda drum wall collision (between R_INNER_WALK and R_OUTER_WALL)
  const r = Math.hypot(pos.x, pos.z);
  const inSouthApseRecess =
    pos.z < -18.5 && Math.abs(pos.x) <= 4.6 && r <= 21.8 && pos.y <= 11.5;

  if (!inSouthApseRecess && r > R_INNER_WALK && r < R_OUTER_WALL) {
    const mid = (R_INNER_WALK + R_OUTER_WALL) * 0.5;
    const targetR = r < mid ? R_INNER_WALK : R_OUTER_WALL;
    const scale = targetR / Math.max(0.001, r);
    pos.x *= scale;
    pos.z *= scale;
  }

  // Keep interior camera below the dome hemisphere (prevent poking out through coffers)
  if (r < R_INNER_WALK + 0.5 && pos.y > 21.65) {
    const domeDy = pos.y - 21.65;
    const maxRAtY = Math.sqrt(Math.max(0, 20.4 * 20.4 - domeDy * domeDy));
    // Allow flying straight up through the 8.9m open Oculus (r < 3.6)
    if (r >= 3.6 && r > maxRAtY) {
      if (maxRAtY < 3.6) {
        pos.y = 21.65 + Math.sqrt(Math.max(0, 20.4 * 20.4 - r * r));
      } else {
        const s = maxRAtY / r;
        pos.x *= s;
        pos.z *= s;
      }
    }
  }
}
