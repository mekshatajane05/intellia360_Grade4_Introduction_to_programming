import { useState } from 'react';
import { ArrowDown, ArrowUp, Play, RotateCcw } from 'lucide-react';
import { FeedbackBanner } from '../components/FeedbackBanner.jsx';
import { MascotBubble } from '../components/MascotBubble.jsx';
import { useAudio } from '../hooks/useAudio.js';

const PLANT_STEPS = [
  { id: 'pick_can', label: 'Pick up the watering can' },
  { id: 'fill_water', label: 'Fill the watering can with water' },
  { id: 'walk_plant', label: 'Walk over to the classroom plant' },
  { id: 'pour_water', label: 'Gently pour water onto the soil' },
];

const INITIAL_SCRAMBLED = ['pour_water', 'walk_plant', 'pick_can', 'fill_water'];
const EXPECTED_ORDER = ['pick_can', 'fill_water', 'walk_plant', 'pour_water'];

export function AlgorithmSequencer({ onCompleteLab }) {
  const [steps, setSteps] = useState(INITIAL_SCRAMBLED);
  const [dragIndex, setDragIndex] = useState(null);
  const [simResult, setSimResult] = useState(null);
  const { play } = useAudio();

  const moveStep = (index, delta) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= steps.length) return;
    const copy = [...steps];
    [copy[index], copy[nextIdx]] = [copy[nextIdx], copy[index]];
    setSteps(copy);
    setSimResult(null);
  };

  const handleDrop = (targetIdx) => {
    if (dragIndex === null || dragIndex === targetIdx) return;
    const copy = [...steps];
    const [moved] = copy.splice(dragIndex, 1);
    copy.splice(targetIdx, 0, moved);
    setSteps(copy);
    setDragIndex(null);
    setSimResult(null);
  };

  const runSimulation = () => {
    const idxPick = steps.indexOf('pick_can');
    const idxFill = steps.indexOf('fill_water');
    const idxWalk = steps.indexOf('walk_plant');
    const idxPour = steps.indexOf('pour_water');

    if (EXPECTED_ORDER.every((id, idx) => steps[idx] === id)) {
      setSimResult({
        tone: 'success',
        mood: 'celebrate',
        log: steps.map((id) => `✓ ${PLANT_STEPS.find((s) => s.id === id).label}`),
        message: 'Perfect algorithm! Pip picked up the can, filled it, walked to the plant, and watered it cleanly.',
      });
      play('sim_feedback_correct');
      onCompleteLab?.('sim_algo');
      return;
    }

    let reason = 'The order is mixed up—check which step needs to happen first!';
    if (idxFill < idxPick) {
      reason = 'Pip tried to fill water before picking up the watering can! Water spilled everywhere!';
    } else if (idxPour < idxFill) {
      reason = 'Pip tried to pour water before filling the can—the can is completely empty!';
    } else if (idxPour < idxWalk) {
      reason = 'Pip poured water before walking to the plant and made a puddle on the floor!';
    } else if (idxWalk < idxFill) {
      reason = 'Pip walked to the plant with an empty can! Fill the can before walking over.';
    }

    setSimResult({
      tone: 'retry',
      mood: 'confused',
      log: steps.map((id, i) => `${i + 1}. ${PLANT_STEPS.find((s) => s.id === id).label}`),
      message: reason,
    });
    play('sim_feedback_retry');
  };

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <MascotBubble mood={simResult?.mood || 'thinking'}>
        Drag the instruction cards—or use the Up/Down buttons—to build Pip’s plant-watering algorithm, then press <strong>Run Algorithm</strong>!
      </MascotBubble>

      <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.6rem' }}>
        {steps.map((stepId, idx) => {
          const stepObj = PLANT_STEPS.find((s) => s.id === stepId);
          return (
            <li
              key={stepId}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(idx)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                border: '2px solid var(--color-border-strong)',
                background: dragIndex === idx ? 'var(--color-primary-soft)' : 'var(--color-surface-soft)',
                fontWeight: 700,
                cursor: 'grab',
              }}
            >
              <span>
                <strong style={{ color: 'var(--color-primary)', marginRight: '0.5rem' }}>
                  #{idx + 1}
                </strong>
                {stepObj.label}
              </span>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-compact"
                  onClick={() => moveStep(idx, -1)}
                  disabled={idx === 0}
                  aria-label={`Move "${stepObj.label}" up`}
                >
                  <ArrowUp size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-compact"
                  onClick={() => moveStep(idx, 1)}
                  disabled={idx === steps.length - 1}
                  aria-label={`Move "${stepObj.label}" down`}
                >
                  <ArrowDown size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary" onClick={runSimulation}>
          <Play size={17} aria-hidden="true" />
          <span>Run Algorithm</span>
        </button>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            setSteps(INITIAL_SCRAMBLED);
            setSimResult(null);
          }}
        >
          <RotateCcw size={16} aria-hidden="true" />
          <span>Scramble Again</span>
        </button>
      </div>

      {simResult && (
        <>
          <div className="code-box" aria-label="Algorithm execution trace">
            {simResult.log.map((line) => (
              <span key={line} className="code-line">
                {line}
              </span>
            ))}
          </div>
          <FeedbackBanner tone={simResult.tone} message={simResult.message} />
        </>
      )}
    </div>
  );
}
