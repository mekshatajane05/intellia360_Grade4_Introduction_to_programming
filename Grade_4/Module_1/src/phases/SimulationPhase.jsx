import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Blocks,
  Bot,
  Bug,
  CheckCircle2,
  Circle,
  Code2,
  Cpu,
  HelpCircle,
} from 'lucide-react';
import { SIMULATION_LABS } from '../data/moduleContent.js';
import { PythonCommandExplorer } from '../simulations/PythonCommandExplorer.jsx';
import { DragDropCodeBuilder } from '../simulations/DragDropCodeBuilder.jsx';
import { PredictOutputLab } from '../simulations/PredictOutputLab.jsx';
import { DebuggingLab } from '../simulations/DebuggingLab.jsx';
import { GreetingBotWorkshop } from '../simulations/GreetingBotWorkshop.jsx';
import { useSceneNarration } from '../hooks/useAudio.js';

const STATION_ICONS = {
  sim_explorer: Code2,
  sim_builder: Blocks,
  sim_predict: HelpCircle,
  sim_debug: Bug,
  sim_bot: Bot,
};

export function SimulationPhase({
  completedLabs = [],
  onCompleteLab,
  onBack,
  onComplete,
}) {
  const [labIndex, setLabIndex] = useState(0);

  const activeLab = SIMULATION_LABS[labIndex] || SIMULATION_LABS[0];
  useSceneNarration(activeLab.narrationId, [activeLab.id]);

  const markLabDone = (labId) => {
    onCompleteLab?.(labId);
  };

  const completedCount = SIMULATION_LABS.filter((l) => completedLabs.includes(l.id)).length;

  return (
    <section className="stage-card" aria-labelledby="simulation-heading">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          flexWrap: 'wrap',
          marginBottom: '0.85rem',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontWeight: 900,
            color: 'var(--color-cyan)',
            fontSize: '0.9rem',
          }}
        >
          <Cpu size={18} aria-hidden="true" />
          <span style={{ color: 'var(--color-primary)' }}>
            PYTHON CODING PLAYGROUND • {completedCount}/{SIMULATION_LABS.length} STATIONS COMPLETE
          </span>
        </span>
      </div>

      {/* 5-Station Navigation Cards */}
      <div className="sim-station-grid" role="tablist" aria-label="Simulation stations">
        {SIMULATION_LABS.map((lab, idx) => {
          const done = completedLabs.includes(lab.id);
          const isCurrent = idx === labIndex;
          const Icon = STATION_ICONS[lab.id] || Cpu;

          return (
            <button
              key={lab.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              className={`sim-station-card ${isCurrent ? 'is-current' : ''} ${done ? 'is-complete' : ''}`}
              onClick={() => setLabIndex(idx)}
            >
              <div className="sim-station-top">
                <span className="sim-station-num">Station {lab.stationNumber}</span>
                <Icon
                  size={18}
                  aria-hidden="true"
                  style={{ color: done ? 'var(--color-success)' : isCurrent ? 'var(--color-primary)' : 'var(--color-cyan)' }}
                />
              </div>
              <div className="sim-station-title">{lab.shortTitle}</div>
              <div className="sim-station-desc">{lab.description}</div>
              <div className={`sim-station-status ${done ? 'is-done' : 'is-pending'}`}>
                {done ? (
                  <>
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>Completed</span>
                  </>
                ) : (
                  <>
                    <Circle size={13} aria-hidden="true" />
                    <span>{isCurrent ? 'In Progress' : 'Not Started'}</span>
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <h1 id="simulation-heading" className="phase-title">
        {activeLab.title}
      </h1>
      <p className="phase-subtitle" style={{ marginBottom: '1rem' }}>
        {activeLab.subtitle}
      </p>

      {labIndex === 0 && (
        <PythonCommandExplorer
          onCompleteLab={markLabDone}
          isComplete={completedLabs.includes('sim_explorer')}
        />
      )}
      {labIndex === 1 && (
        <DragDropCodeBuilder
          onCompleteLab={markLabDone}
          isComplete={completedLabs.includes('sim_builder')}
        />
      )}
      {labIndex === 2 && (
        <PredictOutputLab
          onCompleteLab={markLabDone}
          isComplete={completedLabs.includes('sim_predict')}
        />
      )}
      {labIndex === 3 && (
        <DebuggingLab
          onCompleteLab={markLabDone}
          isComplete={completedLabs.includes('sim_debug')}
        />
      )}
      {labIndex === 4 && (
        <GreetingBotWorkshop
          onCompleteLab={markLabDone}
          isComplete={completedLabs.includes('sim_bot')}
        />
      )}

      <div className="action-row">
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => (labIndex > 0 ? setLabIndex((i) => i - 1) : onBack())}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>{labIndex > 0 ? 'Previous Station' : 'Back to Story'}</span>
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
              ? 'Next Station'
              : 'Enter 10 Practice Worlds'}
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
