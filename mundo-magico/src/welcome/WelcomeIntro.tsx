import { useEffect, useRef, useState } from 'react';
import { Art } from '../art/Art.tsx';
import { LivelyPipo } from '../art/LivelyPipo.tsx';
import { Moon } from '../art/Moon.tsx';
import { useStore } from '../components/store.tsx';
import { introFinishSfx, introMagicSfx, say, sfx, startAppAmbientMusic, unlockAudio } from '../lib/audio.ts';
import { useGaze } from '../lib/gaze.ts';
import { Banner, Biplane, Rocket } from './Biplane.tsx';
import { glide, INTRO_SECONDS, onPath, PLANE_SECONDS, ROCKET_FROM, ROCKET_SECONDS } from './flight.ts';
import { startFlightSound } from './flightSound.ts';
import './welcome.css';

const FRIENDS = ['jirafa', 'gato', 'koala', 'elefante', 'perro'];

export function WelcomeIntro({ onClose }: { onClose: () => void }) {
  const [started, setStarted] = useState(false);
  const { sound } = useStore();
  const root = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const banner = useRef<HTMLDivElement>(null);
  const rope = useRef<SVGLineElement>(null);
  const ship = useRef<HTMLDivElement>(null);
  const done = useRef(onClose);
  const quiet = useRef<() => void>(() => {});
  useEffect(() => { done.current = onClose; }, [onClose]);
  useEffect(() => () => quiet.current(), []);
  useGaze(root);

  const close = () => {
    quiet.current();
    try { introFinishSfx(); } catch { /* audio never blocks the way in */ }
    onClose();
  };

  const begin = () => {
    setStarted(true);
    try {
      unlockAudio();
      introMagicSfx();
      if (sound) { startAppAmbientMusic(); quiet.current = startFlightSound(); }
      say('¡Hola, Meike! ¡Feliz año! ¡Vamos a jugar!');
    } catch { /* the show goes on without sound */ }
  };

  useEffect(() => {
    if (!started) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0, first = 0;
    const place = (seconds: number) => {
      const box = sky.current, p = plane.current, b = banner.current, line = rope.current, r = ship.current;
      if (!box || !p || !b || !line || !r) return;
      const W = box.clientWidth, H = box.clientHeight;
      const t = Math.min(1, seconds / PLANE_SECONDS);
      const pw = p.offsetWidth, ph = p.offsetHeight, bw = b.offsetWidth, bh = b.offsetHeight;
      const here = (s: number) => { const q = onPath(s); return { x: q.x * W, y: q.y * H }; };
      const s = glide(t);
      const a = here(s - 0.004), c = here(s + 0.004);
      const angle = Math.max(-38, Math.min(38, (Math.atan2(c.y - a.y, c.x - a.x) * 180) / Math.PI));
      const at = here(s);
      const y = Math.max(ph / 2, Math.min(H - ph / 2, at.y));
      p.style.transform = `translate(${at.x - pw / 2}px, ${y - ph / 2}px) rotate(${angle}deg)`;
      // The banner rides the same path, one rope's length behind.
      const rad = (angle * Math.PI) / 180, gap = pw * 0.62 + bw * 0.5;
      const bx = at.x - Math.cos(rad) * gap;
      const by = Math.max(bh / 2, Math.min(H - bh / 2, y - Math.sin(rad) * gap + Math.sin(seconds * 5) * 3));
      b.style.transform = `translate(${bx - bw / 2}px, ${by - bh / 2}px) rotate(${angle * 0.4}deg)`;
      line.setAttribute('x1', String(at.x - Math.cos(rad) * pw * 0.36)); line.setAttribute('y1', String(y - Math.sin(rad) * pw * 0.36));
      line.setAttribute('x2', String(bx + bw * 0.46)); line.setAttribute('y2', String(by));
      const gone = seconds >= PLANE_SECONDS;
      p.style.opacity = b.style.opacity = line.style.opacity = gone ? '0' : '1';
      const u = (seconds - ROCKET_FROM) / ROCKET_SECONDS;
      const flying = u >= 0 && u <= 1;
      r.style.opacity = flying ? '1' : '0';
      if (flying) r.style.transform = `translate(${W * (0.86 - 0.5 * u) - r.offsetWidth / 2}px, ${H * (1.05 - 1.35 * u * u - 0.15 * u) - r.offsetHeight / 2}px) rotate(${-14 - 20 * u}deg)`;
    };
    // With reduced motion: one pretty, still picture of the plane over Pipo.
    if (still) { place(PLANE_SECONDS * 0.5); const t = window.setTimeout(() => done.current(), 6000); return () => window.clearTimeout(t); }
    const tick = (now: number) => {
      first ||= now;
      const seconds = (now - first) / 1000;
      place(seconds);
      if (seconds >= INTRO_SECONDS) { done.current(); return; }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [started]);

  return (
    <div ref={root} className={`welcome-intro wl ${started ? 'is-flying' : ''}`} role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="wl-stars" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 8) % 97}%`, top: `${(i * 53 + 7) % 93}%`, animationDelay: `${-i * 0.23}s` }}>✦</i>)}</div>
      <div className="wl-sky" ref={sky}>
        <Moon className="wl-moon" />
        <svg className="wl-rope" aria-hidden="true"><line ref={rope} stroke="#8a3f62" strokeWidth="2.5" style={{ opacity: 0 }} /></svg>
        <div ref={banner} className="wl-banner"><Banner /></div>
        <div ref={plane} className="wl-plane" data-gaze-target="1" data-testid="biplane"><Biplane /></div>
        <div ref={ship} className="wl-rocket" data-gaze-target="2" data-testid="rocket"><Rocket /></div>
      </div>
      <div className="wl-stage">
        <button type="button" className="wl-pipo" aria-label="Pipo saluda" onClick={() => { sfx('tap'); say('¡Hola, Pupi! ¡Vamos a jugar!'); }}><LivelyPipo size={300} /></button>
        <div className="wl-friends" aria-hidden="true">{FRIENDS.map((id) => <Art key={id} id={id} size={90} />)}</div>
      </div>
      <div className="wl-copy">
        <h1 id="welcome-title">¡Hola, guapa!</h1>
        <p>¡Vamos a aprender español!</p>
        <h2>¡Feliz Año 2027!</h2>
        {started
          ? <button type="button" className="btn primary welcome-start" onClick={close}>¡Vamos!</button>
          : <button type="button" className="btn primary welcome-start" onClick={begin}>🎵 ¡Comenzar la magia!</button>}
      </div>
    </div>
  );
}
