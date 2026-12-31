import { useRef, useState, type PointerEvent } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, Dots, Speaker, useNote, useRounds, type GameProps } from '../components/ui.tsx';
import { SENTENCES, type Sentence } from '../data/content.ts';
import { say } from '../lib/audio.ts';
import { correctPrefix, sample, sentenceMatches, shuffle } from '../lib/logic.ts';

export const spell = (tiles: readonly string[]) => tiles.join(' ').replace(/ ([.?!])/g, '$1').replace(/([¿¡]) /g, '$1');

export function Sentences({ level, onDone }: GameProps) {
  const [list] = useState(() => sample(SENTENCES[level - 1]!, 4));
  const rounds = useRounds(list.length, onDone);
  return (
    <div className="stack">
      <Dots at={rounds.round} total={list.length} />
      <Round key={rounds.round} sentence={list[rounds.round]!} miss={rounds.miss} next={rounds.next} />
    </div>
  );
}

function Round({ sentence: { art, tiles }, miss, next }: { sentence: Sentence; miss: () => void; next: () => void }) {
  const [bank] = useState(() => { const s = shuffle(tiles); return s.join() === tiles.join() ? s.reverse() : s; });
  const [used, setUsed] = useState<number[]>([]);
  const [won, setWon] = useState(false);
  const [note, tell] = useNote('Ordena las fichas. La mayúscula te dice cuál va primero.');
  const built = used.map((i) => bank[i]!);
  const drag = useRef<{ i: number; x: number; y: number; moved: boolean } | null>(null);
  const [ghost, setGhost] = useState<{ i: number; x: number; y: number; over: boolean } | null>(null);
  const skipClick = useRef(false);
  const lineAt = (x: number, y: number) => document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-testid="line"]') ?? null;

  /** Moves a tile to position `to` in the sentence, or back to the bank when `to` is null. */
  const place = (i: number, to: number | null) => setUsed((u) => {
    const rest = u.filter((x) => x !== i);
    if (to === null) return rest;
    rest.splice(to, 0, i);
    return rest;
  });

  const handlers = (i: number) => ({
    onPointerDown: (e: PointerEvent) => {
      if (won) return;
      skipClick.current = false;
      drag.current = { i, x: e.clientX, y: e.clientY, moved: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent) => {
      const d = drag.current;
      if (!d || (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8)) return;
      d.moved = true;
      setGhost({ i: d.i, x: e.clientX, y: e.clientY, over: !!lineAt(e.clientX, e.clientY) });
    },
    onPointerUp: (e: PointerEvent) => {
      const d = drag.current;
      drag.current = null;
      setGhost(null);
      if (!d?.moved) return;
      skipClick.current = true;
      const line = lineAt(e.clientX, e.clientY);
      if (!line) { place(d.i, null); return; }
      const others = [...line.querySelectorAll<HTMLElement>('[data-index]')].filter((el) => Number(el.dataset.index) !== d.i);
      const before = others.findIndex((el) => {
        const r = el.getBoundingClientRect();
        return e.clientY < r.top || (e.clientY <= r.bottom && e.clientX < r.left + r.width / 2);
      });
      place(d.i, before < 0 ? others.length : before);
    },
    onPointerCancel: () => { drag.current = null; setGhost(null); },
  });
  const tap = (action: () => void) => () => { if (skipClick.current) { skipClick.current = false; return; } action(); };

  const check = () => {
    if (sentenceMatches(built, tiles)) { setWon(true); tell(`¡Perfecto! ${spell(tiles)}`, 'good'); say(spell(tiles)); return; }
    miss();
    const ok = correctPrefix(built, tiles);
    setUsed(used.slice(0, ok));
    tell(ok ? `Muy bien las primeras ${ok}. ¿Qué viene después?` : 'Empieza por la palabra con mayúscula o por ¿ ¡.', 'try');
  };

  return (
    <>
      <div className="card flash"><Art id={art} label={art} size={120} /></div>
      <div className={`line ${ghost?.over ? 'over' : ''}`} data-testid="line" role="group" aria-label="Tu frase">
        {used.map((i, k) => (
          <button
            type="button" key={i} data-index={i} className="word-tile" disabled={won} {...handlers(i)}
            onClick={tap(() => place(i, null))}
            onKeyDown={(e) => {
              const to = e.key === 'ArrowLeft' ? k - 1 : e.key === 'ArrowRight' ? k + 1 : -1;
              if (to >= 0 && to < used.length) { e.preventDefault(); place(i, to); }
            }}
          >{bank[i]}</button>
        ))}
        {!used.length && <span className="ghost">Arrastra o toca las fichas</span>}
      </div>
      <div className="row">
        {bank.map((t, i) => <button type="button" key={i} className="word-tile bank" data-tile={t} disabled={used.includes(i) || won} {...handlers(i)} onClick={tap(() => setUsed([...used, i]))}>{t}</button>)}
      </div>
      {ghost && <span className="word-tile drag-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">{bank[ghost.i]}</span>}
      {!won && (
        <div className="row">
          <button type="button" className="btn primary" disabled={used.length !== tiles.length} onClick={check}>Comprobar</button>
          <button type="button" className="btn" onClick={() => { miss(); const ok = correctPrefix(built, tiles); const i = bank.findIndex((t, k) => t === tiles[ok] && !used.slice(0, ok).includes(k)); setUsed([...used.slice(0, ok), i]); tell(`Pista: sigue «${tiles[ok]}».`); }} >Pista</button>
          <button type="button" className="btn" onClick={() => say(spell(tiles), 0.75)}><Speaker /> Oír</button>
        </div>
      )}
      <Coach note={note} />
      {won && <button type="button" className="btn primary" data-testid="next" onClick={next}>Siguiente</button>}
    </>
  );
}
