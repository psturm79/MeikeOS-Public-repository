import { useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, Dots, Speaker, useLater, useNote, useRounds, type GameProps } from '../components/ui.tsx';
import { word } from '../data/words.ts';
import { say } from '../lib/audio.ts';
import { correctPrefix, sample, scramble } from '../lib/logic.ts';

const LISTS = ['sol,pez,oso,pan,uva,flor,casa,luna,gato', 'perro,libro,queso,barco,leche,silla,nube,rosa,mesa', 'estrella,manzana,tortuga,mochila,conejo,árbol,lámpara,plátano,jirafa'];

export function Builder({ level, onDone }: GameProps) {
  const [ids] = useState(() => sample(LISTS[level - 1]!.split(','), 4));
  const rounds = useRounds(ids.length, onDone);
  return (
    <div className="stack">
      <Dots at={rounds.round} total={ids.length} />
      <Round key={rounds.round} id={ids[rounds.round]!} miss={rounds.miss} next={rounds.next} />
    </div>
  );
}

function Round({ id, miss, next }: { id: string; miss: () => void; next: () => void }) {
  const target = [...id.toUpperCase()];
  const [bank] = useState(() => scramble(id.toUpperCase()));
  const [used, setUsed] = useState<number[]>([]);
  const [note, tell] = useNote('Toca las letras en orden para escribir la palabra.');
  const later = useLater();
  const built = used.map((i) => bank[i]!);
  const done = built.join('') === id.toUpperCase();

  const press = (i: number) => {
    const next_ = [...used, i];
    setUsed(next_);
    if (next_.length < target.length) return;
    if (next_.map((x) => bank[x]).join('') === id.toUpperCase()) {
      tell(`¡Formaste «${id}»!`, 'good');
      say(word(id).say);
      later(next, 1200);
    } else {
      miss();
      const ok = correctPrefix(next_.map((x) => bank[x]!), target);
      tell(ok ? `Las primeras ${ok} van bien. Cambia las demás.` : 'Mira el dibujo y prueba empezar con otra letra.', 'try');
      later(() => setUsed(next_.slice(0, ok)), 900);
    }
  };

  return (
    <>
      <div className="card flash">
        <Art id={id} label={word(id).say} size={150} />
        <button type="button" className="btn" onClick={() => say(word(id).say, 0.75)}><Speaker /> Escuchar</button>
      </div>
      <div className="slots" data-testid="slots">{target.map((_, i) => <span key={i} className={`slot ${built[i] ? 'filled' : ''}`}>{built[i]}</span>)}</div>
      <div className="keys">
        {bank.map((ch, i) => (
          <button type="button" key={i} className="key big tile" data-letter={ch} disabled={used.includes(i) || built.length >= target.length} onClick={() => press(i)}>{ch}</button>
        ))}
      </div>
      <div className="row">
        <button type="button" className="btn" disabled={!used.length || done} onClick={() => setUsed(used.slice(0, -1))}>Borrar</button>
        <button
          type="button" className="btn" disabled={done}
          onClick={() => {
            const ok = correctPrefix(built, target);
            const i = bank.findIndex((ch, k) => ch === target[ok] && !used.slice(0, ok).includes(k));
            miss();
            tell(`Pista: la letra ${ok + 1} es la ${target[ok]}.`);
            setUsed(used.slice(0, ok));
            if (i >= 0) { const n = [...used.slice(0, ok), i]; setUsed(n); if (n.length === target.length) { tell(`¡La palabra es «${id}»!`, 'good'); later(next, 1200); } }
          }}
        >Pista</button>
      </div>
      <Coach note={note} />
    </>
  );
}
