// Pure 2D collision resolution on the XZ plane. No physics engine.
//
// Positions are plain objects (or Vector3s) with numeric `x` and `z`; they are
// never mutated. Results are new `{ x, z }` objects (y is not handled here).
// The player is a circle of radius PLAYER_RADIUS. Touching a shape is allowed;
// only strict penetration counts as overlap.

import { boundary as defaultBoundary } from '../data/colliders.js';

export const PLAYER_RADIUS = 0.35;

/** True if a player circle centred at (x, z) strictly overlaps the collider. */
export function overlapsCollider(x, z, collider, radius = PLAYER_RADIUS) {
  if (collider.type === 'circle') {
    const dx = x - collider.cx;
    const dz = z - collider.cz;
    const r = collider.radius + radius;
    return dx * dx + dz * dz < r * r;
  }
  // aabb: distance from the centre to the closest point on the box
  const cx = Math.min(Math.max(x, collider.minX), collider.maxX);
  const cz = Math.min(Math.max(z, collider.minZ), collider.maxZ);
  const dx = x - cx;
  const dz = z - cz;
  return dx * dx + dz * dz < radius * radius;
}

/** Clamp the player centre into the boundary inset by the player radius. */
export function clampToBoundary(pos, boundary = defaultBoundary, radius = PLAYER_RADIUS) {
  const loX = boundary.minX + radius;
  const hiX = boundary.maxX - radius;
  const loZ = boundary.minZ + radius;
  const hiZ = boundary.maxZ - radius;
  return {
    x: Math.min(Math.max(pos.x, loX), hiX),
    z: Math.min(Math.max(pos.z, loZ), hiZ),
  };
}

function isFree(p, colliders, radius) {
  for (let i = 0; i < colliders.length; i++) {
    if (overlapsCollider(p.x, p.z, colliders[i], radius)) return false;
  }
  return true;
}

/**
 * Resolve a proposed move.
 * Tries, in order: the full move, X-only, Z-only (sliding). Each attempt is
 * clamped to the boundary and accepted only if it overlaps no collider.
 * If every attempt is blocked, the (boundary-clamped) last valid position is
 * returned.
 *
 * @param {{x:number,z:number}} position  last valid position
 * @param {{x:number,z:number}} proposed  desired next position
 * @param {Array} colliders               aabb/circle shapes
 * @param {object} [boundary]             defaults to data/colliders.js boundary
 * @param {number} [radius]               player radius
 * @returns {{x:number,z:number}}
 */
export function resolveAxis(
  position,
  proposed,
  colliders,
  boundary = defaultBoundary,
  radius = PLAYER_RADIUS,
) {
  const attempts = [
    { x: proposed.x, z: proposed.z },
    { x: proposed.x, z: position.z },
    { x: position.x, z: proposed.z },
  ];
  for (const attempt of attempts) {
    const clamped = clampToBoundary(attempt, boundary, radius);
    if (isFree(clamped, colliders, radius)) return clamped;
  }
  return clampToBoundary(position, boundary, radius);
}
