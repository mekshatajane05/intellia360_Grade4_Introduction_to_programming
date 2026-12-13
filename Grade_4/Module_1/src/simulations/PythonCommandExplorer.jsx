import { useState } from 'react';
import { CheckCircle2, Play, Sparkles, Terminal, Volume2 } from 'lucide-react';
import { runEducationalPython } from '../utils/pythonSimulator.js';
import { MascotBubble } from '../components/MascotBubble.jsx';
import { useAudio } from '../hooks/useAudio.js';

const COMMAND_CARDS = [
  {
    id: 'print',
    label: 'print()',
    tag: 'Output',
    meaning: 'Shows a message, number, or variable on the computer screen.',
    example: 'print("Hello, Python!")',
    whatHappens: 'Python reads the words inside the parentheses and displays them in the output screen.',
    narration: 'The print command displays messages on the computer screen. Whatever you put inside the quotes will appear!',
    testInput: '',
  },
  {
    id: 'input',
    label: 'input()',
    tag: 'Input',
    meaning: 'Asks the user a question and waits for them to type an answer.',
    example: 'name = input("What is your name?")\nprint("Hi", name)',
    whatHappens: 'Python pauses, asks the question, saves your typed answer in a variable, and then prints a greeting.',
    narration: 'The input command asks a question and remembers what the user types so your program can use it later!',
    testInput: 'Asha',
  },
  {
    id: 'variables',
    label: 'Variables',
    tag: 'Memory',
    meaning: 'A labelled box in memory that stores information like a name or score.',
    example: 'pet = "Sparky"\nprint("My robot is", pet)',
    whatHappens: 'Python creates a box named pet, puts Sparky inside it, and reads from that box when printing.',
    narration: 'Variables are like labelled storage boxes! You can save a word or number inside a variable and use it later.',
    testInput: '',
  },
  {
    id: 'strings',
    label: 'Strings',
    tag: 'Text',
    meaning: 'Words or characters wrapped inside quotation marks like "Hello".',
    example: 'print("Coding is awesome!")',
    whatHappens: 'The quotation marks tell Python this is text to display, not a command name.',
    narration: 'Strings are text wrapped in quotation marks. Quotes tell Python to show the exact words inside.',
    testInput: '',
  },
  {
    id: 'numbers',
    label: 'Numbers',
    tag: 'Math',
    meaning: 'Whole numbers like 5 or 42 that Python can display or add together.',
    example: 'print(5 + 3)',
    whatHappens: 'Python calculates 5 plus 3 without quotes and prints the answer 8 on screen.',
    narration: 'Numbers do not need quotation marks! Python can add numbers together and show the result.',
    testInput: '',
  },
  {
    id: 'comments',
    label: 'Comments',
    tag: 'Notes',
    meaning: 'Helpful notes for humans starting with #. Python ignores them when running.',
    example: '# Pip says hello!\nprint("Beep boop!")',
    whatHappens: 'Python skips the # note line and runs only the print() command underneath.',
    narration: 'Comments start with a hash symbol. They are notes for coders that Python safely skips.',
    testInput: '',
  },
];

const REQUIRED_EXPLORED_COUNT = 4;

