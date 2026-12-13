import { useState } from 'react';
import { ArrowLeft, Award, CheckCircle2, RotateCcw } from 'lucide-react';
import { REFLECTION_CHECK } from '../data/moduleContent.js';
import { IMAGE_MANIFEST } from '../data/imageManifest.js';
import { MascotBubble } from '../components/MascotBubble.jsx';
import { FeedbackBanner } from '../components/FeedbackBanner.jsx';
import { ReflectTrophyVisual } from '../components/PhaseIllustrations.jsx';
import { BADGE_DEFINITIONS } from '../utils/progressState.js';
import { useAudio, useSceneNarration } from '../hooks/useAudio.js';

export function ReflectionPhase({
  completedPhases = [],
  earnedBadges = [],
  xp = 0,
  solvedByWorld = {},
  firstTryCount = 0,
  reflectionPassed = false,
  onPassFinalCheck,
  onBack,
  onRestartModule,
}) {
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const { play } = useAudio();

  useSceneNarration('reflection_01_summary');

  const totalSolved = Object.values(solvedByWorld).reduce(
    (sum, list) => sum + list.length,
    0
  );
  const completedWorlds = Object.values(solvedByWorld).filter(
    (list) => list.length === 10
  ).length;

  const badgeImg = IMAGE_MANIFEST.act_greeting_badge;

  const checkScore = REFLECTION_CHECK.filter(
    (item) => answers[item.id] === item.correct
  ).length;

  const handleVerifyCheck = () => {
    setChecked(true);
    if (checkScore === REFLECTION_CHECK.length) {
      play('reflection_02_celebrate');
      onPassFinalCheck?.();
    } else {
      play('fb_retry');
    }
  };

  return (
    <section className="stage-card" aria-labelledby="reflection-heading">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Award size={22} color="#f59e0b" aria-hidden="true" />
          <span style={{ fontWeight: 800, color: 'var(--color-accent-sun)', fontSize: '0.9rem' }}>
            REFLECTION &amp; ACHIEVEMENT
          </span>
        </div>
        <ReflectTrophyVisual passed={reflectionPassed} />
      </div>

      <h1 id="reflection-heading" className="phase-title">
        Congratulations, Junior Python Coder!
      </h1>

      <div style={{ margin: '1rem 0' }}>
        <MascotBubble mood="celebrate">
          You learned coding, programming, algorithms, Python, <code>print()</code>, <code>input()</code>, and built a real Greeting Bot! Look at everything you accomplished today.
        </MascotBubble>
      </div>

      <div className="two-col" style={{ alignItems: 'center' }}>
        <div className="glass-subpanel">
          <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 900 }}>
            Your Module 1 Progress Summary
          </h2>
          <div>
            <strong>Total XP Earned:</strong> {xp} XP
          </div>
          <div>
            <strong>Phases Completed:</strong> {completedPhases.length} / 6
          </div>
          <div>
            <strong>Practice Worlds Completed:</strong> {completedWorlds} / 10
          </div>
          <div>
            <strong>Practice Questions Solved:</strong> {totalSolved} / 100
          </div>
          <div>
            <strong>First-Try Accuracy Stars:</strong> {firstTryCount}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <img
            src={badgeImg.path}
            alt={badgeImg.alt}
            className={`badge-artwork ${reflectionPassed ? 'is-unlocked' : ''}`}
          />
          <strong style={{ color: 'var(--color-accent-sun)' }}>
            {reflectionPassed ? 'Junior Python Coder Badge (Unlocked!)' : 'Junior Python Coder Badge (Pass 3/3 below to unlock)'}
          </strong>
        </div>
      </div>

      <div className="badges-showcase">
        {BADGE_DEFINITIONS.map((b) => {
          const unlocked = earnedBadges.some((eb) => eb.id === b.id);
          return (
            <div key={b.id} className={`badge-tile ${unlocked ? 'is-unlocked' : 'is-locked'}`}>
              <div className="badge-tile-head">
                {unlocked ? <CheckCircle2 size={16} aria-hidden="true" /> : <Award size={16} aria-hidden="true" />}
                <span>{b.title}</span>
              </div>
              <small>{b.description}</small>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: '1.25rem',
          paddingTop: '1rem',
          borderTop: '2px solid var(--color-border)',
          display: 'grid',
          gap: '0.9rem',
        }}
      >
        <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 900 }}>
          Quick Final Knowledge Check (3/3)
        </h2>

        {REFLECTION_CHECK.map((item, idx) => (
          <div key={item.id}>
            <div style={{ fontWeight: 800, marginBottom: '0.35rem' }}>
              {idx + 1}. {item.prompt}
            </div>
            <div className="option-grid">
              {item.options.map((opt) => {
                const selected = answers[item.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`option-btn ${selected ? 'is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [item.id]: opt.id }));
                      setChecked(false);
                    }}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div>
          <button type="button" className="btn btn-primary" onClick={handleVerifyCheck}>
            Check Final Recap ({checkScore}/{REFLECTION_CHECK.length})
          </button>
        </div>

        {checked && (
          <FeedbackBanner
            tone={checkScore === REFLECTION_CHECK.length ? 'success' : 'retry'}
            message={
              checkScore === REFLECTION_CHECK.length
                ? '3 out of 3! You mastered every Module 1 concept—way to go!'
                : `You got ${checkScore} out of ${REFLECTION_CHECK.length}. Review your picks and try again!`
            }
          />
        )}
      </div>

      <div className="action-row">
        <button type="button" className="btn btn-outline" onClick={onBack}>
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Back to Practice</span>
        </button>

        <button type="button" className="btn btn-outline" onClick={onRestartModule}>
          <RotateCcw size={17} aria-hidden="true" />
          <span>Restart Module from Intro</span>
        </button>
      </div>
    </section>
  );
}
