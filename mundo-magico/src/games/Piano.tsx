import { useCallback, useEffect, useRef, useState } from 'react';
import { Pipo } from '../art/Pipo.tsx';
import { Coach, useLater, useNote, type GameProps } from '../components/ui.tsx';
import { KEYS, SONGS, type Note } from '../data/songs.ts';
import { say, startAppAmbientMusic, stopAppAmbientMusic } from '../lib/audio.ts';
import { FX, playNote, VOICES, type Voice } from '../lib/instruments.ts';
import { starsFor } from '../lib/logic.ts';
import './piano.css';

export function Piano({ level, onDone }: GameProps) {
  const songs = SONGS[level - 1]!;
  const [choice, setChoice] = useState(0);
  const [at, setAt] = useState(0);
  const [voice, setVoice] = useState<Voice>('piano');
  const [free, setFree] = useState(false);
  const [lit, setLit] = useState<{ key: Note; n: number } | null>(null);
  const [note, tell] = useNote('Toca la tecla que brilla y la canción se escribirá sola.');
  const misses = useRef(0);
  const over = useRef(false);
  const later = useLater();
  const song = songs[choice]!;
  const notes = song.words.flatMap(([, n]) => n);
  const next = free ? undefined : notes[at];

  // The app's background tune would clash with the piano.
  useEffect(() => { stopAppAmbientMusic(); return () => startAppAmbientMusic(); }, []);

  const press = useCallback((key: Note) => {
    playNote(voice, KEYS.find((k) => k[0] === key)![1]);
    setLit((old) => ({ key, n: (old?.n ?? 0) + 1 }));
    if (free || over.current) return;
    if (key !== notes[at]) { misses.current++; return; }
    let end = 0;
    const word = song.words.find(([, n]) => (end += n.length) >= at + 1)!;
    if (end === at + 1) {
      const text = word[0].replaceAll('-', '');
      say(text);
      tell(`¡Formaste «${text}»!`, 'good');
    }
    setAt(at + 1);
    if (at + 1 === notes.length) {
      over.current = true;
      tell(`¡Tocaste «${song.title}» entera!`, 'good');
      later(() => onDone(starsFor(misses.current, 6)), 1300);
    }
  }, [voice, free, notes, at, song, tell, later, onDone]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const i = 'asdfghjkl'.indexOf(e.key.toLowerCase());
      if (i >= 0 && !e.repeat) press(KEYS[i]![0]);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [press]);

  const pick = (i: number) => { setChoice(i); setAt(0); setFree(false); misses.current = 0; over.current = false; };
  const starts = song.words.map((_, i) => song.words.slice(0, i).reduce((s, [, n]) => s + n.length, 0));

  return (
    <div className="stack piano-game">
      <div className="pn-row" role="group" aria-label="Canción">
        {songs.map((s, i) => <button type="button" key={s.title} className="chip" aria-pressed={!free && i === choice} onClick={() => pick(i)}>{s.emoji} {s.title}</button>)}
        <button type="button" className="chip" aria-pressed={free} onClick={() => setFree(true)}>🌈 Piano libre</button>
      </div>
      <div className="pn-stage">
        <div className="pn-beams" aria-hidden="true" />
        <Pipo size={84} mood={lit ? 'cheer' : 'happy'} />
        <p className="pn-lyrics" data-testid="lyrics">
          {free ? '¡Toca lo que quieras!' : song.words.map(([word], w) => (
            <span key={w} className="pn-word">{word.split('-').map((syl, i) => <span key={i} className={starts[w]! + i < at ? 'sung' : starts[w]! + i === at ? 'now' : ''}>{syl}</span>)}</span>
          ))}
        </p>
        {lit && <span key={lit.n} className="pn-float" style={{ left: `${6 + KEYS.findIndex((k) => k[0] === lit.key) * 10.5}%` }} aria-hidden="true">{['♪', '♫', '♬', '★'][lit.n % 4]}</span>}
      </div>
      <div className="pn-keys" role="group" aria-label="Teclado">
        {KEYS.map(([key], i) => (
          <button type="button" key={key} className={`pn-key k${i} ${next === key ? 'next' : ''}`} data-next={next === key || undefined}
            aria-label={`Nota ${key.replace('2', ' agudo')}`}
            onPointerDown={(e) => { e.preventDefault(); press(key); }}
            onClick={(e) => { if (e.detail === 0) press(key); }}>
            <span>{key.replace('2', '´')}</span>
          </button>
        ))}
      </div>
      <div className="pn-row" role="group" aria-label="Sonido del piano">
        {VOICES.map(([id, label]) => <button type="button" key={id} className="chip" aria-pressed={voice === id} onClick={() => { setVoice(id); playNote(id, 523.25); }}>{label}</button>)}
      </div>
      <div className="pn-row" role="group" aria-label="Efectos">
        {FX.map(([label, run]) => <button type="button" key={label} className="chip" onClick={run}>{label}</button>)}
      </div>
      <Coach note={note} />
    </div>
  );
}
