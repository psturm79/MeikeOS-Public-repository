import { useState } from 'react';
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
      <div className="line" data-testid="line" aria-label="Tu frase">
        {used.map((i, k) => <button type="button" key={i} className="word-tile" disabled={won} onClick={() => setUsed(used.filter((_, n) => n !== k))}>{bank[i]}</button>)}
        {!used.length && <span className="ghost">Tu frase aparece aquí</span>}
      </div>
      <div className="row">
        {bank.map((t, i) => <button type="button" key={i} className="word-tile bank" data-tile={t} disabled={used.includes(i) || won} onClick={() => setUsed([...used, i])}>{t}</button>)}
      </div>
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
