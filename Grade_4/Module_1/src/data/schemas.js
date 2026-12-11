/**
 * Data Contracts & Validation Schemas — Intellia360 Grade 4, Module 1
 *
 * Defines structured formats for:
 * 1. ElevenLabs Audio Manifest entries
 * 2. Image & Interactive Hitbox Manifest entries
 * 3. Practice Worlds (10 worlds x 10 unique questions = 100 questions)
 *
 * Note: Full content authoring and asset generation occur in Stages 6-8.
 */

export const ELEVENLABS_VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';

export const MODULE_PHASES = [
  'intro',
  'wonder',
  'story',
  'simulation',
  'practice',
  'reflection',
];

export const QUESTION_TYPES = [
  'multiple_choice',
  'sequence_order',
  'fill_code',
  'predict_output',
  'image_select',
];

/**
 * @typedef {Object} AudioManifestEntry
 * @property {string} id - Unique audio key (e.g., "w01_q01_question")
 * @property {'intro'|'wonder'|'story'|'simulation'|'practice'|'reflection'} phase
 * @property {'narration'|'question'|'hint'|'feedback'|'world_intro'} kind
 * @property {string} path - Public URL path (e.g., "/assets/audio/practice/questions/w01_q01_question.mp3")
 * @property {string} text - Exact child-friendly narration script sent to ElevenLabs
 * @property {string} voiceId - Expected ElevenLabs voice ID
 */

/**
 * @typedef {Object} SelectableRegion
 * @property {string} id - Unique region ID within the image
 * @property {string} label - Accessible label for screen readers & tooltips
 * @property {'rect'|'circle'|'polygon'} shape
 * @property {Object} coords - Coordinates in the image's SVG viewBox (default 0..1000 x 0..600)
 * @property {boolean} isCorrect - Whether selecting this region is valid for the prompt
 * @property {string} feedback - Immediate explanation when clicked
 */

/**
 * @typedef {Object} ImageManifestEntry
 * @property {string} id - Unique image key (e.g., "story_01_meet_pip")
 * @property {'story'|'activities'|'characters'} category
 * @property {string} path - Public URL path (e.g., "/assets/images/story/story_01_meet_pip.png")
 * @property {string} alt - Child-friendly descriptive alt text
 * @property {{ width: number, height: number }} viewBox - Natural aspect ratio coordinate grid
 * @property {SelectableRegion[]} [regions] - Optional interactive clickable regions
 */

/**
 * @typedef {Object} PracticeQuestion
 * @property {string} id - Format: "w01_q01" .. "w10_q10"
 * @property {number} worldId - 1 through 10
 * @property {number} questionNumber - 1 through 10
 * @property {string} concept - Curriculum topic tag
 * @property {'multiple_choice'|'sequence_order'|'fill_code'|'predict_output'|'image_select'} type
 * @property {string} prompt - Grade 4 question text
 * @property {string|null} [codeSnippet] - Optional Python snippet shown to the learner
 * @property {string|null} [imageId] - Optional ImageManifestEntry id
 * @property {Array<Object|string>} options - Answer choices, draggable steps, or selectable region IDs
 * @property {string|string[]} correctAnswer - Expected answer key or ordered sequence
 * @property {Object} validation - Deterministic rule config (e.g., { mode: 'exact'|'sequence'|'trim_case_insensitive' })
 * @property {string} hint - Encouraging Grade 4 hint text
 * @property {string} audioQuestion - AudioManifestEntry id for question narration
 * @property {string} audioHint - AudioManifestEntry id for hint narration
 * @property {string} correctFeedback - Celebratory explanation when answered right
 * @property {string} incorrectFeedback - Gentle explanation before retrying
 * @property {boolean} allowRetry - Must be true for mastery learning
 */

/**
 * @typedef {Object} PracticeWorld
 * @property {number} id - 1 through 10
 * @property {string} slug - e.g., "world-01-what-is-coding"
 * @property {string} title - Kid-friendly world name
 * @property {string} themeConcept - Primary learning concept reinforced in this world
 * @property {string} description - Short 1-sentence mission intro
 * @property {string} emblemImageId - ImageManifestEntry id
 * @property {string} audioIntro - AudioManifestEntry id for world intro
 * @property {PracticeQuestion[]} questions - Exactly 10 unique questions
 */

/**
 * Validates a single PracticeQuestion object for completeness.
 * @param {PracticeQuestion} q
 * @returns {string[]} Array of validation error messages (empty if valid)
 */
export function validatePracticeQuestion(q) {
  const errors = [];
  if (!q || typeof q !== 'object') return ['Question must be an object'];

  const requiredStrings = [
    'id',
    'concept',
    'type',
    'prompt',
    'hint',
    'audioQuestion',
    'audioHint',
    'correctFeedback',
    'incorrectFeedback',
  ];

  for (const field of requiredStrings) {
    if (typeof q[field] !== 'string' || q[field].trim() === '') {
      errors.push(`Question ${q.id || '(unknown)'} missing non-empty "${field}"`);
    }
  }

  if (!QUESTION_TYPES.includes(q.type)) {
    errors.push(`Question ${q.id} has invalid type "${q.type}"`);
  }
  if (!Number.isInteger(q.worldId) || q.worldId < 1 || q.worldId > 10) {
    errors.push(`Question ${q.id} must have worldId between 1 and 10`);
  }
  if (!Number.isInteger(q.questionNumber) || q.questionNumber < 1 || q.questionNumber > 10) {
    errors.push(`Question ${q.id} must have questionNumber between 1 and 10`);
  }
  if (!Array.isArray(q.options) || q.options.length < 2) {
    errors.push(`Question ${q.id} must have at least 2 options/steps`);
  }
  if (q.correctAnswer === undefined || q.correctAnswer === null || q.correctAnswer === '') {
    errors.push(`Question ${q.id} must define correctAnswer`);
  }
  if (q.allowRetry !== true) {
    errors.push(`Question ${q.id} must enable allowRetry: true`);
  }

  return errors;
}

/**
 * Validates the complete 10-world Practice suite (100 questions total).
 * @param {PracticeWorld[]} worlds
 * @returns {{ valid: boolean, errors: string[], totalQuestions: number }}
 */
export function validatePracticeSuite(worlds) {
  const errors = [];
  const seenIds = new Set();
  const seenAudio = new Set();
  let totalQuestions = 0;

  if (!Array.isArray(worlds) || worlds.length !== 10) {
    errors.push(`Expected 10 worlds, found ${Array.isArray(worlds) ? worlds.length : 0}`);
    return { valid: false, errors, totalQuestions: 0 };
  }

  for (const world of worlds) {
    if (!Array.isArray(world.questions) || world.questions.length !== 10) {
      errors.push(`World ${world.id} must have exactly 10 questions`);
      continue;
    }

    for (const q of world.questions) {
      totalQuestions += 1;
      errors.push(...validatePracticeQuestion(q));

      if (seenIds.has(q.id)) {
        errors.push(`Duplicate question id: ${q.id}`);
      }
      seenIds.add(q.id);

      if (seenAudio.has(q.audioQuestion)) {
        errors.push(`Duplicate audioQuestion key: ${q.audioQuestion}`);
      }
      seenAudio.add(q.audioQuestion);

      if (seenAudio.has(q.audioHint)) {
        errors.push(`Duplicate audioHint key: ${q.audioHint}`);
      }
      seenAudio.add(q.audioHint);
    }
  }

  return {
    valid: errors.length === 0 && totalQuestions === 100,
    errors,
    totalQuestions,
  };
}
