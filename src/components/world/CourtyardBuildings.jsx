import { useLayoutEffect, useMemo, useRef } from 'react';
import { Object3D } from 'three';
import { boxGeometry } from '../../shared/geometries.js';
import { getMaterial } from '../../shared/materials.js';

const WALL_HEIGHT = 5;
const WALL_DEPTH = 1.2;
const EDGE = 14;

// Four Newari-style brick facades enclosing the courtyard. `normal` is the
// inward direction (the side the facade faces); rotationY maps local +z to it.
const walls = [
  { id: 'north', cx: 0, cz: -EDGE + WALL_DEPTH / 2, length: 28, rotationY: 0 },
  { id: 'south', cx: 0, cz: EDGE - WALL_DEPTH / 2, length: 28, rotationY: Math.PI },
  { id: 'west', cx: -EDGE + WALL_DEPTH / 2, cz: 0, length: 28 - 2 * WALL_DEPTH, rotationY: Math.PI / 2 },
  { id: 'east', cx: EDGE - WALL_DEPTH / 2, cz: 0, length: 28 - 2 * WALL_DEPTH, rotationY: -Math.PI / 2 },
];

// Solid colliders (AABB on XZ) for the walls; merged into colliders.js in task 4.6.
export const buildingColliders = [
  { type: 'aabb', minX: -EDGE, maxX: EDGE, minZ: -EDGE, maxZ: -EDGE + WALL_DEPTH },
  { type: 'aabb', minX: -EDGE, maxX: EDGE, minZ: EDGE - WALL_DEPTH, maxZ: EDGE },
  { type: 'aabb', minX: -EDGE, maxX: -EDGE + WALL_DEPTH, minZ: -EDGE + WALL_DEPTH, maxZ: EDGE - WALL_DEPTH },
  { type: 'aabb', minX: EDGE - WALL_DEPTH, maxX: EDGE, minZ: -EDGE + WALL_DEPTH, maxZ: EDGE - WALL_DEPTH },
];

const BRICK_W = 0.5;
const BRICK_H = 0.2;
const BRICK_ROWS = [0.4, 0.8, 1.2, 2.8, 3.2, 3.6, 4.4, 4.8];
const WINDOW_ROWS = [1.9, 3.7];
const WINDOW_SPACING = 3;

// Local (wall-space) instance layout. x runs along the wall, z is outward
// from the facade, y is height.
export function buildWallLayout(length) {
  const bricks = [];
  BRICK_ROWS.forEach((y, row) => {
    const offset = row % 2 ? BRICK_W / 2 : 0;
    for (let x = -length / 2 + BRICK_W / 2 + offset; x < length / 2 - BRICK_W / 2; x += BRICK_W + 0.04) {
      bricks.push({ x, y });
    }
  });
  const windows = [];
  for (const y of WINDOW_ROWS) {
    for (let x = -length / 2 + 2; x <= length / 2 - 2; x += WINDOW_SPACING) {
      windows.push({ x, y });
    }
  }
  return { bricks, windows };
}

function setInstances(mesh, items, size, z, dummy) {
  items.forEach((item, i) => {
    dummy.position.set(item.x, item.y, z);
    dummy.scale.set(size[0], size[1], size[2]);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
}

function Facade({ cx, cz, length, rotationY }) {
  const brickRef = useRef();
  const frameRef = useRef();
  const paneRef = useRef();
  const layout = useMemo(() => buildWallLayout(length), [length]);

  // Static: matrices set once, no per-frame updates.
  useLayoutEffect(() => {
    const dummy = new Object3D();
    setInstances(brickRef.current, layout.bricks, [BRICK_W, BRICK_H, 0.1], 0.05, dummy);
    setInstances(frameRef.current, layout.windows, [1.1, 1.5, 0.16], 0.08, dummy);
    setInstances(paneRef.current, layout.windows, [0.75, 1.1, 0.04], 0.17, dummy);
  }, [layout]);

  return (
    <group position={[cx, 0, cz]} rotation={[0, rotationY, 0]}>
      {/* Wall body: inner face at local z = WALL_DEPTH/2 */}
      <mesh
        geometry={boxGeometry}
        material={getMaterial('brickRed')}
        position={[0, WALL_HEIGHT / 2, 0]}
        scale={[length, WALL_HEIGHT, WALL_DEPTH]}
        castShadow
        receiveShadow
        />
      {/* Everything below is expressed relative to the inner face */}
      <group position={[0, 0, WALL_DEPTH / 2]}>
        <instancedMesh ref={brickRef} args={[boxGeometry, getMaterial('#b4573a'), layout.bricks.length]} receiveShadow />
        <instancedMesh ref={frameRef} args={[boxGeometry, getMaterial('darkWood'), layout.windows.length]} castShadow />
        <instancedMesh ref={paneRef} args={[boxGeometry, getMaterial('#2a1c12'), layout.windows.length]} />
        {/* Carved wooden eave */}
        <mesh
          geometry={boxGeometry}
          material={getMaterial('darkWood')}
          position={[0, WALL_HEIGHT, 0.15]}
          scale={[length + 0.2, 0.25, WALL_DEPTH + 0.5]}
          castShadow
        />
      </group>
    </group>
  );
}

export default function CourtyardBuildings() {
  return (
    <group>
      {walls.map((w) => (
        <Facade key={w.id} {...w} />
      ))}
    </group>
  );
}
