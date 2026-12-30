import { useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, Dots, Speaker, useLater, useNote, useRounds, type GameProps } from '../components/ui.tsx';
import { ALPHABET } from '../data/words.ts';
import { say } from '../lib/audio.ts';
import { sample, shuffle } from '../lib/logic.ts';

const prompts = ['Mira la letra grande y tócala abajo.', '¿Con qué letra empieza el dibujo?', 'Escucha el sonido y busca la letra.'];

export function Alphabet({ level, onDone }: GameProps) {
  const [targets] = useState(() => sample(ALPHABET, 6));
  const rounds = useRounds(targets.length, onDone);
  const [letter, word] = targets[rounds.round]!;
  const [study, setStudy] = useState<number | null>(null);
  const [note, tell] = useNote(prompts[level - 1]!);
  const [busy, setBusy] = useState(false);
  const later = useLater();
  const [sets] = useState(() => targets.map(([l]) => shuffle([l, ...sample(ALPHABET.map((a) => a[0]).filter((x) => x !== l), level === 1 ? 3 : 5)])));

  if (study !== null) {
    const [l, w] = ALPHABET[study]!;
    const show = (i: number) => { setStudy(i); say(`${ALPHABET[i]![0]}. ${ALPHABET[i]![1]}`); };
    return (
      <div className="stack">
        <div className="card flash">
          <span className="big-letter" data-testid="big-letter">{l}{l.toLowerCase()}</span>
          <Art id={w} label={w} size={130} />
          <strong>{l} de {w}</strong>
          <button type="button" className="btn" onClick={() => show(study)}><Speaker /> Escuchar</button>
        </div>
        <div className="keys">{ALPHABET.map(([x], i) => <button type="button" key={x} className={`key ${i === study ? 'on' : ''}`} onClick={() => show(i)}>{x}</button>)}</div>
        <button type="button" className="btn primary" onClick={() => setStudy(null)}>Volver al reto</button>
      </div>
    );
  }

  return (
    <div className="stack">
      <Dots at={rounds.round} total={targets.length} />
      <div className="card flash">
        {level === 1 && <span className="big-letter">{letter}</span>}
        {level < 3 && <Art id={word} label={level === 2 ? 'dibujo misterioso' : word} size={120} />}
        <button type="button" className="btn" onClick={() => say(level === 2 ? word : `${letter}. ${letter} de ${word}`, 0.8)}><Speaker /> Escuchar</button>
        {level === 3 && <small>Pista: la de «{word.slice(1)}» con la primera letra escondida</small>}
      </div>
      <div className="keys four">
        {sets[rounds.round]!.map((o) => (
          <button
            type="button" key={o} className="key big" data-answer={o === letter || undefined} disabled={busy}
            onClick={() => {
              if (o !== letter) { rounds.miss(); tell(`Esa es la ${o}. Busca la primera letra de «${level === 3 ? '…' + word.slice(1) : word}».`, 'try'); return; }
              setBusy(true);
              tell(`¡Sí! ${letter} de ${word}.`, 'good');
              say(`${letter} de ${word}`);
              later(() => { setBusy(false); rounds.next(); }, 900);
            }}
          >{o}</button>
        ))}
      </div>
      <Coach note={note} />
      <button type="button" className="btn" onClick={() => setStudy(0)}>Explorar el abecedario</button>
    </div>
  );
}
