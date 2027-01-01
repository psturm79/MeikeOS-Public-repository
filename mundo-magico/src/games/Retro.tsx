import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Art } from '../art/Art.tsx';
import { Pipo } from '../art/Pipo.tsx';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { RETRO, WORLDS } from '../data/retro.ts';
import { say, sfx, startRetroMusic } from '../lib/audio.ts';
import { createState, PLAYER, rating, step, STEP, type Event, type Input } from '../lib/platformer.ts';

const VIEW = 13;
const KEYS: Record<string, keyof Input> = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump' };
const SKY = [['#ffd9ee', '#fff6fb', '#ff8cc9'], ['#e5d5ff', '#f8f0ff', '#9b72ff'], ['#c9f4ff', '#fff0f8', '#45c9c4']] as const;
const none = (): Input => ({ left: false, right: false, jump: false });

export function Retro({ level, onDone }: GameProps) {
  const map = RETRO[level - 1]!;
  const world = Math.floor((level - 1) / 3);
  const [state] = useState(() => createState(map));
  const [, setFrame] = useState(0);
  const [mode, setMode] = useState<'intro' | 'play' | 'pause'>('intro');
  const [note, tell] = useNote(map.hint);
  const input = useRef(none());
  const stage = useRef<HTMLDivElement>(null);
  const stopMusic = useRef<(() => void) | null>(null);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);

  const react = useCallback((event: Event) => {
    if (event === 'jump') return sfx('jump');
    if (event === 'star' || event === 'block' || event === 'secret') return sfx('coin');
    if (event === 'oops' || event === 'laugh') { sfx('bump'); return tell('¡Uy! Volvemos a la bandera. Inténtalo otra vez.', 'try'); }
    if (event === 'letter') {
      const last = map.letters[state.letters[state.letters.length - 1]!]!;
      say(last.toLowerCase());
      return tell(state.letters.length === map.letters.length ? `¡Formaste «${map.word}»! Busca la puerta.` : `¡Encontraste «${last}»!`, 'good');
    }
    if (event === 'oops') return tell('¡Uy! Volvemos a la bandera. Inténtalo otra vez.', 'try');
    if (event === 'closed') return tell('La puerta se abre con todas las letras. Vuelve a buscarlas.', 'try');
    if (event === 'checkpoint') return tell('¡Bandera guardada!', 'good');
    if (event === 'secret') return tell('¡Un bloque secreto!', 'good');
    if (event === 'calm') return tell('El guardián está contento. ¡Puedes pasar!', 'good');
    if (event === 'win') return done.current(rating(state.falls));
    sfx('good');
  }, [map, state, tell]);

  useEffect(() => {
    if (mode !== 'play') return;
    let frame = 0, last = performance.now(), pending = 0;
    const tick = (now: number) => {
      // Slow devices play a little slower instead of skipping over obstacles.
      pending = Math.min(pending + (now - last) / 1000, STEP * 3);
      last = now;
      while (pending >= STEP) { step(map, state, input.current).forEach(react); pending -= STEP; }
      setFrame((n) => n + 1);
      if (!state.won) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); stopMusic.current?.(); stopMusic.current = null; };
  }, [mode, map, state, react]);

  useEffect(() => {
    const key = (down: boolean) => (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyP') { if (down) setMode((m) => (m === 'play' ? 'pause' : m === 'pause' ? 'play' : m)); return; }
      const action = KEYS[e.code];
      // Space on a focused button or link keeps its normal meaning.
      if (!action || (e.code === 'Space' && e.target instanceof Element && e.target.closest('button, a'))) return;
      if (mode === 'play') e.preventDefault();
      input.current[action] = down;
    };
    const press = key(true), release = key(false);
    const stop = () => { input.current = none(); setMode((m) => (m === 'play' ? 'pause' : m)); };
    const hide = () => { if (document.hidden) stop(); };
    window.addEventListener('keydown', press);
    window.addEventListener('keyup', release);
    window.addEventListener('blur', stop);
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.removeEventListener('keydown', press);
      window.removeEventListener('keyup', release);
      window.removeEventListener('blur', stop);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [mode]);

  const play = () => {
    input.current = none();
    stopMusic.current?.();
    stopMusic.current = startRetroMusic();
    setMode('play');
    stage.current?.focus({ preventScroll: true });
    // Keep the game and its buttons on screen: nine level buttons push them below the fold.
    stage.current?.scrollIntoView({ block: window.innerHeight < 500 ? 'start' : 'center' });
  };
  const hold = (action: keyof Input) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); input.current[action] = true; },
    onPointerUp: () => { input.current[action] = false; },
    onPointerCancel: () => { input.current[action] = false; },
    onLostPointerCapture: () => { input.current[action] = false; },
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
  });

  const width = map.rows[0]!.length;
  const camera = Math.max(0, Math.min(width - VIEW, state.x - VIEW * 0.35));
  const [sky, low, ground] = SKY[world]!;
  const open = state.letters.length === map.letters.length;
  const view = { x: state.x, y: state.y, vy: state.vy, ground: state.ground, foes: state.enemies.filter((f) => f.alive).map((f) => f.x), guard: state.guardian?.alive ? state.guardian.x : null };

  return (
    <div className="stack retro">
      <section className="retro-hud" aria-label="Progreso de la aventura">
        <div className="retro-worldline">
          <span className="retro-world-chip">MUNDO {world + 1}</span>
          <strong>{WORLDS[world]}</strong>
          <span className="retro-level-chip">NIVEL {((level - 1) % 3) + 1} / 3</span>
        </div>
      <div className="slots" role="img" aria-label={`Palabra ${map.word}: ${state.letters.length} de ${map.letters.length} encontradas`} data-testid="word">
        {map.letters.map((letter, i) => <span key={i} className={`slot ${state.letters.includes(i) ? 'filled' : ''}`}>{state.letters.includes(i) ? letter : ''}</span>)}
      </div>
            <div className="retro-stats">
        <p className="hint-line" data-testid="retro-score">✦ {state.stars} tesoros <span aria-hidden="true">·</span> {state.falls} intentos</p>
        <div className="retro-progress" role="progressbar" aria-label="Letras encontradas" aria-valuemin={0} aria-valuemax={map.letters.length} aria-valuenow={state.letters.length}>
          <span style={{ width: `${(state.letters.length / map.letters.length) * 100}%` }} />
        </div>
      </div>
      </section>
      <div className={`retro-stage world-${world + 1}`} ref={stage} tabIndex={0} role="application" aria-label="Juego de saltos. Flechas o A y D para moverte, espacio para saltar, P para pausar." data-testid="stage" data-view={JSON.stringify(view)}>
        <svg viewBox={`${camera} 0 ${VIEW} 9`} aria-hidden="true" style={{ background: `linear-gradient(${sky},${low})` }}>
          <defs>
            <linearGradient id="retro-ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={ground} />
              <stop offset="1" stopColor="#704a9d" />
            </linearGradient>
            <linearGradient id="retro-platform" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff8d9" />
              <stop offset="1" stopColor="#ffc2e2" />
            </linearGradient>
          </defs>
          <g className="retro-scenery" aria-hidden="true">
            <g className="retro-mountains retro-mountains-back" fill="#b9a2dc" opacity=".58">
              <path d={`M${camera - 1} 6.4l2.4-2.4 1.2 1.1 2.4-2.7 3.2 4z`} />
              <path d={`M${camera + 6} 6.1l2.8-2.7 1.6 1.2 2.4-2.2 3.5 3.7z`} />
            </g>
            <g className="retro-mountains retro-mountains-front" fill="#7fc9b4" opacity=".72">
              <path d={`M${camera - 1} 7l3-2.2 2.1 1.3 2.3-1.6 3.4 2.5z`} />
              <path d={`M${camera + 7} 7l2.5-2 2 1.1 2.1-1.5 3 2.4z`} />
            </g>
            <g className="retro-cloud cloud-one" fill="#fff" opacity=".94">
              <ellipse cx={camera + 5.2} cy="2.1" rx=".8" ry=".35" />
              <circle cx={camera + 4.8} cy="1.95" r=".38" /><circle cx={camera + 5.4} cy="1.82" r=".48" />
            </g>
            <g className="retro-cloud cloud-two" fill="#fff" opacity=".82">
              <ellipse cx={camera + 10.2} cy="3.1" rx=".75" ry=".3" />
              <circle cx={camera + 9.9} cy="2.95" r=".32" /><circle cx={camera + 10.45} cy="2.85" r=".4" />
            </g>
            <g className="retro-birds" fill="none" stroke="#674b8b" strokeWidth=".075" strokeLinecap="round">
              <path d={`M${camera + 7.2} 1.7q.22-.24.44 0q.22-.24.44 0`} />
              <path d={`M${camera + 8.1} 2.2q.18-.2.36 0q.18-.2.36 0`} />
              <path d={`M${camera + 11.4} 1.3q.2-.22.4 0q.2-.22.4 0`} />
            </g>
          </g>
          <g className="retro-sky-art">
            <circle cx={camera + 2.2} cy="1.15" r=".55" fill="#fff" opacity=".8" />
            <circle cx={camera + 2.8} cy="1.25" r=".72" fill="#fff" opacity=".8" />
            <circle cx={camera + 3.4} cy="1.12" r=".5" fill="#fff" opacity=".8" />
            <circle cx={camera + 9.5} cy="2.1" r=".38" fill="#fff" opacity=".75" />
            <path d={`M${camera + 5} 2.5l.12.28.3.04-.22.2.06.3-.26-.15-.26.15.06-.3-.22-.2.3-.04z`} fill="#fff" />
          </g>
          {map.rows.flatMap((row, y) => [...row].map((t, x) => {
            if (x < camera - 1 || x > camera + VIEW + 1) return null;
            const key = `${x},${y}`;
            if (t === '#') return <g key={key}><rect x={x} y={y} width="1.02" height="1.02" fill="url(#retro-ground)" stroke="#fff" strokeOpacity=".32" strokeWidth=".035" /><rect x={x} y={y} width="1.02" height="0.18" rx=".08" fill="#fff" opacity=".72" /></g>;
            if (t === 'B') return <g key={key}><rect x={x + 0.04} y={y + 0.04} width=".92" height=".92" rx=".2" fill={state.used.includes(key) ? '#e8d3e0' : '#ffd54a'} /><text x={x + 0.5} y={y + 0.75} fontSize=".7" textAnchor="middle" fill="#45183f">{state.used.includes(key) ? '·' : '✦'}</text></g>;
            if (t === 'H') return state.used.includes(key) ? <rect key={key} x={x + 0.04} y={y + 0.04} width=".92" height=".92" rx=".2" fill="#b98cff" /> : null;
            if (t === 'o') return state.taken.includes(key) ? null : <g key={key} transform={`translate(${x + 0.1} ${y + 0.1})`}><Art id="estrella" size={0.8} /></g>;
            if (t === 'L') return state.taken.includes(key) ? null : <g key={key}><circle cx={x + 0.5} cy={y + 0.45} r=".48" fill="#fff" stroke="#d81b7f" strokeWidth=".08" /><text x={x + 0.5} y={y + 0.66} fontSize=".55" fontWeight="900" textAnchor="middle" fill="#45183f">{map.letters[row.slice(0, x).split('L').length - 1]}</text></g>;
            if (t === '^') return <path key={key} d={`M${x + 0.1} ${y + 1}l.2-.6.2.6.2-.75.2.75.1-.5.1.5z`} fill="#7b3fd1" />;
            if (t === 'C') return <g key={key}><rect x={x + 0.2} y={y - 0.4} width=".1" height="1.4" fill="#45183f" /><path d={`M${x + 0.3} ${y - 0.4}l.7.3-.7.3z`} fill={state.spawn >= x ? '#0f7c45' : '#ff5cb3'} /></g>;
            if (t === 'F') return <g key={key}><rect x={x - 0.1} y={y - 0.9} width="1.2" height="1.9" rx=".55" fill={open ? '#ffd54a' : '#a77b99'} stroke="#fff" strokeWidth=".1" /><text x={x + 0.5} y={y + 0.2} fontSize=".6" textAnchor="middle">{open ? '★' : '🔒'}</text></g>;
            return null;
          }))}
          {state.enemies.map((f, i) => f.alive && (
            <g key={i} transform={`translate(${f.x} 7.3)`}>
              <ellipse cx=".4" cy=".69" rx=".46" ry=".12" fill="#54366d" opacity=".2" />
              <path d="M0 .68Q-.04 .12 .4 .02T.8 .68Q.4 .9 0 .68Z" fill="#ff9c2e" stroke="#fff" strokeWidth=".045" />
              <path d="M.12 .22l.08-.2.1.2M.54 .22l.08-.2.1.2" fill="#ffd54a" />
              <circle cx=".27" cy=".37" r=".075" fill="#40224f" /><circle cx=".54" cy=".37" r=".075" fill="#40224f" />
              <path d="M.3 .52q.12.12.24 0" fill="none" stroke="#fff" strokeWidth=".05" strokeLinecap="round" />
            </g>
          ))}
          {state.guardian && (
            <g transform={`translate(${state.guardian.x} 6.8)`} data-testid="guardian">
              <ellipse cx=".7" cy="1.02" rx=".7" ry=".14" fill="#54366d" opacity=".2" />
              <path d="M0 .9Q-.1 .15 .45 .05T1.4 .9Q.7 1.5 0 .9Z" fill={state.guardian.alive ? '#7b3fd1' : '#8fdc8a'} stroke="#fff" strokeWidth=".06" />
              <path d="M.18 .25l.05-.42.28.28M.92 .22l.28-.3.08.45" fill="#ffd54a" stroke="#a56a24" strokeWidth=".035" />
              <circle cx=".46" cy=".57" r=".075" fill="#fff" /><circle cx=".94" cy=".57" r=".075" fill="#fff" />
              <circle cx=".48" cy=".58" r=".035" fill="#45183f" /><circle cx=".96" cy=".58" r=".035" fill="#45183f" />
              <path d={state.guardian.alive ? 'M.56 .84q.14-.1.28 0' : 'M.56 .78q.14.16.28 0'} stroke="#45183f" strokeWidth=".06" fill="none" />
            </g>
          )}
          <svg x={state.x - 0.35} y={state.y + PLAYER.h - 1.3} width="1.4" height="1.4" viewBox="0 0 320 320" overflow="visible">
            <Pipo size={320} mood={state.ground ? 'happy' : 'cheer'} />
          </svg>
        </svg>
        {mode !== 'play' && (
          <div className="retro-cover">
            <div className="retro-cover-badge"><Art id="estrella" size={32} /> AVENTURA DE PIPO</div>
            <p>{mode === 'intro' ? <><Art id="saltar" size={64} />Reúne las letras, esquiva los obstáculos y abre el portal mágico.</> : <><Art id="corazón" size={54} />¡Pausa de explorador!</>}</p>
            {mode === 'intro' && <small className="retro-controls-hint">◀ ▶ para correr · ⤒ para saltar</small>}
            <button type="button" className="btn primary big-btn" onClick={play}>{mode === 'intro' ? '¡Empezar!' : 'Seguir'}</button>
          </div>
        )}
      </div>
      <div className="pad">
        <button type="button" className="btn" aria-label="Izquierda" {...hold('left')}>◀</button>
        <button type="button" className="btn" aria-label="Derecha" {...hold('right')}>▶</button>
        <button type="button" className="btn primary jump" aria-label="Saltar" {...hold('jump')}>⤒ Saltar</button>
      </div>
      <button type="button" className="btn small retro-pause" disabled={mode !== 'play'} onClick={() => setMode('pause')}>Ⅱ Pausa</button>
      <Coach note={note} />
    </div>
  );
}
