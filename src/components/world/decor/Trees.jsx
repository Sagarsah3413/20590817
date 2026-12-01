import { useMemo } from 'react';
import Instanced from './Instanced.jsx';
import { coneGeometry, cylinderGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';

const TRUNK_R = 0.15;

// Circle colliders for the trunks. `positions` are [x, z] pairs.
export function treeColliders(positions) {
  return positions.map(([x, z]) => ({ type: 'circle', cx: x, cz: z, radius: TRUNK_R + 0.1 }));
}

// Low-poly trees: cylinder trunk with two stacked cones. `positions` are [x, z] pairs.
export default function Trees({ positions, scale = 1 }) {
  const { trunks, lower, upper } = useMemo(() => ({
    trunks: positions.map(([x, z]) => ({ position: [x, 0.5 * scale, z], scale: [TRUNK_R * scale, scale, TRUNK_R * scale] })),
    lower: positions.map(([x, z]) => ({ position: [x, 1.5 * scale, z], scale: [0.9 * scale, 1.5 * scale, 0.9 * scale] })),
    upper: positions.map(([x, z]) => ({ position: [x, 2.4 * scale, z], scale: [0.65 * scale, 1.3 * scale, 0.65 * scale] })),
  }), [positions, scale]);

  return (
    <group>
      <Instanced geometry={cylinderGeometry} material={getMaterial('darkWood')} items={trunks} castShadow />
      <Instanced geometry={coneGeometry} material={getMaterial('leafGreen')} items={lower} castShadow />
      <Instanced geometry={coneGeometry} material={getMaterial('#6b8c42')} items={upper} castShadow />
    </group>
  );
}
