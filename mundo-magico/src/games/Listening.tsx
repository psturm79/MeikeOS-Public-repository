import { useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, Dots, Speaker, useLater, useNote, useRounds, type GameProps } from '../components/ui.tsx';
import { WORDS, type Word } from '../data/words.ts';
import { canSpeak, say } from '../lib/audio.ts';
import { sample, shuffle } from '../lib/logic.ts';
import { useStore } from '../components/store.tsx';

/** Level 1: 3 choices. Level 2: 4. Level 3: 6, all from the same family. */
function makeRounds(level: number) {
  return sample(WORDS, 40).filter((t) => level < 3 || WORDS.filter((w) => w.cat === t.cat).length >= 6).slice(0, 6).map((target) => {
    const pool = WORDS.filter((w) => w.id !== target.id && (level < 3 || w.cat === target.cat));
    return { target, options: shuffle<Word>([target, ...sample(pool, [2, 3, 5][level - 1]!)]) };
  });
}

export function Listening({ level, onDone }: GameProps) {
  const [list] = useState(() => makeRounds(level));
  const rounds = useRounds(list.length, onDone);
  const { target, options } = list[rounds.round]!;
  const { sound } = useStore();
  const [note, tell] = useNote('Toca «Escuchar» y busca el dibujo.');
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState<string[]>([]);
  const [reveal, setReveal] = useState(false);
  const later = useLater();
  const written = reveal || !sound || !canSpeak();

  return (
    <div className="stack">
      <Dots at={rounds.round} total={list.length} />
      <div className="row">
        <button type="button" className="btn primary" onClick={() => say(target.say)}><Speaker /> Escuchar</button>
        <button type="button" className="btn" onClick={() => say(target.say, 0.55)}>Despacio</button>
        {!written && <button type="button" className="btn" onClick={() => setReveal(true)}>Leer la palabra</button>}
      </div>
      {written && <p className="word-banner" data-testid="written">{target.say}</p>}
      <div className={`picks n${options.length}`}>
        {options.map((o) => (
          <button
            type="button" key={o.id} className={`pick ${wrong.includes(o.id) ? 'wrong' : ''}`}
            data-answer={o.id === target.id || undefined} aria-label={`Dibujo: ${o.say}`} disabled={busy || wrong.includes(o.id)}
            onClick={() => {
              if (o.id !== target.id) { rounds.miss(); setWrong([...wrong, o.id]); tell(`Eso es «${o.say}». Escucha otra vez.`, 'try'); say(o.say); return; }
              setBusy(true);
              tell(`¡Muy bien! Es «${target.say}».`, 'good');
              later(() => { setBusy(false); setWrong([]); setReveal(false); rounds.next(); }, 1100);
            }}
          ><Art id={o.id} /></button>
        ))}
      </div>
      <Coach note={note} />
    </div>
  );
}
