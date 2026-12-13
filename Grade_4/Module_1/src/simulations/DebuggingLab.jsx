import { useState } from 'react';
import { ArrowRight, Bug, CheckCircle2, Terminal, Wrench } from 'lucide-react';
import { runEducationalPython } from '../utils/pythonSimulator.js';
import { FeedbackBanner } from '../components/FeedbackBanner.jsx';
import { MascotBubble } from '../components/MascotBubble.jsx';
import { useAudio } from '../hooks/useAudio.js';

const DEBUG_CHALLENGES = [
  {
    id: 'dbg_1',
    title: 'Bug Hunt 1 of 3: Missing Quote',
    lines: [
      '# Pip says hello',
      'print("Hello)',
    ],
    bugLineIndex: 1,
    fixes: [
      { id: 'f1', label: 'print("Hello")', isCorrect: true },
      { id: 'f2', label: 'print(Hello)', isCorrect: false },
      { id: 'f3', label: 'Print("Hello)', isCorrect: false },
    ],
    fixedCode: '# Pip says hello\nprint("Hello")',
    explanation: 'Strings must have quotation marks at BOTH the start and the end: print("Hello").',
    userInput: '',
  },
  {
    id: 'dbg_2',
    title: 'Bug Hunt 2 of 3: Capital Letter Trap',
    lines: [
      'Print("Welcome to Python!")',
      'print("Let us code!")',
    ],
    bugLineIndex: 0,
    fixes: [
      { id: 'f1', label: 'PRINT("Welcome to Python!")', isCorrect: false },
      { id: 'f2', label: 'print("Welcome to Python!")', isCorrect: true },
      { id: 'f3', label: 'print("Welcome to Python!"', isCorrect: false },
    ],
    fixedCode: 'print("Welcome to Python!")\nprint("Let us code!")',
    explanation: 'Python commands are case-sensitive! Always write print() with a lowercase "p".',
    userInput: '',
  },
  {
    id: 'dbg_3',
    title: 'Bug Hunt 3 of 3: Variable Spelling',
    lines: [
      'name = input("What is your name?")',
      'print("Hello", nmae)',
    ],
    bugLineIndex: 1,
    fixes: [
      { id: 'f1', label: 'print("Hello", name)', isCorrect: true },
      { id: 'f2', label: 'print("Hello", "nmae")', isCorrect: false },
      { id: 'f3', label: 'print(Hello, nmae)', isCorrect: false },
    ],
    fixedCode: 'name = input("What is your name?")\nprint("Hello", name)',
    explanation: 'The variable is spelled "name", not "nmae"! Variable names must match letter-for-letter.',
    userInput: 'Maya',
  },
];

