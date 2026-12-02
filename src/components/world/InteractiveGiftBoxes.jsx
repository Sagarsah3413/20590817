import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import Interactable from './Interactable.jsx';
import { useWorld } from '../../state/WorldStore.jsx';
import { birthdayConfig } from '../../config/birthdayConfig.js';
import { boxGeometry, sphereGeometry } from '../../shared/geometries.js';
import { getMaterial } from '../../shared/materials.js';

const GIFT_SPOTS = [
  { id: 'gift-entrance', pos: [3.6, 0, 7.2], rot: -0.35, wrap: '#e86f8c' },
  { id: 'gift-stupa', pos: [-3.2, 0, 2.8], rot: 0.42, wrap: '#f08a3c' },
  { id: 'gift-pagoda', pos: [6.8, 0, -8.5], rot: -0.22, wrap: '#5aa6c9' },
  { id: 'gift-memory', pos: [-6.2, 0, -5.8], rot: 0.55, wrap: '#c874d9' },
  { id: 'gift-message', pos: [6.2, 0, -2.2], rot: -0.48, wrap: '#8fc46b' },
  { id: 'gift-birthday', pos: [-3.8, 0, -7.2], rot: 0.28, wrap: '#e86f8c' },
];

function GiftBoxMesh({ wrapColor, rot, opened }) {
  const sparkleRef = useRef();
  const wrapMat = getMaterial(wrapColor, { roughness: 0.55 });
  const goldMat = getMaterial('warmGold', { metalness: 0.45, roughness: 0.35 });
  const glowMat = getMaterial('#ffd6e4', { emissive: '#ff8fb3', emissiveIntensity: 1.1 });

  useFrame(({ clock }) => {
    if (sparkleRef.current && !opened) {
      const t = clock.elapsedTime;
      sparkleRef.current.position.y = 0.84 + Math.sin(t * 2.8) * 0.06;
      sparkleRef.current.rotation.y = t * 1.4;
    }
  });

  const size = 0.52;
  const lidY = opened ? size + 0.09 : size * 0.96;
  const lidTilt = opened ? -0.38 : 0;

  return (
    <group rotation={[0, rot, 0]}>
      {/* Box body */}
      <mesh geometry={boxGeometry} material={wrapMat} position={[0, size * 0.45, 0]} scale={[size, size * 0.9, size]} castShadow receiveShadow />
      {/* Cross ribbons on body */}
      <mesh geometry={boxGeometry} material={goldMat} position={[0, size * 0.45, 0]} scale={[size * 1.03, size * 0.9, size * 0.16]} />
      <mesh geometry={boxGeometry} material={goldMat} position={[0, size * 0.45, 0]} scale={[size * 0.16, size * 0.9, size * 1.03]} />

      {/* Lid + golden bow (tilts open slightly once read) */}
      <group position={[0, lidY, opened ? -0.06 : 0]} rotation={[lidTilt, 0, 0]}>
        <mesh geometry={boxGeometry} material={wrapMat} scale={[size * 1.08, 0.1, size * 1.08]} castShadow />
        <mesh geometry={boxGeometry} material={goldMat} position={[0, 0.005, 0]} scale={[size * 1.1, 0.105, size * 0.16]} />
        <mesh geometry={boxGeometry} material={goldMat} position={[0, 0.005, 0]} scale={[size * 0.16, 0.105, size * 1.1]} />
        <mesh geometry={boxGeometry} material={goldMat} position={[0, 0.085, 0]} rotation={[0, Math.PI / 4, 0]} scale={[0.17, 0.08, 0.08]} />
        <mesh geometry={boxGeometry} material={goldMat} position={[0, 0.085, 0]} rotation={[0, -Math.PI / 4, 0]} scale={[0.17, 0.08, 0.08]} />
      </group>

      {/* Subtle floating gem above unopened boxes */}
      {!opened && (
        <mesh ref={sparkleRef} geometry={sphereGeometry} material={glowMat} position={[0, 0.84, 0]} scale={[0.075, 0.095, 0.075]} />
      )}
    </group>
  );
}

function InteractiveGift({ spot, wish }) {
  const { dispatch } = useWorld();
  const [opened, setOpened] = useState(false);

  const activate = () => {
    setOpened(true);
    dispatch({
      type: 'OPEN_MODAL',
      modal: {
        type: 'message',
        title: wish.title,
        body: wish.body,
      },
    });
  };

  return (
    <Interactable
      id={spot.id}
      position={[spot.pos[0], 0.4, spot.pos[2]]}
      label={opened ? 'Read birthday wish again' : 'Open gift box'}
      onActivate={activate}
    >
      <group position={[0, -0.4, 0]}>
        <GiftBoxMesh wrapColor={spot.wrap} rot={spot.rot} opened={opened} />
      </group>
    </Interactable>
  );
}

/**
 * Interactive gift boxes placed across the courtyard; each opens a flirty
 * birthday wish modal when activated.
 */
export default function InteractiveGiftBoxes() {
  const wishes = birthdayConfig.flirtyGifts ?? [];
  if (wishes.length === 0) return null;

  return (
    <group name="interactive-gift-boxes">
      {GIFT_SPOTS.map((spot, i) => (
        <InteractiveGift key={spot.id} spot={spot} wish={wishes[i % wishes.length]} />
      ))}
    </group>
  );
}
