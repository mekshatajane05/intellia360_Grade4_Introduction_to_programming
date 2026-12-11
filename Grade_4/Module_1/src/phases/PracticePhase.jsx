import { useState } from 'react';
import { ArrowLeft, ArrowRight, Trophy } from 'lucide-react';
import { PRACTICE_WORLDS } from '../data/practiceWorlds/index.js';
import { WorldMap } from '../practice/WorldMap.jsx';
import { QuestionRunner } from '../practice/QuestionRunner.jsx';
import { useSceneNarration } from '../hooks/useAudio.js';

export function PracticePhase({
  solvedByWorld,
  onRecordAnswer,
  onBack,
  onComplete,
}) {
  const [activeWorldId, setActiveWorldId] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);

  const activeWorld = PRACTICE_WORLDS.find((w) => w.id === activeWorldId) || null;

  // When on the World Map, play practice hub intro narration
  useSceneNarration(activeWorld ? null : 'practice_hub_intro', [activeWorldId]);

  return (
    <section className="stage-card" aria-labelledby="practice-heading">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
        <Trophy size={20} color="#f59e0b" aria-hidden="true" />
        <span style={{ fontWeight: 800, color: 'var(--color-secondary)', fontSize: '0.9rem' }}>
          PRACTICE ARENA • 10 WORLDS • 100 QUESTIONS
        </span>
      </div>

      <h1 id="practice-heading" className="phase-title">
        {activeWorld ? `${activeWorld.title}` : 'Choose a Practice World'}
      </h1>

      {!activeWorld ? (
        <>
          <p className="phase-subtitle">
            Explore all 10 worlds! Every world has 10 unique challenges with Pip’s voice hints.
          </p>
          <div style={{ marginTop: '1rem' }}>
            <WorldMap
              worlds={PRACTICE_WORLDS}
              solvedByWorld={solvedByWorld}
              onSelectWorld={(id) => {
                setActiveWorldId(id);
                setQuestionIndex(0);
              }}
            />
          </div>
          <div className="action-row">
            <button type="button" className="btn btn-outline" onClick={onBack}>
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Back to Simulations</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={onComplete}>
              <span>Go to Reflection &amp; Badge</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        <QuestionRunner
          world={activeWorld}
          questionIndex={questionIndex}
          onChangeQuestion={setQuestionIndex}
          onExitWorld={() => setActiveWorldId(null)}
          solvedIds={solvedByWorld[activeWorld.id] || []}
          onAnswerResult={(qId, isRight, isFirstTry) =>
            onRecordAnswer(activeWorld.id, qId, isRight, isFirstTry)
          }
        />
      )}
    </section>
  );
}
