import { useCallback, useEffect, useRef } from 'react';

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

function focusCanvas() {
  const canvas = document.querySelector('canvas');
  if (!canvas) return;
  if (!canvas.hasAttribute('tabindex')) canvas.setAttribute('tabindex', '-1');
  canvas.focus({ preventScroll: true });
}

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    zIndex: 1000,
    background: 'rgba(20, 10, 5, 0.65)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    boxSizing: 'border-box',
  },
  dialog: {
    position: 'relative',
    boxSizing: 'border-box',
    width: '100%',
    maxWidth: 640,
    maxHeight: '100%',
    display: 'flex',
    flexDirection: 'column',
    background: '#fff8ec',
    color: '#3b2415',
    borderRadius: 12,
    boxShadow: '0 12px 40px rgba(0,0,0,0.45)',
    overflow: 'hidden',
    fontFamily: 'Georgia, serif',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: '8px 8px 8px 16px',
    flex: '0 0 auto',
  },
  title: { margin: 0, fontSize: '1.25rem', overflowWrap: 'anywhere' },
  close: {
    flex: '0 0 auto',
    minWidth: 44,
    minHeight: 44,
    width: 44,
    height: 44,
    border: 'none',
    borderRadius: 8,
    background: '#b5482c',
    color: '#fff',
    fontSize: '1.5rem',
    lineHeight: 1,
    cursor: 'pointer',
  },
  content: {
    flex: '1 1 auto',
    minHeight: 0,
    overflowY: 'auto',
    padding: '0 16px 16px',
  },
};

/**
 * Shared modal shell. Traps focus, closes on Escape / backdrop click / close
 * button, and restores focus to the canvas on close.
 */
export default function Modal({ title, label, onClose, children }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    closeRef.current?.focus();
    return () => focusCanvas();
  }, []);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onCloseRef.current();
      return;
    }
    if (e.key !== 'Tab') return;
    const nodes = dialogRef.current?.querySelectorAll(FOCUSABLE);
    if (!nodes || nodes.length === 0) {
      e.preventDefault();
      return;
    }
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = document.activeElement;
    if (!dialogRef.current.contains(active)) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }, []);

  // Escape works even if focus drifted outside the dialog.
  useEffect(() => {
    const onDoc = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener('keydown', onDoc);
    return () => document.removeEventListener('keydown', onDoc);
  }, []);

  return (
    <div
      className="modal-backdrop" style={styles.backdrop}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={label || title || 'Dialog'}
        className="modal-dialog" style={styles.dialog}
        onKeyDown={handleKeyDown}
      >
        <div style={styles.header}>
          <h2 style={styles.title}>{title}</h2>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close"
            className="modal-close" style={styles.close}
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <div style={styles.content}>{children}</div>
      </div>
    </div>
  );
}
