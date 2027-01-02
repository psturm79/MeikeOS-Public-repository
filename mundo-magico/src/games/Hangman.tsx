import { useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, Dots, useNote, useRounds, type GameProps } from '../components/ui.tsx';
import { HANGMAN } from '../data/content.ts';
import { say, sfx } from '../lib/audio.ts';
import { plain, sample, solved, wrongGuesses } from '../lib/logic.ts';

const KEYS = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];
const LIVES = 6;

export function Hangman({ level, onDone }: GameProps) {
  const [words] = useState(() => sample(HANGMAN[level - 1]!, 3));
  const rounds = useRounds(words.length, onDone);
  const [attempt, setAttempt] = useState(0);
  return (
    <div className="stack hangman-game">
      <div className="hangman-topline">
        <span className="hangman-kicker">🎬 MISIÓN DE PALABRAS</span>
        <strong>¡Resuelve el misterio!</strong>
      </div>
      <Dots at={rounds.round} total={words.length} />
      <Round key={`${rounds.round}-${attempt}`} item={words[rounds.round]!} miss={rounds.miss} next={rounds.next} retry={() => setAttempt(attempt + 1)} />
    </div>
  );
}

function Round({ item: [text, art, hint], miss, next, retry }: { item: [string, string, string]; miss: () => void; next: () => void; retry: () => void }) {
  const [guessed, setGuessed] = useState<string[]>([]);
  const [picture, setPicture] = useState(false);
  const [note, tell] = useNote('Elige una letra para descubrir la palabra. ¡Tú puedes!');
  const misses = wrongGuesses(text, guessed);
  const lives = LIVES - misses;
  const won = solved(text, guessed);
  const out = lives <= 0;

  const guess = (ch: string) => {
    const all = [...guessed, ch];
    setGuessed(all);
    if (!plain(text).includes(ch)) {
      miss();
      sfx('bump');
      tell(LIVES - wrongGuesses(text, all) > 0 ? `La letra ${ch} no está. ¡Sigue buscando!` : `La palabra era «${text.toLowerCase()}». ¡Otra aventura nos espera!`, 'try');
    } else if (solved(text, all)) {
      tell(`¡La descubriste: ${text.toLowerCase()}! ¡Eres increíble!`, 'good');
      sfx('win');
      say(text.toLowerCase());
    } else {
      sfx('coin');
      tell(`¡Sí! La letra ${ch} está en la palabra.`, 'good');
    }
  };

  return (
    <>
      <section className="hangman-cinema" data-misses={misses} aria-label="Escenario animado de El ahorcado">
        <div className="hangman-sky" aria-hidden="true">
          <i className="hangman-star star-a">✦</i><i className="hangman-star star-b">✧</i><i className="hangman-star star-c">✦</i>
          <span className="hangman-moon">☾</span><span className="hangman-cloud cloud-a">☁</span><span className="hangman-cloud cloud-b">☁</span>
        </div>
        <div className="hangman-stage-label"><span>EL GRAN ESCENARIO</span><b>{Math.max(0, lives)} <small>de {LIVES} intentos</small></b></div>
        <svg className="hangman-drawing" viewBox="0 0 360 245" role="img" aria-label={`Dibujo del ahorcado: ${misses} de 6 partes`}>
          <defs>
            <linearGradient id="hmWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe7a4"/><stop offset="1" stopColor="#bd6a9c"/></linearGradient>
            <linearGradient id="hmRope" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff4c4"/><stop offset="1" stopColor="#d99bc8"/></linearGradient>
            <filter id="hmGlow"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <ellipse cx="176" cy="225" rx="125" ry="12" fill="#6d368e" opacity=".18"/>
          <g className="hm-scaffold" stroke="url(#hmWood)" strokeWidth="11" strokeLinecap="round" fill="none">
            <path d="M66 216 V28 Q66 18 78 18 H225 V42" />
            <path d="M66 58 L105 18" strokeWidth="7" opacity=".8"/>
            <path d="M44 216 H92" strokeWidth="13"/>
          </g>
          <path d="M225 42 V65" stroke="url(#hmRope)" strokeWidth="5" strokeLinecap="round" strokeDasharray="5 3" className={misses>0?'hm-part visible':'hm-part'}/>
          <g className={misses>0?'hm-part visible':'hm-part'} filter="url(#hmGlow)">
            <circle cx="225" cy="88" r="24" fill="#ffd7ef" stroke="#fff" strokeWidth="5"/>
            <circle cx="217" cy="85" r="3.5" fill="#51214f"/><circle cx="233" cy="85" r="3.5" fill="#51214f"/>
            <path d="M216 96 Q225 105 234 96" fill="none" stroke="#b94d87" strokeWidth="3.5" strokeLinecap="round"/>
            <circle cx="207" cy="93" r="4" fill="#ff83ad" opacity=".8"/><circle cx="243" cy="93" r="4" fill="#ff83ad" opacity=".8"/>
          </g>
          <g className={misses>1?'hm-part visible':'hm-part'} stroke="#ff78b9" strokeWidth="10" strokeLinecap="round" fill="none"><path d="M225 113 V166"/></g>
          <g className={misses>2?'hm-part visible':'hm-part'} stroke="#ff78b9" strokeWidth="9" strokeLinecap="round" fill="none"><path d="M221 128 L191 151"/></g>
          <g className={misses>3?'hm-part visible':'hm-part'} stroke="#ff78b9" strokeWidth="9" strokeLinecap="round" fill="none"><path d="M229 128 L259 151"/></g>
          <g className={misses>4?'hm-part visible':'hm-part'} stroke="#9c7aff" strokeWidth="10" strokeLinecap="round" fill="none"><path d="M225 164 L201 202"/></g>
          <g className={misses>5?'hm-part visible':'hm-part'} stroke="#9c7aff" strokeWidth="10" strokeLinecap="round" fill="none"><path d="M225 164 L249 202"/></g>
          <g fill="#fff" opacity=".9"><path d="M130 42l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/><path d="M290 145l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>
        </svg>
        <div className="hangman-lives" aria-label={`Quedan ${Math.max(0,lives)} intentos`}>
          {Array.from({ length: LIVES }, (_, i) => <span key={i} className={i < lives ? 'life-on' : 'life-off'} aria-hidden="true">✦</span>)}
        </div>
        <div className="hangman-stage-caption">{won ? '✨ ¡MISTERIO RESUELTO!' : out ? '🌟 ¡VAMOS A POR OTRA!' : 'Encuentra las letras y salva la misión'}</div>
      </section>
      <div className="hangman-clue"><span className="hangman-clue-icon">🔎</span><div><small>PISTA SECRETA</small><p>Pista: {hint}</p></div></div>
      {(picture || won || out) && <div className="hangman-reveal"><Art id={art} label={text.toLowerCase()} size={116} /><span>{won ? '¡Lo lograste!' : 'Esta era la palabra'}</span></div>}
      <div className="hangman-word" aria-label="Palabra oculta">
        {[...text].map((ch, i) => <span key={i} className={guessed.includes(plain(ch)) || out ? 'revealed' : ''}>{guessed.includes(plain(ch)) || out ? ch : ' '}</span>)}
      </div>
      <Coach note={note} />
      {won ? <button type="button" className="btn primary hangman-next" data-testid="next" onClick={next}>✨ Siguiente palabra</button>
        : out ? <button type="button" className="btn primary hangman-next" onClick={retry}>🎬 ¡Repetir misión!</button>
          : (
            <>
              <div className="hangman-keyboard" aria-label="Teclado de letras">{KEYS.map((k) => <button type="button" key={k} className={`hangman-key ${guessed.includes(k) ? (plain(text).includes(k) ? 'right' : 'wrong') : ''}`} disabled={guessed.includes(k)} onClick={() => guess(k)}>{k}</button>)}</div>
              {!picture && <button type="button" className="btn hangman-hint" onClick={() => { setPicture(true); miss(); sfx('laser'); tell('¡Has activado una pista visual!'); }}>👀 Revelar dibujo (cuenta como un intento)</button>}
            </>
          )}
    </>
  );
}
