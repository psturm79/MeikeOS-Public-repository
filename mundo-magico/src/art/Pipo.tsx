/** Pipo exactly as in the original app (pink body, turquoise ears), with a few expressions. */
export function Pipo({ mood = 'happy', size = 120 }: { mood?: 'happy' | 'cheer' | 'think'; size?: number }) {
  const eyes = [124, 196];
  return (
    <svg className={`pipo pipo-${mood}`} viewBox="0 0 320 320" width={size} height={size} role="img" aria-label="Pipo, tu guía">
      <ellipse cx="160" cy="300" rx="84" ry="14" fill="#ff9ccc" opacity=".35" />
      <g className="pipo-float">
        <ellipse cx="160" cy="160" rx="86" ry="94" fill="#ff47a8" />
        <ellipse cx="96" cy="88" rx="34" ry="58" transform="rotate(-28 96 88)" fill="#52ecff" />
        <ellipse cx="224" cy="88" rx="34" ry="58" transform="rotate(28 224 88)" fill="#52ecff" />
        <ellipse cx="160" cy="186" rx="50" ry="58" fill="#ffedaa" />
        {eyes.map((x) => <circle key={x} cx={x} cy="152" r="24" fill="#fff" />)}
        {eyes.map((x) => <circle key={x} cx={x} cy={mood === 'think' ? 147 : 155} r="12" fill="#40224f" />)}
        {eyes.map((x) => <circle key={x} cx={x + 4} cy={mood === 'think' ? 143 : 151} r="4" fill="#fff" />)}
        <ellipse cx="160" cy="178" rx="16" ry="11" fill="#ff9c2e" />
        {mood === 'cheer'
          ? <path d="M138 195q22 34 44 0z" fill="#8c185f" />
          : <path d="M142 197c10 12 26 12 36 0" fill="none" stroke="#8c185f" strokeWidth="6" strokeLinecap="round" />}
        <circle cx="112" cy="184" r="9" fill="#ffa7d8" /><circle cx="208" cy="184" r="9" fill="#ffa7d8" />
        <path d={mood === 'cheer' ? 'M92 190Q50 170 42 130M228 190q42-20 50-60' : 'M92 196q-30 20-30 50M228 196q30 20 30 50'} fill="none" stroke="#ff55a9" strokeWidth="14" strokeLinecap="round" />
        <path d="M134 248c-4 20-2 32 0 40M186 248c4 20 2 32 0 40" fill="none" stroke="#ff55a9" strokeWidth="14" strokeLinecap="round" />
        <circle cx="86" cy="40" r="9" fill="#ffe45a" /><circle cx="240" cy="36" r="10" fill="#6ff8ff" />
      </g>
    </svg>
  );
}
