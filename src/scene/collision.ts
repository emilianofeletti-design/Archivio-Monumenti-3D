import * as THREE from 'three';

export interface ObstacleBox {
  id: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface ObstacleCylinder {
  id: string;
  cx: number;
  cz: number;
  radius: number;
  minY: number;
  maxY: number;
}

export interface ObstacleArcWall {
  id: string;
  cx: number;
  cz: number;
  innerR: number;
  outerR: number;
  minY: number;
  maxY: number;
  maxZ: number; // Applies only where z <= maxZ
}

const BOXES: ObstacleBox[] = [
  // West Facade Masonry (leaving open central doorways at x = [-2.55..-0.65] & [+0.65..+2.55], y < 4.9)
  { id: 'west-facade-north', minX: -22.2, maxX: -2.65, minY: 0, maxY: 46.5, minZ: 61.6, maxZ: 65.2 },
  { id: 'west-facade-south', minX: 2.65, maxX: 22.2, minY: 0, maxY: 46.5, minZ: 61.6, maxZ: 65.2 },
  { id: 'west-facade-lintel-up', minX: -2.65, maxX: 2.65, minY: 4.95, maxY: 46.5, minZ: 61.6, maxZ: 65.2 },
  { id: 'west-trumeau-beau-dieu', minX: -0.58, maxX: 0.58, minY: 0, maxY: 5.2, minZ: 62.7, maxZ: 64.4 },

  // North & South 69m Bell Towers
  { id: 'tower-north', minX: -22.4, maxX: -7.2, minY: 0, maxY: 70.5, minZ: 50.5, maxZ: 64.5 },
  { id: 'tower-south', minX: 7.2, maxX: 22.4, minY: 0, maxY: 70.5, minZ: 50.5, maxZ: 64.5 },

  // Grand Orgue Stone Tribune & Buffet Casing (above walkable narthex entrance y = 10.6..25.5)
  { id: 'grand-orgue-mass', minX: -6.8, maxX: 6.8, minY: 10.6, maxY: 25.8, minZ: 57.3, maxZ: 62.5 },

  // Outer Side Chapel Walls (Nave & Choir)
  { id: 'chapel-wall-north-nave', minX: -22.5, maxX: -21.0, minY: 0, maxY: 15.5, minZ: 4.0, maxZ: 52.0 },
  { id: 'chapel-wall-south-nave', minX: 21.0, maxX: 22.5, minY: 0, maxY: 15.5, minZ: 4.0, maxZ: 52.0 },
  { id: 'chapel-wall-north-choir', minX: -22.5, maxX: -21.0, minY: 0, maxY: 15.5, minZ: -40.0, maxZ: -10.0 },
  { id: 'chapel-wall-south-choir', minX: 21.0, maxX: 22.5, minY: 0, maxY: 15.5, minZ: -40.0, maxZ: -10.0 },

  // Upper Tribune & Clerestory Walls (y = 10.3..33.5)
  { id: 'clerestory-north-nave', minX: -7.1, maxX: -5.9, minY: 10.3, maxY: 33.5, minZ: 4.0, maxZ: 52.0 },
  { id: 'clerestory-south-nave', minX: 5.9, maxX: 7.1, minY: 10.3, maxY: 33.5, minZ: 4.0, maxZ: 52.0 },
  { id: 'clerestory-north-choir', minX: -7.1, maxX: -5.9, minY: 10.3, maxY: 33.5, minZ: -40.0, maxZ: -10.0 },
  { id: 'clerestory-south-choir', minX: 5.9, maxX: 7.1, minY: 10.3, maxY: 33.5, minZ: -40.0, maxZ: -10.0 },

  // North Transept Wall (solid)
  { id: 'transept-north-facade', minX: -25.1, maxX: -23.0, minY: 0, maxY: 46.0, minZ: -10.5, maxZ: 4.5 },

  // South Transept Wall (open walkable doorway at z = [-5.1..-0.9], y < 4.9)
  { id: 'transept-south-east', minX: 23.0, maxX: 25.1, minY: 0, maxY: 46.0, minZ: -10.5, maxZ: -5.2 },
  { id: 'transept-south-west', minX: 23.0, maxX: 25.1, minY: 0, maxY: 46.0, minZ: -0.8, maxZ: 4.5 },
  { id: 'transept-south-above-door', minX: 23.0, maxX: 25.1, minY: 4.95, maxY: 46.0, minZ: -5.2, maxZ: -0.8 },

  // Transept Side Walls flanking the arms
  { id: 'transept-wing-nw', minX: -24.0, maxX: -7.1, minY: 0, maxY: 33.5, minZ: 3.4, maxZ: 4.6 },
  { id: 'transept-wing-ne', minX: -24.0, maxX: -7.1, minY: 0, maxY: 33.5, minZ: -10.6, maxZ: -9.4 },
  { id: 'transept-wing-sw', minX: 7.1, maxX: 24.0, minY: 0, maxY: 33.5, minZ: 3.4, maxZ: 4.6 },
  { id: 'transept-wing-se', minX: 7.1, maxX: 24.0, minY: 0, maxY: 33.5, minZ: -10.6, maxZ: -9.4 },

  // Vault Shell & Main Pitched Roofs (prevents camera clipping through ceiling/roof including West Gable)
  { id: 'main-roof-volume', minX: -6.9, maxX: 6.9, minY: 32.8, maxY: 43.4, minZ: -40.0, maxZ: 62.2 },
  { id: 'transept-roof-volume', minX: -24.0, maxX: 24.0, minY: 32.8, maxY: 43.4, minZ: -10.2, maxZ: 4.2 },
  { id: 'aisle-roof-north-nave', minX: -21.8, maxX: -6.8, minY: 11.2, maxY: 17.8, minZ: 4.0, maxZ: 52.0 },
  { id: 'aisle-roof-south-nave', minX: 6.8, maxX: 21.8, minY: 11.2, maxY: 17.8, minZ: 4.0, maxZ: 52.0 },
  { id: 'aisle-roof-north-choir', minX: -21.8, maxX: -6.8, minY: 11.2, maxY: 17.8, minZ: -40.0, maxZ: -10.0 },
  { id: 'aisle-roof-south-choir', minX: 6.8, maxX: 21.8, minY: 11.2, maxY: 17.8, minZ: -40.0, maxZ: -10.0 },

  // Interior Furnishings (High Altar, Ambo, Cathedra, Pietà, Pews, Choir Stalls, Votive Stand)
  { id: 'high-altar-bardet', minX: -2.35, maxX: 2.35, minY: 0, maxY: 2.6, minZ: -18.0, maxZ: -14.9 },
  { id: 'ambo-lectern', minX: 2.8, maxX: 4.0, minY: 0, maxY: 2.4, minZ: -15.8, maxZ: -14.6 },
  { id: 'cathedra-throne', minX: -4.2, maxX: -2.9, minY: 0, maxY: 2.8, minZ: -16.1, maxZ: -14.8 },
  { id: 'pieta-glory-sanctuary', minX: -4.3, maxX: 4.3, minY: 0, maxY: 10.6, minZ: -43.3, maxZ: -39.9 },
  { id: 'vierge-votive-stand', minX: 4.2, maxX: 5.65, minY: 0, maxY: 1.45, minZ: -9.05, maxZ: -8.05 },
  { id: 'nave-pews-north', minX: -5.75, maxX: -1.85, minY: 0, maxY: 1.4, minZ: 7.5, maxZ: 44.5 },
  { id: 'nave-pews-south', minX: 1.85, maxX: 5.75, minY: 0, maxY: 1.4, minZ: 7.5, maxZ: 44.5 },
  { id: 'choir-stalls-north', minX: -6.25, maxX: -4.95, minY: 0, maxY: 3.3, minZ: -37.2, maxZ: -14.8 },
  { id: 'choir-stalls-south', minX: 4.95, maxX: 6.25, minY: 0, maxY: 3.3, minZ: -37.2, maxZ: -14.8 },

  // Haussmannian Left & Right Bank Building Fronts
  { id: 'paris-rive-gauche', minX: 141.5, maxX: 171.0, minY: 0, maxY: 30.0, minZ: -200, maxZ: 200 },
  { id: 'paris-rive-droite', minX: -175.0, maxX: -145.5, minY: 0, maxY: 30.0, minZ: -200, maxZ: 200 },
];

const CYLINDERS: ObstacleCylinder[] = [
  // 4 Massive Crossing Piers
  { id: 'crossing-pier-nw', cx: -6.5, cz: 4.0, radius: 1.38, minY: 0, maxY: 33.2 },
  { id: 'crossing-pier-sw', cx: 6.5, cz: 4.0, radius: 1.38, minY: 0, maxY: 33.2 },
  { id: 'crossing-pier-ne', cx: -6.5, cz: -10.0, radius: 1.38, minY: 0, maxY: 33.2 },
  { id: 'crossing-pier-se', cx: 6.5, cz: -10.0, radius: 1.38, minY: 0, maxY: 33.2 },

  // Organ Tribune Ground Piers
  { id: 'organ-pier-nl', cx: -5.8, cz: 58.15, radius: 0.58, minY: 0, maxY: 11.4 },
  { id: 'organ-pier-nc', cx: -2.15, cz: 58.15, radius: 0.58, minY: 0, maxY: 11.4 },
  { id: 'organ-pier-sc', cx: 2.15, cz: 58.15, radius: 0.58, minY: 0, maxY: 11.4 },
  { id: 'organ-pier-sr', cx: 5.8, cz: 58.15, radius: 0.58, minY: 0, maxY: 11.4 },

  // Spire Core Volume
  { id: 'spire-core', cx: 0, cz: -3.0, radius: 4.9, minY: 41.0, maxY: 96.5 },

  // Croix du Chevet (12 m monumental cross atop the Apse roof apex at (0, -40))
  { id: 'croix-du-chevet', cx: 0, cz: -40.0, radius: 2.35, minY: 42.0, maxY: 53.5 },

  // Interior Sculpted Monuments (Baptistery Font, Vierge de Paris, Jeanne d'Arc, Saint Denis)
  { id: 'bardet-baptismal-font', cx: 0, cz: 48.2, radius: 1.65, minY: 0, maxY: 1.55 },
  { id: 'vierge-de-paris-pillar', cx: 5.25, cz: -9.5, radius: 0.65, minY: 0, maxY: 4.4 },
  { id: 'jeanne-d-arc-plinth', cx: 10.5, cz: -10.8, radius: 0.92, minY: 0, maxY: 3.8 },
  { id: 'saint-denis-plinth', cx: -10.5, cz: -10.8, radius: 0.92, minY: 0, maxY: 3.8 },

  // Fontaine de la Vierge in Square Jean-XXIII
  { id: 'fontaine-vierge', cx: -2.0, cz: -99.0, radius: 4.5, minY: 0, maxY: 10.0 },
];

// Populate Nave & Choir Columns programmatically
const COLUMN_ZS = [46, 40, 34, 28, 22, 16, 10, -16, -22, -28, -34, -40];
COLUMN_ZS.forEach((z) => {
  [-1, 1].forEach((side) => {
    CYLINDERS.push({
      id: `inner-col-${side > 0 ? 's' : 'n'}-${z}`,
      cx: side * 6.5,
      cz: z,
      radius: 0.78,
      minY: 0,
      maxY: 33.0,
    });
    CYLINDERS.push({
      id: `outer-col-${side > 0 ? 's' : 'n'}-${z}`,
      cx: side * 12.4,
      cz: z,
      radius: 0.65,
      minY: 0,
      maxY: 10.5,
    });
  });
});

// Apse radial columns
[-60, -30, 0, 30, 60].forEach((deg) => {
  const a = (deg * Math.PI) / 180;
  CYLINDERS.push({
    id: `apse-inner-col-${deg}`,
    cx: Math.sin(a) * 6.5,
    cz: -40 - Math.cos(a) * 6.5,
    radius: 0.72,
    minY: 0,
    maxY: 33.0,
  });
});

const ARC_WALLS: ObstacleArcWall[] = [
  {
    id: 'apse-outer-chapel-wall',
    cx: 0,
    cz: -40,
    innerR: 20.6,
    outerR: 22.6,
    minY: 0,
    maxY: 14.5,
    maxZ: -40,
  },
  {
    id: 'apse-clerestory-wall',
    cx: 0,
    cz: -40,
    innerR: 5.9,
    outerR: 7.4,
    minY: 10.3,
    maxY: 33.5,
    maxZ: -40,
  },
  {
    id: 'apse-conical-roof',
    cx: 0,
    cz: -40,
    innerR: 0,
    outerR: 7.1,
    minY: 32.8,
    maxY: 43.8,
    maxZ: -40,
  },
];

/**
 * Checks whether a 3D point (with clearance radius `r`) intersects any physical obstacle.
 * Returns the obstacle ID if colliding, or null if clear.
 */
export function findObstacleCollision(
  x: number,
  y: number,
  z: number,
  radius = 0.6
): string | null {
  for (let i = 0; i < BOXES.length; i++) {
    const b = BOXES[i];
    if (y + 0.35 < b.minY || y - 0.35 > b.maxY) continue;
    if (
      x + radius > b.minX &&
      x - radius < b.maxX &&
      z + radius > b.minZ &&
      z - radius < b.maxZ
    ) {
      return b.id;
    }
  }

  for (let i = 0; i < CYLINDERS.length; i++) {
    const c = CYLINDERS[i];
    if (y + 0.35 < c.minY || y - 0.35 > c.maxY) continue;
    const dx = x - c.cx;
    const dz = z - c.cz;
    const minDist = c.radius + radius;
    if (dx * dx + dz * dz < minDist * minDist) {
      return c.id;
    }
  }

  for (let i = 0; i < ARC_WALLS.length; i++) {
    const a = ARC_WALLS[i];
    if (z > a.maxZ || y + 0.35 < a.minY || y - 0.35 > a.maxY) continue;
    const dist = Math.hypot(x - a.cx, z - a.cz);
    if (dist + radius > a.innerR && dist - radius < a.outerR) {
      return a.id;
    }
  }

  return null;
}

/**
 * Smoothly pushes a moving camera position out of any wall, pillar, altar, or monument
 * so free-walking users slide along walls rather than passing through solid masonry.
 */
export function resolveCameraCollision(pos: THREE.Vector3, radius = 0.62): void {
  // Run 2 quick push-out passes for crisp corner sliding
  for (let pass = 0; pass < 2; pass++) {
    // 1. Axis-aligned solid boxes (walls, towers, furnishings)
    for (let i = 0; i < BOXES.length; i++) {
      const b = BOXES[i];
      if (pos.y + 0.3 < b.minY || pos.y - 0.3 > b.maxY) continue;

      const minX = b.minX - radius;
      const maxX = b.maxX + radius;
      const minZ = b.minZ - radius;
      const maxZ = b.maxZ + radius;

      if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
        const pushLeft = pos.x - minX;
        const pushRight = maxX - pos.x;
        const pushBack = pos.z - minZ;
        const pushFront = maxZ - pos.z;
        const minPen = Math.min(pushLeft, pushRight, pushBack, pushFront);

        if (minPen === pushLeft) pos.x = minX;
        else if (minPen === pushRight) pos.x = maxX;
        else if (minPen === pushBack) pos.z = minZ;
        else pos.z = maxZ;
      }
    }

    // 2. Cylindrical piers, columns, spire core & fountain
    for (let i = 0; i < CYLINDERS.length; i++) {
      const c = CYLINDERS[i];
      if (pos.y + 0.3 < c.minY || pos.y - 0.3 > c.maxY) continue;

      const dx = pos.x - c.cx;
      const dz = pos.z - c.cz;
      const distSq = dx * dx + dz * dz;
      const minDist = c.radius + radius;
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq) || 0.001;
        pos.x = c.cx + (dx / dist) * minDist;
        pos.z = c.cz + (dz / dist) * minDist;
      }
    }

    // 3. Curved apse outer wall & clerestory ring
    for (let i = 0; i < ARC_WALLS.length; i++) {
      const a = ARC_WALLS[i];
      if (pos.z > a.maxZ || pos.y + 0.3 < a.minY || pos.y - 0.3 > a.maxY) continue;

      const dx = pos.x - a.cx;
      const dz = pos.z - a.cz;
      const dist = Math.hypot(dx, dz) || 0.001;
      const minR = a.innerR - radius;
      const maxR = a.outerR + radius;
      if (dist > minR && dist < maxR) {
        const targetR = dist - minR < maxR - dist ? minR : maxR;
        pos.x = a.cx + (dx / dist) * targetR;
        pos.z = a.cz + (dz / dist) * targetR;
      }
    }
  }
}
