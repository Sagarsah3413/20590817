import { useMemo } from 'react';
import Instanced from './Instanced.jsx';
import { boxGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';

const LENGTH = 1.4;
const DEPTH = 0.45;

// Benches are { x, z, rotationY }. The collider is the axis-aligned bounds of the rotated footprint.
export function benchColliders(benches) {
  return benches.map(({ x, z, rotationY = 0 }) => {
    const c = Math.abs(Math.cos(rotationY));
    const s = Math.abs(Math.sin(rotationY));
    const hx = (LENGTH * c + DEPTH * s) / 2;
    const hz = (LENGTH * s + DEPTH * c) / 2;
    return { type: 'aabb', minX: x - hx, maxX: x + hx, minZ: z - hz, maxZ: z + hz };
  });
}

function place(b, local, scale) {
  const [lx, ly, lz] = local;
  const c = Math.cos(b.rotationY ?? 0);
  const s = Math.sin(b.rotationY ?? 0);
  return {
    position: [b.x + lx * c + lz * s, ly, b.z - lx * s + lz * c],
    rotation: [0, b.rotationY ?? 0, 0],
    scale,
  };
}

export default function Benches({ benches }) {
  const { seats, legs } = useMemo(() => ({
    seats: benches.flatMap((b) => [
      place(b, [0, 0.42, 0], [LENGTH, 0.07, DEPTH]),
      place(b, [0, 0.72, -DEPTH / 2 + 0.03], [LENGTH, 0.3, 0.05]),
    ]),
    legs: benches.flatMap((b) => [-1, 1].map((sx) => place(b, [sx * (LENGTH / 2 - 0.1), 0.2, 0], [0.08, 0.4, DEPTH - 0.05]))),
  }), [benches]);

  return (
    <group>
      <Instanced geometry={boxGeometry} material={getMaterial('darkWood')} items={seats} castShadow receiveShadow />
      <Instanced geometry={boxGeometry} material={getMaterial('stoneWarm')} items={legs} castShadow />
    </group>
  );
}
