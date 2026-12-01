import { Vector3 } from "three";

// Mutable per-frame data kept outside React state to avoid re-renders.
export const playerRef = {
  position: new Vector3(0, 0, 0),
  rotationY: 0,
  isMoving: false,
  heldKeys: new Set(),
};
