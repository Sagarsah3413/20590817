import { useWorld } from '../../state/WorldStore.jsx';
import birthdayConfig from '../../config/birthdayConfig.js';

const legend = [
  ['WASD / Arrow keys', 'Walk around'],
  ['E', 'Interact with things nearby'],
  ['Mouse click', 'Click buttons and close messages'],
];

export default function StartScreen() {
  const { state, dispatch } = useWorld();
  if (state.started) return null;
  return (
    <div
      role="dialog"
      aria-label="Start"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 30,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        padding: 16,
        overflowX: 'hidden',
        overflowY: 'auto',
        background: 'linear-gradient(160deg, #3b1d0e, #8a3b12 60%, #d98a2b)',
        color: '#fff',
        fontFamily: 'sans-serif',
        textAlign: 'center',
      }}
    >
      <div style={{ width: '100%', maxWidth: 480, boxSizing: 'border-box', margin: 'auto' }}>
        <h1 style={{ margin: '0 0 12px', fontSize: 'clamp(1.6rem, 6vw, 2.6rem)', overflowWrap: 'anywhere' }}>
          {birthdayConfig.recipientName}
        </h1>
        <p style={{ margin: '0 0 24px', fontSize: 'clamp(1rem, 3.5vw, 1.25rem)', overflowWrap: 'anywhere' }}>
          {birthdayConfig.welcomeMessage}
        </p>
        <ul style={{ listStyle: 'none', margin: '0 0 24px', padding: 0, textAlign: 'left' }}>
          {legend.map(([keys, desc]) => (
            <li key={keys} className="start-legend-item" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', margin: '8px 0' }}>
              <kbd className="start-kbd"
                style={{ flex: '0 0 auto',
                  padding: '4px 8px',
                  border: '2px solid #ffd27a',
                  borderRadius: 6,
                  color: '#ffd27a',
                  fontWeight: 700,
                }}
              >
                {keys}
              </kbd>
              <span>{desc}</span>
            </li>
          ))}
        </ul>
        <p className="start-keyboard-notice" style={{ margin: '0 0 24px', color: '#ffd27a' }}>
          Movement requires a keyboard.
        </p>
        <button className="start-button"
          type="button"
          onClick={() => dispatch({ type: 'START' })}
          style={{
            minWidth: 44,
            minHeight: 44,
            padding: '12px 32px',
            fontSize: '1.1rem',
            fontWeight: 700,
            border: 'none',
            borderRadius: 999,
            background: '#ffd27a',
            color: '#3b1d0e',
            cursor: 'pointer',
          }}
        >
          Start
        </button>
      </div>
      <style>{`
        .start-keyboard-notice { display: none; }
        @media (max-width: 767px) { .start-keyboard-notice { display: block; } }
      `}</style>
    </div>
  );
}
