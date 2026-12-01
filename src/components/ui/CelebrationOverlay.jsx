import { useEffect, useState } from 'react';
import { useWorld } from '../../state/WorldStore.jsx';
import { birthdayConfig } from '../../config/birthdayConfig.js';

/** Birthday message shown from the moment the candles are lit until the letter modal opens. */
export default function CelebrationOverlay() {
  const { state } = useWorld();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (state.celebrationModalOpen) setDone(true);
  }, [state.celebrationModalOpen]);
  if (!state.celebrationStarted || done || state.celebrationModalOpen) return null;
  return (
    <div
      role="status"
      style={{
        position: 'fixed',
        top: '18%',
        left: 0,
        right: 0,
        textAlign: 'center',
        pointerEvents: 'none',
        zIndex: 500,
        color: '#fff6e0',
        fontFamily: 'Georgia, serif',
        fontSize: 'clamp(2rem, 7vw, 4rem)',
        textShadow: '0 2px 12px rgba(0,0,0,0.7)',
      }}
    >
      {birthdayConfig.birthdayMessage}
    </div>
  );
}
