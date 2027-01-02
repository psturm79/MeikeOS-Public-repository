import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Pipo } from '../art/Pipo.tsx';
import { say, sfx } from '../lib/audio.ts';
import { shuffle, starsFor } from '../lib/logic.ts';
import type { Question } from '../data/content.ts';

export type Tone = 'info' | 'good' | 'try';
export interface Note { text: string; tone: Tone }
export interface GameProps { level: number; onDone: (stars: number) => void }

/** Pipo's feedback line. It is a live region so screen readers hear it too. */
export function useNote(initial: string) {
  const [note, setNote] = useState<Note>({ text: initial, tone: 'info' });
  const tell = useCallback((text: string, tone: Tone = 'info') => {
    setNote({ text, tone });
    if (tone !== 'info') sfx(tone === 'good' ? 'good' : 'soft');
  }, []);
  return [note, tell] as const;
}

export function Coach({ note }: { note: Note }) {
  return (
    <div className={`coach ${note.tone}`}>
      <Pipo size={64} mood={note.tone === 'good' ? 'cheer' : note.tone === 'try' ? 'think' : 'happy'} />
      <p role="status" data-testid="feedback">{note.text}</p>
      <button type="button" className="icon-btn" onClick={() => say(note.text)} aria-label="Escuchar a Pipo"><Speaker /></button>
    </div>
  );
}

export const Speaker = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
    <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
    <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const Dots = ({ at, total }: { at: number; total: number }) => (
  <div className="dots" role="img" aria-label={`Paso ${at + 1} de ${total}`}>
    {Array.from({ length: total }, (_, i) => <span key={i} className={i < at ? 'done' : i === at ? 'now' : ''} />)}
  </div>
);

/** setTimeout that is cancelled when the game is closed. */
export function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach(clearTimeout), []);
  return useCallback((fn: () => void, ms: number) => { ids.current.push(window.setTimeout(fn, ms)); }, []);
}

/** Round counter shared by games: counts mistakes and awards stars at the end. */
export function useRounds(total: number, onDone: GameProps['onDone']) {
  const [round, setRound] = useState(0);
  const mistakes = useRef(0);
  return {
    round,
    miss: () => { mistakes.current++; },
    next: () => {
      if (round + 1 >= total) onDone(starsFor(mistakes.current, total));
      else setRound(round + 1);
    },
  };
}

/** One multiple-choice question: wrong answers get a gentle retry, right ones an explanation. */
export function Ask({ question, onRight, onMiss, button = 'Siguiente', children }: {
  question: Question; onRight: () => void; onMiss: () => void; button?: string; children?: ReactNode;
}) {
  const [options] = useState(() => shuffle(question.options));
  const [picked, setPicked] = useState<string[]>([]);
  const [note, tell] = useNote('Lee con calma y elige.');
  const right = question.options[0]!;
  const won = picked.includes(right);
  return (
    <div className="stack">
      {children}
      <h3 className="question">{question.q}</h3>
      <div className="options">
        {options.map((o) => (
          <button
            type="button" key={o} data-answer={o === right || undefined}
            className={`option ${picked.includes(o) ? (o === right ? 'right' : 'wrong') : ''}`}
            disabled={won || picked.includes(o)}
            onClick={() => {
              setPicked([...picked, o]);
              if (o === right) tell(`¡Muy bien! ${question.why}`, 'good');
              else { onMiss(); tell('Casi. Prueba con otra respuesta.', 'try'); }
            }}
          >{o}</button>
        ))}
      </div>
      <Coach note={note} />
      {won && <button type="button" className="btn primary" data-testid="next" onClick={onRight}>{button}</button>}
    </div>
  );
}
