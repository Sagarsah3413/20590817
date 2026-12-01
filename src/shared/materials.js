import { MeshStandardMaterial } from 'three';

export const palette = {
  brickRed: '#9c4a32',
  warmGold: '#e8b04a',
  lanternAmber: '#ffb347',
  leafGreen: '#5c7a3a',
  petalPink: '#e86f8c',
  petalOrange: '#f08a3c',
  stoneWarm: '#c9b79c',
  groundDust: '#b89b73',
  white: '#f6efe3',
  darkWood: '#4a2f1e',
};

const cache = new Map();

// Returns one shared MeshStandardMaterial per palette key (or raw color string).
export function getMaterial(colorKey, options = {}) {
  const color = palette[colorKey] ?? colorKey;
  const cacheKey = `${color}|${options.emissive ?? ''}|${options.emissiveIntensity ?? ''}|${options.roughness ?? ''}|${options.side ?? ''}`;
  let material = cache.get(cacheKey);
  if (!material) {
    material = new MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...options });
    cache.set(cacheKey, material);
  }
  return material;
}
