
import {
  boxGeometry,
  coneGeometry,
  cylinderGeometry,
  hemisphereGeometry,
  sphereGeometry,
} from '../../shared/geometries.js';

import { getMaterial } from '../../shared/materials.js';
import { stupaLocation } from '../../data/zones.js';

// Detailed Boudhanath-inspired Buddhist stupa.
// Procedural geometry only; no external models or textures.

export const stupaColliders = [
  {
    type: 'circle',
    cx: stupaLocation.x,
    cz: stupaLocation.z,
    radius: stupaLocation.radius,
  },
];

const steps = [
  { r: 2.0, h: 0.25 },
  { r: 1.88, h: 0.22 },
  { r: 1.72, h: 0.24 },
  { r: 1.55, h: 0.22 },
  { r: 1.42, h: 0.18 },
];

const DOME_R = 1.3;
const HARMIKA = 0.9;
const HARMIKA_H = 0.9;

const SPHERE_SEGMENTS = 16;

// Reusable horizontal decorative band
function Band({ radius, y, height, material }) {
  return (
    <mesh
      geometry={cylinderGeometry}
      material={material}
      position={[0, y, 0]}
      scale={[radius, height, radius]}
      castShadow
    />
  );
}

// Small decorative golden ornaments
function Ornament({ position, size, material }) {
  return (
    <mesh
      geometry={sphereGeometry}
      material={material}
      position={position}
      scale={[size, size, size]}
      castShadow
    />
  );
}

