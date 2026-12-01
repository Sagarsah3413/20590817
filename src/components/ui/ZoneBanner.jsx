import { useEffect, useState } from 'react';
import { useWorld } from '../../state/WorldStore.jsx';
import { zones } from '../../data/zones.js';

export const BANNER_DURATION_MS = 3000;

export default function ZoneBanner() {
  const { state } = useWorld();
  const zoneId = state.started ? state.currentZone : null;
  const [visibleId, setVisibleId] = useState(null);

  useEffect(() => {
    if (!zoneId) return undefined;
    setVisibleId(zoneId);
    const t = setTimeout(() => setVisibleId(null), BANNER_DURATION_MS);
    return () => clearTimeout(t);
  }, [zoneId]);

  const zone = visibleId ? zones.find((z) => z.id === visibleId) : null;
  if (!zone) return null;
  return (
    <div className="zone-banner"
      role="status"
      style={{
        position: 'fixed',
        top: 'max(24px, env(safe-area-inset-top))',
        left: '50%',
        transform: 'translateX(-50%)',
        maxWidth: 'calc(100vw - 32px)',
        boxSizing: 'border-box',
        padding: '10px 24px',
        background: 'rgba(30, 20, 10, 0.8)',
        color: '#ffd27a',
        borderRadius: 12,
        fontFamily: 'sans-serif',
        fontSize: '1.25rem',
        fontWeight: 700,
        textAlign: 'center',
        pointerEvents: 'none',
        zIndex: 10,
      }}
    >
      {zone.name}
    </div>
  );
}
