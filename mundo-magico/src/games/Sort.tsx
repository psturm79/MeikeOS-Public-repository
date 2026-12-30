import { useEffect, useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { WORDS, type Category } from '../data/words.ts';
import { say } from '../lib/audio.ts';
import { sample, shuffle, starsFor } from '../lib/logic.ts';

const SORTABLE: Category[] = ['animales', 'comida', 'colores', 'casa', 'naturaleza', 'escuela', 'acciones'];
const ICON: Record<string, string> = { animales: 'gato', comida: 'manzana', colores: 'paleta', casa: 'casa', naturaleza: 'árbol', escuela: 'mochila', acciones: 'correr' };

export function Sort({ level, onDone }: GameProps) {
  const [{ cats, items }] = useState(() => {
    const chosen = sample(SORTABLE, level + 1);
    // Category icons are excluded so a basket never gives the answer away.
    const picked = chosen.flatMap((c) => sample(WORDS.filter((w) => w.cat === c && w.id !== ICON[c]), [3, 3, 3][level - 1]!));
    return { cats: chosen, items: shuffle(picked) };
  });
  const [at, setAt] = useState(0);
  const [misses, setMisses] = useState(0);
  const [timed, setTimed] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [note, tell] = useNote('¿A qué cesta va cada dibujo?');
  const item = items[at];

  useEffect(() => {
    if (!timed || !item) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [timed, item]);

  return (
    <div className="stack">
      <div className="row">
        <button type="button" className={`btn small ${!timed ? 'on' : ''}`} aria-pressed={!timed} onClick={() => setTimed(false)}>Sin prisa</button>
        <button type="button" className={`btn small ${timed ? 'on' : ''}`} aria-pressed={timed} onClick={() => setTimed(true)}>Con reloj</button>
      </div>
      <p className="hint-line">{at} de {items.length}{timed ? ` · ${seconds} s` : ''}</p>
      {item ? (
        <>
          <div className="card flash" data-testid="item" data-cat={item.cat}>
            <Art id={item.id} label={item.say} size={130} />
            <button type="button" className="chip" onClick={() => say(item.say)}>{item.say}</button>
          </div>
          <div className="baskets">
            {cats.map((c) => (
              <button
                type="button" key={c} className="basket" data-basket={c}
                onClick={() => {
                  if (c !== item.cat) { setMisses(misses + 1); tell(`Piensa otra vez: «${item.say}» no va en ${c}.`, 'try'); return; }
                  tell(`¡Sí! «${item.say}» va en ${c}.`, 'good'); say(item.say); setAt(at + 1);
                }}
              ><Art id={ICON[c]!} size={60} /><span>{c}</span></button>
            ))}
          </div>
        </>
      ) : <button type="button" className="btn primary" data-testid="next" onClick={() => onDone(starsFor(misses, items.length))}>¡Todo ordenado!</button>}
      <Coach note={note} />
    </div>
  );
}
