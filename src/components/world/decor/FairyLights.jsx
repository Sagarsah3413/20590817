import { useMemo } from 'react';
import Instanced, { sagPoints, stringItem } from './Instanced.jsx';
import { boxGeometry, sphereGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';

// Strings of small glowing bulbs. `lines` is [{ start, end }]. Static, no per-frame updates.
export default function FairyLights({ lines, count = 16, sag = 0.3 }) {
  const { bulbs, wires } = useMemo(() => {
    const bulbItems = [];
    const wireItems = [];
    lines.forEach(({ start, end }) => {
      const curve = sagPoints(start, end, 9, sag);
      for (let i = 0; i < curve.length - 1; i++) wireItems.push(stringItem(curve[i], curve[i + 1], 0.01));
      sagPoints(start, end, count, sag).forEach((p) => {
        bulbItems.push({ position: [p[0], p[1] - 0.04, p[2]], scale: 0.045 });
      });
    });
    return { bulbs: bulbItems, wires: wireItems };
  }, [lines, count, sag]);

  return (
    <group>
      <Instanced geometry={boxGeometry} material={getMaterial('darkWood')} items={wires} />
      <Instanced
        geometry={sphereGeometry}
        material={getMaterial('#fff1c2', { emissive: '#ffd36b', emissiveIntensity: 1.2 })}
        items={bulbs}
      />
    </group>
  );
}
