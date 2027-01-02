import { useEffect, useRef, useState } from 'react';
import { Pipo } from '../art/Pipo.tsx';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { say, sfx } from '../lib/audio.ts';
import { starsFor } from '../lib/logic.ts';
import './arcade.css';

const TRACKS = [
  { name:'Ciudad de colores', mood:'city', day:'☀️', sub:'Rascacielos, puentes y tráfico divertido', target:'L U Z', word:'LUZ' },
  { name:'Desierto turbo', mood:'desert', day:'🌅', sub:'Dunas gigantes, cactus y arena dorada', target:'S O L', word:'SOL' },
  { name:'Autopista arcoíris', mood:'highway', day:'🌤️', sub:'Túneles, puentes y adelantamientos', target:'R U T A', word:'RUTA' },
  { name:'Circuito neón nocturno', mood:'night', day:'🌙', sub:'Curvas luminosas y luces de neón', target:'N O C H E', word:'NOCHE' },
  { name:'Lluvia de meteoritos', mood:'meteor', day:'☄️', sub:'¡La carrera cósmica más emocionante!', target:'E S T R E L L A', word:'ESTRELLA' },
] as const;
const W = 360, H = 460;
const LANES = [90, 180, 270];
const CAR_Y = H - 78;
const LOOK = {
  city: ['#6fd3ff', '#4b4763', '🚧', '🏙️'], desert: ['#f4c46b', '#7a5a46', '🌵', '🏜️'], highway: ['#8be0a8', '#4d4a66', '🚚', '🌳'],
  night: ['#150d38', '#2b2350', '🚧', '🌃'], meteor: ['#0b0620', '#2a1748', '☄️', '✨'],
} as const;
interface Thing { lane: number; y: number; kind: 'rock' | 'star' | 'letter'; char: string; done: boolean }

