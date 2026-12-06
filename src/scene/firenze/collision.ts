import * as THREE from 'three';
import {
  DUOMO_DOME_BASE_Y,
  DUOMO_DOME_TOP_Y,
  DUOMO_FACADE_Z,
  DUOMO_FLOOR_Y,
  DUOMO_OCT_APOTHEM_IN,
  DUOMO_OCTAGON_CENTER_Z,
} from './duomoBuilder';
import {
  BAPTISTERY_CENTER_X,
  BAPTISTERY_CENTER_Z,
  CAMPANILE_CENTER_X,
  CAMPANILE_CENTER_Z,
} from './piazzaBuilder';

const MIN_Y = 1.65;
const MAX_Y = 148.0;
const INV_SQRT2 = Math.SQRT1_2;

// Octagonal apothem distance: max(|dx|, |dz|, (|dx| + |dz|) / sqrt(2))
function octApothemDist(dx: number, dz: number): number {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * INV_SQRT2);
}

// Quinto Acuto dome apothem interpolation matching duomoBuilder.ts
function quintoAcutoApothem(t: number, aBase: number, aTop: number): number {
  const c = Math.max(0, Math.min(1, t));
  const sinPart = Math.sin((1 - c) * Math.PI * 0.5);
  const linearPart = 1 - c;
  const profile = Math.pow(sinPart * 0.62 + linearPart * 0.38, 0.88);
  return aTop + (aBase - aTop) * profile;
}

function isInsideCathedralInterior(x: number, y: number, z: number): boolean {
  // 1. Nave (overlaps cleanly into Crossing Octagon beyond z = -37.7!) & Side Aisles (stop before z = -33 wall)
  if (z >= -40.5 && z <= DUOMO_FACADE_Z - 0.6) {
    if (Math.abs(x) <= 9.6 && y <= 34.5) return true;
    if (z >= -32.2 && Math.abs(x) <= 19.0 && y <= 21.5) return true;
  }

  // 2. Open Central West Portal Vestibule
  if (Math.abs(x) <= 2.0 && z >= DUOMO_FACADE_Z - 1.5 && z <= DUOMO_FACADE_Z + 1.8 && y <= 6.1) {
    return true;
  }

  // 3. Crossing Octagon + Quinto Acuto Interior Dome Chamber
  const dxOct = x;
  const dzOct = z - DUOMO_OCTAGON_CENTER_Z;
  const octDist = octApothemDist(dxOct, dzOct);
  if (y <= DUOMO_DOME_BASE_Y) {
    if (octDist <= DUOMO_OCT_APOTHEM_IN - 1.1) return true;
  } else if (y <= DUOMO_DOME_TOP_Y - 1.5) {
    const t = (y - DUOMO_DOME_BASE_Y) / (DUOMO_DOME_TOP_Y - DUOMO_DOME_BASE_Y);
    const innerAllowed = quintoAcutoApothem(t, DUOMO_OCT_APOTHEM_IN, 3.15) - 1.4;
    if (octDist <= innerAllowed) return true;
  }

  // 4. Three Radiating Polygonal Tribune Apses (North -X, East -Z, South +X)
  if (y <= 24.5) {
    // South Tribune (+X)
    if (dxOct >= 18.5 && dxOct <= 33.0 && Math.abs(dzOct) <= 10.6) {
      const rApse = Math.hypot(dxOct - 22.8, dzOct);
      if (rApse <= 10.5) return true;
    }
    // North Tribune (-X)
    if (dxOct <= -18.5 && dxOct >= -33.0 && Math.abs(dzOct) <= 10.6) {
      const rApse = Math.hypot(dxOct + 22.8, dzOct);
      if (rApse <= 10.5) return true;
    }
    // East High Altar Tribune (-Z)
    if (dzOct <= -18.5 && dzOct >= -33.0 && Math.abs(dxOct) <= 10.6) {
      const rApse = Math.hypot(dxOct, dzOct + 22.8);
      if (rApse <= 10.5) return true;
    }
  }

  return false;
}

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

