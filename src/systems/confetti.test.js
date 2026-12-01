import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { isEmitting } from './confetti.js';

describe('isEmitting', () => {
  it('emits at start', () => expect(isEmitting(0)).toBe(true));
  it('emits just before 8s', () => expect(isEmitting(7.99)).toBe(true));
  it('stops at 8s', () => expect(isEmitting(8)).toBe(false));
  it('stays stopped after 8s', () => expect(isEmitting(20)).toBe(false));
});

describe('Property 7: Confetti emission is strictly time-bounded', () => {
  it('emits iff elapsed < 8', () => {
    // **Validates: Requirements 11.10**
    fc.assert(
      fc.property(fc.double({ min: 0, max: 100, noNaN: true }), (t) => {
        expect(isEmitting(t)).toBe(t < 8);
      }),
      { numRuns: 200 }
    );
  });
});
