import { useEffect, useRef } from 'react';
import { Text } from '@react-three/drei';
import { useWorld } from '../../../state/WorldStore.jsx';
import Interactable from '../Interactable.jsx';
import { birthdayConfig } from '../../../config/birthdayConfig.js';
import { boxGeometry } from '../../../shared/geometries.js';
import { getMaterial } from '../../../shared/materials.js';
import Balloons from '../decor/Balloons.jsx';
import GiftBoxes from '../decor/GiftBoxes.jsx';
import FlowerPots from '../decor/FlowerPots.jsx';
import FairyLights from '../decor/FairyLights.jsx';
import Bunting from '../decor/Bunting.jsx';
import Ribbons from '../decor/Ribbons.jsx';
import Stars from '../decor/Stars.jsx';
import Cake, { cakeColliders } from '../decor/Cake.jsx';
import { footprintAabb } from './zoneUtils.js';

// Zone D theme: festive pink, orange and gold, with a big sign at the north wall.
const SIGN_Z = -12;
const SIGN_ROT = 0; // local +Z faces +Z (towards the courtyard)
const SIGN_WIDTH = 7;
const SIGN_DEPTH = 0.3;
const SIGN_CENTER_Y = 2.9;
const SIGN_HEIGHT = 1.4;
const POST_X = SIGN_WIDTH / 2 - 0.2;
const POST_H = 3.8;

export const cakePosition = [0, 0, -10];

// Sign footprint plus the cake table. Merged into colliders.js in task 4.6.
export const zoneDColliders = [
  footprintAabb(0, SIGN_Z, SIGN_WIDTH, SIGN_DEPTH, 0),
  ...cakeColliders(cakePosition),
];

// World-space centre of the sign, handy for interactable placement (task 5.4).
export const birthdaySignPosition = [0, SIGN_CENTER_Y, SIGN_Z];

const BALLOON_ANCHORS = [[-4.6, 0, -11], [4.6, 0, -11], [-4.2, 0, -8.2], [4.2, 0, -8.2], [-5.2, 0, -6]];
const GIFTS = [
  { x: -1.9, z: -10.6, size: 0.55, rotationY: 0.3 },
  { x: -2.5, z: -9.6, size: 0.4, rotationY: -0.4 },
  { x: 1.9, z: -10.7, size: 0.6, rotationY: -0.2 },
  { x: 2.6, z: -9.7, size: 0.4, rotationY: 0.5 },
];
const POTS = [[-2.5, 0, -11.3], [2.5, 0, -11.3], [-4.6, 0, -9.6], [4.6, 0, -9.6]];
const LIGHTS = [
  { start: [-POST_X, POST_H, SIGN_Z + 0.2], end: [POST_X, POST_H, SIGN_Z + 0.2] },
  { start: [-POST_X, POST_H, SIGN_Z + 0.2], end: [-5.5, 3.2, -7] },
  { start: [POST_X, POST_H, SIGN_Z + 0.2], end: [5.5, 3.2, -7] },
];
const BUNTING_LINES = [
  { start: [-POST_X, 3.3, SIGN_Z + 0.2], end: [-5.6, 2.8, -8.5] },
  { start: [POST_X, 3.3, SIGN_Z + 0.2], end: [5.6, 2.8, -8.5] },
];
const RIBBON_ANCHORS = [[-2.4, 2.2, SIGN_Z + 0.2], [-0.8, 2.2, SIGN_Z + 0.2], [0.8, 2.2, SIGN_Z + 0.2], [2.4, 2.2, SIGN_Z + 0.2]];
const STARS = [[-2.6, 3.9, SIGN_Z + 0.25], [0, 4.1, SIGN_Z + 0.25], [2.6, 3.9, SIGN_Z + 0.25]];

function BirthdaySign() {
  const wood = getMaterial('darkWood');
  const board = getMaterial('#e86f8c');
  const trim = getMaterial('warmGold');
  return (
    <group position={[0, 0, SIGN_Z]} rotation={[0, SIGN_ROT, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={boxGeometry} material={wood} position={[s * POST_X, POST_H / 2, 0]} scale={[0.25, POST_H, 0.25]} castShadow />
      ))}
      <mesh geometry={boxGeometry} material={trim} position={[0, SIGN_CENTER_Y, 0.02]} scale={[SIGN_WIDTH - 0.3, SIGN_HEIGHT + 0.14, 0.12]} castShadow />
      <mesh geometry={boxGeometry} material={board} position={[0, SIGN_CENTER_Y, 0.05]} scale={[SIGN_WIDTH - 0.5, SIGN_HEIGHT, 0.08]} castShadow receiveShadow />
      <Text
        position={[0, SIGN_CENTER_Y + 0.12, 0.11]}
        fontSize={0.7}
        maxWidth={SIGN_WIDTH - 1}
        color="#fff6e0"
        anchorX="center"
        anchorY="middle"
        textAlign="center"
      >
        {birthdayConfig.birthdayMessage}
      </Text>
      <Text position={[0, SIGN_CENTER_Y - 0.4, 0.11]} fontSize={0.25} color="#fff6e0" anchorX="center" anchorY="middle">
        {birthdayConfig.recipientName}
      </Text>
    </group>
  );
}

function InteractiveBirthdaySign() {
  const { dispatch } = useWorld();
  const position = birthdaySignPosition;
  return (
    <Interactable
      id="birthday-sign"
      position={position}
      label="Read birthday note"
      onActivate={() =>
        dispatch({ type: 'OPEN_MODAL', modal: { type: 'message', body: birthdayConfig.birthdayBoardText } })
      }
    >
      <group position={[-position[0], -position[1], -position[2]]}>
        <BirthdaySign />
      </group>
    </Interactable>
  );
}

export const CELEBRATION_MODAL_DELAY_MS = 4000;

function InteractiveCake({ lit }) {
  const { dispatch } = useWorld();
  const startedRef = useRef(lit);
  startedRef.current = lit;
  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);
  const activate = () => {
    if (startedRef.current) {
      clearTimeout(timerRef.current);
      dispatch({ type: 'OPEN_CELEBRATION_MODAL' });
      return;
    }
    startedRef.current = true;
    dispatch({ type: 'START_CELEBRATION' });
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      dispatch({ type: 'OPEN_CELEBRATION_MODAL' });
    }, CELEBRATION_MODAL_DELAY_MS);
  };
  const [x, y, z] = cakePosition;
  return (
    <Interactable id="cake" position={[x, y + 1, z]} label="Light the candles" onActivate={activate}>
      <group position={[-x, -(y + 1), -z]}>
        <Cake position={cakePosition} lit={lit} />
      </group>
    </Interactable>
  );
}

export default function ZoneDBirthdayCorner({ cakeLit }) {
  const { state } = useWorld();
  const lit = cakeLit ?? state.celebrationStarted;
  return (
    <group>
      <InteractiveBirthdaySign />
      <InteractiveCake lit={lit} />
      <Balloons anchors={BALLOON_ANCHORS} perCluster={4} height={2.4} />
      <GiftBoxes boxes={GIFTS} />
      <FlowerPots positions={POTS} scale={1.2} />
      <FairyLights lines={LIGHTS} count={18} sag={0.5} />
      <Bunting lines={BUNTING_LINES} count={12} size={0.32} />
      <Ribbons anchors={RIBBON_ANCHORS} perAnchor={3} length={1.0} />
      <Stars positions={STARS} size={0.3} rotationY={SIGN_ROT} />
    </group>
  );
}
