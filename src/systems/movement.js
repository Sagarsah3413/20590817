// Pure movement helpers: no three.js dependency.
// Coordinate convention (three.js): camera at yaw 0 looks toward -Z, +X is right.
// Positive yaw rotates the camera counter-clockwise when seen from above (+Y).

export const MAX_SPEED = 3.0; // world units per second

const FORWARD = new Set(['w', 'keyw', 'arrowup']);
const BACK = new Set(['s', 'keys', 'arrowdown']);
const LEFT = new Set(['a', 'keya', 'arrowleft']);
const RIGHT = new Set(['d', 'keyd', 'arrowright']);

function anyHeld(heldKeys, names) {
  if (!heldKeys) return false;
  for (const k of heldKeys) {
    if (typeof k === 'string' && names.has(k.toLowerCase())) return true;
  }
  return false;
}

/**
 * Convert held keys into a unit-length (or zero) world-space direction,
 * relative to the camera yaw. Opposite keys cancel; diagonals are normalized.
 * @param {Iterable<string>} heldKeys key names (event.key or event.code)
 * @param {number} cameraYaw radians
 * @returns {{x:number, z:number}}
 */
export function keysToDirection(heldKeys, cameraYaw = 0) {
  const forward = (anyHeld(heldKeys, FORWARD) ? 1 : 0) - (anyHeld(heldKeys, BACK) ? 1 : 0);
  const right = (anyHeld(heldKeys, RIGHT) ? 1 : 0) - (anyHeld(heldKeys, LEFT) ? 1 : 0);
  if (forward === 0 && right === 0) return { x: 0, z: 0 };

  const sin = Math.sin(cameraYaw);
  const cos = Math.cos(cameraYaw);
  // camera forward = (-sin, -cos), camera right = (cos, -sin)
  const x = right * cos - forward * sin;
  const z = -right * sin - forward * cos;
  const len = Math.hypot(x, z);
  if (len === 0) return { x: 0, z: 0 };
  return { x: x / len + 0, z: z / len + 0 };
}

/**
 * Advance a position: displacement = direction * speed * deltaSeconds.
 * @param {{x:number, y?:number, z:number}} position
 * @param {{x:number, z:number}} direction
 * @param {number} speed
 * @param {number} deltaSeconds
 * @returns {{x:number, y:number, z:number}} new position (input not mutated)
 */
export function integrate(position, direction, speed, deltaSeconds) {
  return {
    x: position.x + direction.x * speed * deltaSeconds,
    y: position.y ?? 0,
    z: position.z + direction.z * speed * deltaSeconds,
  };
}
