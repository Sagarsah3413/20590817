import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  CAMERA_LIMITS,
  DEFAULT_CAMERA,
  clampCameraToCourtyard,
  clampDistance,
  clampFreeTarget,
  clampPitch,
  computeOrbitPosition,
  smoothStep,
} from './camera.js';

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

describe('orbit camera helpers', () => {
  it('matches the original follow camera position at DEFAULT_CAMERA', () => {
    const pos = computeOrbitPosition(
      { x: 2, y: 1, z: -5 },
      DEFAULT_CAMERA.yaw,
      DEFAULT_CAMERA.pitch,
      DEFAULT_CAMERA.distance
    );
    expect(pos.x).toBeCloseTo(2, 6);
    expect(pos.y).toBeCloseTo(4, 6);
    expect(pos.z).toBeCloseTo(1, 6);
  });

  it('keeps exact spherical radius around target for any yaw and pitch', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -50, max: 50, noNaN: true }),
        fc.double({ min: -Math.PI * 4, max: Math.PI * 4, noNaN: true }),
        fc.double({ min: CAMERA_LIMITS.minPitch, max: CAMERA_LIMITS.maxPitch, noNaN: true }),
        fc.double({ min: CAMERA_LIMITS.minDistance, max: CAMERA_LIMITS.maxDistance, noNaN: true }),
        (tx, yaw, pitch, distance) => {
          const target = { x: tx, y: 1, z: -tx };
          const pos = computeOrbitPosition(target, yaw, pitch, distance);
          const actual = Math.hypot(pos.x - target.x, pos.y - target.y, pos.z - target.z);
          expect(actual).toBeCloseTo(distance, 6);
        }
      )
    );
  });

  it('clamps pitch and distance within safe limits', () => {
    expect(clampPitch(-10)).toBe(CAMERA_LIMITS.minPitch);
    expect(clampPitch(10)).toBe(CAMERA_LIMITS.maxPitch);
    expect(clampDistance(0.1)).toBe(CAMERA_LIMITS.minDistance);
    expect(clampDistance(100)).toBe(CAMERA_LIMITS.maxDistance);
  });

  it('keeps low-angle camera inside courtyard walls while allowing high aerial views outside', () => {
    const target = { x: 0, y: 1, z: -11 };
    const lowOutside = clampCameraToCourtyard({ x: 0, y: 2.5, z: -18 }, target);
    expect(lowOutside.z).toBeGreaterThanOrEqual(-CAMERA_LIMITS.courtyardInnerLimit - 1e-9);
    expect(lowOutside.y).toBe(2.5);

    const highAerial = clampCameraToCourtyard({ x: 0, y: 9, z: -18 }, target);
    expect(highAerial.z).toBe(-18);

    const underground = clampCameraToCourtyard({ x: 0, y: -3, z: 0 }, { x: 0, y: 1, z: 0 });
    expect(underground.y).toBe(CAMERA_LIMITS.minGroundY);
  });

  it('clamps free-view target inside courtyard bounds', () => {
    const clamped = clampFreeTarget({ x: 99, y: -5, z: -99 });
    expect(clamped).toEqual({ x: 12, y: 0.6, z: -12 });
  });
});
