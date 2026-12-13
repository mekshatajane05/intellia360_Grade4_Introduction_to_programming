import { useId, useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, Play, Plus, RotateCcw, Terminal, Trash2 } from 'lucide-react';
import { runEducationalPython } from '../utils/pythonSimulator.js';
import { FeedbackBanner } from '../components/FeedbackBanner.jsx';
import { MascotBubble } from '../components/MascotBubble.jsx';
import { useAudio } from '../hooks/useAudio.js';

const BLOCK_PALETTE = [
  { id: 'b_hello', label: 'print("Hello")', code: 'print("Hello")', category: 'Output' },
  { id: 'b_welcome', label: 'print("Welcome")', code: 'print("Welcome")', category: 'Output' },
  { id: 'b_input', label: 'name = input("What is your name?")', code: 'name = input("What is your name?")', category: 'Input' },
  { id: 'b_greet_name', label: 'print("Hello", name)', code: 'print("Hello", name)', category: 'Output' },
  { id: 'b_python', label: 'print("Welcome to Python!")', code: 'print("Welcome to Python!")', category: 'Output' },
  { id: 'b_comment', label: '# My first Python program', code: '# My first Python program', category: 'Note' },
];

export function DragDropCodeBuilder({ onCompleteLab }) {
  const [workspaceBlocks, setWorkspaceBlocks] = useState([]);
  const [userName, setUserName] = useState('Maya');
  const [isDragOver, setIsDragOver] = useState(false);
  const [dragWorkspaceIdx, setDragWorkspaceIdx] = useState(null);
  const [runResult, setRunResult] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const nameInputId = useId();
  const { play } = useAudio();

  const needsInput = workspaceBlocks.some((b) => b.code.includes('input('));

  const addBlock = (paletteBlock) => {
    setWorkspaceBlocks((prev) => [
      ...prev,
      { ...paletteBlock, instanceId: `${paletteBlock.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` },
    ]);
    setRunResult(null);
    setFeedback(null);
  };

  const removeBlock = (instanceId) => {
    setWorkspaceBlocks((prev) => prev.filter((b) => b.instanceId !== instanceId));
    setRunResult(null);
    setFeedback(null);
  };

  const moveBlock = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= workspaceBlocks.length) return;
    setWorkspaceBlocks((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
    setRunResult(null);
    setFeedback(null);
  };

  const handlePaletteDragStart = (e, block) => {
    e.dataTransfer.setData('application/x-palette-block', JSON.stringify(block));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleWorkspaceDragStart = (e, index) => {
    setDragWorkspaceIdx(index);
    e.dataTransfer.setData('application/x-workspace-index', String(index));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDropOnWorkspace = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const paletteData = e.dataTransfer.getData('application/x-palette-block');
    if (paletteData) {
      try {
        const block = JSON.parse(paletteData);
        addBlock(block);
      } catch {
        // Ignore malformed drag payload
      }
      return;
    }
    const fromIdxStr = e.dataTransfer.getData('application/x-workspace-index');
    if (fromIdxStr !== '') {
      const fromIdx = Number.parseInt(fromIdxStr, 10);
      if (!Number.isNaN(fromIdx) && fromIdx !== workspaceBlocks.length - 1) {
        moveBlock(fromIdx, workspaceBlocks.length - 1 - fromIdx);
      }
    }
    setDragWorkspaceIdx(null);
  };

  const handleDropOnRow = (e, targetIndex) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const fromIdxStr = e.dataTransfer.getData('application/x-workspace-index');
    if (fromIdxStr !== '') {
      const fromIdx = Number.parseInt(fromIdxStr, 10);
      if (!Number.isNaN(fromIdx) && fromIdx !== targetIndex) {
        setWorkspaceBlocks((prev) => {
          const next = [...prev];
          const [moved] = next.splice(fromIdx, 1);
          next.splice(targetIndex, 0, moved);
          return next;
        });
        setRunResult(null);
        setFeedback(null);
      }
      setDragWorkspaceIdx(null);
      return;
    }
    const paletteData = e.dataTransfer.getData('application/x-palette-block');
    if (paletteData) {
      try {
        const block = JSON.parse(paletteData);
        setWorkspaceBlocks((prev) => {
          const next = [...prev];
          next.splice(targetIndex, 0, {
            ...block,
            instanceId: `${block.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          });
          return next;
        });
        setRunResult(null);
        setFeedback(null);
      } catch {
        // Ignore
      }
    }
  };

  const handleRun = () => {
    if (workspaceBlocks.length < 2) {
      play('sim_feedback_retry');
      setFeedback({
        tone: 'retry',
        title: 'Add at least 2 blocks!',
        detail: 'Drag or click at least 2 Python blocks into your workspace to build a mini program.',
      });
      return;
    }
    const code = workspaceBlocks.map((b) => b.code).join('\n');
    const res = runEducationalPython(code, { userInput: userName });
    setRunResult(res);

    if (res.ok && res.outputs.length > 0) {
      play('sim_feedback_correct');
      setFeedback({
        tone: 'success',
        title: 'Program Ran Successfully!',
        detail: 'Awesome block building! Your Python blocks executed in order on Pip’s screen.',
      });
      onCompleteLab?.('sim_builder');
    } else {
      play('sim_feedback_retry');
      setFeedback({
        tone: 'retry',
        title: 'Check Your Block Order!',
        detail: res.error || 'Make sure you have a print() block, and put input() BEFORE print("Hello", name)!',
      });
    }
  };

  const handleReset = () => {
    setWorkspaceBlocks([]);
    setRunResult(null);
    setFeedback(null);
  };

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <MascotBubble mood={feedback ? (feedback.tone === 'success' ? 'celebrate' : 'confused') : 'happy'}>
        Drag Python blocks from the left into your workspace (or click <strong>+</strong> to add them). Build a program with at least <strong>2 blocks</strong> and click <strong>Run Program</strong>!
      </MascotBubble>

      <div className="two-col">
        <div style={{ display: 'grid', gap: '0.65rem', alignContent: 'start' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 900, color: 'var(--color-cyan)', letterSpacing: '0.04em' }}>
            1. PYTHON BLOCK PALETTE (DRAG OR CLICK +)
          </div>
          <div className="block-palette">
            {BLOCK_PALETTE.map((block) => (
              <div
                key={block.id}
                className="code-block-chip"
                draggable
                onDragStart={(e) => handlePaletteDragStart(e, block)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                  <GripVertical size={15} aria-hidden="true" style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
                  <span style={{ overflowWrap: 'anywhere' }}>{block.label}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-compact"
                  onClick={() => addBlock(block)}
                  aria-label={`Add ${block.label} to workspace`}
                  style={{ minHeight: '32px', padding: '0.2rem 0.55rem', flexShrink: 0 }}
                >
                  <Plus size={14} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gap: '0.75rem', alignContent: 'start' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 900, color: 'var(--color-primary)', letterSpacing: '0.04em' }}>
            2. YOUR CODING WORKSPACE ({workspaceBlocks.length} BLOCKS)
          </div>

          <div
            className={`drop-workspace ${isDragOver ? 'is-drag-over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDropOnWorkspace}
            aria-label="Coding workspace drop zone"
          >
            {workspaceBlocks.length === 0 ? (
              <p style={{ margin: 'auto', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                Drop Python blocks here or click <strong>+</strong> on any block to start building!
              </p>
            ) : (
              workspaceBlocks.map((block, index) => (
                <div
                  key={block.instanceId}
                  className="workspace-block-row"
                  draggable
                  onDragStart={(e) => handleWorkspaceDragStart(e, index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDropOnRow(e, index)}
                  style={{ opacity: dragWorkspaceIdx === index ? 0.55 : 1 }}
                >
                  <span className="workspace-block-handle" aria-hidden="true">
                    <GripVertical size={16} />
                  </span>
                  <span style={{ fontWeight: 900, color: 'var(--color-primary)', minWidth: '1.3rem', fontSize: '0.85rem' }}>
                    {index + 1}.
                  </span>
                  <code style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: '0.88rem', color: '#ffffff' }}>
                    {block.code}
                  </code>
                  <div style={{ display: 'inline-flex', gap: '0.25rem' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-compact"
                      onClick={() => moveBlock(index, -1)}
                      disabled={index === 0}
                      aria-label={`Move ${block.label} up`}
                      style={{ minHeight: '32px', padding: '0.2rem 0.45rem' }}
                    >
                      <ArrowUp size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-compact"
                      onClick={() => moveBlock(index, 1)}
                      disabled={index === workspaceBlocks.length - 1}
                      aria-label={`Move ${block.label} down`}
                      style={{ minHeight: '32px', padding: '0.2rem 0.45rem' }}
                    >
                      <ArrowDown size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-compact"
                      onClick={() => removeBlock(block.instanceId)}
                      aria-label={`Remove ${block.label}`}
                      style={{ minHeight: '32px', padding: '0.2rem 0.45rem', borderColor: 'rgba(251,146,60,0.5)', color: '#fdba74' }}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {needsInput && (
            <div>
              <label htmlFor={nameInputId} style={{ display: 'block', fontWeight: 800, fontSize: '0.88rem', marginBottom: '0.25rem', color: 'var(--color-cyan)' }}>
                Test Input for <code>input()</code>:
              </label>
              <input
                id={nameInputId}
                type="text"
                className="text-input"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Type a name..."
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={handleRun}>
              <Play size={17} aria-hidden="true" />
              <span>Run Program</span>
            </button>
            <button type="button" className="btn btn-outline" onClick={handleReset}>
              <RotateCcw size={16} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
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
            COMPUTER SCREEN OUTPUT
          </span>
        </div>
        <div className="sim-monitor-body">
          {!runResult ? (
            <p style={{ margin: 0, color: 'var(--color-text-muted)', fontFamily: 'var(--font-sans)' }}>
              Build your blocks above and click <strong style={{ color: '#fde047' }}>Run Program</strong> to see the output!
            </p>
          ) : runResult.ok ? (
            <div>
              {runResult.promptAsked && (
                <div style={{ color: '#67e8f9', marginBottom: '0.25rem' }}>
                  &gt; {runResult.promptAsked} <span style={{ color: '#fde047' }}>{userName}</span>
                </div>
              )}
              {runResult.outputs.map((line, i) => (
                <div key={i} className="sim-output-line">
                  &gt; {line}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: '#fdba74', fontFamily: 'var(--font-sans)' }}>
              {runResult.error}
            </div>
          )}
        </div>
      </div>

      {feedback && (
        <FeedbackBanner tone={feedback.tone} title={feedback.title} message={feedback.detail} />
      )}
    </div>
  );
}
