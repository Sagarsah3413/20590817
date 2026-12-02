import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { colliders } from '../../data/colliders.js';
import { playerRef } from '../../state/playerRef.js';
import { createFoxState, stepFoxState } from '../../systems/wildlife.js';

const FUR_ORANGE = '#d86b28';
const FUR_CREAM = '#f7ebd8';
const FUR_DARK = '#241a16';

/**
 * Autonomous courtyard fox that trots between trees, flowers, benches,
 * landmarks, and gifts, sniffing curiously and greeting the player nearby.
 */
export default function CourtyardFox() {
  const fox = useMemo(() => createFoxState(), []);
  const rootRef = useRef();
  const bodyRef = useRef();
  const headRef = useRef();
  const tailRef = useRef();
  const legFL = useRef();
  const legFR = useRef();
  const legBL = useRef();
  const legBR = useRef();
  const trotPhase = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    stepFoxState(fox, playerRef.position, colliders, dt);

    const t = clock.elapsedTime;
    const isTrotting = fox.mode === 'trotting';
    const isSniffing = fox.mode === 'sniffing';
    const isSitting = fox.mode === 'sitting' || fox.mode === 'greeting';

    if (isTrotting) trotPhase.current += dt * 11;
    const legSwing = isTrotting ? Math.sin(trotPhase.current) * 0.55 : 0;

    if (rootRef.current) {
      rootRef.current.position.set(fox.x, 0, fox.z);
      rootRef.current.rotation.y = fox.yaw;
    }

    if (bodyRef.current) {
      const targetBodyY = isSitting ? 0.25 : 0.30 + Math.abs(Math.sin(trotPhase.current)) * (isTrotting ? 0.028 : 0);
      const targetPitch = isSitting ? -0.32 : isSniffing ? 0.16 : 0;
      bodyRef.current.position.y += (targetBodyY - bodyRef.current.position.y) * Math.min(1, dt * 10);
      bodyRef.current.rotation.x += (targetPitch - bodyRef.current.rotation.x) * Math.min(1, dt * 8);
    }

    if (headRef.current) {
      const targetHeadPitch = isSniffing
        ? 0.45 + Math.sin(t * 9) * 0.12
        : isSitting
        ? 0.22
        : Math.sin(t * 2.5) * 0.04;
      const targetHeadYaw = isSniffing
        ? Math.sin(t * 3.4) * 0.28
        : fox.mode === 'greeting'
        ? Math.sin(t * 2.2) * 0.15
        : 0;
      headRef.current.rotation.x += (targetHeadPitch - headRef.current.rotation.x) * Math.min(1, dt * 8);
      headRef.current.rotation.y += (targetHeadYaw - headRef.current.rotation.y) * Math.min(1, dt * 6);
    }

    if (tailRef.current) {
      const wagSpeed = fox.mode === 'greeting' ? 11 : isSniffing ? 6 : 3.5;
      const wagAmp = fox.mode === 'greeting' ? 0.45 : 0.22;
      tailRef.current.rotation.y = Math.sin(t * wagSpeed) * wagAmp;
      tailRef.current.rotation.x = isSitting ? 0.18 : 0.45 + Math.sin(t * 3) * 0.06;
    }

    if (legFL.current) legFL.current.rotation.x = legSwing;
    if (legFR.current) legFR.current.rotation.x = -legSwing;
    if (legBL.current) legBL.current.rotation.x = isSitting ? -0.6 : -legSwing;
    if (legBR.current) legBR.current.rotation.x = isSitting ? -0.6 : legSwing;
  });

  return (
    <group ref={rootRef} name="courtyard-fox">
      <group ref={bodyRef} position={[0, 0.30, 0]}>
        {/* Torso */}
        <mesh scale={[0.14, 0.14, 0.28]} castShadow>
          <sphereGeometry args={[1, 16, 14]} />
          <meshStandardMaterial color={FUR_ORANGE} roughness={0.85} />
        </mesh>

        {/* Cream chest bib */}
        <mesh position={[0, -0.02, 0.19]} scale={[0.105, 0.11, 0.12]} castShadow>
          <sphereGeometry args={[1, 14, 12]} />
          <meshStandardMaterial color={FUR_CREAM} roughness={0.88} />
        </mesh>

        {/* Four articulated legs with dark paws */}
        {[
          { ref: legFL, pos: [-0.075, -0.08, 0.15] },
          { ref: legFR, pos: [0.075, -0.08, 0.15] },
          { ref: legBL, pos: [-0.08, -0.08, -0.15] },
          { ref: legBR, pos: [0.08, -0.08, -0.15] },
        ].map((leg, i) => (
          <group key={i} ref={leg.ref} position={leg.pos}>
            <mesh position={[0, -0.09, 0]} castShadow>
              <capsuleGeometry args={[0.032, 0.14, 6, 10]} />
              <meshStandardMaterial color={FUR_ORANGE} roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.19, 0.01]} castShadow>
              <sphereGeometry args={[0.034, 10, 10]} />
              <meshStandardMaterial color={FUR_DARK} roughness={0.9} />
            </mesh>
          </group>
        ))}

        {/* Fluffy tail with cream tip */}
        <group ref={tailRef} position={[0, 0.04, -0.25]}>
          <mesh position={[0, 0.05, -0.15]} rotation={[-0.4, 0, 0]} scale={[0.085, 0.085, 0.22]} castShadow>
            <sphereGeometry args={[1, 14, 12]} />
            <meshStandardMaterial color={FUR_ORANGE} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.12, -0.32]} scale={[0.065, 0.065, 0.1]} castShadow>
            <sphereGeometry args={[1, 12, 10]} />
            <meshStandardMaterial color={FUR_CREAM} roughness={0.88} />
          </mesh>
        </group>

        {/* Head, snout, ears, eyes */}
        <group ref={headRef} position={[0, 0.15, 0.23]}>
          <mesh scale={[0.125, 0.115, 0.13]} castShadow>
            <sphereGeometry args={[1, 16, 14]} />
            <meshStandardMaterial color={FUR_ORANGE} roughness={0.85} />
          </mesh>

          {/* Cream cheek puffs */}
          <mesh position={[-0.065, -0.025, 0.04]} scale={[0.075, 0.065, 0.07]}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshStandardMaterial color={FUR_CREAM} roughness={0.88} />
          </mesh>
          <mesh position={[0.065, -0.025, 0.04]} scale={[0.075, 0.065, 0.07]}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshStandardMaterial color={FUR_CREAM} roughness={0.88} />
          </mesh>

          {/* Tapered snout & dark nose */}
          <mesh position={[0, -0.025, 0.125]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <coneGeometry args={[0.055, 0.14, 12]} />
            <meshStandardMaterial color={FUR_CREAM} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.022, 0.195]}>
            <sphereGeometry args={[0.018, 10, 10]} />
            <meshStandardMaterial color={FUR_DARK} roughness={0.5} />
          </mesh>

          {/* Eyes */}
          <mesh position={[-0.052, 0.025, 0.105]}>
            <sphereGeometry args={[0.016, 10, 10]} />
            <meshStandardMaterial color={FUR_DARK} roughness={0.35} />
          </mesh>
          <mesh position={[0.052, 0.025, 0.105]}>
            <sphereGeometry args={[0.016, 10, 10]} />
            <meshStandardMaterial color={FUR_DARK} roughness={0.35} />
          </mesh>

          {/* Pointed fox ears */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.075, 0.105, -0.01]} rotation={[0.1, 0, -side * 0.2]}>
              <mesh castShadow>
                <coneGeometry args={[0.045, 0.13, 10]} />
                <meshStandardMaterial color={FUR_ORANGE} roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.045, 0]}>
                <coneGeometry args={[0.024, 0.055, 10]} />
                <meshStandardMaterial color={FUR_DARK} roughness={0.9} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
