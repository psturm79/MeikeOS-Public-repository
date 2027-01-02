// Versioned name: /assets/* is cached as immutable, so a new picture needs a new name.
const picture = '/assets/amigo-corazon-v1.webp';

/**
 * Pipo's canonical picture. It is an SVG wrapper so it also works inside the platformer's SVG.
 * Moods only move him: the picture itself is never redrawn or stretched.
 */
export function Pipo({ mood = 'happy', size = 120 }: { mood?: 'happy' | 'cheer' | 'think' | 'watch'; size?: number }) {
  return (
    <svg className={`pipo pipo-${mood}`} viewBox="0 0 320 320" width={size} height={size} role="img" aria-label="Pipo, el amigo peludito que abraza un corazón rojo">
      <g className="pipo-float">
        <image href={picture} x="10" y="10" width="300" height="300" preserveAspectRatio="xMidYMid meet" />
      </g>
    </svg>
  );
}
