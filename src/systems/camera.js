// Pure, frame-rate-independent exponential smoothing step.
// Returns the value moved from `current` toward `target` by 1 - exp(-k * delta).
export function smoothStep(current, target, k, delta) {
  const t = 1 - Math.exp(-k * delta);
  return current + (target - current) * t;
}
