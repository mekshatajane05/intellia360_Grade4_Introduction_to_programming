import { useEffect, useMemo, useRef, useState } from 'react';
import { audioController } from './audio/AudioController.js';
import { AUDIO_MANIFEST } from './data/audioManifest.js';
import { ModuleShell } from './components/ModuleShell.jsx';
import { CelebrationBurst } from './components/CelebrationBurst.jsx';
import { IntroPhase } from './phases/IntroPhase.jsx';
import { WonderPhase } from './phases/WonderPhase.jsx';
import { StoryPhase } from './phases/StoryPhase.jsx';
import { SimulationPhase } from './phases/SimulationPhase.jsx';
import { PracticePhase } from './phases/PracticePhase.jsx';
import { ReflectionPhase } from './phases/ReflectionPhase.jsx';
import { useAudio } from './hooks/useAudio.js';
import {
  PROGRESS_STORAGE_KEY,
  REQUIRED_SIM_LAB_IDS,
  REQUIRED_STORY_SLIDE_IDS,
  REQUIRED_WONDER_IDS,
  TOTAL_CODED_DEVICES,
  awardUniqueXpEvents,
  computeCompletedPhases,
  createInitialProgress,
  getEarnedBadges,
  loadProgressFromStorage,
} from './utils/progressState.js';
import { PRACTICE_WORLDS } from './data/practiceWorlds/index.js';

audioController.setManifest(AUDIO_MANIFEST);