export function MeteorRacing({ level, onDone }: GameProps) {
  const track = TRACKS[level - 1]!;
  const length = 1500 + level * 250;
  const [hud, setHud] = useState({ pct: 0, stars: 0, hits: 0, letters: 0, nitro: 100 });
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [note, tell] = useNote('¡Arranca! Esquiva los obstáculos, recoge estrellas y las letras en orden.');
  const canvas = useRef<HTMLCanvasElement>(null);
  const race = useRef({ lane: 1, x: LANES[1]!, dist: 0, boost: 0, nitro: 100, stun: 0, stars: 0, hits: 0, letters: 0, things: [] as Thing[], gap: 0, wave: 0 });

  const steer = (to: number) => { race.current.lane = Math.max(0, Math.min(2, to)); };
  const nitro = () => {
    const r = race.current;
    if (!started || finished || r.nitro < 50) return;
    r.nitro -= 50;
    r.boost = 90;
    sfx('firework');
  };

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const [sky, road, rock, side] = LOOK[track.mood];
    let frame = 0, last = 0, t = 0;

    const text = (value: string, x: number, y: number, size: number) => {
      ctx.font = `900 ${size}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(value, x, y);
    };

    const paint = () => {
      const r = race.current;
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = road; ctx.fillRect(45, 0, W - 90, H);
      const scroll = (r.dist * 5) % 80;
      for (let y = -80; y < H; y += 80) {
        ctx.fillStyle = '#fff'; ctx.fillRect(132, y + scroll, 5, 40); ctx.fillRect(223, y + scroll, 5, 40);
        ctx.fillStyle = (Math.floor(y / 80) % 2 ? '#ff4fa3' : '#ffd54a'); ctx.fillRect(40, y + scroll, 8, 40); ctx.fillRect(W - 48, y + scroll, 8, 40);
        ctx.fillStyle = '#000'; text(side, 20, y + scroll + 20, 26); text(side, W - 20, y + scroll + 60, 26);
      }
      for (const o of r.things) {
        if (o.done) continue;
        const x = LANES[o.lane]!;
        if (o.kind === 'rock') { ctx.fillStyle = '#000'; text(rock, x, o.y, 44); }
        else if (o.kind === 'star') { ctx.fillStyle = '#000'; text('⭐', x, o.y, 34); }
        else {
          ctx.shadowColor = '#fff'; ctx.shadowBlur = 18; ctx.fillStyle = '#ff4fa3';
          ctx.beginPath(); ctx.arc(x, o.y, 22, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
          ctx.fillStyle = '#fff'; text(o.char, x, o.y + 1, 26);
        }
      }
      const x = r.x + (r.stun > 0 ? Math.sin(t) * 7 : 0);
      if (r.boost > 0) {
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3;
        for (let i = 0; i < 12; i++) { const sx = (i * 83 + t * 7) % W, sy = (i * 131 + t * 29) % H; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + 46); ctx.stroke(); }
        ctx.fillStyle = '#ffb13b';
        ctx.beginPath(); ctx.moveTo(x - 14, CAR_Y + 34); ctx.lineTo(x, CAR_Y + 78 + Math.random() * 14); ctx.lineTo(x + 14, CAR_Y + 34); ctx.fill();
      }
      ctx.fillStyle = '#1d1233';
      for (const [dx, dy] of [[-30, -22], [22, -22], [-30, 14], [22, 14]] as const) { ctx.beginPath(); ctx.roundRect(x + dx, CAR_Y + dy, 10, 24, 4); ctx.fill(); }
      ctx.fillStyle = '#ff3f9d'; ctx.beginPath(); ctx.roundRect(x - 23, CAR_Y - 34, 46, 70, 18); ctx.fill();
      ctx.fillStyle = '#bff3ff'; ctx.beginPath(); ctx.roundRect(x - 15, CAR_Y - 18, 30, 18, 8); ctx.fill();
      ctx.fillStyle = '#fff'; text('PIPO', x, CAR_Y + 18, 13);
    };

    const step = () => {
      const r = race.current;
      t++;
      const speed = (r.stun > 0 ? 0.6 : 1) * (1.25 + level * 0.12) * (r.boost > 0 ? 2.2 : 1);
      r.dist += speed;
      r.boost = Math.max(0, r.boost - 1);
      r.stun = Math.max(0, r.stun - 1);
      r.nitro = Math.min(100, r.nitro + 0.22);
      r.x += (LANES[r.lane]! - r.x) * 0.25;
      r.gap -= speed;
      if (r.gap <= 0 && r.dist < length - 220) {
        r.gap = 105 - level * 6;
        const w = r.wave++;
        const lane = (w * 7 + level + Math.floor(w / 3)) % 3;
        const want = track.word[r.letters];
        if (w % 3 === 1 && want) r.things.push({ lane: (lane + 1) % 3, y: -30, kind: 'letter', char: want, done: false });
        else r.things.push({ lane, y: -30, kind: 'rock', char: '', done: false }, { lane: (lane + 2) % 3, y: -80, kind: 'star', char: '', done: false });
      }
      for (const o of r.things) {
        o.y += speed * 4;
        if (o.done || o.lane !== r.lane || Math.abs(o.y - CAR_Y) > 34) continue;
        o.done = true;
        if (o.kind === 'star') { r.stars++; sfx('coin'); }
        else if (o.kind === 'letter') {
          if (o.char !== track.word[r.letters]) continue;
          r.letters++; sfx('coin'); say(o.char.toLowerCase());
          if (r.letters === track.word.length) { r.nitro = 100; say(track.word.toLowerCase()); tell(`¡Palabra ${track.word} completa! Nitro lleno.`, 'good'); }
        } else if (r.boost === 0) { r.hits++; r.stun = 40; sfx('bump'); }
      }
      r.things = r.things.filter((o) => o.y < H + 40);
    };

    const loop = (now: number) => {
      const r = race.current;
      // Fixed steps keep the same speed on 60 Hz and 120 Hz screens.
      let n = last ? Math.min(6, Math.round((now - last) / 16.7)) : 0;
      if (n > 0 || !last) last = now;
      while (n-- > 0 && r.dist < length) step();
      paint();
      setHud({ pct: Math.min(100, Math.floor((r.dist / length) * 100)), stars: r.stars, hits: r.hits, letters: r.letters, nitro: Math.floor(r.nitro) });
      if (r.dist >= length) { setFinished(true); sfx('win'); say('¡Meta alcanzada! ¡Eres una piloto increíble!'); return; }
      frame = requestAnimationFrame(loop);
    };
    if (started) frame = requestAnimationFrame(loop);
    else paint();
    return () => cancelAnimationFrame(frame);
  }, [started, track, level, length, tell]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') { e.preventDefault(); steer(race.current.lane - 1); }
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') { e.preventDefault(); steer(race.current.lane + 1); }
      if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); nitro(); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  return <div className="stack meteor-racing">
    <div className="race-hud"><div><span className="race-chip">{track.day} PISTA {level}/5</span><h2>{track.name}</h2><p>{track.sub}</p></div><strong>{hud.pct}%<small>META</small></strong></div>
    <div className="race-progress"><span style={{ width: `${hud.pct}%` }} /></div>
    <div className="race-score"><span>⭐ {hud.stars}</span><span aria-label={`Palabra ${track.word}`}>🔤 {[...track.word].map((c, i) => i < hud.letters ? c : '·').join(' ')}</span><span>💥 {hud.hits}</span></div>
    {!finished ? <>
      <canvas ref={canvas} width={W} height={H} className="arcade-canvas" role="img" aria-label={`${track.name}: toca un carril para moverte`}
        onPointerDown={(e) => { const box = e.currentTarget.getBoundingClientRect(); steer(Math.floor(((e.clientX - box.left) / box.width) * 3)); }} />
      {!started
        ? <button type="button" className="btn primary big-btn" onClick={() => { setStarted(true); sfx('jump'); }}>🏁 ¡Arrancar motor!</button>
        : <div className="arcade-pads"><button type="button" className="btn" aria-label="Carril izquierdo" onPointerDown={() => steer(race.current.lane - 1)}>◀</button><button type="button" className="btn primary" disabled={hud.nitro < 50} onClick={nitro}>⚡ Nitro {hud.nitro}%</button><button type="button" className="btn" aria-label="Carril derecho" onPointerDown={() => steer(race.current.lane + 1)}>▶</button></div>}
    </> : <section className="race-finish"><Pipo size={112} mood="cheer" /><h2>¡META! 🏆</h2><p>¡Has completado {track.name} y reunido {hud.stars} estrellas!</p><button type="button" className="btn primary big-btn" onClick={() => onDone(starsFor(hud.hits, 6))}>¡Recibir mi trofeo!</button></section>}
    <Coach note={note} />
  </div>;
}
