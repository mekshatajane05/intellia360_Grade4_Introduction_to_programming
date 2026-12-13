import { useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, RotateCcw, Terminal } from 'lucide-react';
import { runEducationalPython } from '../utils/pythonSimulator.js';
import { FeedbackBanner } from '../components/FeedbackBanner.jsx';
import { MascotBubble } from '../components/MascotBubble.jsx';
import { useAudio } from '../hooks/useAudio.js';

const PREDICT_CHALLENGES = [
  {
    id: 'pred_1',
    title: 'Challenge 1 of 3: Two Print Lines',
    code: 'print("Hello")\nprint("Python")',
    options: [
      { id: 'a', label: 'Hello\nPython', display: 'Hello (line 1) then Python (line 2)' },
      { id: 'b', label: 'print("Hello")', display: 'print("Hello")' },
      { id: 'c', label: 'Python Hello', display: 'Python Hello' },
    ],
    correctId: 'a',
    explanation: 'Python runs commands from top to bottom! First print("Hello") shows Hello, then print("Python") shows Python on the next line.',
  },
  {
    id: 'pred_2',
    title: 'Challenge 2 of 3: Using a Variable',
    code: 'robot = "Pip"\nprint("Hi", robot)',
    options: [
      { id: 'a', label: 'Hi robot', display: 'Hi robot' },
      { id: 'b', label: 'Hi Pip', display: 'Hi Pip' },
      { id: 'c', label: 'robot = Pip', display: 'robot = Pip' },
    ],
    correctId: 'b',
    explanation: 'The variable robot stores "Pip". Because robot has no quotes inside print("Hi", robot), Python looks inside the variable and prints Hi Pip!',
  },
  {
    id: 'pred_3',
    title: 'Challenge 3 of 3: Comments & Numbers',
    code: '# Pip adds two numbers\nprint(5 + 3)',
    options: [
      { id: 'a', label: '# Pip adds two numbers', display: '# Pip adds two numbers' },
      { id: 'b', label: '5 + 3', display: '5 + 3' },
      { id: 'c', label: '8', display: '8' },
    ],
    correctId: 'c',
    explanation: 'Python ignores the # comment line, then adds 5 + 3 (since there are no quotes) and displays 8!',
  },
];

export function PredictOutputLab({ onCompleteLab, isComplete = false }) {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [solvedIds, setSolvedIds] = useState([]);
  const [actualRun, setActualRun] = useState(null);
  const { play } = useAudio();

  const challenge = PREDICT_CHALLENGES[challengeIdx];
  const isCorrect = selectedId === challenge.correctId;
  const hasAnswered = selectedId !== null;

  const handleSelectOption = (optId) => {
    setSelectedId(optId);
    const simRes = runEducationalPython(challenge.code);
    setActualRun(simRes);

    if (optId === challenge.correctId) {
      play('sim_feedback_correct');
      setSolvedIds((prev) => {
        const next = prev.includes(challenge.id) ? prev : [...prev, challenge.id];
        if (next.length >= PREDICT_CHALLENGES.length) {
          onCompleteLab?.('sim_predict');
        }
        return next;
      });
    } else {
      play('sim_feedback_retry');
    }
  };

  const handleTryAgain = () => {
    setSelectedId(null);
    setActualRun(null);
  };

  const handleNextChallenge = () => {
    setChallengeIdx((i) => (i + 1) % PREDICT_CHALLENGES.length);
    setSelectedId(null);
    setActualRun(null);
  };

  const mascotMood = !hasAnswered ? 'happy' : isCorrect ? 'celebrate' : 'confused';

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <MascotBubble mood={mascotMood}>
        {!hasAnswered && 'Read the Python code carefully! Before running it, what will the computer display?'}
        {hasAnswered && isCorrect && 'Woohoo! You thought just like a Python interpreter!'}
        {hasAnswered && !isCorrect && 'Not quite! Look at the actual output on the screen and try again.'}
        <span style={{ display: 'block', marginTop: '0.25rem', color: 'var(--color-primary)', fontWeight: 800 }}>
          {isComplete || solvedIds.length >= PREDICT_CHALLENGES.length
            ? `All ${PREDICT_CHALLENGES.length} Predictions Solved!`
            : `Solved ${solvedIds.length} of ${PREDICT_CHALLENGES.length} challenges`}
        </span>
      </MascotBubble>

      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
        {PREDICT_CHALLENGES.map((item, idx) => {
          const solved = solvedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              className={`btn btn-compact ${idx === challengeIdx ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => {
                setChallengeIdx(idx);
                setSelectedId(null);
                setActualRun(null);
              }}
            >
              {solved && <CheckCircle2 size={15} aria-hidden="true" />}
              <span>Challenge {idx + 1}</span>
            </button>
          );
        })}
      </div>

      <div className="two-col">
        <div style={{ display: 'grid', gap: '0.85rem', alignContent: 'start' }}>
          <div style={{ fontWeight: 900, color: 'var(--color-cyan)', fontSize: '0.88rem' }}>
            {challenge.title}
          </div>
          <pre className="code-box" style={{ margin: 0 }}>
            <code>{challenge.code}</code>
          </pre>

          <div style={{ fontWeight: 900, fontSize: '1.05rem', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <HelpCircle size={18} aria-hidden="true" style={{ color: 'var(--color-primary)' }} />
            <span>What will the computer display?</span>
          </div>

          <div style={{ display: 'grid', gap: '0.55rem' }}>
            {challenge.options.map((opt) => {
              const picked = selectedId === opt.id;
              let cls = 'option-card';
              if (picked && isCorrect) cls += ' is-correct';
              else if (picked && !isCorrect) cls += ' is-wrong';
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={cls}
                  onClick={() => handleSelectOption(opt.id)}
                  disabled={hasAnswered && isCorrect}
                >
                  <span className="option-letter">{opt.id.toUpperCase()}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.92rem' }}>{opt.display}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'grid', gap: '0.85rem', alignContent: 'start' }}>
          <div className="sim-monitor" aria-live="polite">
            <div className="sim-monitor-bar">
              <div className="sim-monitor-dots">
                <span style={{ background: '#fb7185' }} />
                <span style={{ background: '#facc15' }} />
                <span style={{ background: '#4ade80' }} />
              </div>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Terminal size={14} aria-hidden="true" />
                ACTUAL COMPUTER OUTPUT
              </span>
            </div>
            <div className="sim-monitor-body">
              {!actualRun ? (
                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontFamily: 'var(--font-sans)' }}>
                  Pick an answer card on the left to test your prediction!
                </p>
              ) : (
                <div>
                  {actualRun.outputs.map((line, i) => (
                    <div key={i} className="sim-output-line">
                      &gt; {line}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {hasAnswered && (
            <FeedbackBanner
              tone={isCorrect ? 'success' : 'retry'}
              title={isCorrect ? 'Spot-on Prediction!' : 'Good Try — Look Closely!'}
              message={challenge.explanation}
            />
          )}

          {hasAnswered && (
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              {!isCorrect && (
                <button type="button" className="btn btn-outline" onClick={handleTryAgain}>
                  <RotateCcw size={16} aria-hidden="true" />
                  <span>Try Again</span>
                </button>
              )}
              {isCorrect && challengeIdx < PREDICT_CHALLENGES.length - 1 && (
                <button type="button" className="btn btn-primary" onClick={handleNextChallenge}>
                  <span>Next Challenge</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
