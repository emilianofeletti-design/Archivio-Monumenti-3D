import * as THREE from 'three';

// Shared 1:1 Chartres Cathedral metric constants
export const NAVE_FLOOR_Y = 0.40;
export const VAULT_APEX_Y = 37.40;

export const WEST_FACADE_Z = 65.0;
export const TRANSEPT_NORTH_X = -32.0;
export const TRANSEPT_SOUTH_X = 32.0;
export const TRANSEPT_WEST_Z = 10.0;
export const TRANSEPT_EAST_Z = -8.0;
export const CROSSING_CENTER_Z = 1.0;

export const CHEVET_CENTER_Z = -42.0;
export const CHEVET_OUTER_R = 22.0;
export const LABYRINTH_CENTER_Z = 33.0;
export const LABYRINTH_RADIUS = 6.425;

// Asymmetrical Western Towers centers (framing the 17.2 m central facade X = -8.6 .. +8.6)
export const NORTH_TOWER_X = -14.0;
export const SOUTH_TOWER_X = 14.0;
export const TOWERS_Z = 59.8;

const MIN_Y = 1.65;
const MAX_Y = 135.0;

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

function pushOutsideCylinder(
  pos: THREE.Vector3,
  cx: number,
  cz: number,
  radius: number
) {
  const dx = pos.x - cx;
  const dz = pos.z - cz;
  const r = Math.hypot(dx, dz);
  if (r < radius) {
    const s = (radius + 0.02) / Math.max(0.05, r);
    pos.x = cx + dx * s;
    pos.z = cz + dz * s;
  }
}

export function isInsideChartresPlan(x: number, z: number): boolean {
  // 1. Nave + Side Aisles (Z = 8.0 .. 64.6, |X| <= 15.6) — generous overlap with Transept
  if (z >= TRANSEPT_WEST_Z - 2.0 && z <= WEST_FACADE_Z - 0.35 && Math.abs(x) <= 15.6) {
    return true;
  }
  // 2. North & South Transept Arms (Z = -9.5 .. 11.5, |X| <= 31.2) — overlaps Nave & Choir by >= 1.5 m
  if (z >= TRANSEPT_EAST_Z - 1.5 && z <= TRANSEPT_WEST_Z + 1.5 && Math.abs(x) <= 31.2) {
    return true;
  }
  // 3. Choir & Double Ambulatory Straight Bays (Z = -43.5 .. -6.5, |X| <= 21.8)
  if (z >= CHEVET_CENTER_Z - 1.5 && z <= TRANSEPT_EAST_Z + 1.5 && Math.abs(x) <= 21.8) {
    return true;
  }
  // 4. Semicircular Eastern Chevet & Radiating Chapels (centered at (0, -42.0), radius <= 21.8)
  if (z <= CHEVET_CENTER_Z + 1.5) {
    const r = Math.hypot(x, z - CHEVET_CENTER_Z);
    if (r <= 21.8) return true;
  }
  return false;
}

function isInsideWestPortalPassage(x: number, y: number, z: number): boolean {
  // Generous >= 3.0 m overlap across the open central Royal Portal threshold (Z = 62.0 .. 68.5)
  return Math.abs(x) <= 2.25 && z >= WEST_FACADE_Z - 3.0 && z <= WEST_FACADE_Z + 3.5 && y <= 8.4;
}

function isInsideNorthPorchPassage(x: number, y: number, z: number): boolean {
  // North Transept Porch & open portal into North Transept (X = -38.5 .. -29.0, Z = -5.5 .. +7.5)
  return x >= -38.5 && x <= -29.0 && z >= -5.5 && z <= 7.5 && y <= 10.5;
}

function isInsideSouthPorchPassage(x: number, y: number, z: number): boolean {
  // South Transept Porch & open portal into South Transept (X = 29.0 .. 38.5, Z = -5.5 .. +7.5)
  return x >= 29.0 && x <= 38.5 && z >= -5.5 && z <= 7.5 && y <= 10.5;
}

