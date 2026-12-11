/**
 * Pure Answer Validation Helpers for Wonder, Simulations, and Practice Mode.
 */

function normalizeText(value) {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Validates a user response against a PracticeQuestion definition.
 *
 * @param {import('../data/schemas.js').PracticeQuestion} question
 * @param {unknown} userAnswer
 * @returns {boolean}
 */
export function validateQuestionAnswer(question, userAnswer) {
  if (!question) return false;
  const mode = question.validation?.mode || 'exact';

  if (mode === 'sequence') {
    if (!Array.isArray(userAnswer) || !Array.isArray(question.correctAnswer)) {
      return false;
    }
    if (userAnswer.length !== question.correctAnswer.length) return false;
    return question.correctAnswer.every((expected, idx) => userAnswer[idx] === expected);
  }

  if (mode === 'trim_case_insensitive') {
    const cleanUser = normalizeText(userAnswer).toLowerCase();
    if (Array.isArray(question.correctAnswer)) {
      return question.correctAnswer.some(
        (ans) => normalizeText(ans).toLowerCase() === cleanUser
      );
    }
    return cleanUser === normalizeText(question.correctAnswer).toLowerCase();
  }

  if (mode === 'code_match') {
    const normalizeCode = (s) =>
      String(s ?? '')
        .trim()
        .replace(/'/g, '"')
        .replace(/\s+/g, '');
    const cleanUser = normalizeCode(userAnswer);
    if (Array.isArray(question.correctAnswer)) {
      return question.correctAnswer.some((ans) => normalizeCode(ans) === cleanUser);
    }
    return cleanUser === normalizeCode(question.correctAnswer);
  }

  // Default exact match (supports string or array of accepted strings)
  if (Array.isArray(question.correctAnswer)) {
    return question.correctAnswer.includes(userAnswer);
  }
  return userAnswer === question.correctAnswer;
}
