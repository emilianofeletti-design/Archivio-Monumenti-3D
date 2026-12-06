import * as THREE from 'three';

// Shared 1:1 Sainte-Chapelle architectural metric constants
export const LOWER_FLOOR_Y = 0.45;
export const LOWER_VAULT_Y = 7.05;
export const UPPER_FLOOR_Y = 7.95;
export const UPPER_VAULT_Y = 28.45;

export const CHAPEL_WEST_Z = 18.0;
export const CHAPEL_APSE_CENTER_Z = -9.0;
export const CHAPEL_EAST_END_Z = -14.35;
export const CHAPEL_HALF_W = 5.35;

// North-West spiral staircase turret center flush outside North wall connecting Lower & Upper Chapels
export const TURRET_CENTER_X = -7.65;
export const TURRET_CENTER_Z = 15.4;

const MIN_Y = 1.65;
const MAX_Y = 92.0;

function pushOutsideBox(
  pos: THREE.Vector3,
  cx: number,
  cz: number,
  halfW: number,
  halfD: number
) {
  const dx = pos.x - cx;
  const dz = pos.z - cz;
  const ox = halfW - Math.abs(dx);
  const oz = halfD - Math.abs(dz);
  if (ox > 0 && oz > 0) {
    if (ox < oz) {
      pos.x = cx + (dx >= 0 ? halfW : -halfW);
    } else {
      pos.z = cz + (dz >= 0 ? halfD : -halfD);
    }
  }
}

export function isInsideChapelPlan(x: number, z: number): boolean {
  // Rectangular Nave + Choir (Z = -9.0 .. +18.0, |X| <= 4.85)
  if (z >= CHAPEL_APSE_CENTER_Z - 1.5 && z <= CHAPEL_WEST_Z - 0.35 && Math.abs(x) <= 4.85) {
    return true;
  }
  // 7-sided Eastern Polygonal Apse (Z <= -7.5, centered at (0, -9.0))
  if (z <= CHAPEL_APSE_CENTER_Z + 1.5) {
    const r = Math.hypot(x, z - CHAPEL_APSE_CENTER_Z);
    if (r <= 4.85) return true;
  }
  return false;
}

export function isInsideConnectingStairTurret(x: number, y: number, z: number): boolean {
  if (y > 13.5) return false;
  // North-West Spiral Staircase Turret + generous >= 2.0 m overlap corridors into both Chapels!
  const rTurret = Math.hypot(x - TURRET_CENTER_X, z - TURRET_CENTER_Z);
  if (rTurret <= 2.15) return true;
  // Connecting doorway passage between Chapel North-West bay (X=-7.8..-3.2, Z=13.8..17.0)
  if (x >= -7.8 && x <= -3.2 && z >= 13.8 && z <= 17.0 && (y <= 4.8 || (y >= 7.7 && y <= 12.2))) {
    return true;
  }
  return false;
}

/**
 * Computes the spiral staircase tread eye elevation for horizontal walking inside the NW stair turret.
 * Returns null if outside the circular spiral barrel so horizontal doorway transitions stay level.
 */
export function getSpiralStairTargetY(x: number, currentY: number, z: number): number | null {
  const rTurret = Math.hypot(x - TURRET_CENTER_X, z - TURRET_CENTER_Z);
  if (rTurret > 2.05 || currentY > 12.6) return null;

  const rawAng = Math.atan2(x - TURRET_CENTER_X, z - TURRET_CENTER_Z);
  const lowerEye = LOWER_FLOOR_Y + 1.7;
  const upperEye = UPPER_FLOOR_Y + 1.7;
  const currentFrac = THREE.MathUtils.clamp((currentY - lowerEye) / (upperEye - lowerEye), 0, 1);
  const expectedAng = 0.6 + currentFrac * Math.PI * 2.25;
  const turns = Math.round((expectedAng - rawAng) / (Math.PI * 2));
  const unwrappedAng = rawAng + turns * Math.PI * 2;
  const frac = THREE.MathUtils.clamp((unwrappedAng - 0.6) / (Math.PI * 2.25), 0, 1);
  return THREE.MathUtils.lerp(lowerEye, upperEye, frac);
}

function isInsideLowerChapelZone(x: number, y: number, z: number): boolean {
  if (y > LOWER_VAULT_Y - 0.4) return false;
  // Open Lower West Portal vestibule overlapping courtyard & Lower Nave (>= 2.2 m overlap!)
  if (Math.abs(x) <= 1.65 && z >= CHAPEL_WEST_Z - 1.8 && z <= CHAPEL_WEST_Z + 2.2 && y <= 4.4) {
    return true;
  }
  return isInsideChapelPlan(x, z);
}

