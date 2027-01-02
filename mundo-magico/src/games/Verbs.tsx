import { useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, Dots, useLater, useNote, useRounds, type GameProps } from '../components/ui.tsx';
import { PERSONS, VERBS, verbScope } from '../data/verbs.ts';
import { say } from '../lib/audio.ts';
import { sample, shuffle } from '../lib/logic.ts';

function makeRounds(level: number) {
  const { verbs, persons } = verbScope(level);
  return sample(verbs.flatMap((v) => persons.map((p) => ({ v, p }))), 6).map(({ v, p }) => {
    const right = v.forms[p]!;
    return { v, p, right, options: shuffle([right, ...sample(v.forms.filter((f) => f !== right), 3)]) };
  });
}

export function Verbs({ level, onDone }: GameProps) {
  const [list] = useState(() => makeRounds(level));
  const rounds = useRounds(list.length, onDone);
  const { v, p, right, options } = list[rounds.round]!;
  const [note, tell] = useNote('Mira quién habla y elige la poción correcta.');
  const [busy, setBusy] = useState(false);
  const [table, setTable] = useState(false);
  const [wrong, setWrong] = useState<string[]>([]);
  const later = useLater();
  const who = PERSONS[p]!;

  return (
    <div className="stack">
      <Dots at={rounds.round} total={list.length} />
      <div className="card flash">
        <Art id={v.art} label={v.art} size={110} />
        <p className="word-banner"><span className="who">{who}</span> <span className="gap">{busy ? right : '____'}</span> {v.rest}.</p>
        <small>Verbo: <strong>{v.inf}</strong></small>
      </div>
      <div className="options two">
        {options.map((o) => (
          <button
            type="button" key={o} className={`option ${wrong.includes(o) ? 'wrong' : busy && o === right ? 'right' : ''}`}
            data-answer={o === right || undefined} disabled={busy || wrong.includes(o)}
            onClick={() => {
              if (o !== right) {
                rounds.miss(); setWrong([...wrong, o]);
                const owner = PERSONS[v.forms.indexOf(o)];
                tell(`«${o}» va con «${owner}». ¿Cuál va con «${who}»?`, 'try');
                return;
              }
              setBusy(true);
              tell(`¡Sí! ${who} ${right} ${v.rest}.`, 'good');
              say(`${who} ${right} ${v.rest}`);
              later(() => { setBusy(false); setWrong([]); setTable(false); rounds.next(); }, 1600);
            }}
          >{o}</button>
        ))}
      </div>
      <button type="button" className="btn" onClick={() => setTable(!table)}>{table ? 'Ocultar la tabla' : 'Ver la tabla (pista)'}</button>
      {table && <table className="verb-table"><caption>{VERBS.find((x) => x.inf === v.inf)!.inf}</caption><tbody>{PERSONS.map((person, i) => <tr key={person}><th scope="row">{person}</th><td>{v.forms[i]}</td></tr>)}</tbody></table>}
      <Coach note={note} />
    </div>
  );
}
