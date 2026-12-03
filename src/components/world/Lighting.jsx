export const SKY_COLOR = '#f3b77a';

export default function Lighting() {
  return (
    <>
      <color attach="background" args={[SKY_COLOR]} />
      <fog attach="fog" args={['#f0b98a', 45, 165]} />
      <ambientLight color="#ffd9a8" intensity={0.6} />
      <hemisphereLight args={['#ffcf9a', '#8a6a4a', 0.35]} />
      {/* Low-angle golden-hour sun: the only shadow-casting light */}
      <directionalLight
        color="#ffb868"
        intensity={2.2}
        position={[-20, 9, 14]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-camera-near={1}
        shadow-camera-far={70}
        shadow-bias={-0.0005}
      />
    </>
  );
}
