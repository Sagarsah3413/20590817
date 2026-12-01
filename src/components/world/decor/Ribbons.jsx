import { useMemo } from 'react';
import { DoubleSide } from 'three';
import Instanced from './Instanced.jsx';
import { planeGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';

const COLORS = ['#e86f8c', '#e8b04a', '#f08a3c', '#f6efe3'];

// Hanging streamers. `anchors` are the top points [x, y, z]; each anchor gets `perAnchor` strips.
export default function Ribbons({ anchors, perAnchor = 3, length = 1.2, width = 0.08 }) {
  const items = useMemo(() => anchors.flatMap((a, i) =>
    Array.from({ length: perAnchor }, (_, k) => ({
      position: [a[0] + (k - (perAnchor - 1) / 2) * 0.12, a[1] - length / 2 + (k % 2) * 0.08, a[2]],
      rotation: [0, (i + k) * 0.7, ((k % 2 ? 1 : -1) * 0.08)],
      scale: [width, length - (k % 2) * 0.15, 1],
      color: COLORS[(i + k) % COLORS.length],
    }))), [anchors, perAnchor, length, width]);

  return <Instanced geometry={planeGeometry} material={getMaterial('#ffffff', { side: DoubleSide })} items={items} />;
}
