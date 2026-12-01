import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { smoothStep } from './camera.js';

const coord = fc.double({ min: -1000, max: 1000, noNaN: true });
const vec3 = fc.tuple(coord, coord, coord);
const kArb = fc.double({ min: 1, max: 20, noNaN: true });
const deltaArb = fc.double({ min: 0.05, max: 0.1, noNaN: true });

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const step = (cur, target, k, d) => cur.map((c, i) => smoothStep(c, target[i], k, d));

describe('smoothStep', () => {
  it('moves a value toward the target (example)', () => {
    expect(smoothStep(0, 10, 5, 0.1)).toBeCloseTo(10 * (1 - Math.exp(-0.5)), 10);
    expect(smoothStep(5, 5, 5, 0.1)).toBe(5);
    expect(smoothStep(0, 10, 5, 0)).toBe(0);
  });

  // Feature: kathmandu-birthday-world, Property 8: Follow-camera lerp always reduces (or holds) distance to its target
  // **Validates: Requirements 6.1, 6.3**
  it('Property 8: never increases distance to a fixed target and converges', () => {
    fc.assert(
      fc.property(vec3, vec3, kArb, deltaArb, (start, target, k, delta) => {
        let cur = start;
        let prev = dist(cur, target);
        let monotonic = true;
        for (let i = 0; i < 600; i++) {
          cur = step(cur, target, k, delta);
          const d = dist(cur, target);
          if (d > prev + 1e-9) monotonic = false;
          prev = d;
        }
        expect(monotonic).toBe(true);
        expect(prev).toBeLessThan(1e-3);
      }),
      { numRuns: 100 }
    );
  }, 30000);
});
