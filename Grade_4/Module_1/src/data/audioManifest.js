import { ELEVENLABS_VOICE_ID } from './schemas.js';
import { PRACTICE_WORLDS } from './practiceWorlds/index.js';
import { STORY_SLIDES } from './moduleContent.js';

/**
 * Formats text into child-friendly spoken narration for ElevenLabs without altering
 * any displayed UI text.
 * - Speaks `print()` as "print" and `input()` as "input"
 * - Reads code prompts cleanly without awkward symbol names
 * - Adds natural pauses between instructions, sentences, and code examples
 *
 * @param {string} text
 * @returns {string}
 */
export function formatNarrationSpeech(text) {
  return String(text || '')
    .replace(/print\(\)/gi, 'print')
    .replace(/input\(\)/gi, 'input')
    .replace(/print\s*\(([^)]*)\)/gi, (_, inner) => {
      const cleaned = inner.replace(/["']/g, '').replace(/,/g, ', ').trim();
      return cleaned ? `print ${cleaned}` : 'print';
    })
    .replace(/input\s*\(([^)]*)\)/gi, (_, inner) => {
      const cleaned = inner.replace(/["']/g, '').replace(/,/g, ', ').trim();
      return cleaned ? `input ${cleaned}` : 'input';
    })
    .replace(/____+/g, 'blank')
    .replace(/[#*()[\]{}"]/g, ' ')
    .replace(/->/g, 'then')
    .replace(/\s*\|\s*/g, '. ')
    .replace(/\n+/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Builds spoken narration for a Practice question (including codeSnippet context if present
 * and not already embedded in the prompt).
 * @param {import('./schemas.js').PracticeQuestion} q
 * @returns {string}
 */
export function buildQuestionNarrationText(q) {
  const spokenPrompt = formatNarrationSpeech(q.prompt);
  if (q.codeSnippet) {
    const cleanCode = formatNarrationSpeech(q.codeSnippet);
    if (!spokenPrompt.toLowerCase().includes(cleanCode.toLowerCase())) {
      return `${spokenPrompt} ... Look at the code: ${cleanCode}.`;
    }
  }
  return spokenPrompt;
}

/**
 * Builds encouraging spoken narration for a Practice hint.
 * @param {import('./schemas.js').PracticeQuestion} q
 * @returns {string}
 */
export function buildHintNarrationText(q) {
  return `Here is a hint. ${formatNarrationSpeech(q.hint)}`;
}

const STATIC_ENTRIES = [
  {
    id: 'intro_01_welcome',
    phase: 'intro',
    kind: 'narration',
    path: '/assets/audio/intro/intro_01_welcome.mp3',
    text: 'Beep-boop! Hi friend! I am Pip the Robot. Welcome to Grade 4 Coding and Python! Today we will learn what coding and algorithms mean, try the print and input commands, and build your very own Greeting Bot!',
  },
  {
    id: 'wonder_01_sequence',
    phase: 'wonder',
    kind: 'narration',
    path: '/assets/audio/wonder/wonder_01_sequence.mp3',
    text: 'Help Pip get ready for school! Computers need instructions in the exact right order. Arrange these four morning steps from first to last.',
  },
  {
    id: 'wonder_02_spot_bug',
    phase: 'wonder',
    kind: 'narration',
    path: '/assets/audio/wonder/wonder_02_spot_bug.mp3',
    text: 'Maya wrote a lemonade instruction list, but one silly step snuck in. Pick the instruction that does not make sense!',
  },
  {
    id: 'wonder_03_predict',
    phase: 'wonder',
    kind: 'narration',
    path: '/assets/audio/wonder/wonder_03_predict.mp3',
    text: 'Computers follow steps literally! What happens if a robot puts on shoes first, and socks second?',
  },
  {
    id: 'wonder_04_devices',
    phase: 'wonder',
    kind: 'narration',
    path: '/assets/audio/wonder/wonder_04_devices.mp3',
    text: 'Look closely at the study desk. Click the three devices that run on computer code!',
  },
  ...STORY_SLIDES.map((slide, idx) => ({
    id: slide.narrationId,
    phase: 'story',
    kind: 'narration',
    path: `/assets/audio/story/story_slide_0${idx + 1}.mp3`,
    text: formatNarrationSpeech(`${slide.title}. ${slide.body} ${slide.takeaway}`),
  })),
  {
    id: 'sim_lab1_intro',
    phase: 'simulation',
    kind: 'narration',
    path: '/assets/audio/simulation/sim_lab1_intro.mp3',
    text: 'Welcome to Simulation A! Arrange the steps so Pip waters the classroom plant cleanly without making a puddle.',
  },
  {
    id: 'sim_lab2_intro',
    phase: 'simulation',
    kind: 'narration',
    path: '/assets/audio/simulation/sim_lab2_intro.mp3',
    text: 'Welcome to the Python Command Explorer! Try running the print command to make Pip display messages on screen.',
  },
  {
    id: 'sim_lab3_intro',
    phase: 'simulation',
    kind: 'narration',
    path: '/assets/audio/simulation/sim_lab3_intro.mp3',
    text: 'Time to build your Greeting Bot! Combine the input command to ask a name with the print command to say hello.',
  },
  {
    id: 'sim_feedback_correct',
    phase: 'simulation',
    kind: 'feedback',
    path: '/assets/audio/simulation/sim_feedback_correct.mp3',
    text: 'Awesome job! Your code worked cleanly!',
  },
  {
    id: 'sim_feedback_retry',
    phase: 'simulation',
    kind: 'feedback',
    path: '/assets/audio/simulation/sim_feedback_retry.mp3',
    text: 'Good try! Check Pip’s tip below and give it another go.',
  },
  {
    id: 'practice_hub_intro',
    phase: 'practice',
    kind: 'narration',
    path: '/assets/audio/practice/practice_hub_intro.mp3',
    text: 'Welcome to the Practice Arena! Explore all ten coding worlds and solve ten unique questions in each world.',
  },
  {
    id: 'fb_correct',
    phase: 'practice',
    kind: 'feedback',
    path: '/assets/audio/practice/feedback/fb_correct.mp3',
    text: 'Way to go! You got that right!',
  },
  {
    id: 'fb_retry',
    phase: 'practice',
    kind: 'feedback',
    path: '/assets/audio/practice/feedback/fb_retry.mp3',
    text: 'Almost there! Read Pip’s clue or click Hint and try again.',
  },
  {
    id: 'reflection_01_summary',
    phase: 'reflection',
    kind: 'narration',
    path: '/assets/audio/reflection/reflection_01_summary.mp3',
    text: 'Congratulations, Junior Python Coder! Look at your progress summary and take the quick three-question final recap!',
  },
  {
    id: 'reflection_02_celebrate',
    phase: 'reflection',
    kind: 'narration',
    path: '/assets/audio/reflection/reflection_02_celebrate.mp3',
    text: 'Three out of three! You mastered coding, algorithms, Python, print, input, and your Greeting Bot. Keep exploring!',
  },
];

/**
 * Stable question-ID mapping for all 100 Practice questions and 100 hints:
 *   w01_q01 -> {
 *     question: "/assets/audio/practice/world-01/question-01.mp3",
 *     hint: "/assets/audio/practice/world-01/question-01-hint.mp3"
 *   }
 */
export const practiceAudioMap = {};
const PRACTICE_ENTRIES = [];

for (const world of PRACTICE_WORLDS) {
  const wNum = String(world.id).padStart(2, '0');
  const worldFolder = `world-${wNum}`;

  PRACTICE_ENTRIES.push({
    id: world.audioIntro,
    phase: 'practice',
    kind: 'world_intro',
    path: `/assets/audio/practice/worlds/w${wNum}_intro.mp3`,
    text: `Welcome to World ${world.id}, ${world.title}! ${world.description}`,
  });

  for (const q of world.questions) {
    const qNum = String(q.questionNumber).padStart(2, '0');
    const questionPath = `/assets/audio/practice/${worldFolder}/question-${qNum}.mp3`;
    const hintPath = `/assets/audio/practice/${worldFolder}/question-${qNum}-hint.mp3`;

    practiceAudioMap[q.id] = {
      question: questionPath,
      hint: hintPath,
    };

    PRACTICE_ENTRIES.push({
      id: q.audioQuestion,
      questionId: q.id,
      worldId: world.id,
      questionNumber: q.questionNumber,
      phase: 'practice',
      kind: 'question',
      path: questionPath,
      text: buildQuestionNarrationText(q),
    });

    PRACTICE_ENTRIES.push({
      id: q.audioHint,
      questionId: q.id,
      worldId: world.id,
      questionNumber: q.questionNumber,
      phase: 'practice',
      kind: 'hint',
      path: hintPath,
      text: buildHintNarrationText(q),
    });
  }
}

export const AUDIO_MANIFEST_LIST = [...STATIC_ENTRIES, ...PRACTICE_ENTRIES].map((item) => ({
  ...item,
  voiceId: ELEVENLABS_VOICE_ID,
}));

export const AUDIO_MANIFEST = Object.fromEntries(
  AUDIO_MANIFEST_LIST.map((entry) => [entry.id, entry])
);
