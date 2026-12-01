import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { nearestWithinRadius, INTERACTION_RADIUS } from './interaction.js'
import { distributeRoundRobin, nextIndex } from './distribute.js'

describe('nearestWithinRadius', () => {
  it('returns null for empty list', () => {
    expect(nearestWithinRadius({ x: 0, y: 0, z: 0 }, [], INTERACTION_RADIUS)).toBeNull()
  })
  it('includes an interactable exactly at radius', () => {
    const a = { id: 'a', position: [2.5, 0, 0] }
    expect(nearestWithinRadius({ x: 0, z: 0 }, [a], 2.5)).toBe(a)
  })
  it('returns the nearest and ignores out-of-range', () => {
    const a = { id: 'a', position: [2, 0, 0] }
    const b = { id: 'b', position: [1, 0, 0] }
    const c = { id: 'c', position: [3, 0, 0] }
    expect(nearestWithinRadius({ x: 0, z: 0 }, [a, b, c], 2.5)).toBe(b)
    expect(nearestWithinRadius({ x: 0, z: 0 }, [c], 2.5)).toBeNull()
  })
})

describe('distribution', () => {
  it('handles 0, 1, 3, 5 entries', () => {
    expect(distributeRoundRobin([])).toEqual([])
    expect(distributeRoundRobin([1])).toEqual([[1]])
    expect(distributeRoundRobin([1, 2, 3])).toEqual([[1], [2], [3]])
    expect(distributeRoundRobin([1, 2, 3, 4, 5])).toEqual([[1, 4], [2, 5], [3]])
  })
  it('cycles and loops', () => {
    expect(nextIndex(0, 2)).toBe(1)
    expect(nextIndex(1, 2)).toBe(0)
    expect(nextIndex(0, 1)).toBe(0)
  })
})

// Feature: kathmandu-birthday-world, Property 6: The interaction system always selects the nearest in-range interactable, or none
describe('Property 6: nearest in-range interactable', () => {
  it('selects the nearest within radius, or null when none in range', () => {
    // **Validates: Requirements 9.2, 9.6, 8.4, 8.5**
    const coord = fc.double({ min: -20, max: 20, noNaN: true })
    fc.assert(
      fc.property(
        coord,
        coord,
        fc.array(fc.tuple(coord, coord), { maxLength: 15 }),
        (px, pz, pts) => {
          const items = pts.map(([x, z], i) => ({ id: i, position: [x, 0, z] }))
          const result = nearestWithinRadius({ x: px, y: 0, z: pz }, items, INTERACTION_RADIUS)
          const dist = (it) => Math.hypot(it.position[0] - px, it.position[2] - pz)
          const inRange = items.filter((it) => dist(it) <= INTERACTION_RADIUS)
          if (inRange.length === 0) {
            expect(result).toBeNull()
          } else {
            expect(inRange).toContain(result)
            const min = Math.min(...inRange.map(dist))
            expect(dist(result)).toBe(min)
          }
        },
      ),
      { numRuns: 200 },
    )
  })
})
