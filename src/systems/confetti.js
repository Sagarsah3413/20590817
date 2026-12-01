export const CONFETTI_DURATION = 8;

export function isEmitting(elapsed) {
  return elapsed < CONFETTI_DURATION;
}
