import { HelpCircle, Cpu, Sparkles, Terminal, Lightbulb, Trophy, Compass } from 'lucide-react';

/**
 * Illustrated Wonder Mystery Header Visual: mystery box, Pip mascot, animated
 * question marks, and floating topic objects.
 */
export function WonderMysteryVisual({ stepIdx, isSolved }) {
  return (
    <div className={`visual-showcase ${isSolved ? 'is-solved' : ''}`} aria-hidden="true">
      <div className="visual-orbit">
        <span className="orbit-badge orbit-1">?</span>
        <span className="orbit-badge orbit-2">?</span>
        <span className="orbit-badge orbit-3">
          <Cpu size={16} />
        </span>
        <span className="orbit-badge orbit-4">
          <Terminal size={16} />
        </span>
      </div>
      <div className="mystery-box-core">
        <HelpCircle size={38} className="mystery-q-icon" />
        <span className="mystery-step-pill">Mystery #{stepIdx + 1}</span>
      </div>
    </div>
  );
}

/**
 * Visual topic card for Practice questions (displays friendly topic icon & hint state).
 */
export function PracticeTopicVisual({ worldId, showHint }) {
  return (
    <div className="practice-visual-strip" aria-hidden="true">
      <div className="practice-visual-chip">
        <Compass size={18} />
        <span>World {worldId}</span>
      </div>
      {showHint && (
        <div className="practice-visual-chip is-hint">
          <Lightbulb size={18} />
          <span>Pip’s Hint Active</span>
        </div>
      )}
    </div>
  );
}

/**
 * Achievement trophy banner for Reflect phase.
 */
export function ReflectTrophyVisual({ passed }) {
  return (
    <div className={`reflect-trophy-banner ${passed ? 'is-unlocked' : ''}`} aria-hidden="true">
      <Trophy size={26} />
      <Sparkles size={18} />
    </div>
  );
}