// Prayer wheels around the base
function PrayerWheel({ angle, radius, y, gold, red }) {
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;

  return (
    <group
      position={[x, y, z]}
      rotation={[0, -angle, 0]}
    >
      {/* Wheel body */}
      <mesh
        geometry={cylinderGeometry}
        material={gold}
        position={[0, 0, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[0.075, 0.14, 0.075]}
        castShadow
      />

      {/* Red decorative bands */}
      {[-0.09, 0.09].map((offset, i) => (
        <mesh
          key={i}
          geometry={cylinderGeometry}
          material={red}
          position={[0, 0, offset]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[0.078, 0.025, 0.078]}
        />
      ))}

      {/* Top ornament */}
      <mesh
        geometry={sphereGeometry}
        material={gold}
        position={[0, 0.17, 0]}
        scale={[0.035, 0.035, 0.035]}
      />
    </group>
  );
}

export default function Stupa() {
  const white = getMaterial('white');
  const stone = getMaterial('stoneWarm');

  const gold = getMaterial('warmGold', {
    metalness: 0.75,
    roughness: 0.28,
  });

  const eyeWhite = getMaterial('#ffffff');
  const dark = getMaterial('#191512');
  const red = getMaterial('#a92925');
  const blue = getMaterial('#285b83');
  const turquoise = getMaterial('#277e82');

  // ==========================================
  // 1. STEPPED CIRCULAR BASE
  // ==========================================

  let y = 0;

  const base = steps.map((s, i) => {
    const currentY = y + s.h / 2;
    y += s.h;

    return (
      <group key={i}>
        <mesh
          geometry={cylinderGeometry}
          material={i % 2 === 0 ? stone : white}
          position={[0, currentY, 0]}
          scale={[s.r, s.h, s.r]}
          castShadow
          receiveShadow
        />

        {/* Gold border on each platform */}
        <Band
          radius={s.r * 0.99}
          y={currentY + s.h * 0.43}
          height={0.035}
          material={gold}
        />
      </group>
    );
  });

  const domeBase = y;

  // ==========================================
  // 2. DOME (ANDA)
  // ==========================================

  const dome = (
    <group>
      {/* Main white hemispherical dome */}
      <mesh
        geometry={hemisphereGeometry}
        material={white}
        position={[0, domeBase, 0]}
        scale={[DOME_R, DOME_R, DOME_R]}
        castShadow
        receiveShadow
      />

      {/* Decorative dome base rings */}
      <Band
        radius={1.29}
        y={domeBase + 0.10}
        height={0.09}
        material={gold}
      />

      <Band
        radius={1.27}
        y={domeBase + 0.20}
        height={0.045}
        material={red}
      />

      {/* Lotus-style decorative band */}
      {Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2;

        return (
          <mesh
            key={i}
            geometry={sphereGeometry}
            material={i % 2 === 0 ? gold : red}
            position={[
              Math.cos(angle) * 1.27,
              domeBase + 0.27,
              Math.sin(angle) * 1.27,
            ]}
            scale={[0.055, 0.10, 0.055]}
          />
        );
      })}

      {/* Small upper dome ornament */}
      <Ornament
        position={[0, domeBase + 1.25, 0]}
        size={0.09}
        material={gold}
      />
    </group>
  );

  // ==========================================
  // 3. HARMIKA (SQUARE STRUCTURE)
  // ==========================================

  const harmikaY = domeBase + DOME_R + HARMIKA_H / 2 - 0.05;
  const harmikaTop = harmikaY + HARMIKA_H / 2;

  const harmika = (
    <group>
      {/* Main square harmika */}
      <mesh
        geometry={boxGeometry}
        material={white}
        position={[0, harmikaY, 0]}
        scale={[HARMIKA, HARMIKA_H, HARMIKA]}
        castShadow
      />

      {/* Golden top and bottom borders */}
      <mesh
        geometry={boxGeometry}
        material={gold}
        position={[0, harmikaY + 0.43, 0]}
        scale={[0.98, 0.06, 0.98]}
      />

      <mesh
        geometry={boxGeometry}
        material={gold}
        position={[0, harmikaY - 0.43, 0]}
        scale={[0.98, 0.06, 0.98]}
      />

      {/* Colored side decorations */}
      {[
        [0, 0, 0.455],
        [0, 0, -0.455],
        [0.455, 0, 0],
        [-0.455, 0, 0],
      ].map((p, i) => (
        <mesh
          key={i}
          geometry={boxGeometry}
          material={i % 2 === 0 ? red : blue}
          position={[p[0], harmikaY - 0.36, p[2]]}
          scale={[0.18, 0.045, 0.025]}
        />
      ))}
    </group>
  );

  // ==========================================
  // 4. BUDDHA EYES ON FOUR SIDES
  // ==========================================

  const faces = [0, Math.PI / 2, Math.PI, -Math.PI / 2].map(
    (rot, i) => (
      <group
        key={i}
        rotation={[0, rot, 0]}
        position={[0, harmikaY, 0]}
      >
        {/* Two eyes */}
        {[-0.2, 0.2].map((ex) => (
          <group
            key={ex}
            position={[ex, 0.12, HARMIKA / 2 + 0.015]}
          >
            {/* Eye background */}
            <mesh geometry={sphereGeometry} material={eyeWhite}
              scale={[0.12, 0.075, 0.018]} />

            {/* Pupil */}
            <mesh
              geometry={sphereGeometry}
              material={dark}
              position={[0, 0, 0.018]}
              scale={[0.035, 0.035, 0.012]}
            />

            {/* Eyebrow */}
            <mesh
              geometry={boxGeometry}
              material={dark}
              position={[0, 0.095, 0]}
              scale={[0.23, 0.025, 0.025]}
            />

            {/* Lower eye line */}
            <mesh
              geometry={boxGeometry}
              material={red}
              position={[0, -0.065, 0]}
              scale={[0.17, 0.012, 0.015]}
            />
          </group>
        ))}

        {/* Third eye */}
        <mesh
          geometry={sphereGeometry}
          material={dark}
          position={[0, 0.31, HARMIKA / 2 + 0.02]}
          scale={[0.045, 0.045, 0.015]}
        />

        {/* Traditional nose / numeral one */}
        <mesh
          geometry={boxGeometry}
          material={dark}
          position={[0, -0.13, HARMIKA / 2 + 0.015]}
          scale={[0.045, 0.20, 0.018]}
        />

        <mesh
          geometry={sphereGeometry}
          material={dark}
          position={[0, -0.24, HARMIKA / 2 + 0.02]}
          scale={[0.04, 0.04, 0.015]}
        />

        {/* Red decorative marks */}
        <Ornament
          position={[-0.32, -0.34, HARMIKA / 2 + 0.02]}
          size={0.025}
          material={red}
        />

        <Ornament
          position={[0.32, -0.34, HARMIKA / 2 + 0.02]}
          size={0.025}
          material={red}
        />
      </group>
    )
  );

  // ==========================================
  // 5. THIRTEEN-TIER GOLDEN SPIRE (YASTI)
  // ==========================================

  const rings = 13;
  const ringH = 0.13;

  const spire = Array.from({ length: rings }, (_, i) => {
    const r = 0.40 - i * 0.023;

    return (
      <group key={i}>
        <mesh
          geometry={cylinderGeometry}
          material={i % 2 === 0 ? gold : stone}
          position={[
            0,
            harmikaTop + ringH * (i + 0.5),
            0,
          ]}
          scale={[r, ringH, r]}
          castShadow
        />

        {/* Fine golden separator */}
        <Band
          radius={r + 0.005}
          y={harmikaTop + ringH * (i + 1)}
          height={0.018}
          material={gold}
        />
      </group>
    );
  });

  const spireTop = harmikaTop + ringH * rings;

  // ==========================================
  // 6. CHATRA (DECORATIVE UMBRELLA TIERS)
  // ==========================================

  const chatras = [0.30, 0.23, 0.16].map((r, i) => (
    <group
      key={i}
      position={[0, spireTop + 0.10 + i * 0.16, 0]}
    >
      <mesh
        geometry={coneGeometry}
        material={gold}
        scale={[r, 0.12, r]}
        castShadow
      />

      <Band
        radius={r * 0.9}
        y={0.035}
        height={0.025}
        material={red}
      />
    </group>
  ));

  // ==========================================
  // 7. GOLDEN FINIAL
  // ==========================================

  const finial = (
    <group position={[0, spireTop + 0.62, 0]}>
      <mesh
        geometry={coneGeometry}
        material={gold}
        position={[0, 0.10, 0]}
        scale={[0.17, 0.38, 0.17]}
      />

      <mesh
        geometry={sphereGeometry}
        material={gold}
        position={[0, 0.34, 0]}
        scale={[0.065, 0.065, 0.065]}
      />

      <mesh
        geometry={coneGeometry}
        material={gold}
        position={[0, 0.48, 0]}
        scale={[0.09, 0.22, 0.09]}
      />

      <Ornament
        position={[0, 0.62, 0]}
        size={0.055}
        material={gold}
      />
    </group>
  );

  // ==========================================
  // 8. PRAYER WHEELS
  // ==========================================

  const prayerWheels = Array.from({ length: 20 }, (_, i) => {
    const angle = (i / 20) * Math.PI * 2;

    return (
      <PrayerWheel
        key={i}
        angle={angle}
        radius={1.62}
        y={0.51}
        gold={gold}
        red={red}
      />
    );
  });

  // ==========================================
  // 9. SMALL BASE ORNAMENTS
  // ==========================================

  const baseOrnaments = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2;

    return (
      <Ornament
        key={i}
        position={[
          Math.cos(angle) * 1.90,
          0.18,
          Math.sin(angle) * 1.90,
        ]}
        size={0.035}
        material={i % 2 === 0 ? gold : turquoise}
      />
    );
  });

  // ==========================================
  // COMPLETE STUPA
  // ==========================================

  return (
    <group position={[stupaLocation.x, 0, stupaLocation.z]}>
      {base}
      {baseOrnaments}
      {prayerWheels}

      {dome}
      {harmika}
      {faces}

      {spire}
      {chatras}
      {finial}
    </group>
  );
}
