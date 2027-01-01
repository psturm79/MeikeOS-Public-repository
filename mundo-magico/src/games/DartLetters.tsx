import { useCallback, useState } from 'react';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { say, sfx } from '../lib/audio.ts';
import { starsFor } from '../lib/logic.ts';
import { Fireworks } from './effects.tsx';

const ROUNDS = [
  [['SOL', 'LUNA', 'GATO'], ['PAN', 'FLOR', 'MESA'], ['PATO', 'CASA', 'PEZ']],
  [['PERRO', 'QUESO', 'NUBE'], ['BARCO', 'LIBRO', 'PLUMA'], ['CAMINO', 'AMIGOS', 'JARDÍN']],
  [['MARIPOSA', 'ESTRELLA', 'TORTUGA'], ['CHOCOLATE', 'AVENTURA', 'DINOSAURIO'], ['ARCOÍRIS', 'BICICLETA', 'ELEFANTE']],
] as const;
const mix = (word: string) => [...word].map((letter, id) => ({ letter, id })).sort((a, b) => ((a.id * 7 + word.length * 3) % 11) - ((b.id * 7 + word.length * 3) % 11));

export function DartLetters({ level, onDone }: GameProps) {
  const words = ROUNDS[level - 1]!;
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const [throwing, setThrowing] = useState(false);
  const [dartAt, setDartAt] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [note, tell] = useNote('¡Apunta al dardo correcto! Completa la palabra lanzando dardos a las letras.');
  const word = words[round]!;
  const next = word[picked.length]!;
  const tiles = mix(word);
  const finish = useCallback(() => onDone(starsFor(misses, words.length)), [misses, onDone, words.length]);

  const throwDart = (letter: string, id: number) => {
    if (throwing || celebrate) return;
    setThrowing(true);
    setDartAt(id);
    sfx('jump');
    window.setTimeout(() => {
      setDartAt(null);
      if (letter === next) {
        const updated = [...picked, letter];
        setPicked(updated);
        sfx('coin');
        say(letter.toLowerCase());
        tell(`¡Diana! Has acertado la letra ${letter}.`, 'good');
        if (updated.length === word.length) {
          say(word.toLowerCase());
          if (round + 1 === words.length) {
            setCelebrate(true);
            sfx('win');
            say('¡Campeona de los dardos! ¡Has completado todas las palabras!');
          } else {
            window.setTimeout(() => { setRound((n) => n + 1); setPicked([]); setThrowing(false); tell('¡Palabra completada! Nueva diana, nueva misión.', 'good'); }, 850);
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
        {dartAt !== null && <div className="dart-projectile" key={dartAt}>➤</div>}
      </div>
      <div className="dart-stand"><span>★</span><b>DIANA MÁGICA</b><span>★</span></div>
    </section>
    <div className="dart-slots" aria-label={`Letras acertadas: ${picked.join(' ')}`}>{[...word].map((ch, i) => <span className={picked[i] ? 'hit' : ''} key={i}>{picked[i] || '·'}</span>)}</div>
    <p className="hint-line">Toca la letra correcta y lanza tu dardo. ¡La diana te espera!</p>
    <div className="dart-letter-rack">{tiles.map(({ letter, id }) => <button type="button" key={id} data-letter={letter} className={picked.filter((x) => x === letter).length >= [...word.slice(0, picked.length)].filter((x) => x === letter).length && picked.length > 0 && [...word.slice(0, picked.length)].filter((x) => x === letter).length > tiles.filter((x) => x.letter === letter).length ? 'dart-letter used' : 'dart-letter'} disabled={throwing || picked.filter((x) => x === letter).length >= [...word.slice(0, picked.length)].filter((x) => x === letter).length && [...word.slice(0, picked.length)].filter((x) => x === letter).length > 0} onClick={() => throwDart(letter, id)}>{letter}</button>)}</div>
    <Coach note={note} />
    {celebrate && <Fireworks onComplete={finish} />}
  </div>;
}
