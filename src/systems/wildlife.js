import { resolveAxis } from './collision.js';

export const FOX_SPEED = 2.1;
export const FOX_GREET_RADIUS = 2.8;

export const FOX_POINTS_OF_INTEREST = [
  { x: -6.2, z: -8.6, kind: 'flower' },
  { x: 6.2, z: 2.2, kind: 'flower' },
  { x: -6.2, z: 2.2, kind: 'flower' },
  { x: 6.2, z: -3.0, kind: 'flower' },
  { x: -9.5, z: -9.5, kind: 'tree' },
  { x: -10.5, z: 7.5, kind: 'tree' },
  { x: 10.5, z: 7.5, kind: 'tree' },
  { x: -6.8, z: -4.5, kind: 'bench' },
  { x: 6.8, z: -4.5, kind: 'bench' },
  { x: -6.8, z: 6.2, kind: 'bench' },
  { x: 6.8, z: 6.2, kind: 'bench' },
  { x: -2.8, z: 2.8, kind: 'stupa' },
  { x: 2.8, z: 1.5, kind: 'stupa' },
  { x: 7.6, z: -9.2, kind: 'pagoda' },
  { x: 3.4, z: 6.6, kind: 'gift' },
  { x: -3.4, z: -6.8, kind: 'gift' },
  { x: 0, z: -4.2, kind: 'wander' },
];

export const BIRD_PERCHES = [
  { x: 0, y: 3.92, z: 9.0, kind: 'arch' },
  { x: 10.5, y: 2.38, z: -10.5, kind: 'pagoda' },
  { x: 10.5, y: 3.45, z: -10.5, kind: 'pagoda' },
  { x: 1.35, y: 2.1, z: 1.5, kind: 'stupa' },
  { x: -1.35, y: 2.1, z: 1.5, kind: 'stupa' },
  { x: -11.0, y: 3.05, z: -11.0, kind: 'tree' },
  { x: -12.0, y: 3.05, z: 9.0, kind: 'tree' },
  { x: 12.0, y: 3.05, z: 9.0, kind: 'tree' },
  { x: -8.5, y: 3.05, z: -8.0, kind: 'tree' },
  { x: -8.0, y: 0.56, z: -4.5, kind: 'bench' },
  { x: 8.0, y: 0.56, z: 7.5, kind: 'bench' },
  { x: 0, y: 3.68, z: -12.0, kind: 'sign' },
  { x: -11.6, y: 2.75, z: 1.0, kind: 'frame' },
  { x: 11.6, y: 2.55, z: 1.0, kind: 'board' },
];

export function pickRandomItem(items, excludeItem = null, rng = Math.random) {
  if (!items || items.length === 0) return null;
  if (items.length === 1) return items[0];
  const candidates = excludeItem ? items.filter((item) => item !== excludeItem) : items;
  const pool = candidates.length > 0 ? candidates : items;
  const idx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return pool[idx];
}

export function createFoxState(rng = Math.random) {
  const start = FOX_POINTS_OF_INTEREST[0];
  const target = pickRandomItem(FOX_POINTS_OF_INTEREST, start, rng);
  return {
    x: start.x,
    z: start.z,
    yaw: 0,
    mode: 'trotting', // 'trotting' | 'sniffing' | 'sitting' | 'greeting'
    timer: 0,
    stuckTimer: 0,
    target,
    speed: FOX_SPEED,
  };
}

function turnToward(currentYaw, targetYaw, rate, dt) {
  let diff = (targetYaw - currentYaw) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return currentYaw + diff * Math.min(1, dt * rate);
}

/**
 * Advance the courtyard fox AI for one frame. Mutates `fox` in place for
 * zero-allocation useFrame loops and returns it.
 */