export function DebuggingLab({ onCompleteLab, isComplete = false }) {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [pickedLineIdx, setPickedLineIdx] = useState(null);
  const [pickedFixId, setPickedFixId] = useState(null);
  const [solvedIds, setSolvedIds] = useState([]);
  const [runResult, setRunResult] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const { play } = useAudio();

  const challenge = DEBUG_CHALLENGES[challengeIdx];
  const lineFound = pickedLineIdx === challenge.bugLineIndex;
  const isChallengeSolved = solvedIds.includes(challenge.id);

  const handlePickLine = (idx) => {
    setPickedLineIdx(idx);
    setPickedFixId(null);
    if (idx === challenge.bugLineIndex) {
      play('sim_feedback_correct');
      setFeedback({
        tone: 'success',
        title: 'You spotted the buggy line!',
        detail: 'Now choose the correct fix below to repair the program.',
      });
    } else {
      play('sim_feedback_retry');
      setFeedback({
        tone: 'retry',
        title: 'That line looks okay!',
        detail: 'Click the other line in the program to find where the bug is hiding.',
      });
    }
  };

  const handlePickFix = (fix) => {
    setPickedFixId(fix.id);
    if (fix.isCorrect) {
      const res = runEducationalPython(challenge.fixedCode, { userInput: challenge.userInput });
      setRunResult(res);
      play('sim_feedback_correct');
      setFeedback({
        tone: 'success',
        title: 'Bug Fixed & Program Ran!',
        detail: challenge.explanation,
      });
      setSolvedIds((prev) => {
        const next = prev.includes(challenge.id) ? prev : [...prev, challenge.id];
        if (next.length >= DEBUG_CHALLENGES.length) {
          onCompleteLab?.('sim_debug');
        }
        return next;
      });
    } else {
      play('sim_feedback_retry');
      setRunResult(null);
      setFeedback({
        tone: 'retry',
        title: 'Not quite that fix!',
        detail: 'Check quotation marks, lowercase print(), and exact variable spelling, then try another fix.',
      });
    }
  };

  const selectChallenge = (idx) => {
    setChallengeIdx(idx);
    setPickedLineIdx(null);
    setPickedFixId(null);
    setRunResult(null);
    setFeedback(null);
  };

  const mascotMood = !feedback ? 'happy' : feedback.tone === 'success' ? 'celebrate' : 'confused';

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <MascotBubble mood={mascotMood}>
        Oh no! Pip’s program has a bug! Step 1: Click the broken line of code. Step 2: Pick the right fix to run it cleanly!
        <span style={{ display: 'block', marginTop: '0.25rem', color: 'var(--color-primary)', fontWeight: 800 }}>
          {isComplete || solvedIds.length >= DEBUG_CHALLENGES.length
            ? `All ${DEBUG_CHALLENGES.length} Bugs Fixed!`
            : `Fixed ${solvedIds.length} of ${DEBUG_CHALLENGES.length} bugs`}
        </span>
      </MascotBubble>

      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
        {DEBUG_CHALLENGES.map((item, idx) => {
          const solved = solvedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              className={`btn btn-compact ${idx === challengeIdx ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => selectChallenge(idx)}
            >
              {solved && <CheckCircle2 size={15} aria-hidden="true" />}
              <span>Bug {idx + 1}</span>
            </button>
          );
        })}
      </div>

      <div className="two-col">
        <div style={{ display: 'grid', gap: '0.75rem', alignContent: 'start' }}>
          <div style={{ fontWeight: 900, color: 'var(--color-cyan)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Bug size={16} aria-hidden="true" />
            <span>{challenge.title} — CLICK THE BROKEN LINE</span>
          </div>

          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {challenge.lines.map((lineText, idx) => {
              const isPicked = pickedLineIdx === idx;
              const isBug = idx === challenge.bugLineIndex;
              let cls = 'debug-line-btn';
              if (isChallengeSolved && isBug) cls += ' is-fixed';
              else if (isPicked) cls += ' is-bug-picked';

              return (
                <button
                  key={idx}
                  type="button"
                  className={cls}
                  onClick={() => handlePickLine(idx)}
                >
                  <span>
                    <span style={{ color: '#94a3b8', marginRight: '0.6rem' }}>{idx + 1}</span>
                    {isChallengeSolved && isBug
                      ? challenge.fixes.find((f) => f.isCorrect)?.label
                      : lineText}
                  </span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: isChallengeSolved && isBug ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                    {isChallengeSolved && isBug ? 'Fixed ✓' : isPicked && isBug ? 'Bug Found!' : 'Inspect'}
                  </span>
                </button>
              );
            })}
          </div>

          {lineFound && (
            <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.25rem' }}>
              <div style={{ fontWeight: 900, color: 'var(--color-primary)', fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Wrench size={15} aria-hidden="true" />
                <span>CHOOSE THE FIX:</span>
              </div>
              {challenge.fixes.map((fix) => {
                const picked = pickedFixId === fix.id;
                let cls = 'option-card';
                if (picked && fix.isCorrect) cls += ' is-correct';
                else if (picked && !fix.isCorrect) cls += ' is-wrong';
                return (
                  <button
                    key={fix.id}
                    type="button"
                    className={cls}
                    onClick={() => handlePickFix(fix)}
                    disabled={isChallengeSolved}
                  >
                    <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>{fix.label}</code>
                  </button>
                );
              })}
            </div>
          )}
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
                DEBUGGED OUTPUT
              </span>
            </div>
            <div className="sim-monitor-body">
              {!runResult ? (
                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontFamily: 'var(--font-sans)' }}>
                  Find the bug and pick the fix to run the repaired program here!
                </p>
              ) : (
                <div>
                  {runResult.promptAsked && (
                    <div style={{ color: '#67e8f9', marginBottom: '0.25rem' }}>
                      &gt; {runResult.promptAsked} <span style={{ color: '#fde047' }}>{challenge.userInput}</span>
                    </div>
                  )}
                  {runResult.outputs.map((line, i) => (
                    <div key={i} className="sim-output-line">
                      &gt; {line}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {feedback && (
            <FeedbackBanner tone={feedback.tone} title={feedback.title} message={feedback.detail} />
          )}

          {isChallengeSolved && challengeIdx < DEBUG_CHALLENGES.length - 1 && (
            <div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => selectChallenge(challengeIdx + 1)}
              >
                <span>Next Bug Challenge</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