export default function App() {
  const [progress, setProgress] = useState(() => loadProgressFromStorage());
  const [celebration, setCelebration] = useState(null);
  const stageRef = useRef(null);
  const { activeAudioId, activeText } = useAudio();

  const completedPhases = useMemo(
    () => computeCompletedPhases(progress),
    [progress]
  );

  const earnedBadges = useMemo(
    () => getEarnedBadges(completedPhases),
    [completedPhases]
  );

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    if (!celebration) return undefined;
    const timer = setTimeout(() => setCelebration(null), 3200);
    return () => clearTimeout(timer);
  }, [celebration]);

  const triggerCelebration = (payload) => {
    setCelebration({ id: Date.now(), ...payload });
  };

  const navigatePhase = (nextPhase) => {
    audioController.beginNavigation();
    setProgress((prev) => ({ ...prev, currentPhase: nextPhase }));
    stageRef.current?.focus();
  };

  const handleCompleteIntro = () => {
    setProgress((prev) => {
      const { xpEvents, xp, addedXp } = awardUniqueXpEvents(prev.xpEvents, ['intro:complete']);
      if (addedXp > 0) {
        triggerCelebration({
          title: 'Mission Launched!',
          subtitle: 'Welcome to Wonder Lab',
          xp: addedXp,
          confetti: false,
        });
      }
      return {
        ...prev,
        introCompleted: true,
        currentPhase: 'wonder',
        xpEvents,
        xp,
      };
    });
    audioController.beginNavigation();
    stageRef.current?.focus();
  };

  const handleCompleteWonderActivity = (activityId) => {
    setProgress((prev) => {
      if (prev.wonderCompletedIds.includes(activityId)) return prev;
      const nextCompleted = [...prev.wonderCompletedIds, activityId];
      const allDone = REQUIRED_WONDER_IDS.every((id) => nextCompleted.includes(id));
      const events = [`wonder:act:${activityId}`, ...(allDone ? ['wonder:phase'] : [])];
      const { xpEvents, xp, addedXp } = awardUniqueXpEvents(prev.xpEvents, events);

      if (addedXp > 0) {
        triggerCelebration({
          title: allDone ? 'Wonder Lab Complete!' : 'Mystery Solved!',
          subtitle: allDone ? 'Unlocked Wonder Explorer Badge' : 'Keep exploring Wonder Lab',
          xp: addedXp,
          badge: allDone,
          confetti: allDone,
        });
      }
      return {
        ...prev,
        wonderCompletedIds: nextCompleted,
        xpEvents,
        xp,
      };
    });
  };

  const handleFoundWonderDevice = (deviceId) => {
    setProgress((prev) => {
      if (prev.wonderFoundDeviceIds.includes(deviceId)) return prev;
      const nextDevices = [...prev.wonderFoundDeviceIds, deviceId];
      const allDevicesFound = nextDevices.length >= TOTAL_CODED_DEVICES;
      let nextCompleted = prev.wonderCompletedIds;
      const events = [];

      if (allDevicesFound && !nextCompleted.includes('wonder_04_devices')) {
        nextCompleted = [...nextCompleted, 'wonder_04_devices'];
        events.push('wonder:act:wonder_04_devices');
        if (REQUIRED_WONDER_IDS.every((id) => nextCompleted.includes(id))) {
          events.push('wonder:phase');
        }
      }

      const { xpEvents, xp, addedXp } = awardUniqueXpEvents(prev.xpEvents, events);
      const wonderAllDone = REQUIRED_WONDER_IDS.every((id) => nextCompleted.includes(id));
      if (addedXp > 0) {
        triggerCelebration({
          title: wonderAllDone ? 'Wonder Lab Complete!' : 'All Coded Devices Found!',
          subtitle: wonderAllDone ? 'Unlocked Wonder Explorer Badge' : 'Awesome detective work',
          xp: addedXp,
          badge: wonderAllDone,
          confetti: wonderAllDone,
        });
      }

      return {
        ...prev,
        wonderFoundDeviceIds: nextDevices,
        wonderCompletedIds: nextCompleted,
        xpEvents,
        xp,
      };
    });
  };

  const handleViewStorySlide = (slideId) => {
    setProgress((prev) => {
      const nextViewed = prev.viewedStorySlides.includes(slideId)
        ? prev.viewedStorySlides
        : [...prev.viewedStorySlides, slideId];
      const { xpEvents, xp } = awardUniqueXpEvents(prev.xpEvents, [`story:slide:${slideId}`]);
      return {
        ...prev,
        viewedStorySlides: nextViewed,
        xpEvents,
        xp,
      };
    });
  };

  const handlePassStoryCheck = () => {
    setProgress((prev) => {
      const nextViewed = Array.from(new Set([...prev.viewedStorySlides, ...REQUIRED_STORY_SLIDE_IDS]));
      const { xpEvents, xp, addedXp } = awardUniqueXpEvents(prev.xpEvents, [
        ...REQUIRED_STORY_SLIDE_IDS.map((id) => `story:slide:${id}`),
        'story:phase',
      ]);
      if (addedXp > 0) {
        triggerCelebration({
          title: 'Story Phase Complete!',
          subtitle: 'Unlocked Story Voyager Badge',
          xp: addedXp,
          badge: true,
          confetti: true,
        });
      }
      return {
        ...prev,
        viewedStorySlides: nextViewed,
        storyCheckPassed: true,
        xpEvents,
        xp,
      };
    });
  };

  const handleCompleteSimLab = (labId) => {
    setProgress((prev) => {
      if (prev.completedLabs.includes(labId)) return prev;
      const nextLabs = [...prev.completedLabs, labId];
      const allDone = REQUIRED_SIM_LAB_IDS.every((id) => nextLabs.includes(id));
      const events = [`sim:lab:${labId}`, ...(allDone ? ['sim:phase'] : [])];
      const { xpEvents, xp, addedXp } = awardUniqueXpEvents(prev.xpEvents, events);

      if (addedXp > 0) {
        triggerCelebration({
          title: allDone ? 'All Simulation Labs Complete!' : 'Simulation Lab Passed!',
          subtitle: allDone ? 'Unlocked Simulation Engineer Badge' : 'Great coding experiment',
          xp: addedXp,
          badge: allDone,
          confetti: allDone,
        });
      }
      return {
        ...prev,
        completedLabs: nextLabs,
        xpEvents,
        xp,
      };
    });
  };

  const handleRecordAnswer = (worldId, questionId, isRight, isFirstTry) => {
    if (!isRight) return;
    setProgress((prev) => {
      const existing = prev.solvedByWorld[worldId] || [];
      if (existing.includes(questionId)) return prev;

      const nextWorldSolved = [...existing, questionId];
      const nextSolvedByWorld = { ...prev.solvedByWorld, [worldId]: nextWorldSolved };
      const worldObj = PRACTICE_WORLDS.find((w) => w.id === worldId);
      const worldJustDone = worldObj && nextWorldSolved.length >= worldObj.questions.length;
      const allWorldsDone = PRACTICE_WORLDS.every(
        (w) => (nextSolvedByWorld[w.id] || []).length >= w.questions.length
      );

      const events = [
        `practice:q:${questionId}`,
        ...(worldJustDone ? [`practice:world:${worldId}`] : []),
        ...(allWorldsDone ? ['practice:phase'] : []),
      ];
      const { xpEvents, xp, addedXp } = awardUniqueXpEvents(prev.xpEvents, events);

      if (addedXp > 0) {
        triggerCelebration({
          title: allWorldsDone
            ? 'All 10 Practice Worlds Complete!'
            : worldJustDone
              ? `World ${worldId} Complete!`
              : 'Correct Answer!',
          subtitle: allWorldsDone ? 'Unlocked Practice Champion Badge' : undefined,
          xp: addedXp,
          badge: allWorldsDone,
          confetti: Boolean(worldJustDone || allWorldsDone),
        });
      }

      const nextFirstTry =
        isFirstTry && !prev.firstTryIds.includes(questionId)
          ? [...prev.firstTryIds, questionId]
          : prev.firstTryIds;

      return {
        ...prev,
        solvedByWorld: nextSolvedByWorld,
        firstTryIds: nextFirstTry,
        xpEvents,
        xp,
      };
    });
  };

  const handlePassReflectionCheck = () => {
    setProgress((prev) => {
      const { xpEvents, xp, addedXp } = awardUniqueXpEvents(prev.xpEvents, ['reflection:phase']);
      if (addedXp > 0 || !prev.reflectionPassed) {
        triggerCelebration({
          title: 'Module 1 Mastered!',
          subtitle: 'Unlocked Junior Python Coder Badge',
          xp: addedXp,
          badge: true,
          confetti: true,
        });
      }
      return {
        ...prev,
        reflectionPassed: true,
        xpEvents,
        xp,
      };
    });
  };

  const handleRestartModule = () => {
    audioController.beginNavigation();
    setProgress((prev) => ({
      ...prev,
      currentPhase: 'intro',
    }));
  };

  return (
    <ModuleShell
      currentPhase={progress.currentPhase}
      completedPhases={completedPhases}
      xp={progress.xp}
      badgeCount={earnedBadges.length}
      onSelectPhase={(phaseId) => navigatePhase(phaseId)}
      currentNarrationId={activeAudioId}
      currentNarrationText={activeText}
      headingRef={stageRef}
    >
      <CelebrationBurst event={celebration} />

      {progress.currentPhase === 'intro' && (
        <IntroPhase onComplete={handleCompleteIntro} />
      )}

      {progress.currentPhase === 'wonder' && (
        <WonderPhase
          completedActivityIds={progress.wonderCompletedIds}
          foundDeviceIds={progress.wonderFoundDeviceIds}
          onCompleteActivity={handleCompleteWonderActivity}
          onFoundDevice={handleFoundWonderDevice}
          onBack={() => navigatePhase('intro')}
          onComplete={() => navigatePhase('story')}
        />
      )}

      {progress.currentPhase === 'story' && (
        <StoryPhase
          viewedSlideIds={progress.viewedStorySlides}
          storyCheckPassed={progress.storyCheckPassed}
          onViewSlide={handleViewStorySlide}
          onPassStoryCheck={handlePassStoryCheck}
          onBack={() => navigatePhase('wonder')}
          onComplete={() => navigatePhase('simulation')}
        />
      )}

      {progress.currentPhase === 'simulation' && (
        <SimulationPhase
          completedLabs={progress.completedLabs}
          onCompleteLab={handleCompleteSimLab}
          onBack={() => navigatePhase('story')}
          onComplete={() => navigatePhase('practice')}
        />
      )}

      {progress.currentPhase === 'practice' && (
        <PracticePhase
          solvedByWorld={progress.solvedByWorld}
          onRecordAnswer={handleRecordAnswer}
          onBack={() => navigatePhase('simulation')}
          onComplete={() => navigatePhase('reflection')}
        />
      )}

      {progress.currentPhase === 'reflection' && (
        <ReflectionPhase
          completedPhases={completedPhases}
          earnedBadges={earnedBadges}
          xp={progress.xp}
          solvedByWorld={progress.solvedByWorld}
          firstTryCount={progress.firstTryIds.length}
          reflectionPassed={progress.reflectionPassed}
          onPassFinalCheck={handlePassReflectionCheck}
          onBack={() => navigatePhase('practice')}
          onRestartModule={handleRestartModule}
        />
      )}
    </ModuleShell>
  );
}
