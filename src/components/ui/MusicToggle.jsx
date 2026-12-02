import { useEffect, useRef } from 'react';
import { useWorld } from '../../state/WorldStore.jsx';
import birthdayConfig from '../../config/birthdayConfig.js';
import { resolveAssetUrl } from '../../shared/assetUrl.js';

/** Plays config.musicPath only. Hidden when the file is missing. Starts stopped. */
export default function MusicToggle() {
  const { state, dispatch } = useWorld();
  const audioRef = useRef(null);

  useEffect(() => {
    const path = resolveAssetUrl(birthdayConfig.musicPath);
    if (!path) {
      dispatch({ type: 'SET_MUSIC_AVAILABLE', value: false });
      return undefined;
    }
    let cancelled = false;
    const audio = new Audio();
    audio.loop = true;
    audio.preload = 'auto';
    const markAvailable = (value) => {
      if (!cancelled) dispatch({ type: 'SET_MUSIC_AVAILABLE', value });
    };
    audio.addEventListener('error', () => markAvailable(false));
    audioRef.current = audio;

    // A dev server may answer 200 with index.html for missing files, so also check the type.
    fetch(path, { method: 'HEAD' })
      .then((res) => {
        const type = res.headers.get('content-type') || '';
        markAvailable(res.ok && !type.includes('text/html'));
        if (res.ok && !type.includes('text/html')) audio.src = path;
      })
      .catch(() => markAvailable(false));

    return () => {
      cancelled = true;
      audio.pause();
      audio.removeAttribute('src');
      audioRef.current = null;
    };
  }, [dispatch]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audio.src) return;
    if (state.musicPlaying) {
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (state.musicPlaying) dispatch({ type: 'TOGGLE_MUSIC' });
        });
      }
    } else {
      audio.pause();
    }
  }, [state.musicPlaying, state.musicAvailable, dispatch]);

  if (!state.musicAvailable) return null;
  return (
    <button className="music-toggle"
      type="button"
      onClick={() => dispatch({ type: 'TOGGLE_MUSIC' })}
      aria-pressed={state.musicPlaying}
      aria-label={state.musicPlaying ? 'Pause music' : 'Play music'}
      style={{
        position: 'fixed',
        top: 'max(16px, env(safe-area-inset-top))',
        right: 16,
        minWidth: 44,
        minHeight: 44,
        padding: '8px 14px',
        border: '2px solid #ffd27a',
        borderRadius: 999,
        background: 'rgba(30, 20, 10, 0.8)',
        color: '#ffd27a',
        fontFamily: 'sans-serif',
        fontWeight: 700,
        cursor: 'pointer',
        zIndex: 10,
      }}
    >
      {state.musicPlaying ? 'Music: On' : 'Music: Off'}
    </button>
  );
}
