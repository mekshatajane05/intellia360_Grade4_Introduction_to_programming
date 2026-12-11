import { useId, useState } from 'react';
import { Play, Sparkles, Terminal } from 'lucide-react';
import { runEducationalPython } from '../utils/pythonSimulator.js';
import { FeedbackBanner } from '../components/FeedbackBanner.jsx';
import { MascotBubble } from '../components/MascotBubble.jsx';
import { useAudio } from '../hooks/useAudio.js';

const PRESETS = [
  { label: 'Say Hello', code: 'print("Hello, Python!")' },
  { label: 'Robot Joke', code: 'print("Beep boop! I love coding!")' },
  { label: 'Two Lines', code: 'print("Line 1: Ready!")\nprint("Line 2: Go!")' },
  { label: 'Try Fixing a Bug', code: 'print(Missing quotes!)' },
];

export function PythonCommandExplorer({ onCompleteLab }) {
  const [code, setCode] = useState(PRESETS[0].code);
  const [result, setResult] = useState(null);
  const editorId = useId();
  const { play } = useAudio();

  const handleRun = (e) => {
    e?.preventDefault();
    const res = runEducationalPython(code);
    setResult(res);
    if (res.ok) {
      play('sim_feedback_correct');
      onCompleteLab?.('sim_explorer');
    } else {
      play('sim_feedback_retry');
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <MascotBubble mood={result ? (result.ok ? 'celebrate' : 'confused') : 'happy'}>
        Try clicking a starter command or typing your own <code>print(&quot;...&quot;)</code> message below! Notice how Python shows whatever text you place inside quotes.
      </MascotBubble>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="btn btn-secondary btn-compact"
            onClick={() => {
              setCode(preset.code);
              setResult(null);
            }}
          >
            <Sparkles size={15} aria-hidden="true" />
            <span>{preset.label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleRun} className="two-col">
        <div>
          <label
            htmlFor={editorId}
            style={{ display: 'block', fontWeight: 800, marginBottom: '0.35rem' }}
          >
            Simulated Python Playground (Module 1 Subset)
          </label>
          <textarea
            id={editorId}
            rows={4}
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setResult(null);
            }}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            className="code-box"
            style={{ width: '100%', resize: 'vertical' }}
          />
          <div style={{ marginTop: '0.75rem' }}>
            <button type="submit" className="btn btn-primary">
              <Play size={17} aria-hidden="true" />
              <span>Run Simulated Python</span>
            </button>
          </div>
        </div>

        <div
          style={{
            background: '#0f172a',
            color: '#e2e8f0',
            borderRadius: 'var(--radius-md)',
            border: '2px solid #334155',
            padding: '1rem',
            minHeight: '165px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontSize: '0.85rem',
              fontWeight: 800,
              color: '#93c5fd',
              marginBottom: '0.6rem',
            }}
          >
            <Terminal size={16} aria-hidden="true" />
            <span>PIP SCREEN OUTPUT</span>
          </div>

          {!result && (
            <p style={{ margin: 0, color: '#94a3b8' }}>
              Click &ldquo;Run Simulated Python&rdquo; to see what Pip prints!
            </p>
          )}

          {result?.ok && (
            <div style={{ fontFamily: 'var(--font-mono)', display: 'grid', gap: '0.35rem' }}>
              {result.outputs.map((out, i) => (
                <div key={i} style={{ color: '#86efac', fontWeight: 700 }}>
                  &gt; {out}
                </div>
              ))}
            </div>
          )}

          {result && !result.ok && (
            <div style={{ color: '#fdba74', fontWeight: 700 }}>{result.error}</div>
          )}
        </div>
      </form>

      {result && (
        <FeedbackBanner
          tone={result.ok ? 'success' : 'retry'}
          message={
            result.ok
              ? result.steps.map((s) => s.explanation).join(' ')
              : result.error
          }
        />
      )}
    </div>
  );
}
