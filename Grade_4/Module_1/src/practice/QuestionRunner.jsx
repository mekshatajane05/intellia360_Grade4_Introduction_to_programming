import { useEffect, useId, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import { CodeBlockDisplay } from '../components/CodeBlockDisplay.jsx';
import { FeedbackBanner } from '../components/FeedbackBanner.jsx';
import { InteractiveImageMap } from '../components/InteractiveImageMap.jsx';
import { PracticeTopicVisual } from '../components/PhaseIllustrations.jsx';
import { validateQuestionAnswer } from '../utils/answerValidators.js';
import { useAudio, useSceneNarration } from '../hooks/useAudio.js';

export function QuestionRunner({
  world,
  questionIndex,
  onChangeQuestion,
  onExitWorld,
  onAnswerResult,
  solvedIds = [],
}) {
  const question = world.questions[questionIndex];
  const { play } = useAudio();
  const inputId = useId();

  const [answer, setAnswer] = useState(() =>
    question.type === 'sequence_order' ? question.options.map((o) => o.id) : ''
  );
  const [showHint, setShowHint] = useState(false);
  const [status, setStatus] = useState(null); // { tone: 'success'|'retry'|'info', message }
  const [attempts, setAttempts] = useState(0);

  // Reset local state whenever question changes
  useEffect(() => {
    setAnswer(question.type === 'sequence_order' ? question.options.map((o) => o.id) : '');
    setShowHint(false);
    setStatus(null);
    setAttempts(0);
  }, [question]);

  // Narrate the current question cleanly on mount/navigation, cancelling previous audio
  useSceneNarration(question.audioQuestion, [world.id, question.id]);

  const handleRevealHint = () => {
    setShowHint(true);
    // Stops question narration automatically inside AudioController.play()
    play(question.audioHint, { forceReplay: true });
  };

  const handleMoveSeq = (idx, delta) => {
    const nextIdx = idx + delta;
    if (!Array.isArray(answer) || nextIdx < 0 || nextIdx >= answer.length) return;
    const copy = [...answer];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setAnswer(copy);
    setStatus(null);
  };

  const handleCheck = (e) => {
    e?.preventDefault();
    const hasInput =
      question.type === 'sequence_order'
        ? Array.isArray(answer) && answer.length > 0
        : String(answer ?? '').trim() !== '';

    if (!hasInput) {
      setStatus({
        tone: 'info',
        message: 'Pick or type an answer first, then click Check Answer!',
      });
      return;
    }

    const isRight = validateQuestionAnswer(question, answer);
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (isRight) {
      setStatus({ tone: 'success', message: question.correctFeedback });
      play('fb_correct');
      onAnswerResult?.(question.id, true, nextAttempts === 1);
    } else {
      setStatus({ tone: 'retry', message: question.incorrectFeedback });
      play('fb_retry');
      onAnswerResult?.(question.id, false, false);
    }
  };

  const handleRetry = () => {
    setAnswer(question.type === 'sequence_order' ? question.options.map((o) => o.id) : '');
    setStatus(null);
  };

  const isSolved = solvedIds.includes(question.id) || status?.tone === 'success';
  const isLast = questionIndex === world.questions.length - 1;

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          flexWrap: 'wrap',
          borderBottom: `3px solid ${world.accentColor}`,
          paddingBottom: '0.65rem',
        }}
      >
        <div>
          <span
            style={{
              fontSize: '0.85rem',
              fontWeight: 900,
              color: world.accentColor,
              textTransform: 'uppercase',
            }}
          >
            World {world.id}: {world.title} • {question.concept}
          </span>
          <h2 style={{ margin: '0.15rem 0 0', fontSize: '1.25rem', fontWeight: 900 }}>
            Question {question.questionNumber} of {world.questions.length}
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <PracticeTopicVisual worldId={world.id} showHint={showHint} />
          <button type="button" className="btn btn-outline btn-compact" onClick={onExitWorld}>
            All 10 Worlds
          </button>
        </div>
      </div>

      {/* Progress dots for the 10 questions in this world */}
      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }} aria-label="Question progress">
        {world.questions.map((q, idx) => {
          const done = solvedIds.includes(q.id);
          const current = idx === questionIndex;
          return (
            <button
              key={q.id}
              type="button"
              className={`btn btn-compact ${
                current ? 'btn-primary' : done ? 'btn-secondary' : 'btn-outline'
              }`}
              style={{ minWidth: '40px', padding: '0.25rem 0.55rem' }}
              onClick={() => onChangeQuestion(idx)}
              aria-label={`Question ${idx + 1}${done ? ' (completed)' : ''}`}
              aria-current={current ? 'step' : undefined}
            >
              {done && !current ? <CheckCircle2 size={14} aria-hidden="true" /> : idx + 1}
            </button>
          );
        })}
      </div>

      <p style={{ margin: 0, fontSize: '1.16rem', fontWeight: 800, whiteSpace: 'pre-line' }}>
        {question.prompt}
      </p>

      {question.codeSnippet && <CodeBlockDisplay code={question.codeSnippet} />}

      <form onSubmit={handleCheck} style={{ display: 'grid', gap: '0.9rem' }}>
        {(question.type === 'multiple_choice' || question.type === 'predict_output') && (
          <div className="option-grid">
            {question.options.map((opt) => {
              const selected = answer === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`option-btn ${selected ? 'is-selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => {
                    setAnswer(opt.id);
                    setStatus(null);
                  }}
                >
                  <span style={{ color: world.accentColor, fontWeight: 900 }}>
                    {opt.id.toUpperCase()}.
                  </span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {question.type === 'sequence_order' && Array.isArray(answer) && (
          <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.55rem' }}>
            {answer.map((stepId, idx) => {
              const opt = question.options.find((o) => o.id === stepId);
              return (
                <li
                  key={stepId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.65rem',
                    padding: '0.7rem 0.95rem',
                    borderRadius: 'var(--radius-md)',
                    border: '2px solid var(--color-border-strong)',
                    background: 'var(--color-surface-soft)',
                    fontWeight: 700,
                  }}
                >
                  <span>
                    <strong style={{ color: world.accentColor, marginRight: '0.45rem' }}>
                      {idx + 1}.
                    </strong>
                    {opt?.label}
                  </span>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-compact"
                      disabled={idx === 0}
                      onClick={() => handleMoveSeq(idx, -1)}
                      aria-label={`Move ${opt?.label} up`}
                    >
                      <ArrowUp size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-compact"
                      disabled={idx === answer.length - 1}
                      onClick={() => handleMoveSeq(idx, 1)}
                      aria-label={`Move ${opt?.label} down`}
                    >
                      <ArrowDown size={15} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {question.type === 'fill_code' && (
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            <label htmlFor={inputId} style={{ fontWeight: 800 }}>
              Type or tap your answer:
            </label>
            <input
              id={inputId}
              type="text"
              className="text-input"
              style={{ fontFamily: 'var(--font-mono)' }}
              value={String(answer)}
              onChange={(e) => {
                setAnswer(e.target.value);
                setStatus(null);
              }}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Type your answer here..."
            />
            {Array.isArray(question.options) && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {question.options.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className={`btn btn-compact ${answer === chip ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => {
                      setAnswer(chip);
                      setStatus(null);
                    }}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {question.type === 'image_select' && question.imageId && (
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            <InteractiveImageMap
              imageId={question.imageId}
              selectedIds={answer ? [answer] : []}
              onSelectRegion={(region) => {
                setAnswer(region.id);
                setStatus(null);
              }}
            />
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
              Selected object:{' '}
              {answer
                ? question.options.find((o) => o.id === answer)?.label || answer
                : 'None yet — click an item in the picture above!'}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary">
            Check Answer
          </button>

          <button
            type="button"
            className="btn btn-amber"
            onClick={handleRevealHint}
          >
            <Lightbulb size={17} aria-hidden="true" />
            <span>{showHint ? 'Replay Hint Voice' : 'Need a Hint?'}</span>
          </button>

          {status?.tone === 'retry' && question.allowRetry && (
            <button type="button" className="btn btn-outline" onClick={handleRetry}>
              <RotateCcw size={16} aria-hidden="true" />
              <span>Try Again</span>
            </button>
          )}
        </div>
      </form>

      {showHint && (
        <FeedbackBanner tone="info" title="Pip’s Hint" message={question.hint} />
      )}

      {status && (
        <FeedbackBanner
          tone={status.tone}
          title={status.tone === 'success' ? 'Awesome!' : status.tone === 'retry' ? 'Almost there!' : undefined}
          message={status.message}
        />
      )}

      <div className="action-row">
        <button
          type="button"
          className="btn btn-outline"
          disabled={questionIndex === 0}
          onClick={() => onChangeQuestion(questionIndex - 1)}
        >
          <ArrowLeft size={17} aria-hidden="true" />
          <span>Previous Question</span>
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() =>
            isLast ? onExitWorld(true) : onChangeQuestion(questionIndex + 1)
          }
        >
          <span>
            {isLast
              ? isSolved
                ? 'Finish World & Return to Map'
                : 'Back to World Map'
              : 'Next Question'}
          </span>
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
