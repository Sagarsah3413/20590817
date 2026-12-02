import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  LatheGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";

const SKIN = "#d89f78";
const SKIN_SHADE = "#c1845d";
const TUNIC_BASE = "#7c8998";
const TUNIC_COLLAR = "#6f7c8b";
const PANTS = "#171c25";
const SHOE = "#1a1a1f";
const HAIR = "#261915";
const HAIR_AUBURN = "#5e3528";
const LIP_UPPER = "#a2685e";
const LIP_LOWER = "#d68079";
const LIP_LINE = "#7a443d";
const EYELID_SHADOW = "#8f593c";
const NOSE_STUD = "#f3f1ed";
const GOLD = "#d8b468";
const THREAD_RED = "#d4382c";
const THREAD_GOLD = "#e6aa3a";
const BAND_BLACK = "#16171a";
const WATCH_BAND = "#202c30";
const WATCH_SCREEN = "#192328";
const RING_SILVER = "#dcdde2";

const WALK_FREQ = 9;
const SWING = 0.68;

let cachedBranchTexture = null;
let cachedFaceTexture = null;
let cachedHairTexture = null;

function getHairTexture() {
  if (cachedHairTexture) return cachedHairTexture;
  if (typeof document === "undefined") return null;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  // Dark espresso roots blending into warm mahogany-auburn lengths
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, HAIR);
  grad.addColorStop(0.45, "#331e18");
  grad.addColorStop(0.82, HAIR_AUBURN);
  grad.addColorStop(1, "#6f3e2d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Fine vertical hair-strand highlights and lowlights
  for (let x = 2; x < size; x += 5) {
    ctx.strokeStyle = x % 10 === 2 ? "rgba(255, 212, 185, 0.08)" : "rgba(14, 7, 5, 0.22)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + ((x % 3) - 1) * 4, size);
    ctx.stroke();
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  cachedHairTexture = tex;
  return tex;
}

function getFaceSkinTexture() {
  if (cachedFaceTexture) return cachedFaceTexture;
  if (typeof document === "undefined") return null;

  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = SKIN;
  ctx.fillRect(0, 0, w, h);

  // When sphere is rotated -PI/2 on Y, u=0.5 (x=256) sits at +Z (face center).
  const cx = w * 0.5;
  const cy = h * 0.5;

  // Soft warm forehead and nose-bridge highlight
  const glow = ctx.createRadialGradient(cx, cy - 26, 6, cx, cy - 10, 88);
  glow.addColorStop(0, "rgba(244, 198, 162, 0.38)");
  glow.addColorStop(1, "rgba(244, 198, 162, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Natural rosy blush on both cheeks
  for (const offset of [-40, 40]) {
    const blush = ctx.createRadialGradient(cx + offset, cy + 12, 2, cx + offset, cy + 12, 28);
    blush.addColorStop(0, "rgba(222, 122, 112, 0.3)");
    blush.addColorStop(1, "rgba(222, 122, 112, 0)");
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(cx + offset, cy + 12, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle soft smile creases curving gently beside the mouth
  ctx.strokeStyle = "rgba(156, 98, 68, 0.34)";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * 20, cy + 14);
    ctx.quadraticCurveTo(cx + side * 32, cy + 23, cx + side * 27, cy + 32);
    ctx.stroke();
  }

  // Tiny subtle beauty mark on right cheek (viewer's left)
  ctx.fillStyle = "rgba(58, 36, 28, 0.72)";
  ctx.beginPath();
  ctx.arc(cx - 42, cy + 28, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Soft shading under chin / lower jaw
  const jaw = ctx.createLinearGradient(0, cy + 36, 0, h);
  jaw.addColorStop(0, "rgba(176, 114, 78, 0)");
  jaw.addColorStop(0.55, "rgba(176, 114, 78, 0.25)");
  jaw.addColorStop(1, "rgba(165, 104, 70, 0.35)");
  ctx.fillStyle = jaw;
  ctx.fillRect(0, cy + 36, w, h - (cy + 36));

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  cachedFaceTexture = tex;
  return tex;
}

function getBranchPrintTexture() {
  if (cachedBranchTexture) return cachedBranchTexture;
  if (typeof document === "undefined") return null;

  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  // Cool slate-blue cotton jersey base
  ctx.fillStyle = TUNIC_BASE;
  ctx.fillRect(0, 0, size, size);

  // Subtle knit grain
  ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
  for (let y = 0; y < size; y += 4) {
    ctx.fillRect(0, y, size, 1);
  }

  // Organic charcoal-ink botanical twigs and delicate blossom/leaf silhouettes
  const drawBranch = (x, y, angle, len, depth, scale) => {
    const endX = x + Math.cos(angle) * len;
    const endY = y + Math.sin(angle) * len;
    const midX = (x + endX) / 2 + Math.sin(angle * 2) * 5 * scale;
    const midY = (y + endY) / 2 - Math.cos(angle * 2) * 5 * scale;

    ctx.strokeStyle = depth > 1 ? "rgba(38, 44, 52, 0.85)" : "rgba(56, 64, 74, 0.72)";
    ctx.lineWidth = Math.max(1.2, depth * 1.35 * scale);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(midX, midY, endX, endY);
    ctx.stroke();

    // Small ink leaf/petal clusters along twigs
    const leafCount = depth === 1 ? 3 : 2;
    for (let i = 0; i < leafCount; i++) {
      const t = (i + 1) / (leafCount + 0.5);
      const lx = x + (endX - x) * t;
      const ly = y + (endY - y) * t;
      const side = i % 2 === 0 ? 1 : -1;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(angle + side * 0.9);
      ctx.fillStyle = i % 2 === 0 ? "rgba(42, 48, 56, 0.78)" : "rgba(74, 83, 94, 0.62)";
      ctx.beginPath();
      ctx.ellipse(4 * scale, 0, 5.5 * scale, 2.6 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (depth > 1) {
      drawBranch(endX, endY, angle - 0.52, len * 0.66, depth - 1, scale);
      drawBranch(midX, midY, angle + 0.64, len * 0.58, depth - 1, scale);
    }
  };

  const motifs = [
    [40, 95, -0.5, 42, 1.0],
    [175, 45, 0.6, 38, 0.95],
    [325, 110, -0.85, 46, 1.05],
    [455, 68, 2.2, 40, 0.9],
    [95, 220, 0.35, 44, 1.0],
    [245, 200, -1.1, 42, 0.95],
    [395, 245, 0.75, 46, 1.05],
    [52, 365, -0.4, 40, 0.95],
    [195, 345, 1.05, 45, 1.0],
    [340, 380, -0.7, 42, 0.92],
    [465, 330, 2.4, 38, 0.9],
    [125, 475, -0.95, 40, 0.95],
    [285, 465, 0.45, 42, 1.0],
    [420, 480, -0.55, 38, 0.88],
  ];

  for (const [x, y, angle, len, scale] of motifs) {
    drawBranch(x, y, angle, len, 3, scale);
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  cachedBranchTexture = tex;
  return tex;
}

function buildTunicGeometry() {
  // Relaxed crew-neck tunic draping past the hips
  const points = [
    new Vector2(0.01, -0.34),
    new Vector2(0.245, -0.34),
    new Vector2(0.242, -0.22),
    new Vector2(0.228, -0.06),
    new Vector2(0.218, 0.08),
    new Vector2(0.216, 0.18),
    new Vector2(0.168, 0.255),
    new Vector2(0.088, 0.28),
  ];
  return new LatheGeometry(points, 28);
}

function buildShortSleeveGeometry() {
  // Relaxed short t-shirt sleeve ending mid-upper-arm
  const points = [
    new Vector2(0.088, -0.185),
    new Vector2(0.095, -0.14),
    new Vector2(0.102, -0.04),
    new Vector2(0.092, 0.045),
    new Vector2(0.01, 0.06),
  ];
  return new LatheGeometry(points, 18);
}

function buildTrouserLegGeometry() {
  const points = [
    new Vector2(0.01, -0.71),
    new Vector2(0.118, -0.71),
    new Vector2(0.116, -0.48),
    new Vector2(0.115, -0.22),
    new Vector2(0.116, 0.0),
    new Vector2(0.01, 0.04),
  ];
  return new LatheGeometry(points, 18);
}

function buildMouthGeometries() {
  const curveTube = (pts, segs, radius) =>
    new TubeGeometry(
      new CatmullRomCurve3(pts.map(([x, y, z]) => new Vector3(x, y, z))),
      segs,
      radius,
      10,
      false
    );

  // Two-tone closed serene smile matching reference lip shape
  const upperLipGeo = curveTube(
    [
      [-0.031, 0.004, -0.005],
      [-0.012, 0.0072, 0.004],
      [0, 0.0046, 0.0056],
      [0.012, 0.0072, 0.004],
      [0.031, 0.004, -0.005],
    ],
    26,
    0.0045
  );
  const lowerLipGeo = curveTube(
    [
      [-0.028, 0.0025, -0.0045],
      [-0.013, -0.0058, 0.0042],
      [0, -0.0078, 0.006],
      [0.013, -0.0058, 0.0042],
      [0.028, 0.0025, -0.0045],
    ],
    26,
    0.0058
  );
  const smileSeamGeo = curveTube(
    [
      [-0.032, 0.0045, -0.0052],
      [-0.015, 0.0005, 0.004],
      [0, 0.0002, 0.0058],
      [0.015, 0.0005, 0.004],
      [0.032, 0.0045, -0.0052],
    ],
    24,
    0.0018
  );
  const makeBrow = (side) =>
    curveTube(
      [
        [-0.025 * side, -0.003, -0.002],
        [-0.008 * side, 0.0045, 0.003],
        [0.01 * side, 0.0035, 0.002],
        [0.026 * side, -0.0055, -0.004],
      ],
      18,
      0.004
    );
  return {
    upperLipGeo,
    lowerLipGeo,
    smileSeamGeo,
    leftBrowGeo: makeBrow(-1),
    rightBrowGeo: makeBrow(1),
  };
}

function buildHairGeometries() {
  // Partial-arc flowing back hair curtain (bottom-to-top so UV v=1 maps roots)
  const curtainPoints = [
    new Vector2(0.165, -0.47),
    new Vector2(0.205, -0.41),
    new Vector2(0.225, -0.30),
    new Vector2(0.212, -0.18),
    new Vector2(0.194, -0.06),
    new Vector2(0.184, 0.05),
    new Vector2(0.145, 0.14),
  ];
  const backCurtainGeo = new LatheGeometry(
    curtainPoints,
    28,
    Math.PI * 0.42,
    Math.PI * 1.16
  );

  const strand = (pts, radius = 0.032) =>
    new TubeGeometry(
      new CatmullRomCurve3(pts.map(([x, y, z]) => new Vector3(x, y, z))),
      28,
      radius,
      10,
      false
    );

  // Multi-layered forehead hairline parted slightly to the left (+X)
  const leftBangGeo = strand(
    [
      [0.024, 0.172, 0.082],
      [-0.045, 0.15, 0.104],
      [-0.115, 0.112, 0.092],
      [-0.162, 0.035, 0.064],
      [-0.17, -0.1, 0.046],
    ],
    0.028
  );

  const leftForeheadLayerGeo = strand(
    [
      [0.012, 0.16, 0.095],
      [-0.065, 0.132, 0.109],
      [-0.132, 0.078, 0.088],
      [-0.166, -0.02, 0.056],
    ],
    0.019
  );

  const foreheadWispGeo = strand(
    [
      [-0.042, 0.142, 0.106],
      [-0.085, 0.115, 0.109],
      [-0.112, 0.084, 0.109],
    ],
    0.0042
  );

  const rightBangGeo = strand(
    [
      [0.024, 0.172, 0.082],
      [0.088, 0.146, 0.098],
      [0.145, 0.086, 0.078],
      [0.172, 0.005, 0.055],
      [0.172, -0.11, 0.046],
    ],
    0.028
  );

  const rightForeheadLayerGeo = strand(
    [
      [0.038, 0.162, 0.095],
      [0.105, 0.125, 0.104],
      [0.152, 0.058, 0.078],
      [0.17, -0.04, 0.052],
    ],
    0.019
  );

  // Flowing wavy shoulder locks draping gently onto the upper chest
  const leftFrontLockGeo = strand(
    [
      [-0.155, 0.06, 0.025],
      [-0.176, -0.06, 0.055],
      [-0.168, -0.19, 0.095],
      [-0.148, -0.30, 0.135],
      [-0.165, -0.39, 0.125],
    ],
    0.036
  );

  const leftInnerLockGeo = strand(
    [
      [-0.145, 0.02, 0.00],
      [-0.168, -0.11, 0.035],
      [-0.182, -0.24, 0.078],
      [-0.174, -0.37, 0.098],
      [-0.192, -0.45, 0.085],
    ],
    0.032
  );

  const rightFrontLockGeo = strand(
    [
      [0.155, 0.06, 0.025],
      [0.176, -0.06, 0.055],
      [0.168, -0.19, 0.095],
      [0.148, -0.30, 0.135],
      [0.165, -0.39, 0.125],
    ],
    0.036
  );

  const rightInnerLockGeo = strand(
    [
      [0.145, 0.02, 0.00],
      [0.168, -0.11, 0.035],
      [0.182, -0.24, 0.078],
      [0.174, -0.37, 0.098],
      [0.192, -0.45, 0.085],
    ],
    0.032
  );

  return {
    backCurtainGeo,
    leftBangGeo,
    leftForeheadLayerGeo,
    foreheadWispGeo,
    rightBangGeo,
    rightForeheadLayerGeo,
    leftFrontLockGeo,
    leftInnerLockGeo,
    rightFrontLockGeo,
    rightInnerLockGeo,
  };
}

export default function CharacterModule({ isMoving = false }) {
  const leftLeg = useRef();
  const rightLeg = useRef();
  const leftArm = useRef();
  const rightArm = useRef();
  const body = useRef();
  const headGroup = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  const amp = useRef(0);

  const branchMap = useMemo(() => getBranchPrintTexture(), []);
  const faceMap = useMemo(() => getFaceSkinTexture(), []);
  const hairMap = useMemo(() => getHairTexture(), []);
  const tunicGeo = useMemo(() => buildTunicGeometry(), []);
  const sleeveGeo = useMemo(() => buildShortSleeveGeometry(), []);
  const legGeo = useMemo(() => buildTrouserLegGeometry(), []);
  const { upperLipGeo, lowerLipGeo, smileSeamGeo, leftBrowGeo, rightBrowGeo } = useMemo(
    () => buildMouthGeometries(),
    []
  );
  const hairGeos = useMemo(() => buildHairGeometries(), []);

  useFrame(({ clock }, delta) => {
    const target = isMoving ? 1 : 0;
    amp.current += (target - amp.current) * Math.min(1, delta * 12);

    const t = clock.elapsedTime * WALK_FREQ;
    const idleTime = clock.elapsedTime;
    const idleWeight = 1 - amp.current;
    const s = Math.sin(t) * SWING * amp.current;

    if (leftLeg.current) leftLeg.current.rotation.x = s;
    if (rightLeg.current) rightLeg.current.rotation.x = -s;
    if (leftArm.current) {
      leftArm.current.rotation.x = -s * 0.65 - Math.sin(idleTime * 2.2) * 0.04 * idleWeight;
      leftArm.current.rotation.z = Math.sin(idleTime * 2.2) * 0.03 * idleWeight;
    }
    if (rightArm.current) {
      rightArm.current.rotation.x = s * 0.65 + Math.sin(idleTime * 2.2) * 0.04 * idleWeight;
      rightArm.current.rotation.z = -Math.sin(idleTime * 2.2) * 0.03 * idleWeight;
    }

    if (body.current) {
      const walkBounce = Math.abs(Math.sin(t)) * 0.055 * amp.current;
      const happyIdleBob = Math.abs(Math.sin(idleTime * 2.2)) * 0.012 * idleWeight;
      body.current.position.y = walkBounce + happyIdleBob;
    }
    if (headGroup.current) {
      headGroup.current.rotation.z =
        Math.sin(t * 0.5) * 0.03 * amp.current + Math.sin(idleTime * 1.4) * 0.045 * idleWeight;
      headGroup.current.rotation.x =
        -0.03 * amp.current + Math.sin(idleTime * 2.2) * 0.025 * idleWeight;
    }

    // Subtle natural eye blink every ~4.2 seconds
    const blinkPhase = clock.elapsedTime % 4.2;
    const eyeScaleY =
      blinkPhase < 0.14 ? Math.max(0.12, Math.abs((blinkPhase - 0.07) / 0.07)) : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = eyeScaleY;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = eyeScaleY;
  });

  return (
    <group ref={body}>
      {/* ================= TROUSERS & SHOES ================= */}
      <mesh position={[0, 0.80, 0]} scale={[1.08, 0.72, 0.84]} castShadow>
        <sphereGeometry args={[0.195, 18, 16]} />
        <meshStandardMaterial color={PANTS} roughness={0.95} />
      </mesh>

      <group ref={leftLeg} position={[-0.112, 0.78, 0]}>
        <mesh geometry={legGeo} scale={[1, 1, 0.96]} castShadow>
          <meshStandardMaterial color={PANTS} roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.735, 0.045]} scale={[1.05, 0.52, 1.45]} castShadow>
          <sphereGeometry args={[0.082, 14, 12]} />
          <meshStandardMaterial color={SHOE} roughness={0.85} />
        </mesh>
      </group>

      <group ref={rightLeg} position={[0.112, 0.78, 0]}>
        <mesh geometry={legGeo} scale={[1, 1, 0.96]} castShadow>
          <meshStandardMaterial color={PANTS} roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.735, 0.045]} scale={[1.05, 0.52, 1.45]} castShadow>
          <sphereGeometry args={[0.082, 14, 12]} />
          <meshStandardMaterial color={SHOE} roughness={0.85} />
        </mesh>
      </group>

      {/* ================= SLATE-BLUE BRANCH TUNIC ================= */}
      <mesh geometry={tunicGeo} position={[0, 1.12, 0]} scale={[1.1, 1, 0.84]} castShadow>
        <meshStandardMaterial map={branchMap} color="#ffffff" roughness={0.9} />
      </mesh>

      {/* Rounded shoulders */}
      <mesh position={[-0.205, 1.33, 0]} scale={[1.02, 0.88, 0.88]} castShadow>
        <sphereGeometry args={[0.115, 16, 16]} />
        <meshStandardMaterial map={branchMap} color="#ffffff" roughness={0.9} />
      </mesh>
      <mesh position={[0.205, 1.33, 0]} scale={[1.02, 0.88, 0.88]} castShadow>
        <sphereGeometry args={[0.115, 16, 16]} />
        <meshStandardMaterial map={branchMap} color="#ffffff" roughness={0.9} />
      </mesh>

      {/* Crew neck ribbed collar */}
      <mesh position={[0, 1.39, 0.015]} rotation={[Math.PI / 2 + 0.12, 0, 0]} scale={[1.06, 0.92, 1]}>
        <torusGeometry args={[0.095, 0.016, 10, 24]} />
        <meshStandardMaterial color={TUNIC_COLLAR} roughness={0.92} />
      </mesh>

      {/* Thin gold chain peeking at collarbone */}
      <mesh position={[0, 1.40, 0.025]} rotation={[Math.PI / 2 + 0.18, 0, 0]}>
        <torusGeometry args={[0.072, 0.004, 8, 22]} />
        <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Lower-left side accent button on tunic */}
      <mesh position={[0.105, 0.98, 0.195]} rotation={[Math.PI / 2 - 0.1, 0.25, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.012, 12]} />
        <meshStandardMaterial color="#3c3428" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0.106, 0.98, 0.198]} rotation={[Math.PI / 2 - 0.1, 0.25, 0]}>
        <torusGeometry args={[0.015, 0.003, 6, 12]} />
        <meshStandardMaterial color={GOLD} metalness={0.65} roughness={0.35} />
      </mesh>

      {/* ================= SHORT SLEEVES, BARE ARMS & WRISTWEAR ================= */}
      {/* Character's Right Arm (-X, viewer's left): red-gold thread + black bracelet */}
      <group ref={leftArm} position={[-0.27, 1.33, 0]}>
        <group rotation={[-0.1, 0, -0.15]}>
          <mesh geometry={sleeveGeo} castShadow>
            <meshStandardMaterial map={branchMap} color="#ffffff" roughness={0.9} />
          </mesh>
          {/* Bare upper arm & forearm */}
          <mesh position={[0, -0.32, 0.01]} castShadow>
            <capsuleGeometry args={[0.056, 0.28, 8, 12]} />
            <meshStandardMaterial color={SKIN} roughness={0.85} />
          </mesh>
          {/* Red & yellow sacred thread higher on wrist */}
          <mesh position={[0, -0.41, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.054, 0.007, 8, 16]} />
            <meshStandardMaterial color={THREAD_RED} roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.402, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.054, 0.004, 6, 16]} />
            <meshStandardMaterial color={THREAD_GOLD} roughness={0.8} />
          </mesh>
          {/* Black beaded bracelet */}
          <mesh position={[0, -0.445, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.054, 0.011, 8, 18]} />
            <meshStandardMaterial color={BAND_BLACK} roughness={0.65} />
          </mesh>
          {/* Hand */}
          <mesh position={[0.01, -0.515, 0.025]} scale={[0.92, 1.15, 0.75]} castShadow>
            <sphereGeometry args={[0.054, 14, 14]} />
            <meshStandardMaterial color={SKIN} roughness={0.85} />
          </mesh>
        </group>
      </group>

      {/* Character's Left Arm (+X, viewer's right): square smartwatch + silver ring */}
      <group ref={rightArm} position={[0.27, 1.33, 0]}>
        <group rotation={[-0.1, 0, 0.15]}>
          <mesh geometry={sleeveGeo} castShadow>
            <meshStandardMaterial map={branchMap} color="#ffffff" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.32, 0.01]} castShadow>
            <capsuleGeometry args={[0.056, 0.28, 8, 12]} />
            <meshStandardMaterial color={SKIN} roughness={0.85} />
          </mesh>
          {/* Smartwatch strap */}
          <mesh position={[0, -0.435, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.054, 0.011, 8, 18]} />
            <meshStandardMaterial color={WATCH_BAND} roughness={0.7} />
          </mesh>
          {/* Smartwatch square dial on outer/front wrist */}
          <mesh position={[0.042, -0.435, 0.032]} rotation={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[0.042, 0.052, 0.018]} />
            <meshStandardMaterial color={WATCH_SCREEN} metalness={0.35} roughness={0.22} />
          </mesh>
          {/* Hand */}
          <mesh position={[-0.01, -0.515, 0.025]} scale={[0.92, 1.15, 0.75]} castShadow>
            <sphereGeometry args={[0.054, 14, 14]} />
            <meshStandardMaterial color={SKIN} roughness={0.85} />
          </mesh>
          {/* Silver ring */}
          <mesh position={[-0.01, -0.535, 0.058]} rotation={[0.4, 0, 0]}>
            <torusGeometry args={[0.014, 0.004, 8, 14]} />
            <meshStandardMaterial color={RING_SILVER} metalness={0.65} roughness={0.3} />
          </mesh>
        </group>
      </group>

      {/* ================= NECK & HEAD ================= */}
      <mesh position={[0, 1.44, 0.01]} castShadow>
        <cylinderGeometry args={[0.062, 0.075, 0.15, 16]} />
        <meshStandardMaterial color={SKIN} roughness={0.85} />
      </mesh>

      <group ref={headGroup} position={[0, 1.63, 0]}>
        {/* Rounded-oval face contour matching reference proportions */}
        <mesh position={[0, -0.005, 0.018]} rotation={[0, -Math.PI / 2, 0]} scale={[0.152, 0.186, 0.168]} castShadow>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial map={faceMap} color="#ffffff" roughness={0.85} />
        </mesh>
        {/* Soft lower-cheek & rounded-chin fullness */}
        <mesh position={[0, -0.052, 0.042]} scale={[0.146, 0.118, 0.132]}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshStandardMaterial color={SKIN} roughness={0.86} />
        </mesh>

        {/* Cupped ears with inner recess & gold hoop/stud earrings */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.165, -0.012, 0.005]}>
            <mesh scale={[0.65, 1.12, 0.58]}>
              <sphereGeometry args={[0.032, 12, 12]} />
              <meshStandardMaterial color={SKIN} roughness={0.85} />
            </mesh>
            <mesh position={[side * 0.006, 0, 0.006]} scale={[0.45, 0.72, 0.35]}>
              <sphereGeometry args={[0.022, 10, 10]} />
              <meshStandardMaterial color={SKIN_SHADE} roughness={0.88} />
            </mesh>
            {/* Gold lower lobe hoop */}
            <mesh position={[side * 0.008, -0.03, 0.01]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.01, 0.0032, 8, 14]} />
              <meshStandardMaterial color={GOLD} metalness={0.78} roughness={0.25} />
            </mesh>
            {/* Tiny upper lobe stud on left ear */}
            {side === 1 && (
              <mesh position={[0.012, -0.008, 0.012]}>
                <sphereGeometry args={[0.004, 8, 8]} />
                <meshStandardMaterial color={NOSE_STUD} metalness={0.6} roughness={0.25} />
              </mesh>
            )}
          </group>
        ))}

        {/* Smoothly curved natural eyebrows */}
        {[
          { side: -1, geo: leftBrowGeo },
          { side: 1, geo: rightBrowGeo },
        ].map(({ side, geo }) => (
          <mesh
            key={side}
            geometry={geo}
            position={[side * 0.056, 0.056, 0.158]}
            rotation={[0, side * 0.28, 0]}
          >
            <meshStandardMaterial color={HAIR} roughness={0.88} />
          </mesh>
        ))}

        {/* Warm almond eyes with double-lid crease, serene gaze & dual catchlights */}
        {[
          { side: -1, ref: leftEyeRef },
          { side: 1, ref: rightEyeRef },
        ].map(({ side, ref }) => (
          <group
            key={side}
            ref={ref}
            position={[side * 0.055, 0.02, 0.163]}
            rotation={[0, side * 0.26, 0]}
          >
            {/* Natural double-eyelid fold & crease */}
            <mesh position={[0, 0.014, 0.001]} rotation={[0, 0, Math.PI / 2 - side * 0.06]} scale={[0.65, 1, 0.65]}>
              <capsuleGeometry args={[0.0045, 0.028, 4, 8]} />
              <meshStandardMaterial color={EYELID_SHADOW} roughness={0.86} />
            </mesh>
            {/* Upper lash line */}
            <mesh position={[0, 0.0085, 0.005]} rotation={[0, 0, Math.PI / 2 - side * 0.06]} scale={[0.55, 1, 0.6]}>
              <capsuleGeometry args={[0.0036, 0.029, 4, 8]} />
              <meshStandardMaterial color="#18100d" roughness={0.5} />
            </mesh>
            {/* Subtle lower-lid rim */}
            <mesh position={[0, -0.009, 0.003]} rotation={[0, 0, Math.PI / 2]} scale={[0.5, 1, 0.5]}>
              <capsuleGeometry args={[0.0032, 0.024, 4, 8]} />
              <meshStandardMaterial color={SKIN_SHADE} roughness={0.88} />
            </mesh>
            {/* Almond sclera */}
            <mesh scale={[1.34, 0.72, 0.44]}>
              <sphereGeometry args={[0.016, 14, 14]} />
              <meshStandardMaterial color="#f9f6f1" roughness={0.45} />
            </mesh>
            {/* Dark expressive iris */}
            <mesh position={[0, -0.0005, 0.005]} scale={[1.06, 0.96, 0.48]}>
              <sphereGeometry args={[0.0112, 14, 14]} />
              <meshStandardMaterial color="#211410" roughness={0.26} />
            </mesh>
            {/* Deep pupil */}
            <mesh position={[0, -0.0005, 0.0085]} scale={[1, 1, 0.45]}>
              <sphereGeometry args={[0.0062, 10, 10]} />
              <meshStandardMaterial color="#0d0806" roughness={0.18} />
            </mesh>
            {/* Dual specular catchlights */}
            <mesh position={[0.0038, 0.0035, 0.0108]}>
              <sphereGeometry args={[0.003, 8, 8]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.55} />
            </mesh>
            <mesh position={[-0.003, -0.003, 0.0105]}>
              <sphereGeometry args={[0.0014, 6, 6]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.35} />
            </mesh>
          </group>
        ))}

        {/* Softly rounded nose with gentle nostril wings & silver crystal nose stud */}
        <group>
          <mesh position={[0, 0.005, 0.175]} rotation={[-0.25, 0, 0]}>
            <capsuleGeometry args={[0.0092, 0.026, 6, 10]} />
            <meshStandardMaterial color={SKIN} roughness={0.84} />
          </mesh>
          <mesh position={[0, -0.016, 0.184]} scale={[1.15, 0.88, 0.94]}>
            <sphereGeometry args={[0.015, 14, 14]} />
            <meshStandardMaterial color={SKIN} roughness={0.84} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.0145, -0.02, 0.176]} scale={[0.98, 0.72, 0.88]}>
              <sphereGeometry args={[0.0105, 10, 10]} />
              <meshStandardMaterial color={SKIN_SHADE} roughness={0.86} />
            </mesh>
          ))}
          <mesh position={[0.0165, -0.0145, 0.184]}>
            <sphereGeometry args={[0.0034, 8, 8]} />
            <meshStandardMaterial color={NOSE_STUD} emissive="#ffffff" emissiveIntensity={0.28} metalness={0.65} roughness={0.18} />
          </mesh>
        </group>

        {/* Two-tone serene smiling lips matching reference shape */}
        <group position={[0, -0.06, 0.165]}>
          <mesh geometry={upperLipGeo} scale={[1, 1, 0.85]}>
            <meshStandardMaterial color={LIP_UPPER} roughness={0.62} />
          </mesh>
          <mesh geometry={lowerLipGeo} scale={[1, 1, 0.88]}>
            <meshStandardMaterial color={LIP_LOWER} roughness={0.5} />
          </mesh>
          <mesh geometry={smileSeamGeo} scale={[1, 1, 0.9]}>
            <meshStandardMaterial color={LIP_LINE} roughness={0.78} />
          </mesh>
        </group>

        {/* ================= LONG FLOWING HAIR WITH AUBURN HIGHLIGHTS ================= */}
        {/* Matte dark-espresso crown dome covering upper head and scalp cleanly */}
        <mesh position={[0, 0.084, -0.012]} rotation={[-0.26, 0, 0]} scale={[0.175, 0.148, 0.174]} castShadow>
          <sphereGeometry args={[1, 24, 24]} />
          <meshStandardMaterial color={HAIR} roughness={0.92} />
        </mesh>

        {/* Sculpted back-hair waterfall curtain */}
        <mesh
          geometry={hairGeos.backCurtainGeo}
          position={[0, 0.01, -0.025]}
          rotation={[0.08, 0, 0]}
          castShadow
        >
          <meshStandardMaterial map={hairMap} color="#ffffff" roughness={0.88} side={DoubleSide} />
        </mesh>

        {/* Layered forehead hairline swept from part & delicate brow wisp */}
        <mesh geometry={hairGeos.leftBangGeo} castShadow>
          <meshStandardMaterial color={HAIR} roughness={0.9} />
        </mesh>
        <mesh geometry={hairGeos.leftForeheadLayerGeo} castShadow>
          <meshStandardMaterial color={HAIR} roughness={0.88} />
        </mesh>
        <mesh geometry={hairGeos.foreheadWispGeo}>
          <meshStandardMaterial color={HAIR} roughness={0.88} />
        </mesh>
        <mesh geometry={hairGeos.rightBangGeo} castShadow>
          <meshStandardMaterial color={HAIR} roughness={0.9} />
        </mesh>
        <mesh geometry={hairGeos.rightForeheadLayerGeo} castShadow>
          <meshStandardMaterial color={HAIR} roughness={0.88} />
        </mesh>

        {/* Layered wavy locks draping softly over both shoulders onto the chest */}
        <mesh geometry={hairGeos.leftFrontLockGeo} castShadow>
          <meshStandardMaterial map={hairMap} color="#ffffff" roughness={0.88} />
        </mesh>
        <mesh geometry={hairGeos.leftInnerLockGeo} castShadow>
          <meshStandardMaterial map={hairMap} color="#ffffff" roughness={0.88} />
        </mesh>
        <mesh geometry={hairGeos.rightFrontLockGeo} castShadow>
          <meshStandardMaterial map={hairMap} color="#ffffff" roughness={0.88} />
        </mesh>
        <mesh geometry={hairGeos.rightInnerLockGeo} castShadow>
          <meshStandardMaterial map={hairMap} color="#ffffff" roughness={0.88} />
        </mesh>
      </group>
    </group>
  );
}
