
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

const SKIN = "#d9a17e";
const SHIRT = "#eee9df";
const FLOWER = "#527c9c";
const PANTS = "#171c27";
const HAIR = "#30221e";
const HAIR_LIGHT = "#49352d";

const WALK_FREQ = 9;
const SWING = 0.7;

// Reusable rounded flower detail
function Flower({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      {[0, 72, 144, 216, 288].map((angle, i) => (
        <mesh
          key={i}
          position={[
            Math.cos((angle * Math.PI) / 180) * 0.025,
            Math.sin((angle * Math.PI) / 180) * 0.025,
            0,
          ]}
        >
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshStandardMaterial color={FLOWER} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.005]}>
        <sphereGeometry args={[0.009, 8, 8]} />
        <meshStandardMaterial color="#d9bb70" />
      </mesh>
    </group>
  );
}

// Rounded organic limb
function Limb({ position, radius, length, color }) {
  return (
    <mesh position={position} castShadow>
      <capsuleGeometry args={[radius, length, 6, 12]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
}

export default function CharacterModule({ isMoving = false }) {
  const leftLeg = useRef();
  const rightLeg = useRef();
  const leftArm = useRef();
  const rightArm = useRef();
  const body = useRef();
  const amp = useRef(0);

  // ORIGINAL ANIMATION LOGIC PRESERVED
  useFrame(({ clock }, delta) => {
    const target = isMoving ? 1 : 0;
    amp.current += (target - amp.current) * Math.min(1, delta * 12);

    const s = Math.sin(clock.elapsedTime * WALK_FREQ) * SWING * amp.current;

    if (leftLeg.current) leftLeg.current.rotation.x = s;
    if (rightLeg.current) rightLeg.current.rotation.x = -s;
    if (leftArm.current) leftArm.current.rotation.x = -s;
    if (rightArm.current) rightArm.current.rotation.x = s;

    if (body.current) {
      body.current.position.y =
        Math.abs(Math.sin(clock.elapsedTime * WALK_FREQ)) *
        0.05 *
        amp.current;
    }
  });

  return (
    <group ref={body}>

      {/* ================= HAIR BACK ================= */}

      <mesh position={[0, 1.48, -0.09]} scale={[0.24, 0.36, 0.16]} castShadow>
        <sphereGeometry args={[1, 20, 20]} />
        <meshStandardMaterial color={HAIR} />
      </mesh>

      {/* Long hair falling over shoulders */}
      <Limb position={[-0.19, 1.20, -0.04]} radius={0.085} length={0.48} color={HAIR} />
      <Limb position={[0.19, 1.20, -0.04]} radius={0.085} length={0.48} color={HAIR_LIGHT} />

      {/* ================= LEGS ================= */}

      <group ref={leftLeg} position={[-0.115, 0.75, 0]}>
        {/* Upper and lower leg */}
        <mesh position={[0, -0.34, 0]} scale={[1, 1.08, 1]} castShadow>
          <capsuleGeometry args={[0.105, 0.54, 8, 16]} />
          <meshStandardMaterial color={PANTS} roughness={1} />
        </mesh>

        {/* Shoe */}
        <mesh position={[0, -0.72, 0.055]} scale={[1, 0.65, 1.4]} castShadow>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color="#171717" />
        </mesh>
      </group>

      <group ref={rightLeg} position={[0.115, 0.75, 0]}>
        <mesh position={[0, -0.34, 0]} scale={[1, 1.08, 1]} castShadow>
          <capsuleGeometry args={[0.105, 0.54, 8, 16]} />
          <meshStandardMaterial color={PANTS} roughness={1} />
        </mesh>

        <mesh position={[0, -0.72, 0.055]} scale={[1, 0.65, 1.4]} castShadow>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color="#171717" />
        </mesh>
      </group>

      {/* ================= TORSO ================= */}

      {/* Waist */}
      {/* <mesh position={[0, 0.83, 0]} scale={[0.22, 0.20, 0.13]} castShadow>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color={SHIRT} />
      </mesh> */}

      {/* Main blouse - naturally tapered */}
      <mesh position={[0, 1.12, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.21, 0.55, 20]} />
        <meshStandardMaterial color={SHIRT} roughness={1} />
      </mesh>

      {/* Rounded shoulders */}
      <mesh position={[-0.22, 1.34, 0]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial color={SHIRT} />
      </mesh>

      <mesh position={[0.22, 1.34, 0]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial color={SHIRT} />
      </mesh>

      {/* Floral blouse details */}
      <Flower position={[-0.14, 1.25, 0.19]} />
      <Flower position={[0.12, 1.23, 0.19]} />
      <Flower position={[-0.18, 1.08, 0.19]} />
      <Flower position={[0.16, 1.07, 0.19]} />
      <Flower position={[-0.10, 0.94, 0.16]} />
      <Flower position={[0.10, 0.94, 0.16]} />

      {/* ================= ARMS ================= */}

      <group ref={leftArm} position={[-0.30, 1.32, 0]}>
        {/* Sleeve */}
        <mesh position={[-0.04, -0.18, 0]} rotation={[0, 0, 0.12]} castShadow>
          <capsuleGeometry args={[0.09, 0.34, 8, 12]} />
          <meshStandardMaterial color={SHIRT} />
        </mesh>

        {/* Forearm */}
        <mesh position={[0.02, -0.39, 0.06]} rotation={[0, 0, -0.18]} castShadow>
          <capsuleGeometry args={[0.065, 0.22, 8, 12]} />
          <meshStandardMaterial color={SHIRT} />
        </mesh>

        {/* Hand */}
        <mesh position={[0.07, -0.52, 0.10]} castShadow>
          <sphereGeometry args={[0.065, 12, 12]} />
          <meshStandardMaterial color={SKIN} />
        </mesh>
      </group>

      <group ref={rightArm} position={[0.30, 1.32, 0]}>
        <mesh position={[0.04, -0.18, 0]} rotation={[0, 0, -0.12]} castShadow>
          <capsuleGeometry args={[0.09, 0.34, 8, 12]} />
          <meshStandardMaterial color={SHIRT} />
        </mesh>

        <mesh position={[-0.02, -0.39, 0.06]} rotation={[0, 0, 0.18]} castShadow>
          <capsuleGeometry args={[0.065, 0.22, 8, 12]} />
          <meshStandardMaterial color={SHIRT} />
        </mesh>

        <mesh position={[-0.07, -0.52, 0.10]} castShadow>
          <sphereGeometry args={[0.065, 12, 12]} />
          <meshStandardMaterial color={SKIN} />
        </mesh>
      </group>

      {/* ================= NECK ================= */}

      <mesh position={[0, 1.46, 0]}>
        <cylinderGeometry args={[0.065, 0.075, 0.16, 16]} />
        <meshStandardMaterial color={SKIN} />
      </mesh>

      {/* ================= HEAD ================= */}

      {/* Face */}
      <mesh position={[0, 1.67, 0.015]} scale={[0.18, 0.23, 0.15]} castShadow>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial color={SKIN} roughness={0.9} />
      </mesh>

      {/* Ears */}
      <mesh position={[-0.18, 1.66, 0]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshStandardMaterial color={SKIN} />
      </mesh>

      <mesh position={[0.18, 1.66, 0]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshStandardMaterial color={SKIN} />
      </mesh>

      {/* Eyes */}
      <mesh position={[-0.065, 1.70, 0.153]}>
        <sphereGeometry args={[0.014, 10, 10]} />
        <meshStandardMaterial color="#241a16" />
      </mesh>

      <mesh position={[0.065, 1.70, 0.153]}>
        <sphereGeometry args={[0.014, 10, 10]} />
        <meshStandardMaterial color="#241a16" />
      </mesh>

      {/* Nose */}
      <mesh position={[0, 1.66, 0.165]}>
        <sphereGeometry args={[0.025, 10, 10]} />
        <meshStandardMaterial color={SKIN} />
      </mesh>

      {/* Smile */}
      <mesh position={[0, 1.61, 0.15]} scale={[1.2, 0.35, 0.3]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshStandardMaterial color="#98574c" />
      </mesh>

      {/* Hair cap */}
      <mesh position={[0, 1.82, -0.005]} scale={[1.05, 0.75, 0.95]} castShadow>
        <sphereGeometry args={[0.19, 20, 20]} />
        <meshStandardMaterial color={HAIR} />
      </mesh>

      {/* Front hair framing the face */}
      <mesh position={[-0.14, 1.68, 0.09]} rotation={[0, 0, 0.08]}>
        <capsuleGeometry args={[0.055, 0.27, 8, 12]} />
        <meshStandardMaterial color={HAIR} />
      </mesh>

      <mesh position={[0.14, 1.68, 0.09]} rotation={[0, 0, -0.08]}>
        <capsuleGeometry args={[0.055, 0.27, 8, 12]} />
        <meshStandardMaterial color={HAIR_LIGHT} />
      </mesh>

    </group>
  );
}
