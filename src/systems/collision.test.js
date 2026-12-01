import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  resolveAxis,
  clampToBoundary,
  overlapsCollider,
  PLAYER_RADIUS,
} from './collision.js';

const R = PLAYER_RADIUS;
const boundary = { minX: -20, maxX: 20, minZ: -20, maxZ: 20 };
const RUNS = { numRuns: 100 };

const num = (min, max) => fc.double({ min, max, noNaN: true, noDefaultInfinity: true });

const aabbArb = fc
  .record({ x: num(-15, 15), z: num(-15, 15), w: num(0.5, 5), d: num(0.5, 5) })
  .map(({ x, z, w, d }) => ({
    type: 'aabb',
    minX: x,
    maxX: x + w,
    minZ: z,
    maxZ: z + d,
  }));

const circleArb = fc
  .record({ cx: num(-15, 15), cz: num(-15, 15), radius: num(0.3, 3) })
  .map((c) => ({ type: 'circle', ...c }));

const collidersArb = fc.array(fc.oneof(aabbArb, circleArb), { maxLength: 8 });

const inBoundary = (p) =>
  p.x >= boundary.minX + R - 1e-9 &&
  p.x <= boundary.maxX - R + 1e-9 &&
  p.z >= boundary.minZ + R - 1e-9 &&
  p.z <= boundary.maxZ - R + 1e-9;

describe('collision examples', () => {
  it('leaves a position unchanged with an empty collider list', () => {
    const pos = { x: 1, z: 2 };
    expect(resolveAxis({ x: 0, z: 0 }, pos, [], boundary)).toEqual(pos);
  });

  it('clamps an out-of-boundary position', () => {
    const out = resolveAxis({ x: 0, z: 0 }, { x: 100, z: -100 }, [], boundary);
    expect(out).toEqual({ x: 20 - R, z: -20 + R });
    expect(clampToBoundary({ x: -50, z: 50 }, boundary)).toEqual({ x: -20 + R, z: 20 - R });
  });
});

describe('collision properties', () => {
  // Feature: kathmandu-birthday-world, Property 3: never inside a solid
  it('Property 3: result never overlaps any collider', () => {
    // **Validates: Requirements 5.1, 5.4**
    fc.assert(
      fc.property(
        collidersArb,
        fc.record({ x: num(-19, 19), z: num(-19, 19) }),
        fc.record({ x: num(-30, 30), z: num(-30, 30) }),
        (colliders, start, proposed) => {
          // start from a valid (non-overlapping, in-bounds) position
          const from = clampToBoundary(start, boundary, R);
          fc.pre(!colliders.some((c) => overlapsCollider(from.x, from.z, c, R)));
          const out = resolveAxis(from, proposed, colliders, boundary, R);
          return !colliders.some((c) => overlapsCollider(out.x, out.z, c, R));
        },
      ),
      RUNS,
    );
  });

  // Feature: kathmandu-birthday-world, Property 4: sliding
  it('Property 4: diagonal move blocked on X still applies Z component', () => {
    // **Validates: Requirements 5.2**
    fc.assert(
      fc.property(
        aabbArb,
        num(0, 3),
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        num(-2, 2),
        (box, gap, fz, fx, dz) => {
          // start left of the box, level with its Z range, moving +X into it
          const start = {
            x: box.minX - R - gap - 1e-6, // strictly clear of the box (avoid float touching)
            z: box.minZ + fz * (box.maxZ - box.minZ),
          };
          const proposed = {
            x: box.minX + fx * (box.maxX - box.minX),
            z: start.z + dz,
          };
          const out = resolveAxis(start, proposed, [box], boundary, R);
          const expectedZ = clampToBoundary(proposed, boundary, R).z;
          expect(out.z).toBeCloseTo(expectedZ, 9);
          expect(overlapsCollider(out.x, out.z, box, R)).toBe(false);
        },
      ),
      RUNS,
    );
  });

  // Feature: kathmandu-birthday-world, Property 5: boundary
  it('Property 5: result is within boundary; in-bounds free positions are unchanged', () => {
    // **Validates: Requirements 5.3**
    fc.assert(
      fc.property(num(-60, 60), num(-60, 60), (x, z) => {
        const out = resolveAxis({ x: 0, z: 0 }, { x, z }, [], boundary, R);
        expect(inBoundary(out)).toBe(true);
        if (inBoundary({ x, z })) {
          expect(out).toEqual({ x, z });
        }
      }),
      RUNS,
    );
  });
});
