// Helpers shared by the Zone B/C/D components.

// Axis-aligned XZ bounds of a rectangle (width along local X, depth along local Z)
// centred at (x, z) and rotated by rotationY.
export function footprintAabb(x, z, width, depth, rotationY = 0) {
  const c = Math.abs(Math.cos(rotationY));
  const s = Math.abs(Math.sin(rotationY));
  const hx = (width * c + depth * s) / 2;
  const hz = (width * s + depth * c) / 2;
  return { type: 'aabb', minX: x - hx, maxX: x + hx, minZ: z - hz, maxZ: z + hz };
}