export function resolveFirenzeCollision(pos: THREE.Vector3): void {
  // Global Piazza del Duomo bounds at ground/nave elevation; expand cleanly for aerial flyovers above roofs
  pos.y = THREE.MathUtils.clamp(pos.y, MIN_Y, MAX_Y);
  if (pos.y > 24.0) {
    pos.x = THREE.MathUtils.clamp(pos.x, -115.0, 115.0);
    pos.z = THREE.MathUtils.clamp(pos.z, -135.0, 145.0);
  } else {
    pos.x = THREE.MathUtils.clamp(pos.x, -41.5, 43.5);
    pos.z = THREE.MathUtils.clamp(pos.z, -110.0, 120.0);
  }

  // 1. Campanile di Giotto solid tower volume (keeps clean alley next to Cathedral)
  if (pos.y <= 86.5) {
    pushOutsideBox(pos, CAMPANILE_CENTER_X, CAMPANILE_CENTER_Z, 7.85, 7.85);
  }

  // 2. Loggia del Bigallo at South-West Piazza Corner (36.0, 82.0)
  if (pos.y <= 18.5) {
    pushOutsideBox(pos, 36.0, 82.0, 6.8, 10.0);
  }

  // 2b. Florentine Renaissance Palazzi enclosing Piazza del Duomo & Piazza San Giovanni
  if (pos.y <= 22.0) {
    const palazziBoxes: Array<[number, number, number, number]> = [
      [-24, 130, 19.2, 7.2],
      [20, 130, 20.2, 7.2],
      [-48, 72, 7.2, 23.2],
      [-48, 18, 7.2, 24.2],
      [-48, -38, 7.2, 26.2],
      [52, 22, 7.2, 23.2],
      [52, -34, 7.2, 26.2],
      [-28, -120, 23.2, 7.2],
      [26, -120, 23.2, 7.2],
    ];
    for (const [px, pz, hw, hd] of palazziBoxes) {
      pushOutsideBox(pos, px, pz, hw, hd);
    }
  }

  // 3. Colonna di San Zanobi (-18.5, 74.5) & Pair of Marzocco Lions (±15.2, 64.5)
  if (pos.y <= 9.2) {
    const dxZ = pos.x + 18.5;
    const dzZ = pos.z - 74.5;
    const dZ = Math.hypot(dxZ, dzZ);
    if (dZ < 1.35) {
      const s = 1.35 / Math.max(0.01, dZ);
      pos.x = -18.5 + dxZ * s;
      pos.z = 74.5 + dzZ * s;
    }
  }
  if (pos.y <= 3.6) {
    [-15.2, 15.2].forEach((lx) => {
      pushOutsideBox(pos, lx, 64.5, 1.1, 1.1);
    });
  }

  // 4. Battistero di San Giovanni (0, 92.0) — Walkable via North (-X) & South (+X) open portals!
  const dxB = pos.x - BAPTISTERY_CENTER_X;
  const dzB = pos.z - BAPTISTERY_CENTER_Z;
  const bDist = octApothemDist(dxB, dzB);
  const inBaptNorthDoor = pos.x >= -17.0 && pos.x <= -12.4 && Math.abs(dzB) <= 1.25 && pos.y <= 5.2;
  const inBaptSouthDoor = pos.x >= 12.4 && pos.x <= 17.0 && Math.abs(dzB) <= 1.25 && pos.y <= 5.2;

  if (bDist < 13.4 && pos.y <= 30.2) {
    // Inside Baptistery: keep above marble floor, smoothly clamped below golden mosaic dome ceiling, and clear of central Font
    pos.y = THREE.MathUtils.clamp(pos.y, 2.2, 27.6);
    if (bDist > 12.7) {
      const clampScale = 12.7 / Math.max(0.01, bDist);
      pos.x = BAPTISTERY_CENTER_X + dxB * clampScale;
      pos.z = BAPTISTERY_CENTER_Z + dzB * clampScale;
    }
    const rFont = Math.hypot(pos.x - BAPTISTERY_CENTER_X, pos.z - BAPTISTERY_CENTER_Z);
    if (rFont < 3.1 && pos.y < 3.4) {
      const s = 3.1 / Math.max(0.01, rFont);
      pos.x = BAPTISTERY_CENTER_X + (pos.x - BAPTISTERY_CENTER_X) * s;
      pos.z = BAPTISTERY_CENTER_Z + (pos.z - BAPTISTERY_CENTER_Z) * s;
    }
  } else if (pos.y <= 34.0 && bDist <= 16.9 && !inBaptNorthDoor && !inBaptSouthDoor) {
    const rRadial = Math.hypot(dxB, dzB);
    if (rRadial > 0.01) {
      // Push smoothly outside exterior marble octagon
      const scale = 17.1 / Math.max(0.01, bDist);
      pos.x = BAPTISTERY_CENTER_X + dxB * scale;
      pos.z = BAPTISTERY_CENTER_Z + dzB * scale;
    }
  }

  // 5. Cathedral Interior vs Exterior Containment
  const insideCathedral = isInsideCathedralInterior(pos.x, pos.y, pos.z);
  if (insideCathedral) {
    // Keep camera eye above interior Cosmatesque marble floor
    pos.y = Math.max(pos.y, DUOMO_FLOOR_Y + 1.55);

    // Smooth pushout around the 8 Nave Pietra Serena Piers (X = ±10.2)
    if (pos.y <= 22.8) {
      const pierZs = [46.2, 26.4, 6.6, -13.2, -33.0];
      for (const pz of pierZs) {
        if (Math.abs(pos.z - pz) < 2.2) {
          [-10.2, 10.2].forEach((px) => {
            pushOutsideBox(pos, px, pz, 1.55, 1.55);
          });
        }
      }
    }

    // Bandinelli's Octagonal Marble Choir ring (R = 8.4 around (0, -58.2)) with wide open cardinal portals
    const dxC = pos.x;
    const dzC = pos.z - DUOMO_OCTAGON_CENTER_Z;
    const choirDist = octApothemDist(dxC, dzC);
    const inChoirWestGate = Math.abs(dxC) <= 1.72 && dzC >= 7.0 && dzC <= 9.6;
    const inChoirEastGate = Math.abs(dxC) <= 1.72 && dzC <= -7.0 && dzC >= -9.6;
    const inChoirSouthGate = Math.abs(dzC) <= 1.72 && dxC >= 7.0 && dxC <= 9.6;
    const inChoirNorthGate = Math.abs(dzC) <= 1.72 && dxC <= -7.0 && dxC >= -9.6;
    if (
      pos.y <= 3.3 &&
      choirDist >= 7.75 &&
      choirDist <= 9.15 &&
      !inChoirWestGate &&
      !inChoirEastGate &&
      !inChoirSouthGate &&
      !inChoirNorthGate
    ) {
      const targetDist = choirDist < 8.4 ? 7.65 : 9.25;
      const scale = targetDist / Math.max(0.01, choirDist);
      pos.x = dxC * scale;
      pos.z = DUOMO_OCTAGON_CENTER_Z + dzC * scale;
    }

    // High Altar mensa table inside Choir (0, -60.0)
    if (pos.y <= 3.9) {
      pushOutsideBox(pos, 0, DUOMO_OCTAGON_CENTER_Z - 1.8, 2.35, 1.05);
    }

    return;
  }

  // 6. Exterior Cathedral Envelope & Aerial Dome/Lantern Containment
  if (pos.y <= 44.2) {
    // West Facade & Nave/Aisles bounding envelope (respecting open central portal threshold)
    const inWestDoorway =
      Math.abs(pos.x) <= 2.0 &&
      pos.z >= DUOMO_FACADE_Z - 1.2 &&
      pos.z <= DUOMO_FACADE_Z + 2.2 &&
      pos.y <= 6.0;

    if (!inWestDoorway && pos.z >= -35.0 && pos.z <= DUOMO_FACADE_Z + 2.2 && Math.abs(pos.x) <= 21.3) {
      pushOutsideBox(pos, 0, 5.6, 21.25, 42.8);
    }

    // Exterior Octagon + Tribunes perimeter pushout (R_out = 26.2 + Tribune lobes)
    const dxOct = pos.x;
    const dzOct = pos.z - DUOMO_OCTAGON_CENTER_Z;
    const octDist = octApothemDist(dxOct, dzOct);
    if (octDist < 26.4) {
      const scale = 26.5 / Math.max(0.01, octDist);
      pos.x = dxOct * scale;
      pos.z = DUOMO_OCTAGON_CENTER_Z + dzOct * scale;
    }
    if (pos.y <= 35.5) {
      // South, North & East Tribune exterior shells
      const tribCenters: Array<[number, number]> = [
        [22.8, DUOMO_OCTAGON_CENTER_Z],
        [-22.8, DUOMO_OCTAGON_CENTER_Z],
        [0, DUOMO_OCTAGON_CENTER_Z - 22.8],
      ];
      for (const [tx, tz] of tribCenters) {
        const dxT = pos.x - tx;
        const dzT = pos.z - tz;
        const rT = Math.hypot(dxT, dzT);
        if (rT < 14.8) {
          const s = 14.9 / Math.max(0.01, rT);
          pos.x = tx + dxT * s;
          pos.z = tz + dzT * s;
        }
      }
    }
  } else if (pos.y <= 55.4) {
    // Exterior Octagonal Drum + Baccio d'Agnolo Balcony
    const dxOct = pos.x;
    const dzOct = pos.z - DUOMO_OCTAGON_CENTER_Z;
    const octDist = octApothemDist(dxOct, dzOct);
    if (octDist < 26.2) {
      const s = 26.3 / Math.max(0.01, octDist);
      pos.x = dxOct * s;
      pos.z = DUOMO_OCTAGON_CENTER_Z + dzOct * s;
    }
  } else if (pos.y <= DUOMO_DOME_TOP_Y + 1.5) {
    // Exterior Quinto Acuto Cupola shell
    const t = (pos.y - DUOMO_DOME_BASE_Y) / (DUOMO_DOME_TOP_Y - DUOMO_DOME_BASE_Y);
    const outerLimit = quintoAcutoApothem(t, 24.4, 4.9) + 1.5;
    const dxOct = pos.x;
    const dzOct = pos.z - DUOMO_OCTAGON_CENTER_Z;
    const octDist = octApothemDist(dxOct, dzOct);
    if (octDist < outerLimit) {
      const s = outerLimit / Math.max(0.01, octDist);
      pos.x = dxOct * s;
      pos.z = DUOMO_OCTAGON_CENTER_Z + dzOct * s;
    }
  } else if (pos.y <= 116.0) {
    // Exterior Marble Lantern & Verrocchio Ball/Cross clearance
    const dxOct = pos.x;
    const dzOct = pos.z - DUOMO_OCTAGON_CENTER_Z;
    const rL = Math.hypot(dxOct, dzOct);
    if (rL < 6.4) {
      const s = 6.5 / Math.max(0.01, rL);
      pos.x = dxOct * s;
      pos.z = DUOMO_OCTAGON_CENTER_Z + dzOct * s;
    }
  }
}
