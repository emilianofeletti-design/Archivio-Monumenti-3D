import * as THREE from 'three';

const MIN_Y = 1.65;
const MAX_Y = 92;
const WORLD_LIMIT_X = 95;
const WORLD_LIMIT_Z_MIN = -68;
const WORLD_LIMIT_Z_MAX = 115;

// Inner rotunda clear radius & outer rotunda wall radius
const R_INNER_WALK = 20.2;
const R_OUTER_WALL = 28.4;

/**
 * Resolves camera collisions for 1:1 scale Pantheon di Roma:
 * - Allows free walking through the wide central bronze entrance vestibule (|x| <= 3.1, z = 19..32)
 * - Allows free walking beneath the 16-column Pronaos and across Piazza della Rotonda
 * - Keeps the camera from clipping through the 6m-thick cylindrical drum wall at ground/attic height,
 *   while allowing aerial flight above y = 46m over the dome and oculus!
 */
export function resolvePantheonCollision(pos: THREE.Vector3): void {
  pos.x = Math.max(-WORLD_LIMIT_X, Math.min(WORLD_LIMIT_X, pos.x));
  pos.z = Math.max(WORLD_LIMIT_Z_MIN, Math.min(WORLD_LIMIT_Z_MAX, pos.z));
  pos.y = Math.max(MIN_Y, Math.min(MAX_Y, pos.y));

  // Above dome roof, allow free aerial flight (avoid clipping inside dome shell)
  if (pos.y > 44.5) {
    return;
  }

  // Keep camera out of the central Fontana del Pantheon basin at (0, -0.35, 63.5)
  if (pos.y < 10.5) {
    const fdx = pos.x;
    const fdz = pos.z - 63.5;
    const fDist = Math.hypot(fdx, fdz);
    if (fDist < 6.4) {
      const safe = fDist > 0.001 ? 6.4 / fDist : 1;
      pos.x = fDist > 0.001 ? fdx * safe : 6.4;
      pos.z = fDist > 0.001 ? 63.5 + fdz * safe : 63.5;
    }
  }

  // Entrance corridor through the Avancorpo & open Bronze Doors (|x| <= 3.2, z = 18..33, y <= 11.5)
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

  // Cylindrical 6m-thick Rotunda drum wall collision (between R_INNER_WALK and R_OUTER_WALL)
  const r = Math.hypot(pos.x, pos.z);
  const inSouthApseRecess =
    pos.z < -18.5 && Math.abs(pos.x) <= 4.6 && r <= 23.8 && pos.y <= 13.5;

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
