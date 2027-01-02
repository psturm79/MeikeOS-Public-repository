import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Coach, useLater, useNote, type GameProps } from '../components/ui.tsx';
import { audioOut, say, startAppAmbientMusic, stopAppAmbientMusic } from '../lib/audio.ts';
import { tone } from '../lib/instruments.ts';
import { createRace, drive, raceStars, TRACKS, turbo, type RaceEvent } from '../lib/race.ts';
import { H, paint, W } from './kartScene.ts';
import './kart.css';

/** A continuous motor whose pitch follows the speed. Returns its controls. */
function engine() {
  const a = audioOut();
  if (!a) return { rev: () => {}, stop: () => {} };
  const osc = a.createOscillator();
  const filter = a.createBiquadFilter();
  const gain = a.createGain();
  osc.type = 'sawtooth';
  osc.frequency.value = 50;
  filter.type = 'lowpass';
  filter.frequency.value = 500;
  gain.gain.value = 0.035;
  osc.connect(filter).connect(gain).connect(a.destination);
  osc.start();
  return { rev: (speed: number) => osc.frequency.setTargetAtTime(50 + speed * 1.8, a.currentTime, 0.08), stop: () => osc.stop() };
}

export function Kart({ level, onDone }: GameProps) {
  const track = TRACKS[level - 1]!;
  const [race] = useState(() => createRace(level));
  const [mode, setMode] = useState<'intro' | 'count' | 'race' | 'pause'>('intro');
  const [count, setCount] = useState(3);
  const [, setFrame] = useState(0);
  const [note, tell] = useNote(`Recoge las letras de «${track.word}». Con 3 estrellas, ¡usa el turbo!`);
  const canvas = useRef<HTMLCanvasElement>(null);
  const held = useRef({ left: false, right: false });
  const later = useLater();
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);
  useEffect(() => { stopAppAmbientMusic(); return () => startAppAmbientMusic(); }, []);

  const steer = () => Number(held.current.right) - Number(held.current.left);
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show = useCallback((clock: number) => {
    const g = canvas.current?.getContext('2d');
    if (g) paint(g, race, level, steer(), clock, calm());
  }, [race, level]);
  useEffect(() => { show(0); const t = window.setTimeout(() => show(0), 300); return () => window.clearTimeout(t); }, [show]);

  const react = useCallback((events: RaceEvent[]) => {
    for (const e of events) {
      if (e === 'star') { tone({ f: 988, vol: 0.1, len: 0.12 }); tone({ f: 1319, vol: 0.1, len: 0.2, at: 0.07 }); }
      if (e === 'letter') { say(race.letters.at(-1)!.toLowerCase()); tell(race.letters === race.word ? `¡Formaste «${race.word}»!` : `¡Letra ${race.letters.at(-1)}!`, 'good'); }
      if (e === 'puddle') { tone({ f: 260, to: 50, type: 'square', vol: 0.09, len: 0.4 }); tell('¡Chof! Un charco de chocolate.', 'try'); }
      if (e === 'turbo' || e === 'pad') { tone({ f: 120, to: 1400, type: 'sawtooth', vol: 0.09, len: 0.8 }); tone({ f: 600, to: 2400, vol: 0.06, len: 0.5 }); }
      if (e === 'finish') {
        tell(race.place === 1 ? '¡Has ganado la carrera!' : `¡Llegaste en el puesto ${race.place}!`, 'good');
        [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone({ f, type: 'triangle', vol: 0.14, len: 0.3, at: i * 0.13 }));
        later(() => done.current(raceStars(race.place)), 2200);
      }
    }
  }, [race, tell, later]);

  useEffect(() => {
    if (mode !== 'count') return;
    tone({ f: count ? 440 : 880, type: 'square', vol: 0.1, len: count ? 0.25 : 0.6 });
    const t = window.setTimeout(() => (count ? setCount(count - 1) : setMode('race')), count ? 700 : 350);
    return () => window.clearTimeout(t);
  }, [mode, count]);

  useEffect(() => {
    if (mode !== 'race') return;
    const motor = engine();
    let frame = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      react(drive(race, steer(), dt));
      motor.rev(race.finished ? 0 : race.speed);
      show(now / 1000);
      setFrame((n) => n + 1);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); motor.stop(); };
  }, [mode, race, react, show]);

  const boost = useCallback(() => { if (mode === 'race') react(turbo(race)); }, [mode, race, react]);
  useEffect(() => {
    const key = (down: boolean) => (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft') held.current.left = down;
      else if (e.code === 'ArrowRight') held.current.right = down;
      else if ((e.code === 'Space' || e.code === 'ArrowUp') && mode === 'race') { if (down) boost(); }
      else return;
      if (mode === 'race') e.preventDefault();
    };
    const press = key(true), release = key(false);
    const stop = () => { held.current = { left: false, right: false }; setMode((m) => (m === 'race' ? 'pause' : m)); };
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
  }, [mode, boost]);

  const hold = (side: 'left' | 'right') => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); held.current[side] = true; },
    onPointerUp: () => { held.current[side] = false; },
    onPointerCancel: () => { held.current[side] = false; },
    onLostPointerCapture: () => { held.current[side] = false; },
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
  });
  const start = () => { audioOut(); say('¡Preparados!'); held.current = { left: false, right: false }; setMode(mode === 'pause' ? 'race' : 'count'); };

  return (
    <div className="stack kart-game">
      <p className="hint-line">🏁 {track.name}</p>
      <div className="kt-hud" data-testid="race-hud">
        <span>🏆 {race.place}º de 4</span><span>⭐ {race.stars}</span>
        <span className="kt-word">{[...race.word].map((l, i) => <b key={i} className={race.letters.includes(l) ? 'got' : ''}>{l}</b>)}</span>
      </div>
      <div className="kt-track" role="progressbar" aria-label="Recorrido" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round((race.z / race.length) * 100))}><i style={{ width: `${Math.min(100, (race.z / race.length) * 100)}%` }} /></div>
      <div className="kt-stage">
        <canvas ref={canvas} width={W} height={H} role="img" aria-label="Carrera de karts de Pipo" />
        {(mode === 'intro' || mode === 'pause') && <div className="kt-cover"><button type="button" className="btn primary big-btn" onClick={start}>{mode === 'intro' ? '🏎️ ¡Arrancar!' : 'Seguir'}</button></div>}
        {mode === 'count' && <div className="kt-count" aria-live="assertive">{count || '¡YA!'}</div>}
      </div>
      <div className="kt-pad">
        <button type="button" className="btn" aria-label="Girar a la izquierda" {...hold('left')}>◀</button>
        <button type="button" className="btn primary kt-turbo" disabled={mode !== 'race' || race.stars < 3 || race.boost > 0} onClick={boost}>🚀 Turbo</button>
        <button type="button" className="btn" aria-label="Girar a la derecha" {...hold('right')}>▶</button>
      </div>
      <button type="button" className="btn small" disabled={mode !== 'race'} onClick={() => setMode('pause')}>Pausa</button>
      <Coach note={note} />
    </div>
  );
}
