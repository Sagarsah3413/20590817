import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Object3D } from 'three';
import { planeGeometry, sphereGeometry } from '../../shared/geometries.js';
import { getMaterial } from '../../shared/materials.js';

const FIREFLY_COUNT = 26;
const PETAL_COUNT = 28;

const BUTTERFLIES = [
  { cx: -7, cy: 1.35, cz: -9, rx: 1.3, rz: 1.1, speed: 1.2, phase: 0.0, color: '#f49bb4' },
  { cx: 7, cy: 1.25, cz: 2.2, rx: 1.1, rz: 1.3, speed: 1.35, phase: 1.4, color: '#ffd36b' },
  { cx: -7, cy: 1.3, cz: 2.2, rx: 1.2, rz: 1.0, speed: 1.15, phase: 2.7, color: '#9ed8f6' },
  { cx: 7, cy: 1.4, cz: -3, rx: 1.4, rz: 1.0, speed: 1.25, phase: 4.1, color: '#f7b267' },
  { cx: 0, cy: 1.6, cz: -6.5, rx: 2.0, rz: 1.2, speed: 1.05, phase: 5.2, color: '#f49bb4' },
];

function Butterfly({ spec }) {
  const groupRef = useRef();
  const leftWing = useRef();
  const rightWing = useRef();
  const wingMat = useMemo(() => getMaterial(spec.color, { roughness: 0.5 }), [spec.color]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * spec.speed + spec.phase;
    const x = spec.cx + Math.sin(t) * spec.rx;
    const z = spec.cz + Math.sin(t * 2) * spec.rz * 0.55;
    const y = spec.cy + Math.sin(t * 2.7) * 0.28;

    const dx = Math.cos(t) * spec.rx * spec.speed;
    const dz = Math.cos(t * 2) * spec.rz * 1.1 * spec.speed;

    if (groupRef.current) {
      groupRef.current.position.set(x, y, z);
      groupRef.current.rotation.y = Math.atan2(dx, dz);
    }

    const flap = Math.sin(clock.elapsedTime * 16 + spec.phase) * 0.85;
    if (leftWing.current) leftWing.current.rotation.z = flap;
    if (rightWing.current) rightWing.current.rotation.z = -flap;
  });

  return (
    <group ref={groupRef}>
      <group ref={leftWing} position={[-0.015, 0, 0]}>
        <mesh position={[-0.045, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.09, 0.11, 1]} geometry={planeGeometry} material={wingMat} />
      </group>
      <group ref={rightWing} position={[0.015, 0, 0]}>
        <mesh position={[0.045, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.09, 0.11, 1]} geometry={planeGeometry} material={wingMat} />
      </group>
    </group>
  );
}

/**
 * Adds living golden-hour fireflies, drifting flower petals, and fluttering
 * butterflies across the courtyard.
 */
export default function AmbientLife() {
  const fireflyMesh = useRef();
  const petalMesh = useRef();
  const dummy = useMemo(() => new Object3D(), []);

  const fireflies = useMemo(
    () =>
      Array.from({ length: FIREFLY_COUNT }, (_, i) => ({
        baseX: Math.sin(i * 2.4) * 10.5,
        baseY: 0.9 + (i % 5) * 0.45,
        baseZ: Math.cos(i * 1.9) * 10.5,
        radius: 0.6 + (i % 4) * 0.35,
        speed: 0.55 + (i % 5) * 0.14,
        phase: i * 1.37,
      })),
    [],
  );

  const petals = useMemo(
    () =>
      Array.from({ length: PETAL_COUNT }, (_, i) => ({
        x0: ((i * 7.3) % 23) - 11.5,
        z0: ((i * 11.1) % 23) - 11.5,
        speed: 0.35 + (i % 4) * 0.09,
        phase: i * 0.91,
        sway: 0.45 + (i % 3) * 0.25,
      })),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    if (fireflyMesh.current) {
      for (let i = 0; i < FIREFLY_COUNT; i++) {
        const f = fireflies[i];
        const a = t * f.speed + f.phase;
        const pulse = 0.022 + Math.max(0, Math.sin(t * 3.1 + f.phase)) * 0.022;
        dummy.position.set(
          f.baseX + Math.sin(a) * f.radius,
          f.baseY + Math.sin(a * 1.6) * 0.32,
          f.baseZ + Math.cos(a * 0.85) * f.radius,
        );
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(pulse, pulse, pulse);
        dummy.updateMatrix();
        fireflyMesh.current.setMatrixAt(i, dummy.matrix);
      }
      fireflyMesh.current.instanceMatrix.needsUpdate = true;
    }

    if (petalMesh.current) {
      for (let i = 0; i < PETAL_COUNT; i++) {
        const p = petals[i];
        const cycle = (t * p.speed + p.phase) % 5.2;
        const y = 5.4 - cycle;
        dummy.position.set(
          p.x0 + Math.sin(t * 1.1 + p.phase) * p.sway,
          Math.max(0.05, y),
          p.z0 + Math.cos(t * 0.9 + p.phase) * p.sway,
        );
        dummy.rotation.set(t * 1.4 + p.phase, t * 1.1, p.phase);
        dummy.scale.set(0.085, 0.055, 1);
        dummy.updateMatrix();
        petalMesh.current.setMatrixAt(i, dummy.matrix);
      }
      petalMesh.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="ambient-life">
      <instancedMesh
        ref={fireflyMesh}
        frustumCulled={false}
        args={[sphereGeometry, getMaterial('#ffe8a3', { emissive: '#ffd25a', emissiveIntensity: 1.6 }), FIREFLY_COUNT]}
      />
      <instancedMesh
        ref={petalMesh}
        frustumCulled={false}
        args={[planeGeometry, getMaterial('#f7a4be', { roughness: 0.7 }), PETAL_COUNT]}
      />
      {BUTTERFLIES.map((spec, i) => (
        <Butterfly key={i} spec={spec} />
      ))}
    </group>
  );
}
