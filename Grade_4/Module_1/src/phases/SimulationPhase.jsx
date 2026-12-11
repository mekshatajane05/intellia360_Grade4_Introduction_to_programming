import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Cpu } from 'lucide-react';
import { SIMULATION_LABS } from '../data/moduleContent.js';
import { AlgorithmSequencer } from '../simulations/AlgorithmSequencer.jsx';
import { PythonCommandExplorer } from '../simulations/PythonCommandExplorer.jsx';
import { GreetingBotWorkshop } from '../simulations/GreetingBotWorkshop.jsx';
import { useSceneNarration } from '../hooks/useAudio.js';

export function SimulationPhase({ onBack, onComplete }) {
  const [labIndex, setLabIndex] = useState(0);
  const [completedLabs, setCompletedLabs] = useState([]);

  const activeLab = SIMULATION_LABS[labIndex];
  useSceneNarration(activeLab.narrationId, [activeLab.id]);

  const markLabDone = (labId) => {
    setCompletedLabs((prev) => (prev.includes(labId) ? prev : [...prev, labId]));
  };

  return (
    <section className="stage-card" aria-labelledby="simulation-heading">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          flexWrap: 'wrap',
          marginBottom: '0.6rem',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontWeight: 800,
            color: 'var(--color-secondary)',
            fontSize: '0.9rem',
          }}
        >
          <Cpu size={17} aria-hidden="true" />
          <span>SIMULATION LABS • {completedLabs.length}/3 TESTED</span>
        </span>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {SIMULATION_LABS.map((lab, idx) => {
            const done = completedLabs.includes(lab.id);
            return (
              <button
                key={lab.id}
                type="button"
                className={`btn btn-compact ${idx === labIndex ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setLabIndex(idx)}
                aria-current={idx === labIndex ? 'step' : undefined}
              >
                {done && <CheckCircle2 size={15} aria-hidden="true" />}
                <span>Lab {idx + 1}</span>
              </button>
            );
          })}
        </div>
      </div>

      <h1 id="simulation-heading" className="phase-title">
        {activeLab.title}
      </h1>
      <p className="phase-subtitle" style={{ marginBottom: '1rem' }}>
        {activeLab.subtitle}
      </p>

      {labIndex === 0 && <AlgorithmSequencer onCompleteLab={markLabDone} />}
      {labIndex === 1 && <PythonCommandExplorer onCompleteLab={markLabDone} />}
      {labIndex === 2 && <GreetingBotWorkshop onCompleteLab={markLabDone} />}

      <div className="action-row">
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => (labIndex > 0 ? setLabIndex((i) => i - 1) : onBack())}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>{labIndex > 0 ? 'Previous Lab' : 'Back to Story'}</span>
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() =>
            labIndex < SIMULATION_LABS.length - 1
              ? setLabIndex((i) => i + 1)
              : onComplete()
          }
        >
          <span>
            {labIndex < SIMULATION_LABS.length - 1
              ? 'Next Simulation Lab'
              : 'Enter 10 Practice Worlds'}
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
