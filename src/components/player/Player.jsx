import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import CharacterModule from "./CharacterModule.jsx";
import { playerRef } from "../../state/playerRef.js";
import { getCameraSnapshot, subscribeCamera } from "../../state/cameraStore.js";
import { useWorld } from "../../state/WorldStore.jsx";
import { keysToDirection, integrate, MAX_SPEED } from "../../systems/movement.js";
import { resolveAxis } from "../../systems/collision.js";
import { colliders } from "../../data/colliders.js";
import { spawnPoint } from "../../data/zones.js";

const TURN_RATE = 12; // exponential smoothing rate for facing
const MOVE_EPSILON = 1e-6;
const camDir = new Vector3();

function shortestAngleDelta(from, to) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export default function Player() {
  const { state } = useWorld();
  const camera = useThree((s) => s.camera);
  const group = useRef();
  const movingRef = useRef(false);
  // isMoving changes rarely (start/stop), so React state is fine for the prop.
  const [isMovingState, setIsMovingState] = useState(false);

  const cameraSnap = useSyncExternalStore(subscribeCamera, getCameraSnapshot);

  // Latest input gate, readable from event handlers and useFrame.
  const blocked = !state.started || !!state.activeModal || state.celebrationModalOpen;
  const blockedRef = useRef(blocked);
  blockedRef.current = blocked;
  const freeModeRef = useRef(cameraSnap.mode === "free");
  freeModeRef.current = cameraSnap.mode === "free";

  // Spawn.
  useEffect(() => {
    playerRef.position.set(spawnPoint.x, spawnPoint.y ?? 0, spawnPoint.z);
    playerRef.rotationY = spawnPoint.rotationY ?? 0;
    playerRef.isMoving = false;
    playerRef.heldKeys.clear();
  }, []);

  // Key listeners.
  useEffect(() => {
    const held = playerRef.heldKeys;
    const onDown = (e) => {
      if (blockedRef.current) return;
      held.add(e.code || e.key);
      if (e.code && e.code.startsWith("Arrow")) e.preventDefault();
    };
    const onUp = (e) => {
      held.delete(e.code || e.key);
    };
    const onBlur = () => held.clear();
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
      held.clear();
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const pos = playerRef.position;

    // Ignore input while gated; drop keys so nothing is "stuck" on resume.
    if (blockedRef.current) playerRef.heldKeys.clear();

    // Camera yaw from the actual camera direction (yaw 0 looks toward -Z).
    camera.getWorldDirection(camDir);
    const cameraYaw = Math.atan2(-camDir.x, -camDir.z);

    // Pause character movement while Free View owns WASD/Arrow keys for panning.
    const dir = freeModeRef.current
      ? { x: 0, z: 0 }
      : keysToDirection(playerRef.heldKeys, cameraYaw);
    const wantsMove = dir.x !== 0 || dir.z !== 0;

    if (wantsMove) {
      const proposed = integrate(pos, dir, MAX_SPEED, dt);
      const next = resolveAxis(pos, proposed, colliders);
      const moved = Math.hypot(next.x - pos.x, next.z - pos.z) > MOVE_EPSILON;
      pos.x = next.x;
      pos.z = next.z;
      playerRef.isMoving = moved;

      const target = Math.atan2(dir.x, dir.z);
      const d = shortestAngleDelta(playerRef.rotationY, target);
      playerRef.rotationY += d * (1 - Math.exp(-TURN_RATE * dt));
    } else {
      playerRef.isMoving = false;
    }

    if (group.current) {
      group.current.position.set(pos.x, pos.y, pos.z);
      group.current.rotation.y = playerRef.rotationY;
    }
    if (movingRef.current !== playerRef.isMoving) {
      movingRef.current = playerRef.isMoving;
      setIsMovingState(playerRef.isMoving);
    }
  });

  return (
    <group ref={group}>
      <CharacterModule isMoving={isMovingState} />
    </group>
  );
}
