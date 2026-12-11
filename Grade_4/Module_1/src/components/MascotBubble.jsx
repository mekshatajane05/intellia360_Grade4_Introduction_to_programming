import { IMAGE_MANIFEST } from '../data/imageManifest.js';

const MOOD_MAP = {
  happy: 'char_pip_happy',
  thinking: 'char_pip_thinking',
  celebrate: 'char_pip_celebrate',
  confused: 'char_pip_confused',
};

/**
 * Friendly Pip the Robot dialog bubble.
 */
export function MascotBubble({ mood = 'happy', speaker = 'Pip the Robot', children }) {
  const imageEntry = IMAGE_MANIFEST[MOOD_MAP[mood] || MOOD_MAP.happy];

  return (
    <div className="mascot-bubble">
      <img
        src={imageEntry.path}
        alt={imageEntry.alt}
        className="mascot-avatar"
        width={84}
        height={84}
      />
      <div>
        <span className="mascot-name">{speaker}</span>
        <div className="mascot-text">{children}</div>
      </div>
    </div>
  );
}
