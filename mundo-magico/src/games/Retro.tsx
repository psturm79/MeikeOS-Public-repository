import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Art } from '../art/Art.tsx';
import { Pipo } from '../art/Pipo.tsx';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { RETRO, WORLDS } from '../data/retro.ts';
import { say, sfx } from '../lib/audio.ts';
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
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);

  const react = useCallback((event: Event) => {
    if (event === 'jump') return sfx('tap');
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
    return () => cancelAnimationFrame(frame);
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
      <p className="hint-line">Mundo {world + 1}: {WORLDS[world]} · Nivel {((level - 1) % 3) + 1}</p>
      <div className="slots" role="img" aria-label={`Palabra ${map.word}: ${state.letters.length} de ${map.letters.length} encontradas`} data-testid="word">
        {map.letters.map((letter, i) => <span key={i} className={`slot ${state.letters.includes(i) ? 'filled' : ''}`}>{state.letters.includes(i) ? letter : ''}</span>)}
      </div>
      <p className="hint-line" data-testid="retro-score">★ {state.stars} · Caídas: {state.falls}</p>
      <div className="retro-stage" ref={stage} tabIndex={0} role="application" aria-label="Juego de saltos. Flechas o A y D para moverte, espacio para saltar, P para pausar." data-testid="stage" data-view={JSON.stringify(view)}>
        <svg viewBox={`${camera} 0 ${VIEW} 9`} aria-hidden="true" style={{ background: `linear-gradient(${sky},${low})` }}>
          {map.rows.flatMap((row, y) => [...row].map((t, x) => {
            if (x < camera - 1 || x > camera + VIEW + 1) return null;
            const key = `${x},${y}`;
            if (t === '#') return <g key={key}><rect x={x} y={y} width="1.02" height="1.02" fill={ground} /><rect x={x} y={y} width="1.02" height="0.18" fill="#fff" opacity=".6" /></g>;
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
              <path d="M0 .7Q0 0 .4 0T.8 .7z" fill="#ff9c2e" />
              <circle cx=".27" cy=".35" r=".08" fill="#40224f" /><circle cx=".53" cy=".35" r=".08" fill="#40224f" />
            </g>
          ))}
          {state.guardian && (
            <g transform={`translate(${state.guardian.x} 6.8)`} data-testid="guardian">
              <ellipse cx=".7" cy=".65" rx=".7" ry=".55" fill={state.guardian.alive ? '#7b3fd1' : '#8fdc8a'} />
              <path d="M.2 .2l.15-.3.2.25M.85 .15l.2-.25.15.3" fill="#ffd54a" />
              <path d={state.guardian.alive ? 'M.35 .55h.22M.83 .55h.22' : 'M.35 .6q.11-.16.22 0M.83 .6q.11-.16.22 0'} stroke="#fff" strokeWidth=".08" fill="none" />
            </g>
          )}
          <svg x={state.x - 0.35} y={state.y + PLAYER.h - 1.3} width="1.4" height="1.4" viewBox="0 0 320 320" overflow="visible">
            <Pipo size={320} mood={state.ground ? 'happy' : 'cheer'} />
          </svg>
        </svg>
        {mode !== 'play' && (
          <div className="retro-cover">
            <p>{mode === 'intro' ? <><Art id="saltar" size={56} />Reúne las letras y entra por la puerta.<br />◀ ▶ para caminar, ⤒ para saltar.</> : 'En pausa'}</p>
            <button type="button" className="btn primary big-btn" onClick={play}>{mode === 'intro' ? '¡Empezar!' : 'Seguir'}</button>
          </div>
        )}
      </div>
      <div className="pad">
        <button type="button" className="btn" aria-label="Izquierda" {...hold('left')}>◀</button>
        <button type="button" className="btn" aria-label="Derecha" {...hold('right')}>▶</button>
        <button type="button" className="btn primary jump" aria-label="Saltar" {...hold('jump')}>⤒ Saltar</button>
      </div>
      <button type="button" className="btn small" disabled={mode !== 'play'} onClick={() => setMode('pause')}>Pausa</button>
      <Coach note={note} />
    </div>
  );
}
