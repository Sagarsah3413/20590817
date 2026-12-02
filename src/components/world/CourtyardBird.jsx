import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { playerRef } from '../../state/playerRef.js';
import { createBirdState, stepBirdState } from '../../systems/wildlife.js';

const PLUMAGE_BLUE = '#4694b2';
const BREAST_GOLD = '#f4d384';
const WING_DARK = '#242c36';
const BEAK_ORANGE = '#eb8b34';

/**
 * Autonomous courtyard songbird that flies between roofs, trees, arches,
 * benches, and signs, hopping inquisitively on perches and fluttering away
 * if the player walks closely beneath a low perch.
 */
export default function CourtyardBird() {
  const bird = useMemo(() => createBirdState(), []);
  const rootRef = useRef();
  const bodyRef = useRef();
  const leftWingRef = useRef();
  const rightWingRef = useRef();
  const headRef = useRef();
  const flapPhase = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    stepBirdState(bird, playerRef.position, dt);

    const t = clock.elapsedTime;
    const isFlying = bird.mode === 'flying';

    if (isFlying) flapPhase.current += dt * 26;
    const wingAngle = isFlying ? Math.sin(flapPhase.current) * 0.95 : 0.18;

    if (rootRef.current) {
      const hopOffset = !isFlying && Math.sin(t * 3.1) > 0.88 ? Math.abs(Math.sin(t * 14)) * 0.05 : 0;
      rootRef.current.position.set(bird.x, bird.y + hopOffset, bird.z);
      rootRef.current.rotation.y = bird.yaw;
      rootRef.current.rotation.x = bird.pitch;
    }

    if (leftWingRef.current) {
      leftWingRef.current.rotation.z = isFlying ? wingAngle : -0.25;
    }
    if (rightWingRef.current) {
      rightWingRef.current.rotation.z = isFlying ? -wingAngle : 0.25;
    }

    if (headRef.current) {
      headRef.current.rotation.y = isFlying ? 0 : Math.sin(t * 1.9) * 0.42;
      headRef.current.rotation.x = isFlying ? 0 : Math.max(0, Math.sin(t * 4.2)) * 0.18;
    }

    if (bodyRef.current) {
      bodyRef.current.rotation.x = isFlying ? 0.15 : -0.12;
    }
  });

  return (
    <group ref={rootRef} name="courtyard-bird">
      <group ref={bodyRef} position={[0, 0.08, 0]}>
        {/* Plump songbird body */}
        <mesh scale={[0.075, 0.072, 0.115]} castShadow>
          <sphereGeometry args={[1, 14, 12]} />
          <meshStandardMaterial color={PLUMAGE_BLUE} roughness={0.75} />
        </mesh>

        {/* Warm golden-cream breast */}
        <mesh position={[0, -0.015, 0.025]} scale={[0.062, 0.058, 0.088]}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial color={BREAST_GOLD} roughness={0.8} />
        </mesh>

        {/* Tail feathers */}
        <mesh position={[0, 0.015, -0.14]} rotation={[0.32, 0, 0]} scale={[0.045, 0.014, 0.11]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={WING_DARK} roughness={0.8} />
        </mesh>

        {/* Articulated left & right wings */}
        <group ref={leftWingRef} position={[-0.065, 0.02, 0]}>
          <mesh position={[-0.075, 0, -0.01]} scale={[0.15, 0.016, 0.075]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={WING_DARK} roughness={0.75} />
          </mesh>
        </group>

        <group ref={rightWingRef} position={[0.065, 0.02, 0]}>
          <mesh position={[0.075, 0, -0.01]} scale={[0.15, 0.016, 0.075]} castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={WING_DARK} roughness={0.75} />
          </mesh>
        </group>

        {/* Head, eyes & orange beak */}
        <group ref={headRef} position={[0, 0.068, 0.085]}>
          <mesh scale={[0.056, 0.054, 0.058]} castShadow>
            <sphereGeometry args={[1, 14, 12]} />
            <meshStandardMaterial color={PLUMAGE_BLUE} roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.005, 0.068]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.016, 0.045, 8]} />
            <meshStandardMaterial color={BEAK_ORANGE} roughness={0.5} />
          </mesh>
          <mesh position={[-0.036, 0.012, 0.032]}>
            <sphereGeometry args={[0.009, 8, 8]} />
            <meshStandardMaterial color="#181512" />
          </mesh>
          <mesh position={[0.036, 0.012, 0.032]}>
            <sphereGeometry args={[0.009, 8, 8]} />
            <meshStandardMaterial color="#181512" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
