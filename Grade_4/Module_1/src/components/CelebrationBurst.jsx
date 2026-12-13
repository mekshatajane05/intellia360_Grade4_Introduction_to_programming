import { Award, Sparkles } from 'lucide-react';

const CONFETTI_PIECES = Array.from({ length: 18 }, (_, idx) => ({
  id: idx,
  left: `${5 + ((idx * 17) % 90)}%`,
  delay: `${(idx % 6) * 0.08}s`,
  color: ['#f59e0b', '#fb923c', '#22c55e', '#a855f7', '#38bdf8'][idx % 5],
}));

/**
 * Renders an animated XP / Badge / Confetti celebration ONLY when triggered by
 * a genuine completion event.
 */
export function CelebrationBurst({ event }) {
  if (!event) return null;

  return (
    <div className="celebration-layer" role="status" aria-live="polite">
      {event.confetti && (
        <div className="confetti-container" aria-hidden="true">
          {CONFETTI_PIECES.map((piece) => (
            <span
              key={piece.id}
              className="confetti-piece"
              style={{
                left: piece.left,
                animationDelay: piece.delay,
                backgroundColor: piece.color,
              }}
            />
          ))}
        </div>
      )}

      <div className="celebration-toast">
        <div className="celebration-icon">
          {event.badge ? <Award size={22} aria-hidden="true" /> : <Sparkles size={20} aria-hidden="true" />}
        </div>
        <div>
          <div className="celebration-title">{event.title}</div>
          {event.subtitle && <div className="celebration-sub">{event.subtitle}</div>}
        </div>
        {event.xp > 0 && <span className="xp-pop">+{event.xp} XP</span>}
      </div>
    </div>
  );
}
