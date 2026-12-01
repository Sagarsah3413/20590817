// Placement data for decorations that are mounted directly by Scene.jsx.
// Kept as plain data so colliders.js can derive collider shapes from it.

// [x, z] pairs
export const treePositions = [
  [-11, -11],
  [-12, 9],
  [12, 9],
  [-8.5, -8],
];

// { x, z, rotationY }
export const benches = [
  { x: -8, z: -4.5, rotationY: Math.PI / 2 },
  { x: 8, z: -4.5, rotationY: Math.PI / 2 },
  { x: -8, z: 7.5, rotationY: 0 },
  { x: 8, z: 7.5, rotationY: 0 },
];

// Hanging lanterns [x, y, z] along the pagoda and the courtyard paths.
export const lanternPositions = [
  [8.6, 2.4, -9.2],
  [12.4, 2.4, -9.2],
  [-3.2, 2.2, -3],
  [3.2, 2.2, -3],
];

// Ground flower pots [x, 0, z] (not solid; small and off the paths).
export const flowerPotPositions = [
  [-7, 0, -9],
  [7, 0, 2.2],
  [-7, 0, 2.2],
  [7, 0, -3],
];
