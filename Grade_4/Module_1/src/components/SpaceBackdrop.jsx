const FLOATING_SYMBOLS = [
  { text: '01', top: '9%', left: '5%', delay: '0s', size: '1.3rem' },
  { text: 'print()', top: '16%', left: '88%', delay: '1.2s', size: '0.95rem' },
  { text: '{ }', top: '28%', left: '92%', delay: '2.4s', size: '1.4rem' },
  { text: '?', top: '34%', left: '4%', delay: '0.8s', size: '1.7rem' },
  { text: '42', top: '52%', left: '91%', delay: '1.9s', size: '1.35rem' },
  { text: '< >', top: '64%', left: '6%', delay: '3.1s', size: '1.25rem' },
  { text: '=', top: '76%', left: '89%', delay: '0.5s', size: '1.6rem' },
  { text: 'π', top: '85%', left: '8%', delay: '2.1s', size: '1.5rem' },
  { text: '+', top: '44%', left: '84%', delay: '3.6s', size: '1.5rem' },
  { text: '[ ]', top: '20%', left: '14%', delay: '2.8s', size: '1.15rem' },
];

/**
 * Ambient deep-purple space backdrop with subtle glowing orbs and floating
 * math/coding symbols (decorative only, aria-hidden).
 */
export function SpaceBackdrop() {
  return (
    <div className="space-backdrop" aria-hidden="true">
      <div className="glow-orb glow-orb-1" />
      <div className="glow-orb glow-orb-2" />
      <div className="glow-orb glow-orb-3" />
      {FLOATING_SYMBOLS.map((item, idx) => (
        <span
          key={idx}
          className="floating-symbol"
          style={{
            top: item.top,
            left: item.left,
            animationDelay: item.delay,
            fontSize: item.size,
          }}
        >
          {item.text}
        </span>
      ))}
    </div>
  );
}
