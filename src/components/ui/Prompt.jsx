import { useSyncExternalStore } from 'react';
import { getActiveInteractable, getActiveId, subscribeActive } from '../../state/interactionStore.js';

/** HUD hint for the active interactable. Mounted by task 5.5. */
export default function Prompt() {
  useSyncExternalStore(subscribeActive, getActiveId);
  const active = getActiveInteractable();
  if (!active) return null;
  return (
    <div className="hud-prompt"
      role="status"
      style={{
        position: 'fixed',
        left: '50%',
        bottom: 'max(24px, env(safe-area-inset-bottom))',
        transform: 'translateX(-50%)',
        maxWidth: 'calc(100vw - 32px)',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 16px',
        background: 'rgba(30, 20, 10, 0.8)',
        color: '#fff',
        borderRadius: 12,
        fontFamily: 'sans-serif',
        pointerEvents: 'none',
        zIndex: 10,
      }}
    >
      <kbd
        style={{
          minWidth: 44,
          minHeight: 44,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxSizing: 'border-box',
          border: '2px solid #ffd27a',
          borderRadius: 8,
          fontWeight: 700,
          color: '#ffd27a',
        }}
      >
        E
      </kbd>
      <span>{active.label}</span>
    </div>
  );
}
