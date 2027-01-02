/** A 1920s-style storybook biplane, nose to the right. Original drawing. */
export function Biplane() {
  const wing = { fill: '#fff1d6', stroke: '#8a3f62', strokeWidth: 3.5 };
  return (
    <svg viewBox="0 0 240 150" aria-hidden="true">
      {/* tail: fin, rudder stripes and stabiliser */}
      <path d="M30 74 L18 30 Q40 24 52 48 L66 72 Z" fill="#ff7fae" stroke="#8a3f62" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M24 44 h24 M28 58 h28" stroke="#fff1d6" strokeWidth="5" />
      <path d="M14 78 Q40 66 70 78 Q40 90 14 84 Z" {...wing} />
      {/* top wing and struts */}
      <path d="M96 66 L90 34 M160 66 L170 34 M108 66 L150 34 M114 100 L100 66 M168 100 L160 66" stroke="#8a3f62" strokeWidth="4" strokeLinecap="round" />
      <path d="M62 30 Q66 16 100 16 L182 14 Q206 16 204 28 Q200 38 176 38 L88 40 Q62 40 62 30 Z" {...wing} />
      <path d="M78 24 L190 21" stroke="#ff9fc4" strokeWidth="4" strokeLinecap="round" />
      {/* fuselage */}
      <path d="M26 74 Q60 58 118 58 L184 60 Q212 62 214 80 Q212 98 184 100 L112 102 Q62 96 26 80 Z" fill="#ff5f9e" stroke="#8a3f62" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M48 78 L196 78" stroke="#ffd25e" strokeWidth="6" strokeLinecap="round" />
      <path d="M182 60 Q206 62 212 74 L212 88 Q204 98 182 100 Z" fill="#a8dcec" stroke="#8a3f62" strokeWidth="3" />
      {/* cockpit, windscreen and a tiny teddy pilot */}
      <circle cx="112" cy="50" r="12" fill="#e9b98a" stroke="#8a3f62" strokeWidth="3" />
      <circle cx="104" cy="40" r="4" fill="#e9b98a" /><circle cx="120" cy="40" r="4" fill="#e9b98a" />
      <circle cx="109" cy="49" r="2" fill="#3d2a4d" /><circle cx="117" cy="49" r="2" fill="#3d2a4d" />
      <path d="M96 62 Q112 52 130 62" fill="#8a3f62" /><path d="M128 60 Q140 44 146 60 Z" fill="#bfeaf8" stroke="#8a3f62" strokeWidth="2.5" />
      {/* lower wing */}
      <path d="M76 104 Q80 92 112 92 L182 92 Q204 94 200 104 Q196 114 176 114 L100 116 Q76 116 76 104 Z" {...wing} />
      {/* wheels */}
      <path d="M130 114 L122 134 M160 114 L170 134 M122 134 L170 134" stroke="#8a3f62" strokeWidth="4" strokeLinecap="round" />
      {[122, 170].map((x) => <g key={x}><circle cx={x} cy="136" r="11" fill="#4a3558" /><circle cx={x} cy="136" r="4" fill="#ffd25e" /></g>)}
      {/* propeller, turning in front of the nose */}
      <g className="bp-prop"><ellipse cx="222" cy="80" rx="5" ry="38" fill="#c98b52" stroke="#7a4a2c" strokeWidth="2" /></g>
      <ellipse cx="222" cy="80" rx="3" ry="40" fill="#fff" opacity=".35" />
      <path d="M212 70 Q232 80 212 90 Z" fill="#ffd25e" stroke="#8a3f62" strokeWidth="3" />
    </svg>
  );
}

export function Banner() {
  return (
    <svg viewBox="0 0 220 80" aria-hidden="true">
      <path className="bp-cloth" d="M6 14 Q58 2 110 14 T214 12 L198 40 L214 68 Q162 80 110 68 T6 66 Z" fill="#fff" stroke="#d81b7f" strokeWidth="4" strokeLinejoin="round" />
      <text x="106" y="54" textAnchor="middle" fontSize="42" fontWeight="900" fill="#c51b7c" fontFamily="system-ui, sans-serif">Meike ❤️</text>
    </svg>
  );
}

export function Rocket() {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true">
      <path className="bp-flame" d="M26 100 Q40 150 54 100 Z" fill="#ffb02e" />
      <path d="M34 100 Q40 128 46 100 Z" fill="#fff3a0" />
      <path d="M22 72 L6 104 L26 98 Z M58 72 L74 104 L54 98 Z" fill="#ff5f9e" stroke="#8a3f62" strokeWidth="3" />
      <path d="M40 4 Q66 34 58 100 L22 100 Q14 34 40 4 Z" fill="#fff" stroke="#8a3f62" strokeWidth="3.5" />
      <path d="M40 4 Q52 18 56 32 L24 32 Q28 18 40 4 Z" fill="#ff5f9e" />
      <circle cx="40" cy="56" r="12" fill="#a8dcec" stroke="#8a3f62" strokeWidth="3.5" />
    </svg>
  );
}
