import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';
import { STORY_SLIDES } from '../data/moduleContent.js';
import { IMAGE_MANIFEST } from '../data/imageManifest.js';
import { CodeBlockDisplay } from '../components/CodeBlockDisplay.jsx';
import { FeedbackBanner } from '../components/FeedbackBanner.jsx';
import { useSceneNarration } from '../hooks/useAudio.js';

export function StoryPhase({
  viewedSlideIds = ['story_01'],
  storyCheckPassed = false,
  onViewSlide,
  onPassStoryCheck,
  onBack,
  onComplete,
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const slide = STORY_SLIDES[slideIndex];
  const image = IMAGE_MANIFEST[slide.imageId];

  useSceneNarration(slide.narrationId, [slide.id]);

  useEffect(() => {
    onViewSlide?.(slide.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slide.id]);

  const isFirst = slideIndex === 0;
  const isLast = slideIndex === STORY_SLIDES.length - 1;
  const allSlidesViewed = STORY_SLIDES.every((s) => viewedSlideIds.includes(s.id));

  return (
    <section className="stage-card" aria-labelledby="story-heading">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          flexWrap: 'wrap',
          marginBottom: '0.5rem',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontWeight: 800,
            color: 'var(--color-accent-sun)',
            fontSize: '0.9rem',
          }}
        >
          <BookOpen size={17} aria-hidden="true" />
          <span>
            {slide.badge} • {viewedSlideIds.length}/{STORY_SLIDES.length} READ
          </span>
        </span>

        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
          {STORY_SLIDES.map((s, idx) => {
            const viewed = viewedSlideIds.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                className={`btn btn-compact ${
                  idx === slideIndex ? 'btn-primary' : viewed ? 'btn-success-soft' : 'btn-outline'
                }`}
                onClick={() => setSlideIndex(idx)}
                aria-label={`Go to story slide ${idx + 1}`}
                aria-current={idx === slideIndex ? 'step' : undefined}
              >
                {viewed && <CheckCircle2 size={13} aria-hidden="true" />}
                <span>{idx + 1}</span>
              </button>
            );
          })}
        </div>
      </div>

      <h1 id="story-heading" className="phase-title">
        {slide.title}
      </h1>

      <div className="two-col" style={{ marginTop: '1rem', alignItems: 'center' }}>
        <div className="media-frame">
          <img src={image.path} alt={image.alt} />
        </div>

        <div style={{ display: 'grid', gap: '0.9rem' }}>
          <p style={{ margin: 0, fontSize: '1.12rem', fontWeight: 600 }}>{slide.body}</p>

          {slide.codeExample && (
            <CodeBlockDisplay
              code={slide.codeExample}
              label={`Python example for ${slide.title}`}
            />
          )}

          <div className="key-idea-box">
            Key Idea: {slide.takeaway}
          </div>
        </div>
      </div>

      {isLast && (
        <div className="story-check-panel">
          {storyCheckPassed ? (
            <FeedbackBanner
              tone="success"
              title="Story Completed!"
              message="You read all 7 story slides and confirmed Pip’s Python takeaway. Ready for the Simulation Labs!"
            />
          ) : (
            <div className="story-check-box">
              <div>
                <strong>Story Wrap-Up Check:</strong>{' '}
                {allSlidesViewed
                  ? 'Confirm you understand how print() shows text and input() asks questions!'
                  : `View all ${STORY_SLIDES.length} slides (${viewedSlideIds.length}/${STORY_SLIDES.length} viewed), then confirm below to complete Story.`}
              </div>
              <button
                type="button"
                className="btn btn-amber"
                disabled={!allSlidesViewed}
                onClick={onPassStoryCheck}
              >
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>I Understand — Complete Story</span>
              </button>
            </div>
          )}
        </div>
      )}

      <div className="action-row">
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => (isFirst ? onBack() : setSlideIndex((i) => i - 1))}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>{isFirst ? 'Back to Wonder' : 'Previous Slide'}</span>
        </button>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          {!isLast && (
            <button type="button" className="btn btn-outline" onClick={onComplete}>
              Skip Story to Simulations
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => (isLast ? onComplete() : setSlideIndex((i) => i + 1))}
          >
            <span>{isLast ? 'Go to Simulations' : 'Next Slide'}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
