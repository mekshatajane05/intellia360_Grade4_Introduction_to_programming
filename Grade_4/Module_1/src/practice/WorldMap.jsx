import { CheckCircle2, Globe2, Star } from 'lucide-react';

export function WorldMap({ worlds, solvedByWorld, onSelectWorld }) {
  const totalSolved = Object.values(solvedByWorld).reduce(
    (sum, list) => sum + list.length,
    0
  );

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          flexWrap: 'wrap',
          background: 'var(--color-surface-soft)',
          padding: '0.85rem 1rem',
          borderRadius: 'var(--radius-md)',
          border: '2px solid var(--color-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontWeight: 800 }}>
          <Globe2 size={20} color="#a855f7" aria-hidden="true" />
          <span>10 Coding Worlds • 100 Questions Total</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 900, color: 'var(--color-accent-sun)' }}>
          <Star size={18} fill="#fbbf24" color="#fbbf24" aria-hidden="true" />
          <span>{totalSolved} / 100 Solved</span>
        </div>
      </div>

      <div className="worlds-grid">
        {worlds.map((world) => {
          const solved = solvedByWorld[world.id] || [];
          const isComplete = solved.length === world.questions.length;

          return (
            <button
              key={world.id}
              type="button"
              className={`world-card ${isComplete ? 'is-complete' : ''}`}
              style={{ borderTop: `6px solid ${world.accentColor}` }}
              onClick={() => onSelectWorld(world.id)}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                }}
              >
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 900,
                    color: world.accentColor,
                    textTransform: 'uppercase',
                  }}
                >
                  World {world.id}
                </span>
                {isComplete && (
                  <CheckCircle2 size={18} color="#16a34a" aria-label="World completed" />
                )}
              </div>

              <div style={{ fontSize: '1.15rem', fontWeight: 900 }}>{world.title}</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
                {world.themeConcept}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                {world.description}
              </div>

              <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: '0.5rem',
                    fontSize: '0.88rem',
                    fontWeight: 800,
                    color: isComplete ? 'var(--color-success)' : 'var(--color-text-main)',
                  }}
              >
                {solved.length} / {world.questions.length} Questions Complete
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
