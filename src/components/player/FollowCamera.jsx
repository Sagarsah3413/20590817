import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { playerRef } from "../../state/playerRef.js";
import {
  cameraRef,
  orbitCameraBy,
  panFreeTargetBy,
  resetCamera,
  setCameraMode,
  toggleCameraMode,
  zoomCameraBy,
} from "../../state/cameraStore.js";
import { useWorld } from "../../state/WorldStore.jsx";
import {
  DEFAULT_CAMERA,
  clampCameraToCourtyard,
  computeOrbitPosition,
  smoothStep,
} from "../../systems/camera.js";
import { keysToDirection } from "../../systems/movement.js";

const SMOOTHING = 8;
const ORBIT_SENSITIVITY = 0.0065;
const PAN_SENSITIVITY = 0.0018;
const WHEEL_SENSITIVITY = 0.008;
const PINCH_SENSITIVITY = 0.03;
const FREE_PAN_SPEED = 7.5;
const camDir = new Vector3();

function pointerDistance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export default function FollowCamera() {
  const { state } = useWorld();
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const gl = useThree((s) => s.gl);

  const lookAt = useRef(new Vector3());
  const initialized = useRef(false);
  const pointers = useRef(new Map());
  const pinchDist = useRef(null);

  const blocked = !state.started || !!state.activeModal || state.celebrationModalOpen;
  const blockedRef = useRef(blocked);
  blockedRef.current = blocked;

  // Keep aspect ratio correct on resize.
  useEffect(() => {
    if (camera.isPerspectiveCamera) {
      camera.aspect = size.width / size.height;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  // Clear active drag pointers whenever UI overlays block input.
  useEffect(() => {
    if (blocked) {
      pointers.current.clear();
      pinchDist.current = null;
      gl.domElement.style.cursor = "";
    }
  }, [blocked, gl]);

  // Orbit (drag), pan (right/shift drag), zoom (wheel / pinch), and V/R shortcuts.
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e) => {
      if (blockedRef.current) return;
      pointers.current.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
        button: e.button,
      });
      if (pointers.current.size === 2) {
        const [a, b] = Array.from(pointers.current.values());
        pinchDist.current = pointerDistance(a, b);
      } else {
        pinchDist.current = null;
      }
    };

    const onPointerMove = (e) => {
      const prev = pointers.current.get(e.pointerId);
      if (!prev) return;
      if (blockedRef.current) {
        pointers.current.clear();
        pinchDist.current = null;
        dom.style.cursor = "";
        return;
      }

      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      pointers.current.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
        button: prev.button,
      });

      if (pointers.current.size === 2) {
        const [a, b] = Array.from(pointers.current.values());
        const nextDist = pointerDistance(a, b);
        if (pinchDist.current != null) {
          zoomCameraBy((pinchDist.current - nextDist) * PINCH_SENSITIVITY);
        }
        pinchDist.current = nextDist;
        return;
      }

      if (pointers.current.size === 1) {
        if (Math.hypot(dx, dy) > 0) dom.style.cursor = "grabbing";
        const isPan = prev.button === 2 || prev.button === 1 || e.shiftKey;
        if (isPan) {
          if (cameraRef.mode !== "free") setCameraMode("free");
          const scale = cameraRef.distance * PAN_SENSITIVITY;
          const sin = Math.sin(cameraRef.yaw);
          const cos = Math.cos(cameraRef.yaw);
          const panX = (-dx * cos - dy * sin) * scale;
          const panZ = (dx * sin - dy * cos) * scale;
          panFreeTargetBy(panX, 0, panZ);
        } else {
          orbitCameraBy(-dx * ORBIT_SENSITIVITY, dy * ORBIT_SENSITIVITY);
        }
      }
    };

    const onPointerUp = (e) => {
      pointers.current.delete(e.pointerId);
      if (pointers.current.size < 2) pinchDist.current = null;
      if (pointers.current.size === 0) dom.style.cursor = "";
    };

    const onWheel = (e) => {
      if (blockedRef.current) return;
      e.preventDefault();
      zoomCameraBy(e.deltaY * WHEEL_SENSITIVITY);
    };

    const onContextMenu = (e) => {
      if (!blockedRef.current) e.preventDefault();
    };

    const onKeyDown = (e) => {
      if (blockedRef.current || e.repeat) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === "KeyV") {
        toggleCameraMode();
      } else if (e.code === "KeyR") {
        resetCamera();
      }
    };

    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("wheel", onWheel, { passive: false });
    dom.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("wheel", onWheel);
      dom.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      dom.style.cursor = "";
    };
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);

    if (!blockedRef.current && cameraRef.mode === "free") {
      camera.getWorldDirection(camDir);
      const cameraYaw = Math.atan2(-camDir.x, -camDir.z);
      const dir = keysToDirection(playerRef.heldKeys, cameraYaw);
      const held = playerRef.heldKeys;
      const up = (held.has("Space") ? 1 : 0) - (held.has("KeyC") ? 1 : 0);
      if (dir.x !== 0 || dir.z !== 0 || up !== 0) {
        panFreeTargetBy(
          dir.x * FREE_PAN_SPEED * dt,
          up * FREE_PAN_SPEED * 0.65 * dt,
          dir.z * FREE_PAN_SPEED * dt
        );
      }
    }

    const p = playerRef.position;
    const target =
      cameraRef.mode === "free"
        ? cameraRef.freeTarget
        : { x: p.x, y: p.y + DEFAULT_CAMERA.lookHeight, z: p.z };

    const rawIdeal = computeOrbitPosition(
      target,
      cameraRef.yaw,
      cameraRef.pitch,
      cameraRef.distance
    );
    const ideal = clampCameraToCourtyard(rawIdeal, target);

    if (!initialized.current) {
      camera.position.set(ideal.x, ideal.y, ideal.z);
      lookAt.current.set(target.x, target.y, target.z);
      initialized.current = true;
    } else {
      camera.position.x = smoothStep(camera.position.x, ideal.x, SMOOTHING, dt);
      camera.position.y = smoothStep(camera.position.y, ideal.y, SMOOTHING, dt);
      camera.position.z = smoothStep(camera.position.z, ideal.z, SMOOTHING, dt);
      lookAt.current.x = smoothStep(lookAt.current.x, target.x, SMOOTHING, dt);
      lookAt.current.y = smoothStep(lookAt.current.y, target.y, SMOOTHING, dt);
      lookAt.current.z = smoothStep(lookAt.current.z, target.z, SMOOTHING, dt);
    }
    camera.lookAt(lookAt.current);
  });

  return null;
}
