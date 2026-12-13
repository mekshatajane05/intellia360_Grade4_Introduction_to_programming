import { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CheckCircle2, RotateCcw } from 'lucide-react';
import { WONDER_ACTIVITIES } from '../data/moduleContent.js';
import { IMAGE_MANIFEST } from '../data/imageManifest.js';
import { MascotBubble } from '../components/MascotBubble.jsx';
import { FeedbackBanner } from '../components/FeedbackBanner.jsx';
import { InteractiveImageMap } from '../components/InteractiveImageMap.jsx';
import { WonderMysteryVisual } from '../components/PhaseIllustrations.jsx';
import { useAudio, useSceneNarration } from '../hooks/useAudio.js';

const SCRAMBLED_INITIAL = ['bus', 'wake', 'pack', 'brush'];

export function WonderPhase({
  completedActivityIds = [],
  foundDeviceIds = [],
  onCompleteActivity,
  onFoundDevice,
  onBack,
  onComplete,
}) {
  const [stepIdx, setStepIdx] = useState(0); // 0..2 = WONDER_ACTIVITIES, 3 = coded scene
  const { play } = useAudio();

  // Activity 1: Sequence order
  const [order, setOrder] = useState(SCRAMBLED_INITIAL);
  const [orderStatus, setOrderStatus] = useState(null); // { tone, message }

  // Activity 2 & 3: Option selections
  const [selectedChoices, setSelectedChoices] = useState({});
  const [choiceFeedback, setChoiceFeedback] = useState({});

  // Activity 4: Interactive image object discovery
  const [sceneFeedback, setSceneFeedback] = useState(null);

  const isSceneStep = stepIdx === WONDER_ACTIVITIES.length;
  const activeActivity = isSceneStep ? null : WONDER_ACTIVITIES[stepIdx];
  const currentNarrationId = isSceneStep ? 'wonder_04_devices' : activeActivity.narrationId;
  const currentActivityId = isSceneStep ? 'wonder_04_devices' : activeActivity.id;
  const isCurrentSolved = completedActivityIds.includes(currentActivityId);

  useSceneNarration(currentNarrationId, [stepIdx]);

  const moveItem = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    setOrderStatus(null);
  };

  const checkOrder = () => {
    const act = WONDER_ACTIVITIES[0];
    const isCorrect = act.correctOrder.every((id, i) => order[i] === id);
    if (isCorrect) {
      setOrderStatus({ tone: 'success', message: act.successFeedback });
      play('sim_feedback_correct');
      onCompleteActivity?.(act.id);
    } else {
      setOrderStatus({ tone: 'retry', message: act.retryFeedback });
      play('sim_feedback_retry');
    }
  };

  const checkChoice = (activity) => {
    const picked = selectedChoices[activity.id];
    if (!picked) {
      setChoiceFeedback((prev) => ({
        ...prev,
        [activity.id]: { tone: 'info', message: 'Pick one option first, then click Check Answer!' },
      }));
      return;
    }
    if (picked === activity.correctOption) {
      setChoiceFeedback((prev) => ({
        ...prev,
        [activity.id]: { tone: 'success', message: activity.successFeedback },
      }));
      play('sim_feedback_correct');
      onCompleteActivity?.(activity.id);
    } else {
      setChoiceFeedback((prev) => ({
        ...prev,
        [activity.id]: { tone: 'retry', message: activity.retryFeedback },
      }));
      play('sim_feedback_retry');
    }
  };

  const handleSelectSceneRegion = (region) => {
    if (region.isCorrect) {
      onFoundDevice?.(region.id);
      setSceneFeedback({ tone: 'success', title: region.label, message: region.feedback });
      play('sim_feedback_correct');
    } else {
      setSceneFeedback({ tone: 'retry', title: region.label, message: region.feedback });
      play('sim_feedback_retry');
    }
  };

  const totalCodedDevices =
    IMAGE_MANIFEST.act_coded_classroom.regions.filter((r) => r.isCorrect).length;

  return (
    <section className="stage-card" aria-labelledby="wonder-heading">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <span style={{ fontWeight: 800, color: 'var(--color-accent-sun)', fontSize: '0.9rem' }}>
          WONDER LAB • ACTIVITY {stepIdx + 1} OF 4 • {completedActivityIds.length}/4 SOLVED
        </span>
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          {[0, 1, 2, 3].map((idx) => {
            const actId = idx < WONDER_ACTIVITIES.length ? WONDER_ACTIVITIES[idx].id : 'wonder_04_devices';
            const solved = completedActivityIds.includes(actId);
            return (
              <button
                key={idx}
                type="button"
                className={`btn btn-compact ${idx === stepIdx ? 'btn-primary' : solved ? 'btn-success-soft' : 'btn-outline'}`}
                onClick={() => setStepIdx(idx)}
                aria-current={idx === stepIdx ? 'step' : undefined}
              >
                {solved && <CheckCircle2 size={14} aria-hidden="true" />}
                <span>{idx + 1}</span>
              </button>
            );
          })}
        </div>
      </div>

      <h1 id="wonder-heading" className="phase-title" style={{ marginTop: '0.35rem' }}>
        {isSceneStep ? '4. Spot What Uses Computer Code!' : activeActivity.title}
      </h1>

      <div className="wonder-hero-row" style={{ margin: '0.85rem 0 1.1rem' }}>
        <WonderMysteryVisual stepIdx={stepIdx} isSolved={isCurrentSolved} />
        <MascotBubble mood={orderStatus?.tone === 'retry' ? 'confused' : isCurrentSolved ? 'celebrate' : 'thinking'}>
          {isSceneStep
            ? `Click the ${totalCodedDevices} objects on the desk that run on computer code! (${foundDeviceIds.length}/${totalCodedDevices} found)`
            : activeActivity.prompt}
        </MascotBubble>
      </div>

      {stepIdx === 0 && (
        <div>
          <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.65rem' }}>
            {order.map((stepId, idx) => {
              const item = WONDER_ACTIVITIES[0].steps.find((s) => s.id === stepId);
              return (
                <li
                  key={stepId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    border: '2px solid var(--color-border-strong)',
                    background: 'var(--color-surface-soft)',
                    fontWeight: 700,
                  }}
                >
                  <span>
                    <strong style={{ color: 'var(--color-primary)', marginRight: '0.5rem' }}>
                      Step {idx + 1}:
                    </strong>
                    {item.label}
                  </span>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-compact"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${item.label} up`}
                    >
                      <ArrowUp size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-compact"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === order.length - 1}
                      aria-label={`Move ${item.label} down`}
                    >
                      <ArrowDown size={16} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>

          <div style={{ display: 'flex', gap: '0.65rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={checkOrder}>
              Check My Order
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setOrder(SCRAMBLED_INITIAL);
                setOrderStatus(null);
              }}
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          {orderStatus && (
            <div style={{ marginTop: '0.9rem' }}>
              <FeedbackBanner tone={orderStatus.tone} message={orderStatus.message} />
            </div>
          )}
        </div>
      )}

      {(stepIdx === 1 || stepIdx === 2) && (
        <div>
          <div className="option-grid">
            {activeActivity.options.map((opt) => {
              const isSelected = selectedChoices[activeActivity.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`option-btn ${isSelected ? 'is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedChoices((prev) => ({ ...prev, [activeActivity.id]: opt.id }));
                    setChoiceFeedback((prev) => ({ ...prev, [activeActivity.id]: null }));
                  }}
                >
                  <span style={{ color: 'var(--color-primary)', fontWeight: 900 }}>
                    {opt.id.toUpperCase()}.
                  </span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: '1rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => checkChoice(activeActivity)}
            >
              Check Answer
            </button>
          </div>

          {choiceFeedback[activeActivity.id] && (
            <div style={{ marginTop: '0.9rem' }}>
              <FeedbackBanner
                tone={choiceFeedback[activeActivity.id].tone}
                message={choiceFeedback[activeActivity.id].message}
              />
            </div>
          )}
        </div>
      )}

      {isSceneStep && (
        <div>
          <InteractiveImageMap
            imageId="act_coded_classroom"
            selectedIds={foundDeviceIds}
            onSelectRegion={handleSelectSceneRegion}
          />
          {sceneFeedback && (
            <div style={{ marginTop: '0.9rem' }}>
              <FeedbackBanner
                tone={sceneFeedback.tone}
                title={sceneFeedback.title}
                message={sceneFeedback.message}
              />
            </div>
          )}
        </div>
      )}

      <div className="action-row">
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => (stepIdx > 0 ? setStepIdx(stepIdx - 1) : onBack())}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>{stepIdx > 0 ? 'Previous Activity' : 'Back to Intro'}</span>
        </button>

        {!isSceneStep ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setStepIdx(stepIdx + 1)}
          >
            <span>Next Wonder Activity</span>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onComplete}>
            <span>Continue to Story</span>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
