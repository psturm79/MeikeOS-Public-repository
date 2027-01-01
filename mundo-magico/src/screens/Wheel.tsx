import { useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Pipo } from '../art/Pipo.tsx';
import { useStore } from '../components/store.tsx';
import { useLater } from '../components/ui.tsx';
import { say, sfx, unlockAudio } from '../lib/audio.ts';
import { PRIZES, spinsAvailable, type Prize } from '../lib/rewards.ts';

const SEGMENT_COLORS = ['#ff8ec8', '#ffe27a', '#8de8d7', '#a9a0ff', '#ffb36b', '#ff9fca', '#8bd5ff', '#d9a5ff'];

export const PrizeArt = ({ prize, size }: { prize: Prize; size: number }) => (
  <span style={prize.hue ? { filter: `hue-rotate(${prize.hue}deg)` } : undefined}><Art id={prize.art} size={size} /></span>
);

export function Wheel() {
  const { progress, prizes, spin, background, useBackground } = useStore();
  const [turn, setTurn] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [won, setWon] = useState<Prize | null>(null);
  const [targetPrizeId, setTargetPrizeId] = useState<string | null>(null);
  const [hapticsAvailable, setHapticsAvailable] = useState(false);
  const later = useLater();
  const left = spinsAvailable(progress, prizes);
  const full = prizes.length >= PRIZES.length;
  const step = 360 / PRIZES.length;
  const wheelBackground = `conic-gradient(from ${-step / 2}deg, ${PRIZES.map((_, i) => `${SEGMENT_COLORS[i % SEGMENT_COLORS.length]} ${i * step}deg ${(i + 1) * step}deg`).join(', ')})`;

  const go = (animate: boolean) => {
    if (spinning) return;
    unlockAudio();
    setHapticsAvailable(typeof navigator.vibrate === 'function');
    sfx('spin');
    const id = spin();
    const prizeIndex = PRIZES.findIndex((x) => x.id === id);
    const prize = PRIZES[prizeIndex];
    if (!prize) return;
    const still = !animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setWon(null);
    setTargetPrizeId(prize.id);
    const show = () => {
      if (typeof navigator.vibrate === 'function') {
        navigator.vibrate(0);
        navigator.vibrate([45, 55, 85]);
      }
      setSpinning(false);
      setWon(prize);
      sfx('win');
      say(`¡Bieeen! ¡Bravo! ¡Todos celebramos contigo! Has ganado ${prize.name}.`);
    };
    if (still) { show(); return; }

    setSpinning(true);
    if (typeof navigator.vibrate === 'function') {
      // A sequence of short pulses follows the 2.6-second spin on supported devices.
      navigator.vibrate([15, 180, 15, 180, 15, 180, 15, 180, 15, 180, 15, 180, 15, 180, 15, 180, 15, 180, 15, 180, 15, 180, 15, 180, 15]);
    }
    setTurn((current) => {
      const currentAngle = ((current % 360) + 360) % 360;
      const targetAngle = ((360 - prizeIndex * step) % 360 + 360) % 360;
      const correction = (targetAngle - currentAngle + 360) % 360;
      return current + 5 * 360 + correction;
    });
    later(show, 2700);
  };

  return (
    <main className="game">
      <div className="game-head"><a className="btn small" href="#/">← Juegos</a></div>
      <h1>Ruleta mágica</h1>
      <p className="goal">Cada nivel que completas por primera vez te regala una tirada. Solo hay premios de tu colección: nada se compra.</p>
      <div className="stack">
        <div className={spinning ? 'wheel-box spinning' : 'wheel-box'} data-testid="wheel-box">
          <span className="pointer" aria-hidden="true">▼</span>
          <div
            className="wheel"
            data-testid="prize-wheel"
            data-target-prize={targetPrizeId ?? ''}
            style={{ transform: `rotate(${turn}deg)`, background: wheelBackground }}
            role="img"
            aria-label={`Ruleta mágica con ${PRIZES.length} segmentos de premios`}
          >
            {PRIZES.map((prize, index) => {
              const angle = (index * step * Math.PI) / 180;
              const selected = prize.id === targetPrizeId;
              return (
                <span
                  className="wheel-animal"
                  data-testid="wheel-prize"
                  data-prize-id={prize.id}
                  data-selected={selected ? 'true' : 'false'}
                  key={prize.id}
                  style={{
                    left: `${50 + 39 * Math.sin(angle)}%`,
                    top: `${50 - 39 * Math.cos(angle)}%`,
                    transform: 'translate(-50%, -50%) scale(.42)',
                  }}
                  aria-hidden="true"
                >
                  <PrizeArt prize={prize} size={42} />
                </span>
              );
            })}
            <span className="wheel-hub" aria-hidden="true"><Art id="estrella" size={38} /></span>
          </div>
          <Pipo size={96} mood={spinning ? 'think' : won ? 'cheer' : 'happy'} />
        </div>
        <p className="hint-line" data-testid="spins">Tiradas disponibles: {left}</p>
        <p className="sr-only" role="status" data-testid="haptics-status">{hapticsAvailable ? 'Vibración disponible en este dispositivo.' : 'En iPhone, la ruleta utiliza sonido y animación porque Safari no permite activar la vibración física desde una página web.'}</p>
        <button type="button" className="btn primary big-btn" disabled={!left || spinning || full} onPointerDown={unlockAudio} onClick={() => go(true)}>Girar la ruleta</button>
        <button type="button" className="btn small" disabled={!left || spinning || full} onClick={() => go(false)}>Abrir premio sin animación</button>
        <div role="status" className="prize-result">
          {won ? <div className="card flash" data-testid="won" data-prize-id={won.id}><PrizeArt prize={won} size={110} /><strong>¡{won.name}!</strong></div>
            : !left && !spinning ? <p>Completa un nivel nuevo para ganar otra tirada.</p> : null}
        </div>
        <h2>Mi colección ({prizes.length} de {PRIZES.length})</h2>
        <ul className="collection" data-testid="collection">
          {PRIZES.map((p) => {
            const mine = prizes.includes(p.id);
            return (
              <li key={p.id} className={mine ? 'mine' : 'missing'}>
                {mine ? <PrizeArt prize={p} size={52} /> : <span className="unknown" aria-hidden="true">?</span>}
                <small>{mine ? p.name : 'Por descubrir'}</small>
                {mine && p.kind === 'fondo' && (
                  <button type="button" className="btn small" aria-pressed={background === p.id} onClick={() => useBackground(background === p.id ? '' : p.id)}>{background === p.id ? 'Quitar' : 'Usar'}</button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
