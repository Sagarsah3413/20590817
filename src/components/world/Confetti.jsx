import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { isEmitting } from '../../systems/confetti.js';

const COUNT = 300;
const STRIDE = 7; // x, y, z, vx, vy, vz, alive
const COLORS = ['#ffd24a', '#ff6f91', '#ff9a3c', '#7bd88f', '#6ec6ff', '#ffffff'];
const SPAWN_HEIGHT = 8;
const SPREAD = 6;
const GRAVITY = 4;

const geometry = new THREE.PlaneGeometry(0.12, 0.08);
const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
const dummy = new THREE.Object3D();
const tmpColor = new THREE.Color();

function spawn(data, i, origin) {
  const o = i * STRIDE;
  data[o] = origin[0] + (Math.random() - 0.5) * SPREAD;
  data[o + 1] = origin[1] + SPAWN_HEIGHT * (0.7 + Math.random() * 0.3);
  data[o + 2] = origin[2] + (Math.random() - 0.5) * SPREAD;
  data[o + 3] = (Math.random() - 0.5) * 1.5;
  data[o + 4] = -(0.5 + Math.random() * 1.5);
  data[o + 5] = (Math.random() - 0.5) * 1.5;
  data[o + 6] = 1;
}

export default function Confetti({ position = [0, 0, 0] }) {
  const meshRef = useRef();
  const elapsedRef = useRef(0);
  const data = useMemo(() => new Float32Array(COUNT * STRIDE), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < COUNT; i++) {
      spawn(data, i, position);
      // stagger initial heights so the burst is not a single sheet
      data[i * STRIDE + 1] -= Math.random() * SPAWN_HEIGHT * 0.6;
      mesh.setColorAt(i, tmpColor.set(COLORS[i % COLORS.length]));
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const emitting = isEmitting(elapsedRef.current);
    const groundY = position[1];

    for (let i = 0; i < COUNT; i++) {
      const o = i * STRIDE;
      if (data[o + 6] === 0) continue;
      data[o + 4] -= GRAVITY * dt * 0.3;
      data[o] += data[o + 3] * dt;
      data[o + 1] += data[o + 4] * dt;
      data[o + 2] += data[o + 5] * dt;

      if (data[o + 1] <= groundY) {
        if (emitting) spawn(data, i, position);
        else {
          data[o + 6] = 0;
          data[o + 1] = groundY - 100;
        }
      }

      dummy.position.set(data[o], data[o + 1], data[o + 2]);
      dummy.rotation.set(elapsedRef.current * 3 + i, elapsedRef.current * 2 + i * 0.5, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, COUNT]} frustumCulled={false} />;
}
