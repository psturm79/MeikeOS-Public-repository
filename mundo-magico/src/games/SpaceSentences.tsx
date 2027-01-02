import { useCallback, useEffect, useRef, useState } from 'react';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { say, sfx } from '../lib/audio.ts';
import { starsFor } from '../lib/logic.ts';
import { Fireworks } from './effects.tsx';
import './arcade.css';

export const SENTENCES = [
  [['PIPO', 'JUEGA', 'FELIZ'], ['EL', 'GATO', 'DUERME'], ['LA', 'LUNA', 'BRILLA']],
  [['MEIKE', 'LEE', 'UN', 'CUENTO'], ['LOS', 'PÁJAROS', 'VUELAN', 'ALTO'], ['MI', 'AMIGA', 'COME', 'FRUTA']],
  [['EL', 'PEQUEÑO', 'DRAGÓN', 'VUELA'], ['LAS', 'ESTRELLAS', 'ILUMINAN', 'EL', 'CIELO'], ['PIPO', 'Y', 'MEIKE', 'EXPLORAN', 'EL', 'ESPACIO']],
] as const;

const W = 360, H = 440;
interface Alien { word: string; id: number; x: number; y: number; dead: boolean; flash: number }
interface Bolt { x: number; y: number; target: number | null }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; color: string }

/** Places the words in mixed order, two per row, so the sentence must be read. */
const fleet = (words: readonly string[]): Alien[] => words
  .map((word, id) => ({ word, id }))
  .sort((a, b) => ((a.id * 5 + 3) % 7) - ((b.id * 5 + 3) % 7))
  .map((a, i) => ({ ...a, x: i % 2 ? 265 : 95, y: 74 + Math.floor(i / 2) * 66, dead: false, flash: 0 }));

