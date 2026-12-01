import { describe, it, expect } from 'vitest';
import { colliders, boundary, mergeColliders } from './colliders.js';
import { spawnPoint } from './zones.js';
import { overlapsCollider, PLAYER_RADIUS } from '../systems/collision.js';

describe('merged colliders', () => {
  it('spawn point is inside the boundary and outside every collider', () => {
    expect(spawnPoint.x - PLAYER_RADIUS).toBeGreaterThanOrEqual(boundary.minX);
    expect(spawnPoint.z - PLAYER_RADIUS).toBeGreaterThanOrEqual(boundary.minZ);
    for (const c of colliders) {
      expect(overlapsCollider(spawnPoint.x, spawnPoint.z, c)).toBe(false);
    }
  });

  it('contains no duplicate shapes and includes stupa and pagoda once', () => {
    expect(mergeColliders(colliders)).toHaveLength(colliders.length);
    expect(colliders.filter((c) => c.type === 'circle' && c.cx === 0 && c.cz === 1.5)).toHaveLength(1);
    expect(colliders.length).toBeGreaterThan(10);
  });
});
