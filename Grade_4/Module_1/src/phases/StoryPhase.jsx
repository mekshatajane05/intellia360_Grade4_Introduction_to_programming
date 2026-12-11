import { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { STORY_SLIDES } from '../data/moduleContent.js';
import { IMAGE_MANIFEST } from '../data/imageManifest.js';
import { CodeBlockDisplay } from '../components/CodeBlockDisplay.jsx';
import { useSceneNarration } from '../hooks/useAudio.js';

export function StoryPhase({ onBack, onComplete }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const slide = STORY_SLIDES[slideIndex];
  const image = IMAGE_MANIFEST[slide.imageId];

  useSceneNarration(slide.narrationId, [slide.id]);

  const isFirst = slideIndex === 0;
  const isLast = slideIndex === STORY_SLIDES.length - 1;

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
            color: 'var(--color-secondary)',
            fontSize: '0.9rem',
          }}
        >
          <BookOpen size={17} aria-hidden="true" />
          <span>{slide.badge}</span>
        </span>

        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
          {STORY_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              className={`btn btn-compact ${idx === slideIndex ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setSlideIndex(idx)}
              aria-label={`Go to story slide ${idx + 1}`}
              aria-current={idx === slideIndex ? 'step' : undefined}
            >
              {idx + 1}
            </button>
          ))}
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

          <div
            style={{
              background: 'var(--color-primary-soft)',
              border: '2px solid var(--color-border-strong)',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem 1rem',
              fontWeight: 800,
              color: '#1e3a8a',
            }}
          >
            Key Idea: {slide.takeaway}
          </div>
        </div>
      </div>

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
