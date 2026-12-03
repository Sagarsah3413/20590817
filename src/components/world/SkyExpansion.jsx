import { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import { resolveAssetUrl } from '../../shared/assetUrl.js';

const SKY_URL = resolveAssetUrl('/models/sky.glb');
const ISLAND_URL = resolveAssetUrl('/models/island.glb');
const PLANE_URL = resolveAssetUrl('/models/plane.glb');
const BIRD_URL = resolveAssetUrl('/models/bird.glb');

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback ?? null;
    return this.props.children;
  }
}

function SkyDome() {
  const { scene } = useGLTF(SKY_URL);
  const ref = useRef();

  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          m.fog = false;
        });
      }
    });
    return c;
  }, [scene]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += 0.014 * Math.min(delta, 0.1);
  });

  return <primitive ref={ref} object={cloned} scale={[95, 95, 95]} />;
}

function FloatingIsland({ position, rotationY, scale, bobOffset }) {
  const { scene } = useGLTF(ISLAND_URL);
  const ref = useRef();
  const cloned = useMemo(() => scene.clone(true), [scene]);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.45 + bobOffset) * 0.45;
    }
  });

  return (
    <primitive
      ref={ref}
      object={cloned}
      position={position}
      rotation={[0.04, rotationY, 0]}
      scale={[scale, scale, scale]}
    />
  );
}

function SkyPlane() {
  const ref = useRef();
  const { scene, animations } = useGLTF(PLANE_URL);
  const { actions } = useAnimations(animations, ref);

  useEffect(() => {
    const action = actions['Take 001'] || Object.values(actions)[0];
    action?.reset().play();
    return () => {
      action?.stop();
    };
  }, [actions]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.24;
    const radius = 24;
    const x = Math.cos(t) * radius;
    const z = Math.sin(t) * radius;
    const y = 13 + Math.sin(t * 2) * 0.9;
    ref.current.position.set(x, y, z);
    // Tangent heading along counter-clockwise orbit
    const dx = -Math.sin(t);
    const dz = Math.cos(t);
    ref.current.rotation.set(0, Math.atan2(dx, dz) + Math.PI / 2, -0.14);
  });

  return (
    <group ref={ref} scale={[1.35, 1.35, 1.35]}>
      <primitive object={scene} />
    </group>
  );
}

function SkyPhoenixBird() {
  const ref = useRef();
  const { scene, animations } = useGLTF(BIRD_URL);
  const { actions } = useAnimations(animations, ref);

  useEffect(() => {
    const action = actions['Take 001'] || Object.values(actions)[0];
    action?.reset().play();
    return () => {
      action?.stop();
    };
  }, [actions]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.34;
    const x = Math.sin(t) * 14;
    const z = Math.sin(t * 2) * 8 - 1;
    const y = 7.4 + Math.sin(t * 3) * 0.65;
    const dx = Math.cos(t) * 14 * 0.34;
    const dz = Math.cos(t * 2) * 16 * 0.34;
    ref.current.position.set(x, y, z);
    ref.current.rotation.set(0, Math.atan2(dx, dz) - Math.PI / 2, 0.08);
  });

  return (
    <group ref={ref} scale={[0.0018, 0.0018, 0.0018]}>
      <primitive object={scene} />
    </group>
  );
}

/**
 * Expands the courtyard horizon with a rotating 3D sky dome, distant floating
 * islands beyond the brick walls, a circling biplane, and a soaring phoenix bird.
 */
export default function SkyExpansion() {
  return (
    <ModelErrorBoundary>
      <Suspense fallback={null}>
        <group name="sky-expansion">
          <SkyDome />
          <FloatingIsland position={[-42, -1, -46]} rotationY={4.6} scale={0.78} bobOffset={0} />
          <FloatingIsland position={[46, 3, -44]} rotationY={1.4} scale={0.62} bobOffset={2.2} />
          <SkyPlane />
          <SkyPhoenixBird />
        </group>
      </Suspense>
    </ModelErrorBoundary>
  );
}

useGLTF.preload(SKY_URL);
useGLTF.preload(ISLAND_URL);
useGLTF.preload(PLANE_URL);
useGLTF.preload(BIRD_URL);
