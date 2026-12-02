// Pure camera helpers: no three.js dependency.

export const DEFAULT_CAMERA = {
  yaw: 0,
  pitch: Math.atan2(3, 6), // ~0.464 rad, matching original (height 4, lookHeight 1, back 6)
  distance: Math.hypot(6, 3), // ~6.708 world units
  lookHeight: 1,
};

export const CAMERA_LIMITS = {
  minPitch: -0.22,
  maxPitch: 1.42,
  minDistance: 2.2,
  maxDistance: 20,
  minGroundY: 0.45,
  courtyardInnerLimit: 12.4,
  courtyardWallTop: 5.5,
};

export const FREE_TARGET_BOUNDS = {
  minX: -12,
  maxX: 12,
  minY: 0.6,
  maxY: 6.5,
  minZ: -12,
  maxZ: 12,
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// Pure, frame-rate-independent exponential smoothing step.
// Returns the value moved from `current` toward `target` by 1 - exp(-k * delta).
export function smoothStep(current, target, k, delta) {
  const t = 1 - Math.exp(-k * delta);
  return current + (target - current) * t;
}

export function clampPitch(pitch, limits = CAMERA_LIMITS) {
  return clamp(pitch, limits.minPitch, limits.maxPitch);
}

export function clampDistance(distance, limits = CAMERA_LIMITS) {
  return clamp(distance, limits.minDistance, limits.maxDistance);
}

/**
 * Compute world-space camera position orbiting `target` at spherical coordinates
 * (`yaw`, `pitch`, `distance`). At yaw = 0, camera sits at +Z looking toward -Z.
 */
export function computeOrbitPosition(target, yaw, pitch, distance) {
  const horiz = distance * Math.cos(pitch);
  return {
    x: target.x + horiz * Math.sin(yaw),
    y: target.y + distance * Math.sin(pitch),
    z: target.z + horiz * Math.cos(yaw),
  };
}

/**
 * Keep the camera above the ground and inside the courtyard walls when below
 * wall height, so brick facades do not block interior views from low angles.
 */
export function clampCameraToCourtyard(camPos, targetPos, limits = CAMERA_LIMITS) {
  let x = camPos.x;
  const y = Math.max(limits.minGroundY, camPos.y);
  let z = camPos.z;

  if (y < limits.courtyardWallTop) {
    const limit = limits.courtyardInnerLimit;
    const dx = x - targetPos.x;
    const dz = z - targetPos.z;
    let t = 1;

    if (dx > 0 && x > limit) t = Math.min(t, (limit - targetPos.x) / dx);
    else if (dx < 0 && x < -limit) t = Math.min(t, (-limit - targetPos.x) / dx);

    if (dz > 0 && z > limit) t = Math.min(t, (limit - targetPos.z) / dz);
    else if (dz < 0 && z < -limit) t = Math.min(t, (-limit - targetPos.z) / dz);

    t = clamp(t, 0, 1);
    x = clamp(targetPos.x + dx * t, -limit, limit);
    z = clamp(targetPos.z + dz * t, -limit, limit);
  }

  return { x, y, z };
}

export function clampFreeTarget(target, bounds = FREE_TARGET_BOUNDS) {
  return {
    x: clamp(target.x, bounds.minX, bounds.maxX),
    y: clamp(target.y, bounds.minY, bounds.maxY),
    z: clamp(target.z, bounds.minZ, bounds.maxZ),
  };
}
