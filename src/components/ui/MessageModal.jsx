import Modal from './Modal.jsx';

export default function MessageModal({ title, body, onClose }) {
  return (
    <Modal title={title} label={title || 'Message'} onClose={onClose}>
      <p style={{ margin: 0, fontSize: '1.1rem', lineHeight: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {body}
      </p>
    </Modal>
  );
}
