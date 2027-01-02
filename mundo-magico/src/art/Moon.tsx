/** A sweet crescent moon with big eyes that follow whatever flies past. */
export function Moon({ className = '' }: { className?: string }) {
  return (
    <svg className={`moon-face ${className}`} viewBox="0 0 120 120" role="img" aria-label="Luna curiosa">
      <defs><radialGradient id="moon-glow" cx=".4" cy=".35"><stop offset="0" stopColor="#fffbe0" /><stop offset="1" stopColor="#ffd76a" /></radialGradient></defs>
      <circle cx="60" cy="60" r="52" fill="url(#moon-glow)" stroke="#f0b94a" strokeWidth="3" />
      <g fill="#f5cd68" opacity=".6"><circle cx="30" cy="34" r="8" /><circle cx="92" cy="86" r="10" /><circle cx="86" cy="26" r="5" /></g>
      {[40, 80].map((x) => (
        <g key={x} data-eye="6" className="moon-eye">
          <circle data-anchor cx={x} cy="54" r="1" fill="none" />
          <ellipse cx={x} cy="54" rx="15" ry="17" fill="#fff" stroke="#a8702a" strokeWidth="2" />
          <g data-pupil><circle cx={x} cy="55" r="8.5" fill="#3d2a4d" /><circle cx={x - 3} cy="51" r="3" fill="#fff" /></g>
        </g>
      ))}
      <ellipse cx="24" cy="74" rx="9" ry="6" fill="#ff9dbb" opacity=".75" /><ellipse cx="96" cy="74" rx="9" ry="6" fill="#ff9dbb" opacity=".75" />
      <path d="M47 82 Q60 95 73 82" fill="none" stroke="#a8702a" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
