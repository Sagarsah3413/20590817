import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { playerRef } from '../../state/playerRef.js';
import { useWorld } from '../../state/WorldStore.jsx';
import {
  getActiveInteractable,
  getActiveId,
  getRegistry,
  setActiveId,
} from '../../state/interactionStore.js';
import { INTERACTION_RADIUS, nearestWithinRadius } from '../../systems/interaction.js';

/** Headless: selects the nearest in-range interactable and handles the E key. */
export default function InteractionSystem() {
  const { state } = useWorld();
  const modalOpen = state.activeModal != null || state.celebrationModalOpen;
  const modalOpenRef = useRef(modalOpen);
  modalOpenRef.current = modalOpen;

  useFrame(() => {
    const nearest = nearestWithinRadius(
      playerRef.position,
      Array.from(getRegistry().values()),
      INTERACTION_RADIUS
    );
    const id = nearest ? nearest.id : null;
    if (id !== getActiveId()) setActiveId(id);
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code !== 'KeyE' && e.key !== 'e' && e.key !== 'E') return;
      if (e.repeat || modalOpenRef.current) return;
      const active = getActiveInteractable();
      if (active) active.onActivate();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => () => setActiveId(null), []);

  return null;
}
