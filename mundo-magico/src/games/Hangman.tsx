import { useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, Dots, useNote, useRounds, type GameProps } from '../components/ui.tsx';
import { HANGMAN } from '../data/content.ts';
import { say } from '../lib/audio.ts';
import { plain, sample, solved, wrongGuesses } from '../lib/logic.ts';

const KEYS = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];
const LIVES = 6;

export function Hangman({ level, onDone }: GameProps) {
  const [words] = useState(() => sample(HANGMAN[level - 1]!, 3));
  const rounds = useRounds(words.length, onDone);
  const [attempt, setAttempt] = useState(0);
  return (
    <div className="stack">
      <Dots at={rounds.round} total={words.length} />
      <Round key={`${rounds.round}-${attempt}`} item={words[rounds.round]!} miss={rounds.miss} next={rounds.next} retry={() => setAttempt(attempt + 1)} />
    </div>
  );
}

function Round({ item: [text, art, hint], miss, next, retry }: { item: [string, string, string]; miss: () => void; next: () => void; retry: () => void }) {
  const [guessed, setGuessed] = useState<string[]>([]);
  const [picture, setPicture] = useState(false);
  const [note, tell] = useNote('Elige letras. Los globos son tus intentos.');
  const lives = LIVES - wrongGuesses(text, guessed);
  const won = solved(text, guessed);
  const out = lives <= 0;

  const guess = (ch: string) => {
    const all = [...guessed, ch];
    setGuessed(all);
    if (!plain(text).includes(ch)) {
      miss();
      tell(LIVES - wrongGuesses(text, all) > 0 ? `La ${ch} no está. ¡Prueba otra!` : `La palabra era «${text.toLowerCase()}». ¡Vamos a intentarlo otra vez!`, 'try');
    } else if (solved(text, all)) { tell(`¡La descubriste: ${text.toLowerCase()}!`, 'good'); say(text.toLowerCase()); }
    else tell(`¡Sí, hay ${ch}!`, 'good');
  };

  return (
    <>
      <div className="balloons" role="img" aria-label={`Quedan ${Math.max(0, lives)} intentos`}>
        {Array.from({ length: LIVES }, (_, i) => (
          <svg key={i} viewBox="0 0 30 48" className={i < lives ? '' : 'gone'}>
            <path d="M15 34q-6 6 0 13" fill="none" stroke="#a2527f" />
            <ellipse cx="15" cy="17" rx="13" ry="16" fill={['#ff4f9d', '#8c57ff', '#4fb6e8', '#55d488', '#ffc93a', '#ff7a45'][i]} />
          </svg>
        ))}
      </div>
      <p className="hint-line">Pista: {hint}</p>
      {(picture || won || out) && <Art id={art} label={text.toLowerCase()} size={110} />}
      <div className="slots">{[...text].map((ch, i) => <span key={i} className={`slot ${guessed.includes(plain(ch)) || out ? 'filled' : ''}`}>{guessed.includes(plain(ch)) || out ? ch : ''}</span>)}</div>
      <Coach note={note} />
      {won ? <button type="button" className="btn primary" data-testid="next" onClick={next}>Siguiente palabra</button>
        : out ? <button type="button" className="btn primary" onClick={retry}>Intentar otra vez</button>
          : (
            <>
              <div className="keys">{KEYS.map((k) => <button type="button" key={k} className={`key ${guessed.includes(k) ? (plain(text).includes(k) ? 'right' : 'wrong') : ''}`} disabled={guessed.includes(k)} onClick={() => guess(k)}>{k}</button>)}</div>
              {!picture && <button type="button" className="btn" onClick={() => { setPicture(true); miss(); tell('Mira el dibujo.'); }}>Ver dibujo</button>}
            </>
          )}
    </>
  );
}
