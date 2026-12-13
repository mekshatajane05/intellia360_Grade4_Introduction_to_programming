import { CheckCircle2, Sparkles, BookOpen, Cpu, Trophy, Award, Compass } from 'lucide-react';
import { AudioControlBar } from './AudioControlBar.jsx';
import { SpaceBackdrop } from './SpaceBackdrop.jsx';

export const PHASE_META = [
  { id: 'intro', label: 'Intro', icon: Sparkles },
  { id: 'wonder', label: 'Wonder', icon: Compass },
  { id: 'story', label: 'Story', icon: BookOpen },
  { id: 'simulation', label: 'Simulations', icon: Cpu },
  { id: 'practice', label: 'Practice', icon: Trophy },
  { id: 'reflection', label: 'Reflection', icon: Award },
];

/**
 * Shared learning shell providing top navigation, 3-state phase stepper
 * (Completed = green + checkmark, Active = orange/yellow, Incomplete = muted purple),
 * XP/badge HUD, centralized audio bar, and semantic main stage landmark.
 */
export function ModuleShell({
  currentPhase,
  completedPhases = [],
  onSelectPhase,
  currentNarrationId,
  currentNarrationText,
  headingRef,
  children,
}) {
  return (
    <div className="app-shell">
      <SpaceBackdrop />

      <a href="#main-stage" className="visually-hidden">
        Skip to learning stage
      </a>

      <header className="top-header">
        <div className="top-header-inner">
          <nav aria-label="Learning phases" className="phase-nav">
            <ol className="phase-stepper">
              {PHASE_META.map((phase, idx) => {
                const Icon = phase.icon;
                const isCurrent = currentPhase === phase.id;
                const isDone = completedPhases.includes(phase.id);
                const stateClass = isDone
                  ? `is-done ${isCurrent ? 'is-current' : ''}`
                  : isCurrent
                    ? 'is-active'
                    : 'is-incomplete';

                return (
                  <li key={phase.id}>
                    <button
                      type="button"
                      className={`phase-step-btn ${stateClass}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      onClick={() => onSelectPhase(phase.id)}
                    >
                      {isDone ? (
                        <CheckCircle2 size={16} aria-hidden="true" />
                      ) : (
                        <Icon size={16} aria-hidden="true" />
                      )}
                      <span>
                        {idx + 1}. {phase.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </header>

      <main id="main-stage" className="stage-main" tabIndex={-1} ref={headingRef}>
        <AudioControlBar
          audioId={currentNarrationId}
          fallbackText={currentNarrationText}
        />
        {children}
      </main>
    </div>
  );
}
