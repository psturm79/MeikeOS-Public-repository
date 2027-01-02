import { useCallback, useState, type CSSProperties } from 'react';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { say, sfx } from '../lib/audio.ts';
import { starsFor } from '../lib/logic.ts';
import { Fireworks } from './effects.tsx';
import './arcade.css';

const ROUNDS = [
  ['SOL', 'LUNA', 'GATO'],
  ['PERRO', 'QUESO', 'NUBE'],
  ['MARIPOSA', 'ESTRELLA', 'TORTUGA'],
] as const;
const mix = (word: string) => [...word].map((letter, id) => ({ letter, id })).sort((a, b) => ((a.id * 7 + word.length * 3) % 11) - ((b.id * 7 + word.length * 3) % 11));

export function DartLetters({ level, onDone }: GameProps) {
  const words = ROUNDS[level - 1]!;
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [usedIds, setUsedIds] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [throwing, setThrowing] = useState(false);
  const [dartAt, setDartAt] = useState<{ x: number; y: number } | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [note, tell] = useNote('¡Apunta al dardo correcto! Completa la palabra lanzando dardos a las letras.');
  const word = words[round]!;
  const next = word[picked.length]!;
  const tiles = mix(word);
  const finish = useCallback(() => onDone(starsFor(misses, words.length)), [misses, onDone, words.length]);

  const throwDart = (letter: string, id: number, target: HTMLElement) => {
    if (throwing || celebrate) return;
    setThrowing(true);
    const box = target.getBoundingClientRect();
    setDartAt({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
    sfx('dart');
    window.setTimeout(() => {
      setDartAt(null);
      if (letter === next) {
        const updated = [...picked, letter];
        setPicked(updated);
        setUsedIds((ids) => [...ids, id]);
        sfx('coin');
        say(letter.toLowerCase());
        tell(`¡Diana! Has acertado la letra ${letter}.`, 'good');
        if (updated.length === word.length) {
          say(word.toLowerCase());
          if (round + 1 === words.length) {
            setCelebrate(true);
            sfx('firework');
            sfx('win');
            say('¡Campeona de los dardos! ¡Has completado todas las palabras!');
          } else {
            window.setTimeout(() => { setRound((n) => n + 1); setPicked([]); setUsedIds([]); setThrowing(false); tell('¡Palabra completada! Nueva diana, nueva misión.', 'good'); }, 850);
          }
        }
      } else {
        setMisses((n) => n + 1);
        sfx('bump');
        tell(`¡Casi! Necesitamos la letra ${next}. Vuelve a apuntar.`, 'try');
      }
      if (!(letter === next && picked.length + 1 === word.length && round + 1 < words.length)) setThrowing(false);
    }, 420);
  };

  return <div className="stack dart-game">
    <div className="arcade-hud"><span>🎯 DARDOS DE PALABRAS · RONDA {round + 1}/{words.length}</span><strong>{picked.length}/{word.length}</strong></div>
    <p className="hint-line">Completa la palabra: <strong className="dart-word-hint">{word.split('').join(' ')}</strong></p>
    <section className="dart-arena" aria-label="Diana tridimensional de letras">
      <div className="dart-neon dart-neon-one" /><div className="dart-neon dart-neon-two" />
      <div className="dart-scoreboard"><span>🎯 PIPO DARTS 3D</span><b>¡A POR LA LETRA {next}!</b></div>
      <div className="dartboard">
        <div className="dart-ring ring-outer"><span>✦</span></div>
        <div className="dart-ring ring-middle"><span>✧</span></div>
        <div className="dart-ring ring-inner"><span>★</span></div>
        <div className="dart-bull"><span>🎯</span></div>
        <div className="dart-letter-rack spin" style={{ '--turn': `${16 - level * 3}s` } as CSSProperties} aria-label="Letras objetivo de la diana">{tiles.map(({ letter, id }) => {
          const angle = (id / tiles.length) * Math.PI * 2 - Math.PI / 2;
          const left = 50 + 36 * Math.cos(angle);
          const top = 50 + 36 * Math.sin(angle);
          return <button type="button" key={id} data-letter={letter} data-letter-id={id} className={usedIds.includes(id) ? 'dart-letter used' : 'dart-letter'} style={{ left: `${left}%`, top: `${top}%` }} disabled={throwing || usedIds.includes(id)} onClick={(e) => throwDart(letter, id, e.currentTarget)} aria-label={`Lanzar dardo a la letra ${letter}`}>{letter}</button>;
        })}</div>
        {dartAt && <div className="dart-flight" style={{ '--x': `${dartAt.x}px`, '--y': `${dartAt.y}px` } as CSSProperties}>➤</div>}
      </div>
      <div className="dart-stand"><span>★</span><b>DIANA MÁGICA</b><span>★</span></div>
    </section>
    <div className="dart-slots" aria-label={`Letras acertadas: ${picked.join(' ')}`}>{[...word].map((_, i) => <span className={picked[i] ? 'hit' : ''} key={i}>{picked[i] || '·'}</span>)}</div>
    <p className="hint-line">¡La diana gira! Toca la letra correcta para clavar tu dardo.</p>
    <Coach note={note} />
    {celebrate && <Fireworks onComplete={finish} />}
  </div>;
}
