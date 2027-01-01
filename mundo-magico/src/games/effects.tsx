import { useEffect, type CSSProperties } from 'react';

const BURSTS = [
  { x: 8, y: 18 }, { x: 91, y: 14 }, { x: 50, y: 34 },
  { x: 14, y: 72 }, { x: 86, y: 76 }, { x: 50, y: 88 },
];

/** Full-viewport celebration: intentionally escapes the game card and frame. */
export function Fireworks({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 2600);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return <div className="fireworks-overlay" aria-hidden="true" data-testid="fireworks">
    <div className="fireworks-wash" />
    {BURSTS.map((burst, b) => <div className="firework-burst" key={b} style={{ left: `${burst.x}%`, top: `${burst.y}%` }}>
      {Array.from({ length: 28 }, (_, i) => <i key={i} style={{
        '--angle': `${(360 / 28) * i}deg`,
        '--distance': `${58 + (i % 5) * 19}px`,
        '--delay': `${b * 110 + (i % 4) * 28}ms`,
        '--hue': `${(b * 53 + i * 19) % 360}deg`,
      } as CSSProperties} />)}
      <b />
    </div>)}
    <div className="fireworks-message">¡BRAVOOOO! ✨</div>
    <div className="fireworks-confetti">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 90}ms`, rotate: `${i * 29}deg` }} />)}</div>
  </div>;
}