export function resolveChartresCollision(pos: THREE.Vector3): void {
  // Global Cloître Notre-Dame & Parvis bounds (expanded when flying above rooftops)
  const isAerial = pos.y > 40.0;
  pos.x = THREE.MathUtils.clamp(pos.x, isAerial ? -115.0 : -57.0, isAerial ? 115.0 : 57.0);
  pos.z = THREE.MathUtils.clamp(pos.z, isAerial ? -105.0 : -76.0, isAerial ? 135.0 : 118.0);
  pos.y = THREE.MathUtils.clamp(pos.y, MIN_Y, MAX_Y);

  const inWestPortal = isInsideWestPortalPassage(pos.x, pos.y, pos.z);
  const inNorthPorch = isInsideNorthPorchPassage(pos.x, pos.y, pos.z);
  const inSouthPorch = isInsideSouthPorchPassage(pos.x, pos.y, pos.z);

  // 1. Inside Cathedral Interior or Open Portal Passages
  if (
    (pos.y <= VAULT_APEX_Y - 0.8 && isInsideChartresPlan(pos.x, pos.z)) ||
    inWestPortal ||
    inNorthPorch ||
    inSouthPorch
  ) {
    const maxInteriorY =
      inWestPortal && pos.z > WEST_FACADE_Z
        ? 8.2
        : (inNorthPorch && pos.x < TRANSEPT_NORTH_X) || (inSouthPorch && pos.x > TRANSEPT_SOUTH_X)
          ? 10.2
          : VAULT_APEX_Y - 1.0;

    pos.y = THREE.MathUtils.clamp(pos.y, NAVE_FLOOR_Y + 1.65, maxInteriorY);

    // Interior floor-level colliders (piers, Choir Clôture screen, High Altar, Vierge du Pilier)
    if (pos.y <= 9.5) {
      // Nave clustered piers (pilieri cantonati) at X = ±8.2, Z = [52, 44, 36, 28, 20, 12]
      const navePierZs = [52.0, 44.0, 36.0, 28.0, 20.0, 12.0];
      for (const pz of navePierZs) {
        if (Math.abs(pos.z - pz) < 1.35) {
          pushOutsideCylinder(pos, -8.2, pz, 1.15);
          pushOutsideCylinder(pos, 8.2, pz, 1.15);
        }
      }

      // 4 Great Crossing Piers at X = ±8.2, Z = +9.5 and -7.5
      for (const cz of [9.5, -7.5]) {
        if (Math.abs(pos.z - cz) < 1.65) {
          pushOutsideCylinder(pos, -8.2, cz, 1.45);
          pushOutsideCylinder(pos, 8.2, cz, 1.45);
        }
      }

      // Choir & Double Ambulatory Piers at Z = [-11.8, -21.0, -30.2, -39.4]
      const choirPierZs = [-11.8, -21.0, -30.2, -39.4];
      for (const cpz of choirPierZs) {
        if (Math.abs(pos.z - cpz) < 1.35) {
          pushOutsideCylinder(pos, -8.2, cpz, 1.05);
          pushOutsideCylinder(pos, 8.2, cpz, 1.05);
          pushOutsideCylinder(pos, -14.8, cpz, 0.92);
          pushOutsideCylinder(pos, 14.8, cpz, 0.92);
        }
      }

      // Westernmost Compound Piers separating Nave from Narthex Side Aisles (X = ±8.2, Z = 59.8)
      if (Math.abs(pos.z - TOWERS_Z) < 1.45) {
        pushOutsideCylinder(pos, -8.2, TOWERS_Z, 1.15);
        pushOutsideCylinder(pos, 8.2, TOWERS_Z, 1.15);
      }

      // Vierge du Pilier Shrine in North-West Ambulatory (-10.8, -11.5)
      pushOutsideBox(pos, -10.8, -11.5, 1.35, 1.35);

      // High Altar Table (0, -33.5) and Bridan's Assomption Marble Group (0, -36.8)
      pushOutsideBox(pos, 0, -33.5, 2.3, 1.15);
      pushOutsideBox(pos, 0, -36.8, 2.1, 1.65);

      // Sculpted Clôture du Chœur (Choir Screen) walls separating Inner Choir from Ambulatory
      // West Choir Screen wings at Z = -10.5 (leaving wide central gate |X| <= 3.6 open!)
      if (pos.z >= -11.3 && pos.z <= -9.7) {
        if (pos.x < -3.6 && pos.x > -8.6) {
          pos.z = pos.z >= -10.5 ? -9.65 : -11.35;
        }
        if (pos.x > 3.6 && pos.x < 8.6) {
          pos.z = pos.z >= -10.5 ? -9.65 : -11.35;
        }
      }
      // Lateral Choir Screen walls at X = ±8.4 from Z = -10.5 to -41.5 (leaving side gates at Z = -24.0 ± 1.8 open)
      if (pos.z <= -10.5 && pos.z >= -41.5 && Math.abs(pos.z - -24.0) > 1.8) {
        if (Math.abs(pos.x - -8.4) < 0.75) {
          pos.x = pos.x < -8.4 ? -9.18 : -7.62;
        }
        if (Math.abs(pos.x - 8.4) < 0.75) {
          pos.x = pos.x > 8.4 ? 9.18 : 7.62;
        }
      }
      // Semicircular Eastern Choir Screen arc around Z = -42.0 at radius R = 8.4
      if (pos.z < -41.5) {
        const dx = pos.x;
        const dz = pos.z - CHEVET_CENTER_Z;
        const r = Math.hypot(dx, dz);
        if (r > 7.65 && r < 9.15) {
          const targetR = r >= 8.4 ? 9.18 : 7.62;
          const s = targetR / Math.max(0.05, r);
          pos.x = dx * s;
          pos.z = CHEVET_CENTER_Z + dz * s;
        }
      }
    }

    return;
  }

  // 2. Exterior Cathedral Envelope, Roofs, Spires & Flying Buttresses
  if (pos.y <= 51.5) {
    // West Facade & Nave exterior + flying buttress piers (Z = 10..66.4, |X| <= 20.5)
    if (pos.z >= TRANSEPT_WEST_Z - 0.5 && pos.z <= WEST_FACADE_Z + 1.5 && !inWestPortal) {
      pushOutsideBox(pos, 0, 37.8, 20.5, 28.7);
    }
    // Transept exterior & projecting porches (Z = -9.5..11.5, |X| <= 37.8)
    if (
      pos.z >= TRANSEPT_EAST_Z - 1.5 &&
      pos.z <= TRANSEPT_WEST_Z + 1.5 &&
      !inNorthPorch &&
      !inSouthPorch
    ) {
      pushOutsideBox(pos, 0, 1.0, 37.8, 10.6);
    }
    // Choir straight bays exterior + buttresses (Z = -42.5..-7.5, |X| <= 26.2)
    if (pos.z >= CHEVET_CENTER_Z - 0.5 && pos.z <= TRANSEPT_EAST_Z + 0.5) {
      pushOutsideBox(pos, 0, -25.0, 26.2, 17.6);
    }
    // Semicircular Eastern Chevet exterior + radiating chapels
    if (pos.z <= CHEVET_CENTER_Z + 1.0) {
      pushOutsideCylinder(pos, 0, CHEVET_CENTER_Z, 26.2);
    }
  }

  // 3. Asymmetrical Western Spires & Crossing Flèche above Roof Level
  // North Tower: Clocher Neuf (Jehan de Beauce, up to Y = 114.5 m)
  if (pos.y <= 115.0) {
    const tNorth = THREE.MathUtils.clamp((pos.y - 45.0) / 70.0, 0, 1);
    const rNorth = THREE.MathUtils.lerp(7.2, 1.6, tNorth);
    pushOutsideCylinder(pos, NORTH_TOWER_X, TOWERS_Z, rNorth);
  }
  // South Tower: Clocher Vieux (Romanesque pyramid, up to Y = 106.5 m)
  if (pos.y <= 107.0) {
    const tSouth = THREE.MathUtils.clamp((pos.y - 45.0) / 62.0, 0, 1);
    const rSouth = THREE.MathUtils.lerp(7.2, 1.6, tSouth);
    pushOutsideCylinder(pos, SOUTH_TOWER_X, TOWERS_Z, rSouth);
  }
  // Crossing Flèche (at (0, 1.0), Y = 48..75 m)
  if (pos.y >= 46.0 && pos.y <= 75.5) {
    const tFleche = THREE.MathUtils.clamp((pos.y - 46.0) / 29.5, 0, 1);
    const rFleche = THREE.MathUtils.lerp(3.2, 1.1, tFleche);
    pushOutsideCylinder(pos, 0, CROSSING_CENTER_Z, rFleche);
  }

  // 4. Exterior Parvis & Cloître Notre-Dame Props and Surrounding Medieval Houses
  if (pos.y <= 6.5) {
    // L'Ange au Cadran Corner Plinth at South-West Tower corner (+19.6, +66.4)
    pushOutsideBox(pos, 19.6, 66.4, 1.35, 1.35);
  }

  if (pos.y <= 22.0) {
    // North Cloître Notre-Dame houses (X <= -54.5)
    if (pos.x <= -54.0) pos.x = -53.8;
    // South Cloître Notre-Dame houses (X >= +54.5)
    if (pos.x >= 54.0) pos.x = 53.8;
    // West Parvis boundary houses (Z >= +115.5)
    if (pos.z >= 115.0) pos.z = 114.8;
    // East Bishop's Gardens balustrade wall (Z <= -73.5)
    if (pos.z <= -73.0) pos.z = -72.8;
  }
}
