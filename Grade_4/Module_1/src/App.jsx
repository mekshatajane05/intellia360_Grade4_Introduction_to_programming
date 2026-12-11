import { useEffect, useRef, useState } from 'react';
import { audioController } from './audio/AudioController.js';
import { AUDIO_MANIFEST } from './data/audioManifest.js';
import { ModuleShell } from './components/ModuleShell.jsx';
import { IntroPhase } from './phases/IntroPhase.jsx';
import { WonderPhase } from './phases/WonderPhase.jsx';
import { StoryPhase } from './phases/StoryPhase.jsx';
import { SimulationPhase } from './phases/SimulationPhase.jsx';
import { PracticePhase } from './phases/PracticePhase.jsx';
import { ReflectionPhase } from './phases/ReflectionPhase.jsx';
import { useAudio } from './hooks/useAudio.js';

const STORAGE_KEY = 'intellia360:g4:m1:progress';

audioController.setManifest(AUDIO_MANIFEST);

function loadSavedProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = loadSavedProgress();
  const [currentPhase, setCurrentPhase] = useState(saved?.currentPhase || 'intro');
  const [completedPhases, setCompletedPhases] = useState(saved?.completedPhases || []);
  const [solvedByWorld, setSolvedByWorld] = useState(saved?.solvedByWorld || {});
  const [firstTryIds, setFirstTryIds] = useState(saved?.firstTryIds || []);
  const stageRef = useRef(null);
  const { activeAudioId, activeText } = useAudio();

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentPhase,
          completedPhases,
          solvedByWorld,
          firstTryIds,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [currentPhase, completedPhases, solvedByWorld, firstTryIds]);

  const navigatePhase = (nextPhase, markCompletedPhase) => {
    // Always flush active/pending narration synchronously before phase transition
    audioController.beginNavigation();

    if (markCompletedPhase) {
      setCompletedPhases((prev) =>
        prev.includes(markCompletedPhase) ? prev : [...prev, markCompletedPhase]
      );
    }
    setCurrentPhase(nextPhase);
    stageRef.current?.focus();
  };

  const handleRecordAnswer = (worldId, questionId, isRight, isFirstTry) => {
    if (!isRight) return;
    setSolvedByWorld((prev) => {
      const existing = prev[worldId] || [];
      if (existing.includes(questionId)) return prev;
      return { ...prev, [worldId]: [...existing, questionId] };
    });
    if (isFirstTry) {
      setFirstTryIds((prev) => (prev.includes(questionId) ? prev : [...prev, questionId]));
    }
  };

  const handleRestartModule = () => {
    audioController.beginNavigation();
    setCurrentPhase('intro');
  };

  return (
    <ModuleShell
      currentPhase={currentPhase}
      completedPhases={completedPhases}
      onSelectPhase={(phaseId) => navigatePhase(phaseId)}
      currentNarrationId={activeAudioId}
      currentNarrationText={activeText}
      headingRef={stageRef}
    >
      {currentPhase === 'intro' && (
        <IntroPhase onComplete={() => navigatePhase('wonder', 'intro')} />
      )}

      {currentPhase === 'wonder' && (
        <WonderPhase
          onBack={() => navigatePhase('intro')}
          onComplete={() => navigatePhase('story', 'wonder')}
        />
      )}

      {currentPhase === 'story' && (
        <StoryPhase
          onBack={() => navigatePhase('wonder')}
          onComplete={() => navigatePhase('simulation', 'story')}
        />
      )}

      {currentPhase === 'simulation' && (
        <SimulationPhase
          onBack={() => navigatePhase('story')}
          onComplete={() => navigatePhase('practice', 'simulation')}
        />
      )}

      {currentPhase === 'practice' && (
        <PracticePhase
          solvedByWorld={solvedByWorld}
          onRecordAnswer={handleRecordAnswer}
          onBack={() => navigatePhase('simulation')}
          onComplete={() => navigatePhase('reflection', 'practice')}
        />
      )}

      {currentPhase === 'reflection' && (
        <ReflectionPhase
          completedPhases={
            completedPhases.includes('reflection')
              ? completedPhases
              : [...completedPhases, 'reflection']
          }
          solvedByWorld={solvedByWorld}
          firstTryCount={firstTryIds.length}
          onBack={() => navigatePhase('practice')}
          onRestartModule={handleRestartModule}
        />
      )}
    </ModuleShell>
  );
}
