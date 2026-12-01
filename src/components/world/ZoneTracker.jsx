import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { playerRef } from '../../state/playerRef.js';
import { useWorld } from '../../state/WorldStore.jsx';
import { getZoneAt } from '../../data/zones.js';

/** Headless: dispatches ENTER_ZONE when the player moves into a different zone. */
export default function ZoneTracker() {
  const { dispatch } = useWorld();
  const lastId = useRef(null);

  useFrame(() => {
    const zone = getZoneAt(playerRef.position.x, playerRef.position.z);
    const id = zone ? zone.id : null;
    if (id === lastId.current) return;
    lastId.current = id;
    if (id) dispatch({ type: 'ENTER_ZONE', zone: id });
  });

  return null;
}
