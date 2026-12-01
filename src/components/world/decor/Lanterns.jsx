import { useMemo } from 'react';
import Instanced from './Instanced.jsx';
import { boxGeometry, cylinderGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';

// Hanging paper lanterns. `positions` are the lantern centres [x, y, z].
// Static (no flicker) so there are no per-frame updates.
export default function Lanterns({ positions, radius = 0.18, cordLength = 0.5 }) {
  const { bodies, caps, cords } = useMemo(() => ({
    bodies: positions.map((p) => ({ position: p, scale: [radius, radius * 1.5, radius] })),
    caps: positions.flatMap((p) => [
      { position: [p[0], p[1] + radius * 0.8, p[2]], scale: [radius * 0.8, 0.04, radius * 0.8] },
      { position: [p[0], p[1] - radius * 0.8, p[2]], scale: [radius * 0.8, 0.04, radius * 0.8] },
    ]),
    cords: positions.map((p) => ({
      position: [p[0], p[1] + radius * 0.8 + cordLength / 2, p[2]],
      scale: [0.012, cordLength, 0.012],
    })),
  }), [positions, radius, cordLength]);

  return (
    <group>
      <Instanced
        geometry={cylinderGeometry}
        material={getMaterial('lanternAmber', { emissive: '#ff9a2e', emissiveIntensity: 0.9 })}
        items={bodies}
      />
      <Instanced geometry={cylinderGeometry} material={getMaterial('warmGold')} items={caps} />
      <Instanced geometry={boxGeometry} material={getMaterial('darkWood')} items={cords} />
    </group>
  );
}
