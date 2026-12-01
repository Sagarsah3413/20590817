import { useMemo } from 'react';
import Instanced from './Instanced.jsx';
import { boxGeometry, sphereGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';

const COLORS = ['#e86f8c', '#f08a3c', '#e8b04a', '#5aa6c9', '#8fc46b'];

// Balloon clusters. `anchors` are ground points [x, 0, z]; each anchor gets `perCluster` balloons on strings.
export default function Balloons({ anchors, perCluster = 3, height = 2.2 }) {
  const { balloons, strings } = useMemo(() => {
    const b = [];
    const s = [];
    anchors.forEach((a, i) => {
      for (let k = 0; k < perCluster; k++) {
        const ang = (k / perCluster) * Math.PI * 2 + i;
        const h = height + (k % 2) * 0.3;
        const x = a[0] + Math.cos(ang) * 0.25;
        const z = a[2] + Math.sin(ang) * 0.25;
        b.push({ position: [x, a[1] + h, z], scale: [0.3, 0.38, 0.3], color: COLORS[(i + k) % COLORS.length] });
        s.push({ position: [(a[0] + x) / 2, a[1] + h / 2 - 0.2, (a[2] + z) / 2], scale: [0.008, h - 0.4, 0.008] });
      }
    });
    return { balloons: b, strings: s };
  }, [anchors, perCluster, height]);

  return (
    <group>
      <Instanced geometry={sphereGeometry} material={getMaterial('#ffffff', { roughness: 0.4 })} items={balloons} />
      <Instanced geometry={boxGeometry} material={getMaterial('white')} items={strings} />
    </group>
  );
}
