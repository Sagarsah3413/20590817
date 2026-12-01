import { useMemo } from 'react';
import Instanced from './Instanced.jsx';
import { starGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';

// Emissive gold stars. `positions` are [x, y, z]; they face +Z unless `rotationY` is given.
export default function Stars({ positions, size = 0.2, rotationY = 0 }) {
  const items = useMemo(() => positions.map((p, i) => ({
    position: p,
    rotation: [0, rotationY, ((i * 0.37) % 0.6) - 0.3],
    scale: size,
  })), [positions, size, rotationY]);

  return (
    <Instanced
      geometry={starGeometry}
      material={getMaterial('warmGold', { emissive: '#e8b04a', emissiveIntensity: 0.8 })}
      items={items}
    />
  );
}
