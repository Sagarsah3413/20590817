import { useMemo } from 'react';
import Instanced from './Instanced.jsx';
import { cylinderGeometry, sphereGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';

const PETALS = ['#e86f8c', '#f08a3c', '#e8b04a', '#f6efe3'];

// Terracotta pots with a leafy mound and flower heads. `positions` are ground points [x, 0, z].
export default function FlowerPots({ positions, scale = 1 }) {
  const { pots, leaves, blooms } = useMemo(() => {
    const potItems = [];
    const leafItems = [];
    const bloomItems = [];
    positions.forEach((p, i) => {
      potItems.push({ position: [p[0], p[1] + 0.2 * scale, p[2]], scale: [0.22 * scale, 0.4 * scale, 0.22 * scale] });
      leafItems.push({ position: [p[0], p[1] + 0.45 * scale, p[2]], scale: [0.26 * scale, 0.18 * scale, 0.26 * scale] });
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + i;
        bloomItems.push({
          position: [p[0] + Math.cos(a) * 0.12 * scale, p[1] + (0.6 + (k % 2) * 0.05) * scale, p[2] + Math.sin(a) * 0.12 * scale],
          scale: 0.075 * scale,
          color: PETALS[(i + k) % PETALS.length],
        });
      }
    });
    return { pots: potItems, leaves: leafItems, blooms: bloomItems };
  }, [positions, scale]);

  return (
    <group>
      <Instanced geometry={cylinderGeometry} material={getMaterial('#a8552f')} items={pots} castShadow receiveShadow />
      <Instanced geometry={sphereGeometry} material={getMaterial('leafGreen')} items={leaves} />
      <Instanced geometry={sphereGeometry} material={getMaterial('#ffffff')} items={blooms} />
    </group>
  );
}
