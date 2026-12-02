import { Component, Suspense, useState } from 'react';
import { useWorld } from '../../../state/WorldStore.jsx';
import { distributeRoundRobin, nextIndex } from '../../../systems/distribute.js';
import Interactable from '../Interactable.jsx';
import { useTexture } from '@react-three/drei';
import { birthdayConfig } from '../../../config/birthdayConfig.js';
import { resolveAssetUrl } from '../../../shared/assetUrl.js';
import { boxGeometry, planeGeometry, sphereGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';
import FlowerPots from '../decor/FlowerPots.jsx';
import FairyLights from '../decor/FairyLights.jsx';
import Stars from '../decor/Stars.jsx';
import Ribbons from '../decor/Ribbons.jsx';
import { footprintAabb } from './zoneUtils.js';

// Zone B theme: warm nostalgic gold frames, fairy lights and flowers along the west wall.
const BILLBOARD_X = -11.6;
const BILLBOARD_Z = [-2, 1, 4];
const BASE_ROT = Math.PI / 2; // local +Z faces +X (into the courtyard)
const HORIZONTAL_ANGLE = -0.262; // ~15 degrees horizontal rotation to face front (toward courtyard center)
const WIDTH = 2.0;
const HEIGHT = 1.5;
const CENTER_Y = 1.9;
const DEPTH = 0.3;

// Only real placement data; the zone modules export colliders for task 4.6 to merge.
export const zoneBColliders = BILLBOARD_Z.map((z) => footprintAabb(BILLBOARD_X, z, WIDTH, DEPTH, BASE_ROT));

// World-space centres of the billboards, handy for interactable placement (task 5.4).
export const photoBillboardPositions = BILLBOARD_Z.map((z) => [BILLBOARD_X, CENTER_Y, z]);

const POTS = [[-11.2, 0, -0.5], [-11.2, 0, 2.5], [-11.2, 0, -3.6], [-11.2, 0, 5.2]];
const LIGHTS = [
  { start: [-11.3, 3.1, -3.2], end: [-11.3, 3.1, 1], },
  { start: [-11.3, 3.1, 1], end: [-11.3, 3.1, 5.2] },
];
const STARS = [[-11.3, 3.5, -2], [-11.3, 3.6, 1], [-11.3, 3.5, 4]];

// Ribbon anchors for each billboard (placed at the top corners)
const RIBBON_ANCHORS = BILLBOARD_Z.flatMap((z) => [
  [BILLBOARD_X, CENTER_Y + HEIGHT / 2 - 0.1, z - WIDTH / 2 + 0.2],
  [BILLBOARD_X, CENTER_Y + HEIGHT / 2 - 0.1, z + WIDTH / 2 - 0.2],
]);

class PhotoErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function PhotoPlane({ src }) {
  const texture = useTexture(resolveAssetUrl(src));
  return (
    <mesh geometry={planeGeometry} position={[0, CENTER_Y, 0.075]} scale={[WIDTH - 0.25, HEIGHT - 0.25, 1]}>
      <meshStandardMaterial map={texture} roughness={0.6} />
    </mesh>
  );
}

function FrameDecorations() {
  const gold = getMaterial('warmGold', { metalness: 0.7, roughness: 0.3 });
  const accent = getMaterial('#ffd700');
  
  return (
    <group>
      {/* Corner ornaments - small spheres at each corner */}
      {[
        [-WIDTH / 2, HEIGHT / 2],
        [WIDTH / 2, HEIGHT / 2],
        [-WIDTH / 2, -HEIGHT / 2],
        [WIDTH / 2, -HEIGHT / 2],
      ].map(([x, y], i) => (
        <mesh key={i} geometry={sphereGeometry} material={gold} position={[x, CENTER_Y + y, 0.08]} scale={0.08} castShadow />
      ))}
      
      {/* Decorative trim along the top */}
      <mesh geometry={boxGeometry} material={accent} position={[0, CENTER_Y + HEIGHT / 2 + 0.08, 0.06]} scale={[WIDTH - 0.15, 0.04, 0.03]} castShadow />
      
      {/* Small accent dots along the frame edges */}
      {[-0.6, 0, 0.6].map((offset, i) => (
        <group key={i}>
          <mesh geometry={sphereGeometry} material={accent} position={[offset, CENTER_Y + HEIGHT / 2 - 0.08, 0.08]} scale={0.04} />
          <mesh geometry={sphereGeometry} material={accent} position={[offset, CENTER_Y - HEIGHT / 2 + 0.08, 0.08]} scale={0.04} />
        </group>
      ))}
    </group>
  );
}

function PhotoBillboard({ z, photo }) {
  const frame = getMaterial('warmGold');
  const wood = getMaterial('darkWood');
  const postH = CENTER_Y + HEIGHT / 2 + 0.3;
  
  return (
    <group position={[BILLBOARD_X, 0, z]} rotation={[0, BASE_ROT + HORIZONTAL_ANGLE, 0]}>
      {/* Support posts - vertically straight */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={boxGeometry} material={wood} position={[s * (WIDTH / 2 - 0.1), postH / 2, -0.05]} scale={[0.14, postH, 0.14]} castShadow />
      ))}
      
      {/* Main frame */}
      <mesh geometry={boxGeometry} material={frame} position={[0, CENTER_Y, 0]} scale={[WIDTH, HEIGHT, 0.12]} castShadow receiveShadow />
      
      {/* Photo or placeholder */}
      {photo ? (
        <PhotoErrorBoundary
          fallback={
            <mesh geometry={planeGeometry} material={getMaterial('stoneWarm')} position={[0, CENTER_Y, 0.075]} scale={[WIDTH - 0.25, HEIGHT - 0.25, 1]} />
          }
        >
          <Suspense fallback={null}>
            <PhotoPlane src={photo.src} />
          </Suspense>
        </PhotoErrorBoundary>
      ) : (
        <mesh geometry={planeGeometry} material={getMaterial('stoneWarm')} position={[0, CENTER_Y, 0.075]} scale={[WIDTH - 0.25, HEIGHT - 0.25, 1]} />
      )}
      
      {/* Decorative elements */}
      <FrameDecorations />
    </group>
  );
}

function InteractiveBillboard({ z, slot }) {
  const { dispatch } = useWorld();
  const [idx, setIdx] = useState(0);
  const position = [BILLBOARD_X, CENTER_Y, z];
  const photo = slot[idx];
  const activate = () => {
    if (!photo) return;
    dispatch({ type: 'OPEN_MODAL', modal: { type: 'photo', photo } });
    setIdx((i) => nextIndex(i, slot.length));
  };
  return (
    <Interactable id={`photo-billboard-${z}`} position={position} label="View photo" onActivate={activate}>
      {/* Interactable's group sits at the billboard centre; offset back to world origin. */}
      <group position={[-position[0], -position[1], -position[2]]}>
        <PhotoBillboard z={z} photo={photo} />
      </group>
    </Interactable>
  );
}

export default function ZoneBMemoryCorner() {
  const slots = distributeRoundRobin(birthdayConfig.photos ?? [], BILLBOARD_Z.length);
  return (
    <group>
      {BILLBOARD_Z.map((z, i) => (
        <InteractiveBillboard key={z} z={z} slot={slots[i] ?? []} />
      ))}
      <FlowerPots positions={POTS} />
      <FairyLights lines={LIGHTS} count={12} sag={0.35} />
      <Stars positions={STARS} size={0.22} rotationY={BASE_ROT} />
      <Ribbons anchors={RIBBON_ANCHORS} perAnchor={2} length={0.6} />
    </group>
  );
}
