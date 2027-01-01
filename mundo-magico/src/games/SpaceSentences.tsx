import { useState } from 'react';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { say, sfx } from '../lib/audio.ts';
import { starsFor } from '../lib/logic.ts';
import { Fireworks } from './effects.tsx';

const SENTENCES = [
  [['PIPO', 'JUEGA', 'FELIZ'], ['EL', 'GATO', 'DUERME'], ['LA', 'LUNA', 'BRILLA']],
  [['MEIKE', 'LEE', 'UN', 'CUENTO'], ['LOS', 'PÁJAROS', 'VUELAN', 'ALTO'], ['MI', 'AMIGA', 'COME', 'FRUTA']],
  [['EL', 'PEQUEÑO', 'DRAGÓN', 'VUELA'], ['LAS', 'ESTRELLAS', 'ILUMINAN', 'EL', 'CIELO'], ['PIPO', 'Y', 'MEIKE', 'EXPLORAN', 'EL', 'ESPACIO']],
] as const;

export function SpaceSentences({ level, onDone }: GameProps) {
  const rounds = SENTENCES[level - 1]! as readonly (readonly string[])[];
  const [round, setRound] = useState(0);
  const [shot, setShot] = useState<string[]>([]);
  const [shotIds, setShotIds] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [laser, setLaser] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [note, tell] = useNote('¡Defiende la galaxia! Dispara a los alienígenas en el orden correcto para construir la oración.');
  const sentence = rounds[round]!;
  const remaining = sentence.slice(shot.length);
  const aliens = [...sentence].map((word, i) => ({ word, id: i })).reverse();

  const shoot = (word: string, id: number) => {
    if (laser || celebrate) return;
    setLaser(word);
    sfx('laser');
    window.setTimeout(() => {
      setLaser(null);
      if (id === shot.length && word === sentence[shot.length]) {
        const updated = [...shot, word];
        setShot(updated);
        setShotIds((ids) => [...ids, id]);
        sfx('explosion');
        sfx('coin');
        say(word.toLowerCase());
        tell(`¡Impacto! «${word.toLowerCase()}» ocupa su lugar en la oración.`, 'good');
        if (updated.length === sentence.length) {
          say(`¡${sentence.join(' ').toLowerCase()}!`);
          if (round + 1 === rounds.length) {
            setCelebrate(true);
            sfx('firework');
            sfx('win');
            say('¡Galaxia salvada! ¡Has construido todas las oraciones!');
          } else {
            window.setTimeout(() => { setRound((n) => n + 1); setShot([]); setShotIds([]); tell('¡Sector despejado! ¡Vamos a la siguiente oración!', 'good'); }, 900);
          }
        }
      } else {
        setMisses((n) => n + 1);
        sfx('bump');
        tell(`¡Ese alienígena no va todavía! Busca la palabra número ${shot.length + 1}.`, 'try');
      }
    }, 360);
  };

  return <div className="stack space-game">
    <div className="arcade-hud"><span>🚀 SPACE INVADERS · SECTOR {round + 1}/{rounds.length}</span><strong>{shot.length}/{sentence.length}</strong></div>
    <p className="hint-line">Misión: construye una oración completa y salva la galaxia.</p>
    <section className="space-universe" aria-label="Batalla espacial educativa">
      <div className="space-stars">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ left: `${(i * 31) % 100}%`, top: `${(i * 47) % 95}%`, animationDelay: `${i % 7}s` }} />)}</div>
      <div className="space-title"><span>✦ GALAXIA PIPO ✦</span><b>SPACE SENTENCE INVADERS</b></div>
      <div className="sentence-screen" aria-label="Oración en construcción">{sentence.map((_, i) => <span key={i} className={shot[i] ? 'sentence-word filled' : 'sentence-word'}>{shot[i] || '▱▱▱'}</span>)}</div>
      <div className="alien-armada">{aliens.map(({ word, id }) => <button type="button" key={id} data-word={word} data-word-index={id} className={shotIds.includes(id) ? 'alien defeated' : 'alien'} disabled={shotIds.includes(id) || !!laser || celebrate} onClick={() => shoot(word, id)}><span className="alien-eyes">◉ ◉</span><b>{word}</b><small>✦</small></button>)}</div>
      <div className="space-laser" />
      {laser && <div className="laser-shot" key={laser}>⚡</div>}
      <div className="space-player"><span>🚀</span><b>MEIKE-01</b></div>
    </section>
    <p className="hint-line">Siguiente palabra: <strong>{remaining[0]}</strong> · Dispara a los invasores en orden.</p>
    <div className="space-controls">{sentence.map((word, i) => <button type="button" key={i} className="btn small" disabled={i < shot.length || !!laser || celebrate} onClick={() => shoot(word, i)}>{i < shot.length ? '✓' : word}</button>)}</div>
    <Coach note={note} />
    {celebrate && <Fireworks onComplete={() => onDone(starsFor(misses, rounds.length))} />}
  </div>;
}
