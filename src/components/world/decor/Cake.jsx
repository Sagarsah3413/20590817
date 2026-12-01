import { boxGeometry, coneGeometry, cylinderGeometry, sphereGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';

export const CAKE_RADIUS = 0.9;

// Circle collider for a cake placed at [x, y, z] (table included).
export function cakeColliders(position) {
  return [{ type: 'circle', cx: position[0], cz: position[2], radius: CAKE_RADIUS }];
}

const TIERS = [
  { r: 0.7, h: 0.35, color: '#f6efe3' },
  { r: 0.5, h: 0.3, color: '#e86f8c' },
  { r: 0.32, h: 0.25, color: '#f6efe3' },
];
const CANDLE_COUNT = 5;
const TABLE_H = 0.7;

// Tiered cake on a round table. Candle flames show only while `lit` is true.
export default function Cake({ position = [0, 0, 0], lit = false }) {
  const wood = getMaterial('darkWood');
  const cloth = getMaterial('#f6efe3');
  const candle = getMaterial('#5aa6c9');
  const flame = getMaterial('#ffd36b', { emissive: '#ffb347', emissiveIntensity: 2 });
  const cherry = getMaterial('#c4344f');

  let y = TABLE_H;
  const tierMeshes = TIERS.map((t, i) => {
    const cy = y + t.h / 2;
    y += t.h;
    return (
      <group key={i}>
        <mesh geometry={cylinderGeometry} material={getMaterial(t.color)} position={[0, cy, 0]} scale={[t.r, t.h, t.r]} castShadow receiveShadow />
        {/* frosting rim */}
        <mesh geometry={cylinderGeometry} material={getMaterial('#f08a3c')} position={[0, y - 0.02, 0]} scale={[t.r + 0.02, 0.04, t.r + 0.02]} />
      </group>
    );
  });
  const topY = y;

  return (
    <group position={position}>
      {/* table */}
      <mesh geometry={cylinderGeometry} material={wood} position={[0, TABLE_H / 2 - 0.05, 0]} scale={[0.1, TABLE_H - 0.1, 0.1]} castShadow />
      <mesh geometry={cylinderGeometry} material={cloth} position={[0, TABLE_H - 0.04, 0]} scale={[CAKE_RADIUS, 0.08, CAKE_RADIUS]} castShadow receiveShadow />
      <mesh geometry={boxGeometry} material={wood} position={[0, 0.03, 0]} scale={[0.6, 0.06, 0.6]} />
      {tierMeshes}
      <mesh geometry={sphereGeometry} material={cherry} position={[0, topY + 0.06, 0]} scale={0.07} />
      {Array.from({ length: CANDLE_COUNT }, (_, i) => {
        const a = (i / CANDLE_COUNT) * Math.PI * 2;
        const x = Math.cos(a) * 0.2;
        const z = Math.sin(a) * 0.2;
        return (
          <group key={i} position={[x, topY, z]}>
            <mesh geometry={cylinderGeometry} material={candle} position={[0, 0.1, 0]} scale={[0.025, 0.2, 0.025]} />
            {lit && (
              <mesh geometry={coneGeometry} material={flame} position={[0, 0.27, 0]} scale={[0.03, 0.09, 0.03]} />
            )}
          </group>
        );
      })}
      {lit && <pointLight position={[0, topY + 0.4, 0]} color="#ffb347" intensity={0.8} distance={4} />}
    </group>
  );
}
