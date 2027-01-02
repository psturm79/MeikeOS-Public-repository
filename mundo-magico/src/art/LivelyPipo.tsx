/**
 * Pipo's canonical picture with living eyes. Nothing is redrawn: the picture's own irises slide
 * inside their fixed outline, and a lid in his face colour closes for a blink.
 */
const picture = '/assets/amigo-corazon-v1.webp';
const W = 459, H = 512;
const EYES = [{ id: 'l', cx: 154.5, cy: 178.5, rx: 36.5, ry: 38.5 }, { id: 'r', cx: 296.3, cy: 168, rx: 36, ry: 39 }];

export function LivelyPipo({ size = 220 }: { size?: number }) {
  return (
    <svg className="pipo lively-pipo" viewBox={`0 0 ${W} ${H}`} width={size} height={size} role="img" aria-label="Pipo, el amigo peludito que abraza un corazón rojo">
      <image href={picture} width={W} height={H} />
      {EYES.map((e) => (
        <g key={e.id} data-eye="8" aria-hidden="true">
          <clipPath id={`lp-out-${e.id}`}><ellipse cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} /></clipPath>
          <clipPath id={`lp-in-${e.id}`}><ellipse cx={e.cx} cy={e.cy} rx={e.rx - 3.5} ry={e.ry - 3.5} /></clipPath>
          <circle data-anchor cx={e.cx} cy={e.cy} r="1" fill="none" />
          <ellipse cx={e.cx} cy={e.cy} rx={e.rx - 1} ry={e.ry - 1} fill="#1b2421" />
          <g clipPath={`url(#lp-in-${e.id})`}><g data-pupil><image href={picture} width={W} height={H} transform={`translate(${e.cx * -0.12} ${e.cy * -0.12}) scale(1.12)`} /></g></g>
          <g clipPath={`url(#lp-out-${e.id})`}>
            <g className="lp-lid"><rect x={e.cx - e.rx - 2} y={e.cy - e.ry * 3} width={e.rx * 2 + 4} height={e.ry * 2} fill="#f8e1e3" /><path d={`M${e.cx - e.rx} ${e.cy - e.ry - 2} q${e.rx} 14 ${e.rx * 2} 0`} fill="none" stroke="#5a3340" strokeWidth="5" /></g>
          </g>
        </g>
      ))}
    </svg>
  );
}
