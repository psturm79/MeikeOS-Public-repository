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
        {mood === 'watch' && <g className="pipo-plane-eyes" aria-hidden="true">
          <defs>
            <radialGradient id="pipo-iris"><stop offset="0" stopColor="#172a27"/><stop offset=".48" stopColor="#315d4d"/><stop offset="1" stopColor="#6d9274"/></radialGradient>
            <clipPath id="pipo-left-eye-clip"><ellipse cx="110" cy="114" rx="19" ry="22"/></clipPath>
            <clipPath id="pipo-right-eye-clip"><ellipse cx="207" cy="114" rx="19" ry="22"/></clipPath>
          </defs>
          <g className="pipo-gaze-left" clipPath="url(#pipo-left-eye-clip)">
            <ellipse cx="110" cy="114" rx="18" ry="21" fill="url(#pipo-iris)"/>
            <ellipse cx="110" cy="114" rx="9" ry="12" fill="#172b28"/>
            <circle cx="105" cy="106" r="4.5" fill="#fff"/>
            <circle cx="116" cy="119" r="2" fill="#b9f4dc"/>
          </g>
          <g className="pipo-gaze-right" clipPath="url(#pipo-right-eye-clip)">
            <ellipse cx="207" cy="114" rx="18" ry="21" fill="url(#pipo-iris)"/>
            <ellipse cx="207" cy="114" rx="9" ry="12" fill="#172b28"/>
            <circle cx="202" cy="106" r="4.5" fill="#fff"/>
            <circle cx="213" cy="119" r="2" fill="#b9f4dc"/>
          </g>
        </g>}
      </g>
    </svg>
  );
}
