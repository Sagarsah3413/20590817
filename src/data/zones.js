// Layout data for the courtyard. World units; the walkable area is a square
// centred on the origin (see colliders.js `boundary`). -Z is "north".

export const ZONE_IDS = {
  A: 'zoneA',
  B: 'zoneB',
  C: 'zoneC',
  D: 'zoneD',
};

// Zone bounds are axis-aligned rectangles on the XZ plane. They are used for
// zone tracking only (not collision) and do not overlap each other.
export const zones = [
  { id: ZONE_IDS.D, name: 'Birthday Corner', minX: -6, maxX: 6, minZ: -13, maxZ: -7 },
  { id: ZONE_IDS.B, name: 'Memory Corner', minX: -13, maxX: -5, minZ: -6, maxZ: 4 },
  { id: ZONE_IDS.C, name: 'Message Corner', minX: 5, maxX: 13, minZ: -6, maxZ: 4 },
  { id: ZONE_IDS.A, name: 'Entrance', minX: -6, maxX: 6, minZ: 5, maxZ: 13 },
];

export function getZoneAt(x, z) {
  for (const zone of zones) {
    if (x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ) {
      return zone;
    }
  }
  return null;
}

// Player start. Outside all solids and all zones, in the middle of the south
// path, looking south (+Z) towards the Zone A arch.
// rotationY convention: forward = (sin(rotationY), cos(rotationY)) on (x, z),
// so facing +Z is rotationY = 0.
export const spawnPoint = { x: 0, y: 0, z: -5, rotationY: 0 };

// Landmark placement (also used to build the matching colliders).
export const stupaLocation = { x: 0, z: 1.5, radius: 2.2 };
export const pagodaLocation = { minX: 9, maxX: 12, minZ: -12, maxZ: -9 };
