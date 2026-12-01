import { useLayoutEffect, useMemo, useRef } from 'react';
import { Object3D } from 'three';
import { boxGeometry } from '../../shared/geometries.js';
import { getMaterial } from '../../shared/materials.js';

// Path rectangles in world units with integer edges: [minX, maxX, minZ, maxZ].
// A loop around the stupa (x +-5, z -4..7) plus one spoke to each zone.
// Every rectangle stays clear of the stupa circle (centre (0,1.5), r 2.2),
// the pagoda (x 9..12, z -12..-9) and the spawn point (0,4), so paths are
// never obstructed by a solid.
export const pathRects = [
  // Ring around the stupa
  [-5, 5, -4, -2],
  [-5, 5, 5, 7],
  [-5, -3, -4, 7],
  [3, 5, -4, 7],
  // Spokes: D (north), B (west), C (east), A (south)
  [-1, 1, -11, -4],
  [-11, -5, 0, 2],
  [5, 11, 0, 2],
  [-1, 1, 7, 11],
];

// Unique 1x1 tile cells (overlapping rects never produce duplicate tiles).
export function buildPathTiles(rects = pathRects) {
  const seen = new Set();
  const tiles = [];
  for (const [x0, x1, z0, z1] of rects) {
    for (let x = x0; x < x1; x++) {
      for (let z = z0; z < z1; z++) {
        const key = `${x},${z}`;
        if (seen.has(key)) continue;
        seen.add(key);
        tiles.push({ x: x + 0.5, z: z + 0.5 });
      }
    }
  }
  return tiles;
}

export default function BrickPath() {
  const ref = useRef();
  const tiles = useMemo(() => buildPathTiles(), []);

  // Static: matrices set once.
  useLayoutEffect(() => {
    const dummy = new Object3D();
    tiles.forEach((t, i) => {
      dummy.position.set(t.x, 0.03, t.z);
      dummy.scale.set(0.94, 0.06, 0.94);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [tiles]);

  return (
    <instancedMesh
      ref={ref}
      args={[boxGeometry, getMaterial('#a65a3c'), tiles.length]}
      receiveShadow
    />
  );
}