function isInsideUpperLoggiaBalcony(x: number, y: number, z: number): boolean {
  return (
    Math.abs(x) <= 5.15 &&
    z >= CHAPEL_WEST_Z - 0.5 &&
    z <= CHAPEL_WEST_Z + 2.45 &&
    y >= UPPER_FLOOR_Y - 0.25 &&
    y <= UPPER_FLOOR_Y + 5.5
  );
}

function isInsideUpperChapelZone(x: number, y: number, z: number): boolean {
  if (y < UPPER_FLOOR_Y - 0.3 || y > UPPER_VAULT_Y - 0.8) return false;
  // Open Upper West Loggia Portal + entire exterior balcony terrace
  if (isInsideUpperLoggiaBalcony(x, y, z)) {
    return true;
  }
  return isInsideChapelPlan(x, z);
}

export function resolveSainteChapelleCollision(pos: THREE.Vector3): void {
  // Global Palais de la Cité Courtyard bounds (expand cleanly for aerial exploration above rooftops)
  const isAerial = pos.y > 28.0;
  pos.x = THREE.MathUtils.clamp(pos.x, isAerial ? -75.0 : -30.5, isAerial ? 75.0 : 30.5);
  pos.z = THREE.MathUtils.clamp(pos.z, isAerial ? -55.0 : -29.0, isAerial ? 78.0 : 56.0);
  pos.y = THREE.MathUtils.clamp(pos.y, MIN_Y, MAX_Y);

  // 1. Inside North-West Spiral Stair Turret (continuous Y bridge from Lower 2.2 m to Upper 9.75 m)
  if (isInsideConnectingStairTurret(pos.x, pos.y, pos.z)) {
    const r = Math.hypot(pos.x - TURRET_CENTER_X, pos.z - TURRET_CENTER_Z);
    // Keep clear of central newel pillar inside turret
    if (r < 0.65 && pos.x < -6.1) {
      const s = 0.65 / Math.max(0.05, r);
      pos.x = TURRET_CENTER_X + (pos.x - TURRET_CENTER_X) * s;
      pos.z = TURRET_CENTER_Z + (pos.z - TURRET_CENTER_Z) * s;
    }
    pos.y = THREE.MathUtils.clamp(pos.y, LOWER_FLOOR_Y + 1.6, UPPER_FLOOR_Y + 4.2);
    return;
  }

  // 2. Inside Lower Chapel
  if (isInsideLowerChapelZone(pos.x, pos.y, pos.z)) {
    pos.y = THREE.MathUtils.clamp(pos.y, LOWER_FLOOR_Y + 1.55, LOWER_VAULT_Y - 0.6);
    // Keep clear of Lower Chapel High Altar table at East (0, -10.8)
    if (pos.y <= LOWER_FLOOR_Y + 2.4) {
      pushOutsideBox(pos, 0, -10.8, 1.55, 0.85);
    }
    // Slender Lower Chapel Nave columns at X = ±2.95, Z = [13.5, 7.5, 1.5, -4.5]
    const colZs = [13.5, 7.5, 1.5, -4.5];
    for (const cz of colZs) {
      if (Math.abs(pos.z - cz) < 0.75) {
        [-2.95, 2.95].forEach((cx) => {
          pushOutsideBox(pos, cx, cz, 0.52, 0.52);
        });
      }
    }
    return;
  }

  // 3. Inside Upper Chapel (The Jewel Box) or Exterior Upper West Loggia Balcony
  if (isInsideUpperChapelZone(pos.x, pos.y, pos.z)) {
    const onOuterLoggia = pos.z > CHAPEL_WEST_Z + 0.15;
    pos.y = THREE.MathUtils.clamp(
      pos.y,
      UPPER_FLOOR_Y + 1.65,
      onOuterLoggia ? UPPER_FLOOR_Y + 5.2 : UPPER_VAULT_Y - 1.0
    );
    // Prevent walking through West portal piers on side wings of the exterior Loggia
    if (pos.z >= CHAPEL_WEST_Z - 0.5 && pos.z <= CHAPEL_WEST_Z + 0.5 && Math.abs(pos.x) > 1.65) {
      pos.z = pos.z > CHAPEL_WEST_Z ? CHAPEL_WEST_Z + 0.55 : CHAPEL_WEST_Z - 0.55;
    }
    // Keep clear of Upper High Altar & Tribune des Reliques canopy posts in Apse
    if (pos.y <= UPPER_FLOOR_Y + 5.8) {
      pushOutsideBox(pos, 0, -9.2, 1.65, 0.85);
      pushOutsideBox(pos, 0, -11.4, 2.05, 1.35);
    }
    return;
  }

  // 4. Exterior Courtyard Props: Saint Louis IX statue plinth at (+9.5, +31.0)
  if (pos.y <= 5.5) {
    pushOutsideBox(pos, 9.5, 31.0, 1.45, 1.45);
  }

  // 5. Exterior Sainte-Chapelle Architectural Envelope (Buttresses, Steep Slate Roof & 75 m Flèche)
  const inLowerWestDoor =
    Math.abs(pos.x) <= 1.6 &&
    pos.z >= CHAPEL_WEST_Z - 0.6 &&
    pos.z <= CHAPEL_WEST_Z + 2.4 &&
    pos.y <= 4.35;
  const inUpperWestDoor = isInsideUpperLoggiaBalcony(pos.x, pos.y, pos.z);

  if (!inLowerWestDoor && !inUpperWestDoor) {
    if (pos.y <= 39.8) {
      // Main Chapel exterior box + buttresses
      if (pos.z >= CHAPEL_APSE_CENTER_Z - 0.6 && pos.z <= CHAPEL_WEST_Z + 0.9) {
        pushOutsideBox(pos, 0, 4.5, 7.1, 14.3);
      }
      // East Apse exterior cylinder
      if (pos.z <= CHAPEL_APSE_CENTER_Z + 1.0) {
        const dx = pos.x;
        const dz = pos.z - CHAPEL_APSE_CENTER_Z;
        const r = Math.hypot(dx, dz);
        if (r < 7.0) {
          const s = 7.05 / Math.max(0.05, r);
          pos.x = dx * s;
          pos.z = CHAPEL_APSE_CENTER_Z + dz * s;
        }
      }
      // Exterior Stair Turret cylinder at (TURRET_CENTER_X, TURRET_CENTER_Z)
      const dxT = pos.x - TURRET_CENTER_X;
      const dzT = pos.z - TURRET_CENTER_Z;
      const rT = Math.hypot(dxT, dzT);
      if (rT < 2.7) {
        const s = 2.75 / Math.max(0.05, rT);
        pos.x = TURRET_CENTER_X + dxT * s;
        pos.z = TURRET_CENTER_Z + dzT * s;
      }
    } else if (pos.y <= 76.5) {
      // 75 m Lassus Flèche at crossing bay (0, -3.5)
      const dxF = pos.x;
      const dzF = pos.z - -3.5;
      const rF = Math.hypot(dxF, dzF);
      const minRF = THREE.MathUtils.lerp(3.2, 1.1, (pos.y - 39.8) / 36.7);
      if (rF < minRF) {
        const s = minRF / Math.max(0.05, rF);
        pos.x = dxF * s;
        pos.z = -3.5 + dzF * s;
      }
    }
  }

  // 6. Palais de la Cité Courtyard Wings, West Entrance Pavilions & Cour du Mai Grille
  if (pos.y <= 6.2) {
    // Wrought-iron Cour du Mai grille wings & gilded piers at Z = +54.5 (leaving central |X| <= 3.85 gate open)
    pushOutsideBox(pos, -7.2, 54.5, 3.35, 0.85);
    pushOutsideBox(pos, 7.2, 54.5, 3.35, 0.85);
  }
  if (pos.y <= 27.5) {
    // North Palais Wing (X <= -20.5)
    if (pos.x <= -20.0 && pos.z >= -28.0 && pos.z <= 52.0) {
      pos.x = -19.8;
    }
    // South Palais Wing (X >= +20.5)
    if (pos.x >= 20.0 && pos.z >= -28.0 && pos.z <= 52.0) {
      pos.x = 19.8;
    }
    // East Galerie (Z <= -22.5)
    if (pos.z <= -22.5) {
      pos.z = -22.2;
    }
    // West Courtyard Entrance Pavilions flanking the Cour du Mai grille (Z = +57.5)
    pushOutsideBox(pos, -18.5, 57.5, 9.05, 5.05);
    pushOutsideBox(pos, 18.5, 57.5, 9.05, 5.05);
  }
}
