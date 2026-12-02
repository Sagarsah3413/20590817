import { useSyncExternalStore } from 'react';
import { useWorld } from '../../state/WorldStore.jsx';
import {
  getCameraSnapshot,
  resetCamera,
  setOverheadView,
  subscribeCamera,
  toggleCameraMode,
} from '../../state/cameraStore.js';

const buttonStyle = {
  minWidth: 44,
  minHeight: 44,
  padding: '8px 12px',
  border: '2px solid #ffd27a',
  borderRadius: 999,
  background: 'rgba(30, 20, 10, 0.8)',
  color: '#ffd27a',
  fontFamily: 'sans-serif',
  fontSize: '0.85rem',
  fontWeight: 700,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
};

/** HUD controls for 360-degree camera orbit, free-view panning, and view reset. */
export default function CameraControls() {
  const { state } = useWorld();
  const { mode } = useSyncExternalStore(subscribeCamera, getCameraSnapshot);

  if (!state.started || state.activeModal || state.celebrationModalOpen) {
    return null;
  }

  const isFree = mode === 'free';

  return (
    <div
      className="camera-controls"
      role="region"
      aria-label="Camera controls"
      style={{
        position: 'fixed',
        top: 'max(8px, env(safe-area-inset-top))',
        left: 'max(8px, env(safe-area-inset-left))',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 6,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          pointerEvents: 'auto',
        }}
      >
        <button
          type="button"
          className="camera-control-btn"
          aria-pressed={isFree}
          title="Toggle Free View (V)"
          onClick={toggleCameraMode}
          style={{
            ...buttonStyle,
            background: isFree ? '#ffd27a' : buttonStyle.background,
            color: isFree ? '#3b1d0e' : buttonStyle.color,
          }}
        >
          {isFree ? 'Follow' : 'Free View'}
        </button>
        <button
          type="button"
          className="camera-control-btn"
          title="Overhead courtyard view"
          onClick={setOverheadView}
          style={buttonStyle}
        >
          Top
        </button>
        <button
          type="button"
          className="camera-control-btn"
          title="Reset camera angle (R)"
          onClick={resetCamera}
          style={buttonStyle}
        >
          Reset
        </button>
      </div>
      <div
        className="camera-controls-hint"
        style={{
          padding: '4px 10px',
          borderRadius: 8,
          background: 'rgba(30, 20, 10, 0.68)',
          color: '#ffe8bd',
          fontFamily: 'sans-serif',
          fontSize: '0.76rem',
        }}
      >
        {isFree
          ? 'Drag: orbit · Right-drag / WASD: pan · Scroll: zoom · Space/C: up/down'
          : 'Drag: look 360° · Scroll: zoom · V: Free View · R: Reset'}
      </div>
    </div>
  );
}
