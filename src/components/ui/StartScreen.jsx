import { useWorld } from '../../state/WorldStore.jsx';
import birthdayConfig from '../../config/birthdayConfig.js';

const POEM_LINES = [
  { text: 'May your life bloom with endless happiness. 🌸' },
  { text: 'May every dream find its wings.' },
  { text: 'May your smile outshine the moon. 🌙' },
  { text: 'May your heart dance with joy.' },
  { text: 'May the stars always favour you. ✨' },
  { text: "May you always be someone's sweetest thought." },
  { text: 'And secretly, may I always be one of them. ❤️', whisper: true },
];

const LEGEND = [
  ['WASD / Arrows', 'Walk (or pan in Free View)'],
  ['Drag / Scroll', 'Look 360° & zoom'],
  ['E', 'Interact nearby'],
  ['V / R', 'Free View / Reset angle'],
];

const STARS = [
  { top: '8%', left: '12%', size: 3, delay: '0s', duration: '3.4s' },
  { top: '14%', left: '28%', size: 2, delay: '1.1s', duration: '4.2s' },
  { top: '9%', left: '66%', size: 2.5, delay: '0.6s', duration: '3.8s' },
  { top: '18%', left: '84%', size: 3, delay: '1.8s', duration: '4.6s' },
  { top: '28%', left: '9%', size: 2, delay: '2.2s', duration: '3.6s' },
  { top: '34%', left: '91%', size: 2.5, delay: '0.4s', duration: '4.4s' },
  { top: '52%', left: '6%', size: 3, delay: '1.5s', duration: '5s' },
  { top: '60%', left: '93%', size: 2, delay: '2.6s', duration: '3.9s' },
  { top: '76%', left: '14%', size: 2.5, delay: '0.9s', duration: '4.1s' },
  { top: '82%', left: '78%', size: 3, delay: '1.3s', duration: '3.5s' },
  { top: '89%', left: '36%', size: 2, delay: '2.1s', duration: '4.7s' },
  { top: '23%', left: '49%', size: 2, delay: '0.7s', duration: '4.3s' },
];

const PETALS = [
  { left: '10%', size: 14, delay: '0s', duration: '11s', drift: '36px' },
  { left: '24%', size: 11, delay: '3.2s', duration: '13s', drift: '-28px' },
  { left: '42%', size: 13, delay: '1.5s', duration: '10.5s', drift: '24px' },
  { left: '63%', size: 10, delay: '4.8s', duration: '12.5s', drift: '-34px' },
  { left: '79%', size: 14, delay: '2.1s', duration: '11.5s', drift: '30px' },
  { left: '90%', size: 11, delay: '6s', duration: '13.5s', drift: '-22px' },
];

/**
 * Moonlit blossom & starlight welcome overlay shown before entering the 3D world.
 */
