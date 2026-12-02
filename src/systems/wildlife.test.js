import { describe, it, expect } from 'vitest';
import {
  BIRD_PERCHES,
  FOX_POINTS_OF_INTEREST,
  createBirdState,
  createFoxState,
  stepBirdState,
  stepFoxState,
} from './wildlife.js';
import { colliders, boundary } from '../data/colliders.js';
import { overlapsCollider } from './collision.js';

describe('wildlife AI', () => {
  it('fox keeps inside courtyard boundary and avoids solid colliders while wandering', () => {
    const fox = createFoxState(() => 0.35);
    const farPlayer = { x: 0, z: 0 };

    for (let i = 0; i < 200; i++) {
      stepFoxState(fox, farPlayer, colliders, 0.05, () => ((i * 37) % 100) / 100);
      expect(fox.x).toBeGreaterThanOrEqual(boundary.minX);
      expect(fox.x).toBeLessThanOrEqual(boundary.maxX);
      expect(fox.z).toBeGreaterThanOrEqual(boundary.minZ);
      expect(fox.z).toBeLessThanOrEqual(boundary.maxZ);
      for (const c of colliders) {
        expect(overlapsCollider(fox.x, fox.z, c)).toBe(false);
      }
    }
  }, 15000);

  it('fox greets the player when she walks nearby', () => {
    const fox = createFoxState(() => 0.2);
    stepFoxState(fox, { x: fox.x + 1.2, z: fox.z + 1.2 }, colliders, 0.05);
    expect(fox.mode).toBe('greeting');
  });

  it('bird flies smoothly between perches and lands on target perch', () => {
    const bird = createBirdState(() => 0.1);
    expect(bird.mode).toBe('perched');
    expect(BIRD_PERCHES).toContain(bird.currentPerch);

    // Advance past perch timer so bird takes flight
    for (let i = 0; i < 60 && bird.mode === 'perched'; i++) {
      stepBirdState(bird, { x: 0, z: -5 }, 0.1, () => 0.7);
    }
    expect(bird.mode).toBe('flying');

    // Advance through flight until landing
    for (let i = 0; i < 120 && bird.mode === 'flying'; i++) {
      stepBirdState(bird, { x: 0, z: -5 }, 0.1, () => 0.7);
    }
    expect(bird.mode).toBe('perched');
    expect(bird.x).toBeCloseTo(bird.currentPerch.x, 5);
    expect(bird.y).toBeCloseTo(bird.currentPerch.y, 5);
    expect(bird.z).toBeCloseTo(bird.currentPerch.z, 5);
  });

  it('bird startles off a low perch when the player approaches', () => {
    const lowPerch = BIRD_PERCHES.find((p) => p.y < 1.5);
    const bird = {
      ...createBirdState(() => 0.5),
      x: lowPerch.x,
      y: lowPerch.y,
      z: lowPerch.z,
      currentPerch: lowPerch,
      mode: 'perched',
      timer: 5,
    };
    stepBirdState(bird, { x: lowPerch.x + 0.5, z: lowPerch.z + 0.5 }, 0.05, () => 0.2);
    expect(bird.mode).toBe('flying');
  });

  it('all fox points of interest are inside courtyard bounds and outside colliders', () => {
    for (const poi of FOX_POINTS_OF_INTEREST) {
      expect(poi.x).toBeGreaterThan(boundary.minX);
      expect(poi.x).toBeLessThan(boundary.maxX);
      expect(poi.z).toBeGreaterThan(boundary.minZ);
      expect(poi.z).toBeLessThan(boundary.maxZ);
      for (const c of colliders) {
        expect(overlapsCollider(poi.x, poi.z, c)).toBe(false);
      }
    }
  });
});
