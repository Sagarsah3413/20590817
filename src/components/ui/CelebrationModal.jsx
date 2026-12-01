import Modal from './Modal.jsx';
import { birthdayConfig } from '../../config/birthdayConfig.js';

export default function CelebrationModal({ onClose }) {
  return (
    <Modal title={birthdayConfig.birthdayMessage} label="Birthday letter" onClose={onClose}>
      <p style={{ margin: 0, fontSize: '1.1rem', lineHeight: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {birthdayConfig.finalLetter}
      </p>
    </Modal>
  );
}
