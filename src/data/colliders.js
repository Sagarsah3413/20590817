// Collision data, kept separate from rendering JSX.
// Shapes (XZ plane):
//   { type: 'aabb',   minX, maxX, minZ, maxZ }
//   { type: 'circle', cx, cz, radius }
//
// `colliders` is the merged list of every solid in the scene: buildings,
// pagoda, stupa, zones A-D (including the cake) and the trees/benches that
// Scene.jsx mounts. Identical shapes are only included once.

import { buildingColliders } from '../components/world/CourtyardBuildings.jsx';
import { pagodaColliders } from '../components/world/Pagoda.jsx';
import { stupaColliders } from '../components/world/Stupa.jsx';
import { zoneAEntranceColliders } from '../components/world/zones/ZoneAEntrance.jsx';
import { zoneBColliders } from '../components/world/zones/ZoneBMemoryCorner.jsx';
import { zoneCColliders } from '../components/world/zones/ZoneCMessageCorner.jsx';
import { zoneDColliders } from '../components/world/zones/ZoneDBirthdayCorner.jsx';
import { treeColliders } from '../components/world/decor/Trees.jsx';
import { benchColliders } from '../components/world/decor/Benches.jsx';
import { treePositions, benches } from './decorLayout.js';

// Walkable area. The player's centre is kept inside this rectangle, inset by
// the player radius (see collision.js).
export const boundary = { minX: -14, maxX: 14, minZ: -14, maxZ: 14 };

const shapeKey = (c) =>
  c.type === 'circle'
    ? `c:${c.cx}:${c.cz}:${c.radius}`
    : `a:${c.minX}:${c.maxX}:${c.minZ}:${c.maxZ}`;

/** Flatten and drop shapes already seen (same geometry). */
export function mergeColliders(...lists) {
  const seen = new Set();
  const out = [];
  for (const shape of lists.flat()) {
    const key = shapeKey(shape);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(shape);
  }
  return out;
}

export const colliders = mergeColliders(
  buildingColliders,
  pagodaColliders,
  stupaColliders,
  zoneAEntranceColliders,
  zoneBColliders,
  zoneCColliders,
  zoneDColliders,
  treeColliders(treePositions),
  benchColliders(benches),
);

export function addColliders(...shapes) {
  colliders.push(...mergeColliders(shapes).filter((s) => !colliders.some((c) => shapeKey(c) === shapeKey(s))));
}
