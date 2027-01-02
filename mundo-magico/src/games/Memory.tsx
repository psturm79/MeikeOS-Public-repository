import { useEffect, useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { WORDS, word } from '../data/words.ts';
import { say, sfx } from '../lib/audio.ts';
import { flip, newMemory, sample, settle, starsFor } from '../lib/logic.ts';

export function Memory({ level, onDone }: GameProps) {
  const pairs = [6, 8, 10, 12][level - 1]!;
  const [seconds, setSeconds] = useState(0);
  const [state, setState] = useState(() => newMemory(sample(WORDS.filter((w) => w.cat !== 'acciones' && w.cat !== 'colores'), pairs).map((w) => w.id)));
  const [note, tell] = useNote('Une cada dibujo con su palabra.');

  useEffect(() => {
    if (state.open.length < 2) return;
    const [a, b] = state.open.map((i) => state.cards[i]!);
    const match = a!.pair === b!.pair;
    tell(match ? `¡Pareja! ${word(a!.pair).say}.` : 'Todavía no son pareja. Recuerda dónde están.', match ? 'good' : 'try');
    if (match) say(word(a!.pair).say);
    const t = window.setTimeout(() => setState(settle), match ? 600 : 1300);
    return () => clearTimeout(t);
  }, [state.open, state.cards, tell]);

  const won = state.matched.length === pairs;
  const started = state.open.length > 0 || state.matched.length > 0 || state.misses > 0;
  useEffect(() => {
    if (!started || won) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [started, won]);

  return (
    <div className="stack">
      <p className="hint-line">Parejas encontradas: {state.matched.length} de {pairs} · {pairs * 2} tarjetas</p>
      <p className="hint-line" data-testid="memory-stats">👆 {state.matched.length + state.misses} {state.matched.length + state.misses === 1 ? 'intento' : 'intentos'} · ⏱ {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</p>
      <div className={`memory level-${level}`}>
        {state.cards.map((card, i) => {
          const done = state.matched.includes(card.pair);
          const shown = done || state.open.includes(i);
          return (
            <button
              type="button" key={card.key} className={`mcard ${shown ? 'shown' : ''} ${done ? 'done' : ''}`}
              data-pair={card.pair} data-shown={shown}
              aria-label={shown ? `${card.kind === 'picture' ? 'Dibujo de ' : 'Palabra '}${card.pair}` : `Carta ${i + 1}, boca abajo`}
              onClick={() => { sfx('tap'); setState((s) => flip(s, i)); }}
            >
              {!shown ? <Art id="estrella" size={48} />
                : card.kind === 'picture' ? <Art id={card.pair} />
                  : <span className="mword">{card.pair}</span>}
            </button>
          );
        })}
      </div>
      <Coach note={note} />
      {won && <p className="memory-win" role="status">🎉 ¡Encontraste las {pairs} parejas!</p>}
      {won && <button type="button" className="btn primary" data-testid="next" onClick={() => onDone(starsFor(Math.max(0, state.misses - pairs), pairs))}>¡Recoger estrellas!</button>}
    </div>
  );
}
