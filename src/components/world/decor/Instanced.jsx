import { useEffect, useLayoutEffect, useRef } from 'react';
import { Color, Object3D } from 'three';
import { getMaterial } from '../../../shared/materials.js';

export const INSTANCING_THRESHOLD = 10;

const dummy = new Object3D();
const tmpColor = new Color();

function toScale(s) {
  if (s === undefined) return [1, 1, 1];
  return typeof s === 'number' ? [s, s, s] : s;
}

// Renders `items` ({ position, rotation, scale, color }) of one shared geometry.
// More than 10 items use a single InstancedMesh whose matrices are written once
// in an effect (static, no per-frame updates). 10 or fewer use plain meshes.
// `material` is a shared material; per-item `color` is applied via instance
// colors (instanced) or a shared palette material (plain).
export default function Instanced({ geometry, material, items, castShadow = false, receiveShadow = false }) {
  const ref = useRef();
  const useInstancing = items.length > INSTANCING_THRESHOLD;
  const hasColors = items.some((it) => it.color);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((it, i) => {
      dummy.position.set(...(it.position ?? [0, 0, 0]));
      dummy.rotation.set(...(it.rotation ?? [0, 0, 0]));
      dummy.scale.set(...toScale(it.scale));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (hasColors) mesh.setColorAt(i, tmpColor.set(it.color ?? '#ffffff'));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere?.();
  }, [items, hasColors]);

  // Frustum culling is disabled for instanced meshes so a stale bounding sphere
  // can never hide a cluster.
  useEffect(() => {
    if (ref.current) ref.current.frustumCulled = false;
  }, []);

  if (useInstancing) {
    return (
      <instancedMesh
        ref={ref}
        args={[geometry, hasColors ? getMaterial('#ffffff', { side: material.side }) : material, items.length]}
        castShadow={castShadow}
        receiveShadow={receiveShadow}
      />
    );
  }
  return (
    <group>
      {items.map((it, i) => (
        <mesh
          key={i}
          geometry={geometry}
          material={it.color ? getMaterial(it.color, { side: material.side }) : material}
          position={it.position}
          rotation={it.rotation}
          scale={toScale(it.scale)}
          castShadow={castShadow}
          receiveShadow={receiveShadow}
        />
      ))}
    </group>
  );
}

// Points along a sagging line between two 3D points (parabolic droop).
export function sagPoints(start, end, count, sag) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    pts.push([
      start[0] + (end[0] - start[0]) * t,
      start[1] + (end[1] - start[1]) * t - sag * 4 * t * (1 - t),
      start[2] + (end[2] - start[2]) * t,
    ]);
  }
  return pts;
}

// Thin string between two points, as one stretched box.
export function stringItem(start, end, thickness = 0.015) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const dz = end[2] - start[2];
  const len = Math.hypot(dx, dy, dz);
  return {
    position: [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2, (start[2] + end[2]) / 2],
    rotation: [0, Math.atan2(-dz, dx), Math.atan2(dy, Math.hypot(dx, dz))],
    scale: [len, thickness, thickness],
  };
}
