import { STORY_SLIDES, SIMULATION_LABS, WONDER_ACTIVITIES } from '../data/moduleContent.js';
import { IMAGE_MANIFEST } from '../data/imageManifest.js';
import { PRACTICE_WORLDS } from '../data/practiceWorlds/index.js';

export const PROGRESS_STORAGE_KEY = 'intellia360:g4:m1:progress';

export const REQUIRED_WONDER_IDS = [
  ...WONDER_ACTIVITIES.map((a) => a.id),
  'wonder_04_devices',
];

export const REQUIRED_STORY_SLIDE_IDS = STORY_SLIDES.map((s) => s.id);
export const REQUIRED_SIM_LAB_IDS = SIMULATION_LABS.map((l) => l.id);
export const TOTAL_CODED_DEVICES = IMAGE_MANIFEST.act_coded_classroom.regions.filter(
  (r) => r.isCorrect
).length;

export const XP_REWARDS = {
  intro_complete: 20,
  wonder_activity: 25,
  wonder_phase: 50,
  story_slide: 10,
  story_phase: 50,
  sim_lab: 40,
  sim_phase: 60,
  practice_question: 15,
  practice_world: 50,
  practice_phase: 150,
  reflection_phase: 100,
};

export const BADGE_DEFINITIONS = [
  {
    id: 'badge_wonder',
    title: 'Wonder Explorer',
    description: 'Completed all 4 Wonder Lab mysteries',
    phaseId: 'wonder',
  },
  {
    id: 'badge_story',
    title: 'Story Voyager',
    description: 'Read all 7 slides & mastered Pip’s story',
    phaseId: 'story',
  },
  {
    id: 'badge_simulation',
    title: 'Simulation Engineer',
    description: 'Mastered all 5 Coding Playground stations',
    phaseId: 'simulation',
  },
  {
    id: 'badge_practice',
    title: 'Practice Champion',
    description: 'Solved all 100 questions across 10 worlds',
    phaseId: 'practice',
  },
  {
    id: 'badge_reflection',
    title: 'Junior Python Coder',
    description: 'Aced the 3/3 Final Knowledge Check',
    phaseId: 'reflection',
  },
];

export function createInitialProgress() {
  return {
    currentPhase: 'intro',
    introCompleted: false,
    wonderCompletedIds: [],
    wonderFoundDeviceIds: [],
    viewedStorySlides: ['story_01'],
    storyCheckPassed: false,
    completedLabs: [],
    solvedByWorld: {},
    firstTryIds: [],
    reflectionPassed: false,
    xpEvents: [],
    xp: 0,
  };
}

function uniqueStrings(arr) {
  if (!Array.isArray(arr)) return [];
  return Array.from(new Set(arr.filter((item) => typeof item === 'string')));
}

/**
 * Computes strictly verified phase completions from underlying activity state.
 * Opening a phase, clicking Next, or refreshing never falsely marks a phase complete.
 */
export function computeCompletedPhases(state) {
  const completed = [];

  if (state.introCompleted) {
    completed.push('intro');
  }

  const wonderDone = REQUIRED_WONDER_IDS.every((id) =>
    state.wonderCompletedIds.includes(id)
  );
  if (wonderDone) {
    completed.push('wonder');
  }

  const allSlidesViewed = REQUIRED_STORY_SLIDE_IDS.every((id) =>
    state.viewedStorySlides.includes(id)
  );
  if (allSlidesViewed && state.storyCheckPassed) {
    completed.push('story');
  }

  const allLabsDone = REQUIRED_SIM_LAB_IDS.every((id) =>
    state.completedLabs.includes(id)
  );
  if (allLabsDone) {
    completed.push('simulation');
  }

  const allWorldsComplete = PRACTICE_WORLDS.every(
    (world) => (state.solvedByWorld[world.id] || []).length >= world.questions.length
  );
  if (allWorldsComplete) {
    completed.push('practice');
  }

  if (state.reflectionPassed) {
    completed.push('reflection');
  }

  return completed;
}

