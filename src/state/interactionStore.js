// Module-level interaction store, usable from both the R3F scene and DOM UI
// (no provider needed). The registry is read per-frame; the active entry
// notifies subscribers only when the active id changes.
const registry = new Map(); // id -> {id, position, label, onActivate}
const listeners = new Set();
let activeId = null;

export function registerInteractable(entry) {
  registry.set(entry.id, entry);
  return () => {
    if (registry.get(entry.id) === entry) registry.delete(entry.id);
    if (activeId === entry.id) setActiveId(null);
  };
}

export function getRegistry() {
  return registry;
}

export function getActiveId() {
  return activeId;
}

export function getActiveInteractable() {
  return activeId == null ? null : registry.get(activeId) ?? null;
}

export function setActiveId(id) {
  if (id === activeId) return;
  activeId = id;
  listeners.forEach((l) => l());
}

export function subscribeActive(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
