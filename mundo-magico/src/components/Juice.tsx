import { useEffect, useRef, useState } from 'react';
import './juice.css';

const PRAISE = ['¡Genial!', '¡Muy bien!', '¡Bravo!', '¡Súper!', '¡Increíble!', '¡Fantástico!'];
const COLORS = ['#ff4fa3', '#ffd54a', '#55d7c8', '#9a6bff', '#5cc8ff', '#ff9f45'];
interface Bit { x: number; y: number; vx: number; vy: number; spin: number; size: number; color: string; life: number; star: boolean }

/**
 * One celebration layer for every game. It listens to the sound cues the games
 * already send: a right answer throws stars from the finger, several in a row
 * make a combo, a miss gives a tiny wobble and a victory rains confetti.
 */
export function Juice() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shout, setShout] = useState<{ id: number; text: string; combo: number } | null>(null);

  useEffect(() => {
    const el = canvas.current;
    const paint = el?.getContext('2d');
    if (!el || !paint) return;
    let bits: Bit[] = [];
    let frame = 0, combo = 0, shouts = 0, lastGood = 0, hide = 0;
    const finger = { x: innerWidth / 2, y: innerHeight / 2 };
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const point = (e: PointerEvent) => { finger.x = e.clientX; finger.y = e.clientY; };

    const tick = () => {
      paint.clearRect(0, 0, el.width, el.height);
      bits = bits.filter((b) => b.life > 0 && b.y < el.height + 30);
      for (const b of bits) {
        b.x += b.vx; b.y += b.vy; b.vy += 0.22; b.vx *= 0.99; b.life -= 1;
        paint.save();
        paint.globalAlpha = Math.min(1, b.life / 25);
        paint.translate(b.x, b.y);
        paint.rotate(b.life * b.spin);
        paint.fillStyle = b.color;
        if (b.star) {
          paint.beginPath();
          for (let i = 0; i < 10; i++) {
            const r = i % 2 ? b.size * 0.45 : b.size;
            paint.lineTo(Math.cos((i * Math.PI) / 5) * r, Math.sin((i * Math.PI) / 5) * r);
          }
          paint.fill();
        } else paint.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
        paint.restore();
      }
      frame = bits.length ? requestAnimationFrame(tick) : 0;
    };
    const add = (count: number, make: () => Omit<Bit, 'color' | 'spin'>) => {
      if (el.width !== innerWidth || el.height !== innerHeight) { el.width = innerWidth; el.height = innerHeight; }
      for (let i = 0; i < count; i++) bits.push({ ...make(), color: COLORS[(i + combo) % COLORS.length]!, spin: (Math.random() - 0.5) * 0.3 });
      bits = bits.slice(-420);
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const cue = (e: Event) => {
      const name = (e as CustomEvent<string>).detail;
      if (calm.matches) return;
      if (name === 'good' || name === 'coin') {
        // A game often sends "coin" and "good" for the same answer: count it once.
        const now = performance.now();
        if (now - lastGood < 250) return;
        combo = now - lastGood < 9000 ? combo + 1 : 1;
        lastGood = now;
        add(14 + Math.min(combo, 6) * 4, () => {
          const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5;
          return { x: finger.x, y: finger.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, size: 5 + Math.random() * 7, life: 55, star: true };
        });
        setShout({ id: ++shouts, text: PRAISE[(shouts - 1) % PRAISE.length]!, combo });
        clearTimeout(hide);
        hide = window.setTimeout(() => setShout(null), 1100);
      } else if (name === 'bump' || name === 'soft') {
        combo = 0;
        document.querySelector('main')?.animate(
          [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }],
          { duration: 240 },
        );
      } else if (name === 'win') {
        add(220, () => ({ x: Math.random() * innerWidth, y: -Math.random() * innerHeight * 0.6, vx: (Math.random() - 0.5) * 3, vy: Math.random() * 3, size: 7 + Math.random() * 9, life: 190, star: Math.random() < 0.35 }));
      }
    };

    window.addEventListener('juice', cue);
    window.addEventListener('pointerdown', point, true);
    return () => {
      window.removeEventListener('juice', cue);
      window.removeEventListener('pointerdown', point, true);
      cancelAnimationFrame(frame);
      clearTimeout(hide);
    };
  }, []);

  return (
    <div className="juice" aria-hidden="true">
      <canvas ref={canvas} />
      {shout && <p key={shout.id}><strong>{shout.text}</strong>{shout.combo > 1 && <span>¡{shout.combo} seguidas! 🔥</span>}</p>}
    </div>
  );
}
