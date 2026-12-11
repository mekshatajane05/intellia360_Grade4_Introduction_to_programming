import { describe, expect, it } from 'vitest';
import { PRACTICE_WORLDS } from '../../src/data/practiceWorlds/index.js';
import { validatePracticeSuite } from '../../src/data/schemas.js';
import { validateQuestionAnswer } from '../../src/utils/answerValidators.js';
import { AUDIO_MANIFEST } from '../../src/data/audioManifest.js';

describe('Practice Worlds (10 Worlds x 10 Questions = 100)', () => {
  it('passes full schema validation with 100 unique questions and unique audio keys', () => {
    const report = validatePracticeSuite(PRACTICE_WORLDS);
    expect(report.totalQuestions).toBe(100);
    expect(report.errors).toEqual([]);
    expect(report.valid).toBe(true);
  });

  it('maps every question and hint audio key to AUDIO_MANIFEST', () => {
    for (const world of PRACTICE_WORLDS) {
      expect(AUDIO_MANIFEST[world.audioIntro]).toBeDefined();
      for (const q of world.questions) {
        expect(AUDIO_MANIFEST[q.audioQuestion]).toBeDefined();
        expect(AUDIO_MANIFEST[q.audioHint]).toBeDefined();
      }
    }
  });

  it('validates correct and wrong answers across all 100 questions', () => {
    for (const world of PRACTICE_WORLDS) {
      for (const q of world.questions) {
        expect(validateQuestionAnswer(q, q.correctAnswer)).toBe(true);

        const wrongAnswer =
          q.type === 'sequence_order' ? [...q.correctAnswer].reverse() : '__definitely_wrong__';
        expect(validateQuestionAnswer(q, wrongAnswer)).toBe(false);
      }
    }
  });
});
