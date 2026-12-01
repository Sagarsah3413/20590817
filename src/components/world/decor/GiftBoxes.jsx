import { useMemo } from 'react';
import Instanced from './Instanced.jsx';
import { boxGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';

const WRAPS = ['#e86f8c', '#5aa6c9', '#8fc46b', '#f08a3c'];

// Gift boxes: { x, z, size, rotationY }. Small enough to need no collider.
export default function GiftBoxes({ boxes }) {
  const { bodies, ribbons } = useMemo(() => {
    const b = [];
    const r = [];
    boxes.forEach(({ x, z, size = 0.5, rotationY = 0 }, i) => {
      b.push({ position: [x, size / 2, z], rotation: [0, rotationY, 0], scale: [size, size, size], color: WRAPS[i % WRAPS.length] });
      r.push(
        { position: [x, size / 2, z], rotation: [0, rotationY, 0], scale: [size * 1.04, size * 1.04, size * 0.15] },
        { position: [x, size / 2, z], rotation: [0, rotationY, 0], scale: [size * 0.15, size * 1.04, size * 1.04] },
        { position: [x, size + 0.04, z], rotation: [0, rotationY + Math.PI / 4, 0], scale: [size * 0.3, size * 0.12, size * 0.12] },
      );
    });
    return { bodies: b, ribbons: r };
  }, [boxes]);

  return (
    <group>
      <Instanced geometry={boxGeometry} material={getMaterial('#ffffff')} items={bodies} castShadow receiveShadow />
      <Instanced geometry={boxGeometry} material={getMaterial('warmGold')} items={ribbons} />
    </group>
  );
}
