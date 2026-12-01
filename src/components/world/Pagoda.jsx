import { boxGeometry, coneGeometry, pyramidGeometry, cylinderGeometry } from '../../shared/geometries.js';
import { getMaterial } from '../../shared/materials.js';
import { pagodaLocation } from '../../data/zones.js';

// Multi-tier Newari-style pagoda temple built from boxes and cones.
const cx = (pagodaLocation.minX + pagodaLocation.maxX) / 2;
const cz = (pagodaLocation.minZ + pagodaLocation.maxZ) / 2;

export const pagodaColliders = [{ type: 'aabb', ...pagodaLocation }];

const PLINTH_H = 0.5;
const WALL_H = 0.9;
const ROOF_H = 0.7;

// Each tier: half-width of the wall block and of its overhanging roof.
const tiers = [
  { wall: 1.0, roof: 1.5 },
  { wall: 0.8, roof: 1.25 },
  { wall: 0.6, roof: 1.0 },
];

export default function Pagoda() {
  const brick = getMaterial('brickRed');
  const wood = getMaterial('darkWood');
  const stone = getMaterial('stoneWarm');
  const roofMat = getMaterial('#7a3b26');
  const gold = getMaterial('warmGold', { metalness: 0.6, roughness: 0.35 });

  let y = PLINTH_H;
  const parts = [];
  tiers.forEach((t, i) => {
    const wallY = y + WALL_H / 2;
    parts.push(
      <mesh key={`w${i}`} geometry={boxGeometry} material={brick} position={[0, wallY, 0]}
        scale={[t.wall * 2, WALL_H, t.wall * 2]} castShadow receiveShadow />,
      // wooden door/window panel on the +Z face
      <mesh key={`d${i}`} geometry={boxGeometry} material={wood} position={[0, wallY, t.wall + 0.01]}
        scale={[t.wall * 0.7, WALL_H * 0.6, 0.06]} />,
      // corner posts
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], k) => (
        <mesh key={`p${i}-${k}`} geometry={boxGeometry} material={wood}
          position={[sx * t.wall, wallY, sz * t.wall]} scale={[0.12, WALL_H, 0.12]} castShadow />
      )),
    );
    y += WALL_H;
    parts.push(
      <mesh key={`r${i}`} geometry={pyramidGeometry} material={roofMat}
        position={[0, y + ROOF_H / 2, 0]} scale={[t.roof, ROOF_H, t.roof]} castShadow receiveShadow />,
    );
    y += ROOF_H * 0.6; // next tier overlaps the roof slope
  });

  const top = y;
  return (
    <group position={[cx, 0, cz]}>
      <mesh geometry={boxGeometry} material={stone} position={[0, PLINTH_H / 2, 0]}
        scale={[3, PLINTH_H, 3]} castShadow receiveShadow />
      {parts}
      {/* spire and finial */}
      <mesh geometry={cylinderGeometry} material={gold} position={[0, top + 0.3, 0]}
        scale={[0.06, 0.8, 0.06]} castShadow />
      <mesh geometry={coneGeometry} material={gold} position={[0, top + 0.9, 0]}
        scale={[0.14, 0.5, 0.14]} castShadow />
    </group>
  );
}
