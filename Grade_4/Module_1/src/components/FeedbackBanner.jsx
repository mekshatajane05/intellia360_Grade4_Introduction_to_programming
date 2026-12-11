import { CheckCircle2, AlertCircle, Lightbulb } from 'lucide-react';

/**
 * Accessible live feedback banner for simulations, activities, and Practice mode.
 */
export function FeedbackBanner({ tone = 'info', title, message }) {
  if (!message) return null;

  const toneClass =
    tone === 'success' ? 'is-success' : tone === 'retry' ? 'is-retry' : 'is-info';

  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'retry'
        ? AlertCircle
        : Lightbulb;

  return (
    <div
      className={`feedback-banner ${toneClass}`}
      role="status"
      aria-live="polite"
    >
      <Icon size={22} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
      <div>
        {title && <div style={{ fontWeight: 900, marginBottom: '0.15rem' }}>{title}</div>}
        <div>{message}</div>
      </div>
    </div>
  );
}