export default function StartScreen() {
  const { state, dispatch } = useWorld();
  if (state.started) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Start"
      className="start-screen"
    >
      {/* Atmospheric night-sky backdrop: glowing crescent moon, twinkling stars, drifting petals */}
      <div className="start-backdrop" aria-hidden="true">
        <div className="start-aurora start-aurora-rose" />
        <div className="start-aurora start-aurora-gold" />

        <div className="start-moon-wrap">
          <svg
            viewBox="0 0 120 120"
            className="start-moon-svg"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff4d2" stopOpacity="0.95" />
                <stop offset="65%" stopColor="#ffd78a" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#ffd78a" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="crescentFill" x1="20%" y1="15%" x2="85%" y2="85%">
                <stop offset="0%" stopColor="#fff9e6" />
                <stop offset="100%" stopColor="#f6c667" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="56" fill="url(#moonGlow)" />
            <path
              d="M68 24C50.5 27.2 38 42.5 38 60.5C38 80.7 54.3 97 74.5 97C81.8 97 88.6 94.8 94.3 91.1C80.5 90.2 69.5 78.7 69.5 64.6C69.5 50 81.3 38.1 95.9 38.1C96.6 38.1 97.3 38.1 98 38.2C90.7 28.9 79.8 23.1 68 24Z"
              fill="url(#crescentFill)"
            />
          </svg>
        </div>

        {STARS.map((star, idx) => (
          <span
            key={idx}
            className="start-star"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}

        {PETALS.map((petal, idx) => (
          <span
            key={idx}
            className="start-petal"
            style={{
              left: petal.left,
              width: petal.size,
              height: petal.size * 1.35,
              animationDelay: petal.delay,
              animationDuration: petal.duration,
              '--petal-drift': petal.drift,
            }}
          />
        ))}
      </div>

      <main className="start-card">
        <div className="start-ornament" aria-hidden="true">
          <span className="start-ornament-line" />
          <span className="start-ornament-icons">🌸 🌙 ✨</span>
          <span className="start-ornament-line" />
        </div>

        <h1 className="start-title">{birthdayConfig.recipientName}</h1>
        <p className="start-subtitle">{birthdayConfig.welcomeMessage}</p>

        <section className="start-poem" aria-label="Birthday wishes">
          {POEM_LINES.map((line, index) => (
            <p
              key={line.text}
              className={`start-poem-line${line.whisper ? ' start-poem-whisper' : ''}`}
              style={{ animationDelay: `${0.12 + index * 0.09}s` }}
            >
              {line.text}
            </p>
          ))}
          <p className="start-signature">Happy Birthday, beautiful!</p>
        </section>

        <ul className="start-legend" aria-label="Controls">
          {LEGEND.map(([keys, desc]) => (
            <li key={keys} className="start-legend-item">
              <kbd className="start-kbd">{keys}</kbd>
              <span className="start-legend-desc">{desc}</span>
            </li>
          ))}
        </ul>

        <p className="start-keyboard-notice">Movement requires a keyboard.</p>

        <button
          className="start-button"
          type="button"
          onClick={() => dispatch({ type: 'START' })}
        >
          <span>Begin Exploring</span>
          <span aria-hidden="true">✨</span>
        </button>
      </main>

      <style>{`
        .start-screen {
          position: fixed;
          inset: 0;
          z-index: 30;
          display: flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          padding: max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right))
            max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
          overflow-x: hidden;
          overflow-y: auto;
          background:
            radial-gradient(circle at 82% 16%, rgba(255, 212, 130, 0.16), transparent 42%),
            radial-gradient(circle at 18% 82%, rgba(248, 165, 194, 0.18), transparent 48%),
            linear-gradient(155deg, #0d0717 0%, #1d1030 48%, #341638 82%, #4a1e3e 100%);
          color: #fdf6ee;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          text-align: center;
        }

        .start-backdrop {
          position: fixed;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .start-aurora {
          position: absolute;
          border-radius: 999px;
          filter: blur(64px);
          opacity: 0.45;
        }

        .start-aurora-rose {
          width: min(55vw, 420px);
          height: min(55vw, 420px);
          left: -10%;
          bottom: -12%;
          background: radial-gradient(circle, rgba(247, 143, 179, 0.42), transparent 70%);
        }

        .start-aurora-gold {
          width: min(45vw, 340px);
          height: min(45vw, 340px);
          right: -6%;
          top: -8%;
          background: radial-gradient(circle, rgba(255, 214, 138, 0.32), transparent 70%);
        }

        .start-moon-wrap {
          position: absolute;
          top: clamp(12px, 4vh, 42px);
          right: clamp(12px, 5vw, 56px);
          width: clamp(68px, 12vw, 118px);
          height: clamp(68px, 12vw, 118px);
          opacity: 0.9;
          animation: startMoonFloat 7s ease-in-out infinite;
        }

        .start-moon-svg {
          width: 100%;
          height: 100%;
          display: block;
        }

        .start-star {
          position: absolute;
          border-radius: 50%;
          background: #fff7dc;
          box-shadow: 0 0 8px rgba(255, 232, 165, 0.85);
          animation: startTwinkle 3.8s ease-in-out infinite;
        }

        .start-petal {
          position: absolute;
          top: -28px;
          border-radius: 75% 15% 75% 15%;
          background: linear-gradient(135deg, rgba(255, 214, 229, 0.85), rgba(244, 143, 177, 0.55));
          box-shadow: 0 0 10px rgba(255, 192, 215, 0.35);
          animation: startPetalFall 12s linear infinite;
        }

        .start-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 560px;
          margin: auto;
          box-sizing: border-box;
          padding: clamp(22px, 4vw, 36px) clamp(18px, 4.5vw, 38px);
          border-radius: 24px;
          background: linear-gradient(
            165deg,
            rgba(38, 21, 56, 0.82) 0%,
            rgba(25, 14, 38, 0.88) 100%
          );
          border: 1px solid rgba(255, 215, 155, 0.28);
          box-shadow:
            0 24px 60px rgba(6, 2, 14, 0.65),
            inset 0 1px 0 rgba(255, 238, 210, 0.16);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          animation: startCardIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .start-ornament {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 10px;
        }

        .start-ornament-line {
          flex: 1;
          max-width: 72px;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255, 210, 140, 0.55), transparent);
        }

        .start-ornament-icons {
          font-size: 0.95rem;
          letter-spacing: 0.2em;
        }

        .start-title {
          margin: 0 0 6px;
          font-family: 'Palatino Linotype', 'Book Antiqua', Georgia, serif;
          font-size: clamp(2rem, 6.5vw, 3rem);
          font-weight: 700;
          letter-spacing: 0.03em;
          line-height: 1.12;
          color: #fde6b0;
          text-shadow: 0 2px 18px rgba(255, 198, 130, 0.35);
          overflow-wrap: anywhere;
        }

        .start-subtitle {
          margin: 0 0 18px;
          font-family: 'Palatino Linotype', 'Book Antiqua', Georgia, serif;
          font-style: italic;
          font-size: clamp(0.95rem, 2.8vw, 1.08rem);
          color: #f4d6e0;
          opacity: 0.92;
          overflow-wrap: anywhere;
        }

        .start-poem {
          margin: 0 0 20px;
          padding: clamp(14px, 3vw, 20px) clamp(12px, 3vw, 22px);
          border-radius: 16px;
          background: linear-gradient(
            180deg,
            rgba(255, 240, 225, 0.055) 0%,
            rgba(248, 165, 194, 0.065) 100%
          );
          border: 1px solid rgba(248, 185, 208, 0.2);
          font-family: 'Palatino Linotype', 'Book Antiqua', Georgia, serif;
        }

        .start-poem-line {
          margin: 0 0 7px;
          font-size: clamp(0.95rem, 2.9vw, 1.08rem);
          line-height: 1.55;
          color: #fbf0e8;
          overflow-wrap: anywhere;
          animation: startLineReveal 0.6s ease both;
        }

        .start-poem-whisper {
          margin-top: 10px;
          margin-bottom: 12px;
          font-style: italic;
          color: #ffc2d4;
          text-shadow: 0 0 14px rgba(255, 130, 170, 0.28);
        }

        .start-signature {
          margin: 10px 0 0;
          padding-top: 10px;
          border-top: 1px solid rgba(255, 215, 155, 0.2);
          font-size: clamp(1.12rem, 3.6vw, 1.35rem);
          font-weight: 700;
          letter-spacing: 0.02em;
          color: #ffd98e;
          text-shadow: 0 2px 14px rgba(255, 205, 120, 0.35);
          overflow-wrap: anywhere;
        }

        .start-legend {
          list-style: none;
          margin: 0 0 18px;
          padding: 10px 12px;
          border-radius: 14px;
          background: rgba(12, 6, 20, 0.38);
          border: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px 16px;
          text-align: left;
        }

        .start-legend-item {
          display: inline-flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          min-width: 0;
          font-size: 0.85rem;
          color: #e8dce8;
        }

        .start-kbd {
          flex: 0 0 auto;
          padding: 4px 9px;
          border: 1px solid rgba(255, 210, 122, 0.55);
          border-radius: 8px;
          background: rgba(255, 210, 122, 0.1);
          color: #ffd98e;
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 0.78rem;
          font-weight: 700;
        }

        .start-legend-desc {
          opacity: 0.9;
        }

        .start-keyboard-notice {
          display: none;
          margin: 0 0 16px;
          font-size: 0.88rem;
          color: #ffd98e;
        }

        .start-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-width: 44px;
          min-height: 44px;
          padding: 12px 34px;
          font-size: 1.06rem;
          font-weight: 700;
          letter-spacing: 0.02em;
          border: none;
          border-radius: 999px;
          background: linear-gradient(135deg, #ffe2a8 0%, #f9b8c8 100%);
          color: #2b1029;
          box-shadow:
            0 10px 28px rgba(249, 184, 200, 0.32),
            0 2px 8px rgba(0, 0, 0, 0.35);
          cursor: pointer;
          transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
        }

        .start-button:hover {
          transform: translateY(-2px);
          filter: brightness(1.04);
          box-shadow:
            0 14px 34px rgba(255, 208, 160, 0.42),
            0 4px 12px rgba(0, 0, 0, 0.4);
        }

        .start-button:active {
          transform: translateY(0);
        }

        .start-button:focus-visible {
          outline: 3px solid #fff3d6;
          outline-offset: 3px;
        }

        @media (max-width: 767px) {
          .start-keyboard-notice {
            display: block;
          }

          .start-legend {
            justify-content: flex-start;
          }
        }

        @keyframes startCardIn {
          from {
            opacity: 0;
            transform: translateY(14px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes startLineReveal {
          from {
            opacity: 0;
            transform: translateY(6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes startTwinkle {
          0%, 100% {
            opacity: 0.25;
            transform: scale(0.85);
          }
          50% {
            opacity: 0.95;
            transform: scale(1.25);
          }
        }

        @keyframes startMoonFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-6px);
          }
        }

        @keyframes startPetalFall {
          0% {
            opacity: 0;
            transform: translate3d(0, -10vh, 0) rotate(0deg);
          }
          12% {
            opacity: 0.72;
          }
          85% {
            opacity: 0.65;
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--petal-drift, 24px), 110vh, 0) rotate(260deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .start-card,
          .start-poem-line,
          .start-star,
          .start-moon-wrap,
          .start-petal {
            animation: none !important;
          }

          .start-petal {
            display: none;
          }

          .start-button {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}
