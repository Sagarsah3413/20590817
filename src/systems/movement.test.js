import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { MAX_SPEED, keysToDirection, integrate } from './movement.js';

const KEYS = ['w', 'a', 's', 'd'];
const origin = { x: 0, y: 0, z: 0 };

function speedOf(keys, yaw = 0) {
  const dir = keysToDirection(new Set(keys), yaw);
  const p = integrate(origin, dir, MAX_SPEED, 1);
  return Math.hypot(p.x, p.z);
}

describe('movement examples', () => {
  it.each(KEYS)('single key %s gives MAX_SPEED', (k) => {
    expect(speedOf([k])).toBeCloseTo(MAX_SPEED, 10);
  });

  it('no keys gives zero velocity', () => {
    expect(speedOf([])).toBe(0);
  });

  it('W+S cancels to zero', () => {
    expect(speedOf(['w', 's'])).toBe(0);
  });

  it('A+D cancels to zero', () => {
    expect(speedOf(['a', 'd'])).toBe(0);
  });
});

describe('movement properties', () => {
  // Feature: kathmandu-birthday-world, Property 1: Diagonal movement never exceeds single-axis max speed
  // **Validates: Requirements 3.5**
  it('Property 1: speed never exceeds MAX_SPEED, and equals it when net input is non-zero', () => {
    fc.assert(
      fc.property(
        fc.subarray(KEYS),
        fc.double({ min: -Math.PI * 2, max: Math.PI * 2, noNaN: true }),
        (keys, yaw) => {
          const s = speedOf(keys, yaw);
          expect(s).toBeLessThanOrEqual(MAX_SPEED + 1e-9);
          const set = new Set(keys);
          const net = (set.has('w') !== set.has('s')) || (set.has('a') !== set.has('d'));
          if (net) expect(s).toBeCloseTo(MAX_SPEED, 9);
          else expect(s).toBe(0);
        }
      ),
      { numRuns: 200 }
    );
  });

  // Feature: kathmandu-birthday-world, Property 2: Distance travelled is independent of frame step size
  // **Validates: Requirements 3.7**
  it('Property 2: net displacement is independent of how time is split into steps', () => {
    fc.assert(
      fc.property(
        fc.subarray(KEYS),
        fc.double({ min: -Math.PI, max: Math.PI, noNaN: true }),
        fc.array(fc.double({ min: 0.001, max: 0.5, noNaN: true }), { minLength: 1, maxLength: 60 }),
        (keys, yaw, steps) => {
          const dir = keysToDirection(new Set(keys), yaw);
          const total = steps.reduce((a, b) => a + b, 0);
          let p = origin;
          for (const dt of steps) p = integrate(p, dir, MAX_SPEED, dt);
          const single = integrate(origin, dir, MAX_SPEED, total);
          expect(p.x).toBeCloseTo(single.x, 6);
          expect(p.z).toBeCloseTo(single.z, 6);
        }
      ),
      { numRuns: 200 }
    );
  });
});
