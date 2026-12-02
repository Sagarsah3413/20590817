import {
  DEFAULT_CAMERA,
  clampDistance,
  clampFreeTarget,
  clampPitch,
} from '../systems/camera.js';
import { playerRef } from './playerRef.js';

/**
 * Module-level camera orbit & mode store shared between R3F useFrame and DOM UI.
 * Per-frame orbit angles stay out of React state; subscribers are only notified
 * when the camera mode changes.
 */
export const cameraRef = {
  mode: 'follow', // 'follow' | 'free'
  yaw: DEFAULT_CAMERA.yaw,
  pitch: DEFAULT_CAMERA.pitch,
  distance: DEFAULT_CAMERA.distance,
  freeTarget: { x: 0, y: DEFAULT_CAMERA.lookHeight, z: 0 },
};

let snapshot = { mode: cameraRef.mode };
const listeners = new Set();

function emit() {
  snapshot = { mode: cameraRef.mode };
  listeners.forEach((listener) => listener());
}

export function subscribeCamera(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getCameraSnapshot() {
  return snapshot;
}

export function orbitCameraBy(deltaYaw, deltaPitch) {
  cameraRef.yaw += deltaYaw;
  cameraRef.pitch = clampPitch(cameraRef.pitch + deltaPitch);
}

export function zoomCameraBy(deltaDistance) {
  cameraRef.distance = clampDistance(cameraRef.distance + deltaDistance);
}

export function seedFreeTargetFromPlayer() {
  const p = playerRef.position;
  cameraRef.freeTarget = clampFreeTarget({
    x: p.x,
    y: p.y + DEFAULT_CAMERA.lookHeight,
    z: p.z,
  });
}

export function panFreeTargetBy(dx, dy, dz) {
  cameraRef.freeTarget = clampFreeTarget({
    x: cameraRef.freeTarget.x + dx,
    y: cameraRef.freeTarget.y + dy,
    z: cameraRef.freeTarget.z + dz,
  });
}

export function setCameraMode(nextMode) {
  if (nextMode === cameraRef.mode) return;
  if (nextMode === 'free') {
    seedFreeTargetFromPlayer();
  }
  cameraRef.mode = nextMode;
  emit();
}

export function toggleCameraMode() {
  setCameraMode(cameraRef.mode === 'follow' ? 'free' : 'follow');
}

export function setOverheadView() {
  cameraRef.freeTarget = { x: 0, y: DEFAULT_CAMERA.lookHeight, z: 0 };
  cameraRef.pitch = 1.18;
  cameraRef.distance = 17.5;
  if (cameraRef.mode !== 'free') {
    cameraRef.mode = 'free';
    emit();
  }
}

export function resetCamera() {
  cameraRef.yaw = DEFAULT_CAMERA.yaw;
  cameraRef.pitch = DEFAULT_CAMERA.pitch;
  cameraRef.distance = DEFAULT_CAMERA.distance;
  if (cameraRef.mode !== 'follow') {
    cameraRef.mode = 'follow';
    emit();
  }
}