export function PythonCommandExplorer({ onCompleteLab, isComplete = false }) {
  const [selectedId, setSelectedId] = useState(COMMAND_CARDS[0].id);
  const [exploredIds, setExploredIds] = useState([]);
  const [runResult, setRunResult] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);
  const { play } = useAudio();

  const activeCmd = COMMAND_CARDS.find((c) => c.id === selectedId) || COMMAND_CARDS[0];

  const handleSelectCard = (cmdId) => {
    setSelectedId(cmdId);
    setRunResult(null);
  };

  const handleListen = (cmd) => {
    setSpeakingId(cmd.id);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(cmd.narration);
        utterance.rate = 0.96;
        utterance.pitch = 1.05;
        utterance.onend = () => setSpeakingId(null);
        utterance.onerror = () => setSpeakingId(null);
        window.speechSynthesis.speak(utterance);
        return;
      } catch {
        // Fallback below
      }
    }
    setTimeout(() => setSpeakingId(null), 1200);
  };

  const handleTryIt = () => {
    const res = runEducationalPython(activeCmd.example, { userInput: activeCmd.testInput });
    setRunResult(res);
    if (res.ok) {
      play('sim_feedback_correct');
      setExploredIds((prev) => {
        const next = prev.includes(activeCmd.id) ? prev : [...prev, activeCmd.id];
        if (next.length >= REQUIRED_EXPLORED_COUNT) {
          onCompleteLab?.('sim_explorer');
        }
        return next;
      });
    }
  };

  const progressCount = exploredIds.length;
  const stationDone = isComplete || progressCount >= REQUIRED_EXPLORED_COUNT;

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <MascotBubble mood={runResult?.ok ? 'celebrate' : 'happy'}>
        Click any Python command card below! Read what it does, click <strong>Listen</strong> to hear Pip explain it, and click <strong>Try It</strong> to run it on the computer screen.
        <span style={{ display: 'block', marginTop: '0.25rem', color: 'var(--color-primary)', fontWeight: 800 }}>
          {stationDone
            ? `Station Complete! You tried ${progressCount}/${COMMAND_CARDS.length} commands.`
            : `Progress: Try ${REQUIRED_EXPLORED_COUNT - progressCount} more command${REQUIRED_EXPLORED_COUNT - progressCount === 1 ? '' : 's'} (${progressCount}/${REQUIRED_EXPLORED_COUNT} tried)`}
        </span>
      </MascotBubble>

      <div className="cmd-card-grid" role="list" aria-label="Python commands">
        {COMMAND_CARDS.map((cmd) => {
          const selected = cmd.id === selectedId;
          const explored = exploredIds.includes(cmd.id);
          return (
            <button
              key={cmd.id}
              type="button"
              role="listitem"
              className={`cmd-card ${selected ? 'is-selected' : ''} ${explored ? 'is-explored' : ''}`}
              onClick={() => handleSelectCard(cmd.id)}
              aria-pressed={selected}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 900, fontSize: '1.02rem', color: selected ? 'var(--color-primary)' : '#67e8f9' }}>
                  {cmd.label}
                </span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    padding: '0.15rem 0.5rem',
                    borderRadius: '999px',
                    background: explored ? 'var(--color-success-bg)' : 'rgba(167, 139, 250, 0.18)',
                    color: explored ? 'var(--color-success)' : 'var(--color-text-muted)',
                  }}
                >
                  {explored ? 'Tried ✓' : cmd.tag}
                </span>
              </div>
              <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', lineHeight: 1.35 }}>
                {cmd.meaning}
              </span>
            </button>
          );
        })}
      </div>

      <div className="two-col">
        <div
          style={{
            padding: '1.05rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-surface-soft)',
            border: '1.5px solid var(--color-border-strong)',
            display: 'grid',
            gap: '0.75rem',
            alignContent: 'start',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#ffffff' }}>
              <Sparkles size={17} aria-hidden="true" style={{ display: 'inline', marginRight: '0.4rem', color: 'var(--color-primary)' }} />
              {activeCmd.label}
            </h2>
            <button
              type="button"
              className="btn btn-outline btn-compact"
              onClick={() => handleListen(activeCmd)}
            >
              <Volume2 size={16} aria-hidden="true" />
              <span>{speakingId === activeCmd.id ? 'Speaking...' : 'Listen'}</span>
            </button>
          </div>

          <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
            <strong style={{ color: '#ffffff' }}>Meaning:</strong> {activeCmd.meaning}
          </p>

          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--color-cyan)', marginBottom: '0.3rem' }}>
              EXAMPLE CODE
            </div>
            <pre className="code-box" style={{ margin: 0 }}>
              <code>{activeCmd.example}</code>
            </pre>
          </div>

          <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            <strong style={{ color: '#fde047' }}>What happens:</strong> {activeCmd.whatHappens}
          </p>

          <div>
            <button type="button" className="btn btn-primary" onClick={handleTryIt}>
              <Play size={17} aria-hidden="true" />
              <span>Try It</span>
            </button>
          </div>
        </div>

        <div className="sim-monitor" aria-live="polite">
          <div className="sim-monitor-bar">
            <div className="sim-monitor-dots">
              <span style={{ background: '#fb7185' }} />
              <span style={{ background: '#facc15' }} />
              <span style={{ background: '#4ade80' }} />
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Terminal size={14} aria-hidden="true" />
              PIP COMPUTER SCREEN
            </span>
          </div>
          <div className="sim-monitor-body">
            {!runResult ? (
              <p style={{ margin: 0, color: 'var(--color-text-muted)', fontFamily: 'var(--font-sans)' }}>
                Click <strong style={{ color: '#fde047' }}>Try It</strong> to watch Python execute <code>{activeCmd.label}</code>!
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '0.45rem' }}>
                {runResult.promptAsked && (
                  <div style={{ color: '#67e8f9', fontSize: '0.9rem' }}>
                    &gt; {runResult.promptAsked} <span style={{ color: '#fde047' }}>{activeCmd.testInput}</span>
                  </div>
                )}
                {runResult.outputs.map((line, idx) => (
                  <div key={idx} className="sim-output-line">
                    &gt; {line}
                  </div>
                ))}
                <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(167,139,250,0.22)', fontFamily: 'var(--font-sans)', fontSize: '0.88rem', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>Executed cleanly!</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
