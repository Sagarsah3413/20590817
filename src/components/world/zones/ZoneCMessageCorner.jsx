import { useState } from 'react';
import { Text } from '@react-three/drei';
import { useWorld } from '../../../state/WorldStore.jsx';
import { nextIndex, distributeRoundRobin } from '../../../systems/distribute.js';
import Interactable from '../Interactable.jsx';
import { birthdayConfig } from '../../../config/birthdayConfig.js';
import { boxGeometry, sphereGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';
import FlowerPots from '../decor/FlowerPots.jsx';
import Ribbons from '../decor/Ribbons.jsx';
import Bunting from '../decor/Bunting.jsx';
import Stars from '../decor/Stars.jsx';
import { footprintAabb } from './zoneUtils.js';

// Zone C theme: sage-green wooden letter boards with ribbons and bunting along the east wall.
const BOARD_X = 11.6;
const BOARD_Z = [-2, 1, 4];
const BASE_ROT = -Math.PI / 2; // local +Z faces -X (into the courtyard)
const HORIZONTAL_ANGLE = 0.262; // ~15 degrees horizontal rotation to face front (toward courtyard center)
const WIDTH = 2.0;
const HEIGHT = 1.5;
const CENTER_Y = 1.7;
const DEPTH = 0.3;
const BOARD_COLOR = '#6f8f5a';
const TEXT_COLOR = '#fff6e0';

export const zoneCColliders = BOARD_Z.map((z) => footprintAabb(BOARD_X, z, WIDTH, DEPTH, BASE_ROT));

// World-space centres of the boards, handy for interactable placement (task 5.4).
export const messageBoardPositions = BOARD_Z.map((z) => [BOARD_X, CENTER_Y, z]);

const POTS = [[11.2, 0, -0.5], [11.2, 0, 2.5], [11.2, 0, -3.6], [11.2, 0, 5.2]];
const RIBBON_ANCHORS = [[11.3, 3.2, -3], [11.3, 3.2, 0], [11.3, 3.2, 2], [11.3, 3.2, 5]];
const BUNTING_LINES = [
  { start: [11.3, 3.4, -3.2], end: [11.3, 3.4, 1] },
  { start: [11.3, 3.4, 1], end: [11.3, 3.4, 5.2] },
];
const STARS = [[11.3, 3.9, -2], [11.3, 4.0, 1], [11.3, 3.9, 4]];

function BoardDecorations() {
  const gold = getMaterial('warmGold', { metalness: 0.7, roughness: 0.3 });
  const accent = getMaterial('#8faf6a');
  
  return (
    <group>
      {/* Corner ornaments - small spheres at each corner */}
      {[
        [-WIDTH / 2, HEIGHT / 2],
        [WIDTH / 2, HEIGHT / 2],
        [-WIDTH / 2, -HEIGHT / 2],
        [WIDTH / 2, -HEIGHT / 2],
      ].map(([x, y], i) => (
        <mesh key={i} geometry={sphereGeometry} material={gold} position={[x, CENTER_Y + y, 0.09]} scale={0.08} castShadow />
      ))}
      
      {/* Decorative trim along the top */}
      <mesh geometry={boxGeometry} material={accent} position={[0, CENTER_Y + HEIGHT / 2 + 0.07, 0.08]} scale={[WIDTH - 0.15, 0.03, 0.02]} castShadow />
      
      {/* Small accent dots along the frame edges */}
      {[-0.6, 0, 0.6].map((offset, i) => (
        <group key={i}>
          <mesh geometry={sphereGeometry} material={gold} position={[offset, CENTER_Y + HEIGHT / 2 - 0.08, 0.09]} scale={0.04} />
          <mesh geometry={sphereGeometry} material={gold} position={[offset, CENTER_Y - HEIGHT / 2 + 0.08, 0.09]} scale={0.04} />
        </group>
      ))}
    </group>
  );
}

function MessageBoard({ z, entry }) {
  const wood = getMaterial('darkWood');
  const board = getMaterial(BOARD_COLOR);
  const trim = getMaterial('warmGold');
  const postH = CENTER_Y + HEIGHT / 2 + 0.2;
  
  return (
    <group position={[BOARD_X, 0, z]} rotation={[0, BASE_ROT + HORIZONTAL_ANGLE, 0]}>
      {/* Support posts - vertically straight */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={boxGeometry} material={wood} position={[s * (WIDTH / 2 - 0.1), postH / 2, -0.05]} scale={[0.14, postH, 0.14]} castShadow />
      ))}
      
      {/* Frame and board */}
      <mesh geometry={boxGeometry} material={trim} position={[0, CENTER_Y, -0.01]} scale={[WIDTH + 0.1, HEIGHT + 0.1, 0.1]} castShadow />
      <mesh geometry={boxGeometry} material={board} position={[0, CENTER_Y, 0.05]} scale={[WIDTH - 0.1, HEIGHT - 0.1, 0.06]} castShadow receiveShadow />
      
      {/* Text content */}
      {entry && (
        <>
          <Text position={[0, CENTER_Y + 0.45, 0.1]} fontSize={0.17} maxWidth={WIDTH - 0.4} color={TEXT_COLOR} anchorX="center" anchorY="middle" textAlign="center">
            {entry.title}
          </Text>
          <Text position={[0, CENTER_Y - 0.15, 0.1]} fontSize={0.1} maxWidth={WIDTH - 0.4} color={TEXT_COLOR} anchorX="center" anchorY="middle" textAlign="center">
            {entry.body}
          </Text>
        </>
      )}
      
      {/* Decorative elements */}
      <BoardDecorations />
    </group>
  );
}

function InteractiveBoard({ z, slot }) {
  const { dispatch } = useWorld();
  const [idx, setIdx] = useState(0);
  const position = [BOARD_X, CENTER_Y, z];
  const entry = slot[idx];
  const activate = () => {
    if (!entry) return;
    dispatch({ type: 'OPEN_MODAL', modal: { type: 'message', title: entry.title, body: entry.body } });
    setIdx((i) => nextIndex(i, slot.length));
  };
  return (
    <Interactable id={`message-board-${z}`} position={position} label="Read message" onActivate={activate}>
      <group position={[-position[0], -position[1], -position[2]]}>
        <MessageBoard z={z} entry={entry} />
      </group>
    </Interactable>
  );
}

export default function ZoneCMessageCorner() {
  const slots = distributeRoundRobin(birthdayConfig.messageBoards ?? [], BOARD_Z.length);
  return (
    <group>
      {BOARD_Z.map((z, i) => (
        <InteractiveBoard key={z} z={z} slot={slots[i] ?? []} />
      ))}
      <FlowerPots positions={POTS} />
      <Ribbons anchors={RIBBON_ANCHORS} perAnchor={3} length={1.0} />
      <Bunting lines={BUNTING_LINES} count={10} size={0.28} />
      <Stars positions={STARS} size={0.22} rotationY={BASE_ROT} />
    </group>
  );
}