export function SpaceSentences({ level, onDone }: GameProps) {
  const rounds = SENTENCES[level - 1]! as readonly (readonly string[])[];
  const [round, setRound] = useState(0);
  const [hits, setHits] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const [note, tell] = useNote('¡Toca la pantalla para disparar! Acierta las palabras en orden.');
  const sentence = rounds[round]!;
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef({ aliens: fleet(rounds[0]!), bolts: [] as Bolt[], sparks: [] as Spark[], ship: W / 2, aim: W / 2, hits: 0, round: 0, misses: 0, sway: 0, over: false, cooldown: 0, later: 0 });

  const finish = useCallback(() => onDone(starsFor(game.current.misses, rounds.length + 2)), [onDone, rounds.length]);

  const fire = (x: number, target: number | null = null) => {
    const g = game.current;
    if (g.over || g.later || g.cooldown > 0) return;
    g.aim = Math.max(28, Math.min(W - 28, x));
    if (target !== null) g.ship = g.aim;
    g.bolts.push({ x: g.aim, y: H - 56, target });
    g.cooldown = 14;
    sfx('laser');
  };

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0, t = 0, timer = 0;

    const explode = (x: number, y: number) => {
      for (let i = 0; i < 34; i++) {
        const a = (i / 34) * Math.PI * 2, v = 1.5 + (i % 5);
        game.current.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 36, color: ['#fff', '#ffd54a', '#ff6fb8', '#6ff0ff'][i % 4]! });
      }
    };

    const strike = (alien: Alien) => {
      const g = game.current;
      const words = rounds[g.round]!;
      // Two tiles may carry the same word (EL … EL): either one counts.
      if (alien.word !== words[g.hits]) {
        g.misses++;
        alien.flash = 24;
        sfx('bump');
        tell(`¡Escudo! Todavía no. Busca la palabra número ${g.hits + 1}.`, 'try');
        return;
      }
      alien.dead = true;
      g.hits++;
      setHits(g.hits);
      explode(alien.x + g.sway, alien.y);
      sfx('explosion');
      sfx('coin');
      say(alien.word.toLowerCase());
      tell(`¡Boom! «${alien.word.toLowerCase()}» ocupa su lugar.`, 'good');
      if (g.hits < words.length) return;
      say(`¡${words.join(' ').toLowerCase()}!`);
      if (g.round + 1 === rounds.length) {
        g.over = true;
        setCelebrate(true);
        sfx('firework');
        sfx('win');
      } else {
        g.later = 1;
        timer = window.setTimeout(() => {
          g.round++; g.hits = 0; g.later = 0; g.bolts = [];
          g.aliens = fleet(rounds[g.round]!);
          setRound(g.round); setHits(0);
          tell('¡Sector despejado! Llega una nueva flota.', 'good');
        }, 1200);
      }
    };

    const draw = () => {
      const g = game.current;
      t++;
      g.sway = calm ? 0 : Math.sin(t / (70 - level * 12)) * (14 + level * 9);
      g.cooldown = Math.max(0, g.cooldown - 1);
      g.ship += (g.aim - g.ship) * 0.3;

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#12082e'); sky.addColorStop(1, '#4a1a7a');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) {
        const speed = 0.2 + (i % 3) * 0.35;
        ctx.fillStyle = `rgba(255,255,255,${0.35 + (i % 3) * 0.25})`;
        ctx.fillRect((i * 97) % W, (i * 61 + (calm ? 0 : t * speed)) % H, 1 + (i % 3), 1 + (i % 3));
      }

      for (const a of g.aliens) {
        if (a.dead) continue;
        const x = a.x + g.sway, y = a.y + (calm ? 0 : Math.sin(t / 18 + a.id) * 5);
        a.flash = Math.max(0, a.flash - 1);
        const hull = ctx.createLinearGradient(x, y - 26, x, y + 26);
        hull.addColorStop(0, a.flash ? '#ff9a9a' : '#8dfbe4'); hull.addColorStop(1, a.flash ? '#b3204a' : '#3f5fd0');
        ctx.shadowColor = a.flash ? '#ff3b6b' : '#5ff5ff'; ctx.shadowBlur = 16;
        ctx.fillStyle = hull;
        ctx.beginPath(); ctx.roundRect(x - 62, y - 22, 124, 46, 20); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y - 22, 17, Math.PI, 0); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#1b0b3c';
        ctx.beginPath(); ctx.arc(x - 6, y - 28, 3, 0, 7); ctx.arc(x + 6, y - 28, 3, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 ${a.word.length > 8 ? 15 : 19}px system-ui, sans-serif`;
        ctx.fillText(a.word, x, y + 3);
      }

      for (const b of g.bolts) {
        const locked = b.target === null ? undefined : g.aliens.find((a) => a.id === b.target && !a.dead);
        if (locked) b.x += (locked.x + g.sway - b.x) * 0.35;
        b.y -= 11;
        ctx.shadowColor = '#ff6fb8'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.roundRect(b.x - 3, b.y - 12, 6, 24, 3); ctx.fill(); ctx.shadowBlur = 0;
        const hit = locked
          ? (b.y <= locked.y + 20 ? locked : undefined)
          : g.aliens.find((a) => !a.dead && Math.abs(a.x + g.sway - b.x) < 62 && Math.abs(a.y - b.y) < 22);
        if (hit) { b.y = -99; strike(hit); }
      }
      g.bolts = g.bolts.filter((b) => b.y > -20);

      g.sparks = g.sparks.filter((k) => k.life > 0);
      for (const k of g.sparks) {
        k.x += k.vx; k.y += k.vy; k.life--;
        ctx.globalAlpha = Math.min(1, k.life / 20); ctx.fillStyle = k.color;
        ctx.fillRect(k.x - 3, k.y - 3, 6, 6);
      }
      ctx.globalAlpha = 1;

      const s = g.ship, y = H - 36;
      ctx.fillStyle = `rgba(255,190,70,${0.6 + Math.random() * 0.4})`;
      ctx.beginPath(); ctx.moveTo(s - 9, y + 14); ctx.lineTo(s, y + 28 + Math.random() * 8); ctx.lineTo(s + 9, y + 14); ctx.fill();
      ctx.fillStyle = '#ff5cae';
      ctx.beginPath(); ctx.moveTo(s, y - 28); ctx.quadraticCurveTo(s + 16, y - 8, s + 13, y + 16); ctx.lineTo(s - 13, y + 16); ctx.quadraticCurveTo(s - 16, y - 8, s, y - 28); ctx.fill();
      ctx.fillStyle = '#c52a7c';
      ctx.beginPath(); ctx.moveTo(s - 13, y); ctx.lineTo(s - 27, y + 18); ctx.lineTo(s - 12, y + 14); ctx.moveTo(s + 13, y); ctx.lineTo(s + 27, y + 18); ctx.lineTo(s + 12, y + 14); ctx.fill();
      ctx.fillStyle = '#bff6ff'; ctx.beginPath(); ctx.arc(s, y - 6, 7, 0, 7); ctx.fill();

      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    const key = (e: KeyboardEvent) => {
      const g = game.current;
      if (e.key === 'ArrowLeft') { e.preventDefault(); g.aim = Math.max(28, g.aim - 30); }
      if (e.key === 'ArrowRight') { e.preventDefault(); g.aim = Math.min(W - 28, g.aim + 30); }
      if (e.key === ' ') { e.preventDefault(); fire(g.aim); }
    };
    window.addEventListener('keydown', key);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); game.current.later = 0; window.removeEventListener('keydown', key); };
  }, []);

  const across = (clientX: number) => {
    const box = canvas.current!.getBoundingClientRect();
    return ((clientX - box.left) / box.width) * W;
  };

  return <div className="stack space-game">
    <div className="arcade-hud"><span>🚀 SPACE INVADERS · SECTOR {round + 1}/{rounds.length}</span><strong>{hits}/{sentence.length}</strong></div>
    <div className="sentence-screen" aria-label="Oración en construcción">{sentence.map((w, i) => <span key={i} className={i < hits ? 'sentence-word filled' : 'sentence-word'}>{i < hits ? w : '▱▱▱'}</span>)}</div>
    <canvas ref={canvas} width={W} height={H} className="arcade-canvas" role="img" aria-label="Batalla espacial: toca para mover la nave y disparar"
      onPointerDown={(e) => { const x = across(e.clientX); game.current.ship = x; fire(x); }}
      onPointerMove={(e) => { if (e.buttons) game.current.aim = across(e.clientX); }} />
    <p className="hint-line">Siguiente palabra: <strong>{sentence[hits] ?? '¡Completa!'}</strong> · Toca debajo del invasor.</p>
    <div className="space-controls">{sentence.map((word, i) => <button type="button" key={`${round}-${i}`} className="btn small" data-word={word} disabled={i < hits || celebrate} onClick={() => { const a = game.current.aliens.find((x) => x.id === i && !x.dead); if (a) fire(a.x + game.current.sway, a.id); }}>{i < hits ? '✓' : word}</button>)}</div>
    <Coach note={note} />
    {celebrate && <Fireworks onComplete={finish} />}
  </div>;
}
