import { useId, useState } from 'react';
import { Bot, Play, RotateCcw } from 'lucide-react';
import { runEducationalPython } from '../utils/pythonSimulator.js';
import { CodeBlockDisplay } from '../components/CodeBlockDisplay.jsx';
import { FeedbackBanner } from '../components/FeedbackBanner.jsx';
import { MascotBubble } from '../components/MascotBubble.jsx';
import { useAudio } from '../hooks/useAudio.js';

const STARTER_BOT_CODE = `name = input("What is your name?")\nprint("Hello", name)`;

export function GreetingBotWorkshop({ onCompleteLab }) {
  const [line1, setLine1] = useState('name = input("What is your name?")');
  const [line2, setLine2] = useState('print("Hello", name)');
  const [studentName, setStudentName] = useState('Maya');
  const [botRun, setBotRun] = useState(null);

  const l1Id = useId();
  const l2Id = useId();
  const nameId = useId();
  const { play } = useAudio();

  const fullCode = `${line1}\n${line2}`;

  const handleRunBot = (e) => {
    e?.preventDefault();
    const res = runEducationalPython(fullCode, { userInput: studentName });
    setBotRun(res);
    if (res.ok && res.outputs.length > 0 && res.promptAsked !== null) {
      play('sim_feedback_correct');
      onCompleteLab?.('sim_bot');
    } else if (res.ok) {
      setBotRun({
        ...res,
        ok: false,
        error: 'Include both name = input("What is your name?") AND print("Hello", name) so your Greeting Bot listens and replies!',
      });
      play('sim_feedback_retry');
    } else {
      play('sim_feedback_retry');
    }
  };

  const handleReset = () => {
    setLine1('name = input("What is your name?")');
    setLine2('print("Hello", name)');
    setStudentName('Maya');
    setBotRun(null);
  };

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <MascotBubble mood={botRun ? (botRun.ok ? 'celebrate' : 'confused') : 'happy'}>
        Build your Greeting Bot! Line 1 uses <code>input()</code> to ask your name. Line 2 uses <code>print()</code> to greet you back!
      </MascotBubble>

      <div className="two-col">
        <form onSubmit={handleRunBot} style={{ display: 'grid', gap: '0.85rem' }}>
          <div>
            <label htmlFor={l1Id} style={{ display: 'block', fontWeight: 800, marginBottom: '0.25rem' }}>
              Line 1 — Ask &amp; Remember Name (<code>input()</code>)
            </label>
            <input
              id={l1Id}
              type="text"
              className="text-input"
              style={{ fontFamily: 'var(--font-mono)' }}
              value={line1}
              onChange={(e) => {
                setLine1(e.target.value);
                setBotRun(null);
              }}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
            />
          </div>

          <div>
            <label htmlFor={l2Id} style={{ display: 'block', fontWeight: 800, marginBottom: '0.25rem' }}>
              Line 2 — Display Greeting (<code>print()</code>)
            </label>
            <input
              id={l2Id}
              type="text"
              className="text-input"
              style={{ fontFamily: 'var(--font-mono)' }}
              value={line2}
              onChange={(e) => {
                setLine2(e.target.value);
                setBotRun(null);
              }}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
            />
          </div>

          <div>
            <label htmlFor={nameId} style={{ display: 'block', fontWeight: 800, marginBottom: '0.25rem' }}>
              Your Answer to <code>input()</code> (Type a name to test)
            </label>
            <input
              id={nameId}
              type="text"
              className="text-input"
              value={studentName}
              onChange={(e) => {
                setStudentName(e.target.value);
                setBotRun(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.nativeEvent.isComposing) {
                  e.preventDefault();
                }
              }}
              placeholder="e.g., Leo"
            />
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary">
              <Play size={17} aria-hidden="true" />
              <span>Run Greeting Bot</span>
            </button>
            <button type="button" className="btn btn-outline" onClick={handleReset}>
              <RotateCcw size={16} aria-hidden="true" />
              <span>Reset Starter Code</span>
            </button>
          </div>
        </form>

        <div style={{ display: 'grid', gap: '0.85rem' }}>
          <div>
            <div style={{ fontWeight: 800, marginBottom: '0.35rem' }}>
              Your Python Program (Simulated Runtime):
            </div>
            <CodeBlockDisplay code={fullCode || STARTER_BOT_CODE} />
          </div>

          <div
            style={{
              background: '#0f172a',
              color: '#e2e8f0',
              borderRadius: 'var(--radius-md)',
              border: '2px solid #334155',
              padding: '1rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontWeight: 800,
                color: '#fcd34d',
                marginBottom: '0.5rem',
              }}
            >
              <Bot size={18} aria-hidden="true" />
              <span>GREETING BOT LIVE OUTPUT</span>
            </div>

            {!botRun && (
              <p style={{ margin: 0, color: '#94a3b8' }}>
                Click &ldquo;Run Greeting Bot&rdquo; to talk with Pip!
              </p>
            )}

            {botRun?.ok && (
              <div style={{ fontFamily: 'var(--font-mono)', display: 'grid', gap: '0.45rem' }}>
                <div style={{ color: '#93c5fd' }}>
                  Bot asks: {botRun.promptAsked}
                </div>
                <div style={{ color: '#fcd34d' }}>You typed: {studentName}</div>
                {botRun.outputs.map((out, i) => (
                  <div
                    key={i}
                    style={{
                      color: '#86efac',
                      fontSize: '1.15rem',
                      fontWeight: 800,
                    }}
                  >
                    Bot replies: {out}
                  </div>
                ))}
              </div>
            )}

            {botRun && !botRun.ok && (
              <div style={{ color: '#fdba74', fontWeight: 700 }}>{botRun.error}</div>
            )}
          </div>
        </div>
      </div>

      {botRun && (
        <FeedbackBanner
          tone={botRun.ok ? 'success' : 'retry'}
          title={botRun.ok ? 'Greeting Bot Worked!' : 'Check Your Code'}
          message={
            botRun.ok
              ? botRun.steps.map((s, idx) => `Step ${idx + 1}: ${s.explanation}`).join(' ')
              : botRun.error
          }
        />
      )}
    </div>
  );
}
