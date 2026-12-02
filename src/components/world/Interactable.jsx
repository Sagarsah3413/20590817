import { useEffect, useRef } from 'react';
import { playerRef } from '../../state/playerRef.js';
import { useWorld } from '../../state/WorldStore.jsx';
import { registerInteractable } from '../../state/interactionStore.js';
import { INTERACTION_RADIUS, nearestWithinRadius } from '../../systems/interaction.js';

function inRange(position) {
  return nearestWithinRadius(playerRef.position, [{ position }], INTERACTION_RADIUS) !== null;
}

/**
 * Generic wrapper: registers with the interaction registry on mount,
 * unregisters on unmount, and handles pointer click/hover (in range only).
 */
export default function Interactable({ id, position, label, onActivate, children }) {
  const { state } = useWorld();
  const modalOpen = state.activeModal != null || state.celebrationModalOpen;
  const modalOpenRef = useRef(modalOpen);
  modalOpenRef.current = modalOpen;
  const onActivateRef = useRef(onActivate);
  onActivateRef.current = onActivate;
  const hoveringRef = useRef(false);

  const [x, y, z] = position;
  useEffect(() => {
    const unregister = registerInteractable({
      id,
      position: [x, y, z],
      label,
      onActivate: () => onActivateRef.current?.(),
    });
    return () => {
      unregister();
      if (hoveringRef.current) document.body.style.cursor = 'auto';
    };
  }, [id, x, y, z, label]);

  // Clear a stale pointer cursor when a modal opens.
  useEffect(() => {
    if (modalOpen && hoveringRef.current) {
      hoveringRef.current = false;
      document.body.style.cursor = 'auto';
    }
  }, [modalOpen]);

  return (
    <group
      position={position}
      onClick={(e) => {
        if (modalOpenRef.current || !inRange(position) || e.delta > 6) return;
        e.stopPropagation();
        onActivateRef.current?.();
      }}
      onPointerOver={(e) => {
        if (modalOpenRef.current || !inRange(position)) return;
        e.stopPropagation();
        hoveringRef.current = true;
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (hoveringRef.current) {
          hoveringRef.current = false;
          document.body.style.cursor = 'auto';
        }
      }}
    >
      {children}
    </group>
  );
}
