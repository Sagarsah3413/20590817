export const MAX_SLOTS = 3

/**
 * Round-robin distribution of entries across at most maxSlots slots.
 * Returns an array of slots; each slot is the list of entries assigned to it.
 * Slot count is min(maxSlots, entries.length); entry i goes to slot i % slotCount.
 */
export function distributeRoundRobin(entries, maxSlots = MAX_SLOTS) {
  const list = Array.isArray(entries) ? entries : []
  const slotCount = Math.min(maxSlots, list.length)
  const slots = Array.from({ length: slotCount }, () => [])
  list.forEach((entry, i) => slots[i % slotCount].push(entry))
  return slots
}

/**
 * Next index within a slot's assigned entries, looping back to 0.
 * The first activation uses index 0; each later activation advances by one.
 */
export function nextIndex(currentIndex, count) {
  if (count <= 0) return 0
  return (currentIndex + 1) % count
}
