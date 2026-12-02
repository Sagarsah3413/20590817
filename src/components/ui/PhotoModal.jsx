import { useState } from 'react';
import Modal from './Modal.jsx';
import { resolveAssetUrl } from '../../shared/assetUrl.js';

export default function PhotoModal({ photo, onClose }) {
  const [failed, setFailed] = useState(false);
  const caption = photo?.caption ?? '';
  const src = resolveAssetUrl(photo?.src);
  return (
    <Modal label={caption || 'Photo'} onClose={onClose}>
      {failed ? (
        <div>
          <p style={{ margin: '0 0 8px', fontSize: '1.1rem' }}>{caption}</p>
          <p style={{ margin: 0, fontStyle: 'italic' }}>Image unavailable</p>
        </div>
      ) : (
        <figure style={{ margin: 0 }}>
          <img
            src={src}
            alt={caption}
            onError={() => setFailed(true)}
            style={{
              display: 'block',
              maxWidth: '100%',
              maxHeight: '60vh',
              margin: '0 auto',
              objectFit: 'contain',
              borderRadius: 6,
            }}
          />
          <figcaption style={{ marginTop: 10, fontSize: '1.1rem', overflowWrap: 'anywhere' }}>
            {caption}
          </figcaption>
        </figure>
      )}
    </Modal>
  );
}
