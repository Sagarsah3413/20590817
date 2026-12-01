export const INTERACTION_RADIUS = 2.5

// Accepts [x, y, z] arrays or {x, y, z} objects (e.g. THREE.Vector3).
function xz(p) {
  return Array.isArray(p) ? { x: p[0], z: p[2] } : { x: p.x, z: p.z }
}

/**
 * Returns the nearest interactable whose horizontal (XZ) distance to the
 * player is <= radius, or null if none is in range.
 */
export function nearestWithinRadius(playerPos, interactables, radius = INTERACTION_RADIUS) {
  if (!playerPos || !interactables) return null
  const p = xz(playerPos)
  let best = null
  let bestDist = Infinity
  for (const item of interactables) {
    const q = xz(item.position)
    const d = Math.hypot(q.x - p.x, q.z - p.z)
    if (d <= radius && d < bestDist) {
      best = item
      bestDist = d
    }
  }
  return best
}