export function getXpForEvent(eventId) {
  if (eventId === 'intro:complete') return XP_REWARDS.intro_complete;
  if (eventId.startsWith('wonder:act:')) return XP_REWARDS.wonder_activity;
  if (eventId === 'wonder:phase') return XP_REWARDS.wonder_phase;
  if (eventId.startsWith('story:slide:')) return XP_REWARDS.story_slide;
  if (eventId === 'story:phase') return XP_REWARDS.story_phase;
  if (eventId.startsWith('sim:lab:')) return XP_REWARDS.sim_lab;
  if (eventId === 'sim:phase') return XP_REWARDS.sim_phase;
  if (eventId.startsWith('practice:q:')) return XP_REWARDS.practice_question;
  if (eventId.startsWith('practice:world:')) return XP_REWARDS.practice_world;
  if (eventId === 'practice:phase') return XP_REWARDS.practice_phase;
  if (eventId === 'reflection:phase') return XP_REWARDS.reflection_phase;
  return 0;
}

export function awardUniqueXpEvents(existingEvents, newEventIds) {
  const seen = new Set(existingEvents);
  let addedXp = 0;
  for (const id of newEventIds) {
    if (!seen.has(id)) {
      seen.add(id);
      addedXp += getXpForEvent(id);
    }
  }
  const xpEvents = Array.from(seen);
  const xp = xpEvents.reduce((sum, id) => sum + getXpForEvent(id), 0);
  return { xpEvents, xp, addedXp };
}

/**
 * Validates and normalizes saved progress from localStorage so tampered or
 * incomplete stored data can never falsely restore phase completion or duplicate XP.
 */
export function validateSavedProgress(raw) {
  const base = createInitialProgress();
  if (!raw || typeof raw !== 'object') return base;

  const validPhases = ['intro', 'wonder', 'story', 'simulation', 'practice', 'reflection'];
  const currentPhase = validPhases.includes(raw.currentPhase) ? raw.currentPhase : 'intro';

  const wonderFoundDeviceIds = uniqueStrings(raw.wonderFoundDeviceIds).filter((id) =>
    IMAGE_MANIFEST.act_coded_classroom.regions.some((r) => r.id === id && r.isCorrect)
  );

  let wonderCompletedIds = uniqueStrings(raw.wonderCompletedIds).filter((id) =>
    REQUIRED_WONDER_IDS.includes(id)
  );
  if (wonderFoundDeviceIds.length < TOTAL_CODED_DEVICES) {
    wonderCompletedIds = wonderCompletedIds.filter((id) => id !== 'wonder_04_devices');
  }

  const viewedStorySlides = uniqueStrings(raw.viewedStorySlides).filter((id) =>
    REQUIRED_STORY_SLIDE_IDS.includes(id)
  );
  if (!viewedStorySlides.includes('story_01')) {
    viewedStorySlides.unshift('story_01');
  }

  const completedLabs = uniqueStrings(raw.completedLabs).filter((id) =>
    REQUIRED_SIM_LAB_IDS.includes(id)
  );

  const solvedByWorld = {};
  if (raw.solvedByWorld && typeof raw.solvedByWorld === 'object') {
    for (const world of PRACTICE_WORLDS) {
      const validQIds = new Set(world.questions.map((q) => q.id));
      const list = uniqueStrings(raw.solvedByWorld[world.id]).filter((qId) =>
        validQIds.has(qId)
      );
      if (list.length > 0) {
        solvedByWorld[world.id] = list;
      }
    }
  }

  const allValidQuestionIds = new Set(
    PRACTICE_WORLDS.flatMap((w) => w.questions.map((q) => q.id))
  );
  const firstTryIds = uniqueStrings(raw.firstTryIds).filter((id) =>
    allValidQuestionIds.has(id)
  );

  const xpEvents = uniqueStrings(raw.xpEvents).filter((id) => getXpForEvent(id) > 0);
  const xp = xpEvents.reduce((sum, id) => sum + getXpForEvent(id), 0);

  return {
    currentPhase,
    introCompleted: Boolean(raw.introCompleted),
    wonderCompletedIds,
    wonderFoundDeviceIds,
    viewedStorySlides,
    storyCheckPassed: Boolean(raw.storyCheckPassed),
    completedLabs,
    solvedByWorld,
    firstTryIds,
    reflectionPassed: Boolean(raw.reflectionPassed),
    xpEvents,
    xp,
  };
}

export function loadProgressFromStorage() {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    return validateSavedProgress(JSON.parse(raw));
  } catch {
    return createInitialProgress();
  }
}

export function getEarnedBadges(completedPhases) {
  return BADGE_DEFINITIONS.filter((badge) => completedPhases.includes(badge.phaseId));
}
