import { useMemo } from 'react';
import { DoubleSide } from 'three';
import Instanced, { sagPoints, stringItem } from './Instanced.jsx';
import { boxGeometry, triangleGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';

// Strings of hanging triangles. `lines` is [{ start:[x,y,z], end:[x,y,z] }].
// Shared by PrayerFlags and Bunting. Static: matrices are written once.
export default function Garland({ lines, colors, count = 12, size = 0.35, sag = 0.3, stringColor = 'darkWood' }) {
  const { flags, strings } = useMemo(() => {
    const flagItems = [];
    const stringItems = [];
    lines.forEach(({ start, end }) => {
      // Sample the sagging curve densely so the string follows it.
      const curve = sagPoints(start, end, 9, sag);
      for (let i = 0; i < curve.length - 1; i++) stringItems.push(stringItem(curve[i], curve[i + 1]));
      const yaw = Math.atan2(-(end[2] - start[2]), end[0] - start[0]);
      sagPoints(start, end, count + 2, sag).slice(1, -1).forEach((p, i) => {
        flagItems.push({
          position: [p[0], p[1] - 0.01, p[2]],
          rotation: [0, yaw, 0],
          scale: [size, size * 1.1, 1],
          color: colors[i % colors.length],
        });
      });
    });
    return { flags: flagItems, strings: stringItems };
  }, [lines, colors, count, size, sag]);

  return (
    <group>
      <Instanced geometry={boxGeometry} material={getMaterial(stringColor)} items={strings} />
      <Instanced geometry={triangleGeometry} material={getMaterial('#ffffff', { side: DoubleSide })} items={flags} />
    </group>
  );
}
