import { Text } from '@react-three/drei';
import { boxGeometry, coneGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';
import { zones, ZONE_IDS } from '../../../data/zones.js';
import birthdayConfig from '../../../config/birthdayConfig.js';
import PrayerFlags from '../decor/PrayerFlags.jsx';
import Lanterns from '../decor/Lanterns.jsx';
import FlowerPots from '../decor/FlowerPots.jsx';
import Balloons from '../decor/Balloons.jsx';
import Ribbons from '../decor/Ribbons.jsx';
import Stars from '../decor/Stars.jsx';

// Zone A: the Entrance. A decorated wooden arch the player walks through, with
// a welcome sign (decorative only, not interactive).
const zone = zones.find((z) => z.id === ZONE_IDS.A);
const CX = (zone.minX + zone.maxX) / 2;
const CZ = (zone.minZ + zone.maxZ) / 2; // arch centre line

const POST_X = 2.4; // post centre offset from the arch centre
const POST_W = 0.6; // post footprint (square)
const POST_H = 3.4;
const LINTEL_Y = POST_H + 0.25;
const SIGN_W = 3.6;
const SIGN_H = 0.9;
const SIGN_Y = LINTEL_Y + 0.25 + SIGN_H / 2;
const half = POST_W / 2;

// Two solid posts (AABBs on the XZ plane). The gap between them stays walkable.
export const zoneAEntranceColliders = [-1, 1].map((s) => ({
  type: 'aabb',
  minX: CX + s * POST_X - half,
  maxX: CX + s * POST_X + half,
  minZ: CZ - half,
  maxZ: CZ + half,
}));

// Decoration data is module-level so the arrays keep a stable identity.
const flagLines = [
  { start: [CX - 5.5, 3.6, CZ - 1.2], end: [CX - POST_X, POST_H, CZ - 0.4] },
  { start: [CX + POST_X, POST_H, CZ - 0.4], end: [CX + 5.5, 3.6, CZ - 1.2] },
  { start: [CX - POST_X, POST_H - 0.2, CZ - 0.4], end: [CX + POST_X, POST_H - 0.2, CZ - 0.4] },
];
const lanternPositions = [
  [CX - 1.2, LINTEL_Y - 0.6, CZ - 0.3],
  [CX, LINTEL_Y - 0.7, CZ - 0.3],
  [CX + 1.2, LINTEL_Y - 0.6, CZ - 0.3],
  [CX - POST_X - 0.9, 2.6, CZ - 0.3],
  [CX + POST_X + 0.9, 2.6, CZ - 0.3],
];
const flowerPositions = [
  [CX - POST_X - 0.7, 0, CZ - 0.9],
  [CX - POST_X + 0.7, 0, CZ - 0.9],
  [CX + POST_X - 0.7, 0, CZ - 0.9],
  [CX + POST_X + 0.7, 0, CZ - 0.9],
  [CX - POST_X - 1.6, 0, CZ - 0.6],
  [CX + POST_X + 1.6, 0, CZ - 0.6],
];
const balloonAnchors = [
  [CX - POST_X - 1.5, 0, CZ + 0.8],
  [CX + POST_X + 1.5, 0, CZ + 0.8],
];
const ribbonAnchors = [
  [CX - 1.8, LINTEL_Y - 0.25, CZ - 0.4],
  [CX - 0.6, LINTEL_Y - 0.25, CZ - 0.4],
  [CX + 0.6, LINTEL_Y - 0.25, CZ - 0.4],
  [CX + 1.8, LINTEL_Y - 0.25, CZ - 0.4],
];
const starPositions = [
  [CX - SIGN_W / 2 - 0.4, SIGN_Y, CZ - 0.35],
  [CX + SIGN_W / 2 + 0.4, SIGN_Y, CZ - 0.35],
  [CX - 1.2, SIGN_Y + SIGN_H / 2 + 0.3, CZ - 0.35],
  [CX, SIGN_Y + SIGN_H / 2 + 0.45, CZ - 0.35],
  [CX + 1.2, SIGN_Y + SIGN_H / 2 + 0.3, CZ - 0.35],
];

export default function ZoneAEntrance() {
  const wood = getMaterial('darkWood');
  const brick = getMaterial('brickRed');
  const gold = getMaterial('warmGold', { metalness: 0.6, roughness: 0.35 });
  const signBoard = getMaterial('#f6efe3');

  return (
    <group name="zone-a-entrance">
      <group position={[CX, 0, CZ]}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * POST_X, 0, 0]}>
            <mesh geometry={boxGeometry} material={brick} position={[0, 0.2, 0]}
              scale={[POST_W + 0.25, 0.4, POST_W + 0.25]} castShadow receiveShadow />
            <mesh geometry={boxGeometry} material={wood} position={[0, POST_H / 2, 0]}
              scale={[POST_W, POST_H, POST_W]} castShadow receiveShadow />
            <mesh geometry={coneGeometry} material={gold} position={[0, POST_H + 0.25, 0]}
              scale={[0.2, 0.4, 0.2]} castShadow />
          </group>
        ))}
        {/* lintel spanning both posts */}
        <mesh geometry={boxGeometry} material={wood} position={[0, LINTEL_Y, 0]}
          scale={[POST_X * 2 + POST_W + 0.8, 0.5, 0.6]} castShadow receiveShadow />
        {/* sign board mounted on the lintel, facing the player (-Z) */}
        <mesh geometry={boxGeometry} material={gold} position={[0, SIGN_Y, 0]}
          scale={[SIGN_W + 0.12, SIGN_H + 0.12, 0.2]} />
        <mesh geometry={boxGeometry} material={signBoard} position={[0, SIGN_Y, -0.02]}
          scale={[SIGN_W, SIGN_H, 0.2]} castShadow />
        <Text
          position={[0, SIGN_Y, -0.13]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.2}
          maxWidth={SIGN_W - 0.3}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          color="#5a2a18"
        >
          {birthdayConfig.welcomeMessage}
        </Text>
      </group>

      <PrayerFlags lines={flagLines} count={12} />
      <Lanterns positions={lanternPositions} />
      <FlowerPots positions={flowerPositions} />
      <Balloons anchors={balloonAnchors} />
      <Ribbons anchors={ribbonAnchors} />
      <Stars positions={starPositions} />
    </group>
  );
}