export function stepFoxState(fox, playerPos, colliders, dt, rng = Math.random) {
  const clampedDt = Math.min(Math.max(dt, 0), 0.1);
  const dxPlayer = playerPos ? playerPos.x - fox.x : Infinity;
  const dzPlayer = playerPos ? playerPos.z - fox.z : Infinity;
  const distToPlayer = Math.hypot(dxPlayer, dzPlayer);

  // Curiously stop and greet the player when she walks close.
  if (distToPlayer < FOX_GREET_RADIUS) {
    fox.mode = 'greeting';
    fox.yaw = turnToward(fox.yaw, Math.atan2(dxPlayer, dzPlayer), 7, clampedDt);
    return fox;
  }

  if (fox.mode === 'greeting') {
    fox.mode = 'trotting';
    fox.target = pickRandomItem(FOX_POINTS_OF_INTEREST, fox.target, rng);
    fox.stuckTimer = 0;
  }

  if (fox.mode === 'sniffing' || fox.mode === 'sitting') {
    fox.timer -= clampedDt;
    if (fox.timer <= 0) {
      fox.mode = 'trotting';
      fox.target = pickRandomItem(FOX_POINTS_OF_INTEREST, fox.target, rng);
      fox.stuckTimer = 0;
    }
    return fox;
  }

  // Trotting toward current point of interest
  if (!fox.target) {
    fox.target = pickRandomItem(FOX_POINTS_OF_INTEREST, null, rng);
  }
  const dx = fox.target.x - fox.x;
  const dz = fox.target.z - fox.z;
  const dist = Math.hypot(dx, dz);

  if (dist < 0.35) {
    const isSniffSpot =
      fox.target.kind === 'flower' || fox.target.kind === 'gift' || fox.target.kind === 'stupa';
    fox.mode = isSniffSpot || rng() < 0.55 ? 'sniffing' : 'sitting';
    fox.timer = 2.0 + rng() * 2.5;
    fox.stuckTimer = 0;
    return fox;
  }

  const vx = (dx / dist) * fox.speed;
  const vz = (dz / dist) * fox.speed;
  const proposed = { x: fox.x + vx * clampedDt, y: 0, z: fox.z + vz * clampedDt };
  const resolved = colliders ? resolveAxis({ x: fox.x, y: 0, z: fox.z }, proposed, colliders) : proposed;
  const stepMoved = Math.hypot(resolved.x - fox.x, resolved.z - fox.z);

  fox.x = resolved.x;
  fox.z = resolved.z;
  fox.yaw = turnToward(fox.yaw, Math.atan2(dx, dz), 9, clampedDt);

  if (stepMoved < fox.speed * clampedDt * 0.2) {
    fox.stuckTimer += clampedDt;
    if (fox.stuckTimer > 0.75) {
      fox.target = pickRandomItem(FOX_POINTS_OF_INTEREST, fox.target, rng);
      fox.stuckTimer = 0;
    }
  } else {
    fox.stuckTimer = 0;
  }

  return fox;
}

export function createBirdState(rng = Math.random) {
  const perch = pickRandomItem(BIRD_PERCHES, null, rng);
  return {
    x: perch.x,
    y: perch.y,
    z: perch.z,
    yaw: rng() * Math.PI * 2,
    pitch: 0,
    mode: 'perched', // 'perched' | 'flying'
    timer: 1.5 + rng() * 2.5,
    currentPerch: perch,
    fromPerch: perch,
    toPerch: perch,
    flightProgress: 0,
    flightDuration: 2.5,
    arcHeight: 1.8,
  };
}

function startBirdFlight(bird, rng) {
  const next = pickRandomItem(BIRD_PERCHES, bird.currentPerch, rng);
  bird.fromPerch = { x: bird.x, y: bird.y, z: bird.z };
  bird.toPerch = next;
  bird.currentPerch = next;
  const dist = Math.hypot(next.x - bird.x, next.y - bird.y, next.z - bird.z);
  bird.flightDuration = Math.max(1.6, Math.min(4.2, dist / 4.2));
  bird.arcHeight = 1.4 + Math.min(2.2, dist * 0.14);
  bird.flightProgress = 0;
  bird.mode = 'flying';
}

/**
 * Advance the courtyard songbird AI for one frame. Mutates `bird` in place and returns it.
 */
export function stepBirdState(bird, playerPos, dt, rng = Math.random) {
  const clampedDt = Math.min(Math.max(dt, 0), 0.1);

  if (bird.mode === 'perched') {
    // Flutter away to another perch if the player walks right up to a low perch.
    if (playerPos && bird.y < 1.5) {
      const dist = Math.hypot(playerPos.x - bird.x, playerPos.z - bird.z);
      if (dist < 2.2) {
        startBirdFlight(bird, rng);
        return bird;
      }
    }

    bird.timer -= clampedDt;
    bird.pitch = 0;
    if (bird.timer <= 0) {
      startBirdFlight(bird, rng);
    }
    return bird;
  }

  // Flying along an arched trajectory from fromPerch to toPerch
  bird.flightProgress = Math.min(1, bird.flightProgress + clampedDt / bird.flightDuration);
  const t = bird.flightProgress;
  // Smooth ease-in-out progress for natural takeoff & landing
  const eased = t * t * (3 - 2 * t);

  const prevX = bird.x;
  const prevY = bird.y;
  const prevZ = bird.z;

  bird.x = bird.fromPerch.x + (bird.toPerch.x - bird.fromPerch.x) * eased;
  bird.z = bird.fromPerch.z + (bird.toPerch.z - bird.fromPerch.z) * eased;
  const linearY = bird.fromPerch.y + (bird.toPerch.y - bird.fromPerch.y) * eased;
  bird.y = linearY + Math.sin(eased * Math.PI) * bird.arcHeight;

  const vx = bird.x - prevX;
  const vy = bird.y - prevY;
  const vz = bird.z - prevZ;
  const horiz = Math.hypot(vx, vz);
  if (horiz > 1e-5) {
    bird.yaw = turnToward(bird.yaw, Math.atan2(vx, vz), 12, clampedDt);
    bird.pitch = Math.atan2(-vy, horiz) * 0.65;
  }

  if (t >= 1) {
    bird.x = bird.toPerch.x;
    bird.y = bird.toPerch.y;
    bird.z = bird.toPerch.z;
    bird.pitch = 0;
    bird.mode = 'perched';
    bird.timer = 2.5 + rng() * 3.5;
  }

  return bird;
}
