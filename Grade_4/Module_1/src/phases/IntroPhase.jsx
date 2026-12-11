import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { INTRO_CONTENT } from '../data/moduleContent.js';
import { MascotBubble } from '../components/MascotBubble.jsx';
import { useSceneNarration } from '../hooks/useAudio.js';

export function IntroPhase({ onComplete }) {
  useSceneNarration(INTRO_CONTENT.narrationId);

  return (
    <section className="stage-card" aria-labelledby="intro-heading">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
        <Sparkles size={22} color="#f59e0b" aria-hidden="true" />
        <span style={{ fontWeight: 800, color: 'var(--color-secondary)', fontSize: '0.92rem' }}>
          GRADE 4 • MODULE 1 • WELCOME
        </span>
      </div>

      <h1 id="intro-heading" className="phase-title">
        {INTRO_CONTENT.title}
      </h1>
      <p className="phase-subtitle">{INTRO_CONTENT.subtitle}</p>

      <div style={{ marginTop: '1.15rem' }}>
        <MascotBubble mood="happy">{INTRO_CONTENT.mascotSpeech}</MascotBubble>
      </div>

      <div className="two-col" style={{ marginTop: '1.25rem' }}>
        <div
          style={{
            background: 'var(--color-surface-soft)',
            border: '2px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            padding: '1.1rem',
          }}
        >
          <h2 style={{ margin: '0 0 0.65rem', fontSize: '1.15rem', fontWeight: 900 }}>
            What You Will Learn Today
          </h2>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '0.5rem' }}>
            {INTRO_CONTENT.objectives.map((obj) => (
              <li key={obj} style={{ fontWeight: 600 }}>
                {obj}
              </li>
            ))}
          </ul>
        </div>

        <div
          style={{
            background: 'var(--color-accent-sun-soft)',
            border: '2px solid #fcd34d',
            borderRadius: 'var(--radius-md)',
            padding: '1.1rem',
          }}
        >
          <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.15rem', fontWeight: 900, color: '#92400e' }}>
            {INTRO_CONTENT.realLifeExample.heading}
          </h2>
          <p style={{ margin: 0, fontWeight: 600, color: '#78350f' }}>
            {INTRO_CONTENT.realLifeExample.description}
          </p>
          <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#15803d', fontWeight: 800 }}>
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>Step order makes every recipe—and program—work!</span>
          </div>
        </div>
      </div>

      <div className="action-row" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-primary" onClick={onComplete}>
          <span>Start Wonder Lab</span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
