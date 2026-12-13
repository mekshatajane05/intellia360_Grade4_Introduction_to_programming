import { useState } from 'react';
import { Volume2, VolumeX, RotateCcw, Square, FileText } from 'lucide-react';
import { useAudio } from '../hooks/useAudio.js';

/**
 * Global narration bar synchronized with the centralized AudioController.
 */
export function AudioControlBar({ audioId, fallbackText }) {
  const { isPlaying, isMuted, status, activeText, replay, stop, toggleMute } = useAudio();
  const [showScript, setShowScript] = useState(false);

  const displayScript = activeText || fallbackText || '';

  return (
    <section aria-label="Narration controls" className="audio-bar-wrap">
      <div className="audio-bar">
        <div className="audio-status">
          <span
            className={`audio-dot ${isPlaying ? 'is-playing' : ''}`}
            aria-hidden="true"
          />
          <span>
            {isMuted
              ? 'Voice Muted'
              : isPlaying
                ? 'Pip is speaking...'
                : status === 'blocked'
                  ? 'Click Listen to start Pip’s voice'
                  : status === 'unavailable'
                    ? 'Audio file unavailable — read narration below'
                    : 'Voice Ready'}
          </span>
        </div>

        <div className="audio-actions">
          <button
            type="button"
            className="btn btn-outline btn-compact"
            onClick={() => replay(audioId)}
            disabled={!audioId}
            aria-label="Play or replay narration"
          >
            <RotateCcw size={16} aria-hidden="true" />
            <span>{isPlaying ? 'Restart Voice' : 'Listen'}</span>
          </button>

          {isPlaying && (
            <button
              type="button"
              className="btn btn-outline btn-compact"
              onClick={stop}
              aria-label="Stop narration"
            >
              <Square size={15} aria-hidden="true" />
              <span>Stop</span>
            </button>
          )}

          <button
            type="button"
            className="btn btn-outline btn-compact"
            onClick={toggleMute}
            aria-pressed={isMuted}
            aria-label={isMuted ? 'Unmute voice narration' : 'Mute voice narration'}
          >
            {isMuted ? (
              <VolumeX size={16} aria-hidden="true" />
            ) : (
              <Volume2 size={16} aria-hidden="true" />
            )}
            <span>{isMuted ? 'Unmute' : 'Mute'}</span>
          </button>

          {displayScript && (
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => setShowScript((prev) => !prev)}
              aria-expanded={showScript}
            >
              <FileText size={16} aria-hidden="true" />
              <span>{showScript ? 'Hide Script' : 'Read Script'}</span>
            </button>
          )}
        </div>
      </div>

      {showScript && displayScript && (
        <div
          className="feedback-banner is-info"
          style={{ marginTop: '0.5rem' }}
          role="note"
        >
          <div>
            <strong>Narration Script:</strong> {displayScript}
          </div>
        </div>
      )}
    </section>
  );
}
