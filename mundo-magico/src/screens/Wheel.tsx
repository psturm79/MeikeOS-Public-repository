import { useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Pipo } from '../art/Pipo.tsx';
import { useStore } from '../components/store.tsx';
import { useLater } from '../components/ui.tsx';
import { say, sfx, unlockAudio } from '../lib/audio.ts';
import { PRIZES, spinsAvailable, type Prize } from '../lib/rewards.ts';

export const PrizeArt = ({ prize, size }: { prize: Prize; size: number }) => (
  <span style={prize.hue ? { filter: `hue-rotate(${prize.hue}deg)` } : undefined}><Art id={prize.art} size={size} /></span>
);

export function Wheel() {
  const { progress, prizes, spin, background, useBackground } = useStore();
  const [turn, setTurn] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [won, setWon] = useState<Prize | null>(null);
  const later = useLater();
  const wheelAnimals = ['gato', 'perro', 'zorro', 'conejo', 'oso', 'jirafa', 'tortuga', 'delfín'];
  const left = spinsAvailable(progress, prizes);
  const full = prizes.length >= PRIZES.length;

  const go = (animate: boolean) => {
    if (spinning) return;
    // iOS Safari only permits Web Audio after a direct user gesture.
    unlockAudio();
    sfx('spin');
    const id = spin();
    const prize = PRIZES.find((x) => x.id === id);
    if (!prize) return;
    const still = !animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = () => {
      setSpinning(false);
      setWon(prize);
      sfx('win');
      say(`¡Bieeen! ¡Bravo! ¡Todos celebramos contigo! Has ganado ${prize.name}.`);
    };
    setWon(null);
    if (still) { show(); return; }
    setSpinning(true);
    setTurn((t) => t + 1440 + Math.floor(Math.random() * 360));
    later(show, 2600);
  };

  return (
    <main className="game">
      <div className="game-head"><a className="btn small" href="#/">← Juegos</a></div>
      <h1>Ruleta mágica</h1>
      <p className="goal">Cada nivel que completas por primera vez te regala una tirada. Solo hay premios de tu colección: nada se compra.</p>
      <div className="stack">
        <div className="wheel-box">
          <span className="pointer" aria-hidden="true">▼</span>
          <div className="wheel" style={{ transform: `rotate(${turn}deg)` }} role="img" aria-label="Ruleta mágica con dibujos de ocho animalitos">
            {wheelAnimals.map((animal, index) => {
              const angle = (index * Math.PI) / 4;
              return (
                <span
                  className="wheel-animal"
                  data-testid="wheel-animal"
                  key={animal}
                  style={{ left: `${50 + 34 * Math.sin(angle)}%`, top: `${50 - 34 * Math.cos(angle)}%` }}
                  aria-hidden="true"
                >
                  <Art id={animal} size={42} />
                </span>
              );
            })}
            <span className="wheel-hub" aria-hidden="true"><Art id="estrella" size={38} /></span>
          </div>
          <Pipo size={96} mood={spinning ? 'think' : won ? 'cheer' : 'happy'} />
        </div>
        <p className="hint-line" data-testid="spins">Tiradas disponibles: {left}</p>
        <button type="button" className="btn primary big-btn" disabled={!left || spinning || full} onPointerDown={unlockAudio} onClick={() => go(true)}>Girar la ruleta</button>
        <button type="button" className="btn small" disabled={!left || spinning || full} onClick={() => go(false)}>Abrir premio sin animación</button>
        <div role="status" className="prize-result">
          {won ? <div className="card flash" data-testid="won"><PrizeArt prize={won} size={110} /><strong>¡{won.name}!</strong></div>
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
