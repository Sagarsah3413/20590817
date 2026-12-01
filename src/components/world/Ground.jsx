import { planeGeometry } from '../../shared/geometries.js';
import { getMaterial } from '../../shared/materials.js';

const SIZE = 60;

export default function Ground() {
  return (
    <mesh
      geometry={planeGeometry}
      material={getMaterial('groundDust')}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[SIZE, SIZE, 1]}
      receiveShadow
    />
  );
}
