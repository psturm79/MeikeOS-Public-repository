import { useEffect, useState } from 'react';
import { Pipo } from '../art/Pipo.tsx';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { say, sfx, startCraneMusic, stopCraneMusic, craneMotorSfx } from '../lib/audio.ts';
import { starsFor } from '../lib/logic.ts';

const WORDS = [
  [['SOL', 'L O S'], ['GATO', 'A T G O'], ['LUNA', 'N A U L']],
  [['QUESO', 'S O Q E U'], ['PERRO', 'R O P E R'], ['FLOR', 'R F O L']],
  [['MARIPOSA', 'A M R I P O S A'], ['TORTUGA', 'G A T O R U T'], ['ESTRELLA', 'L A E S T R L E']],
] as const;
const mix = (word: string) => [...word].sort(() => Math.random() - .5);

export function PipoCrane({ level, onDone }: GameProps) {
  const rounds = WORDS[level - 1]!;
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [position, setPosition] = useState(2);
  const [grabbing, setGrabbing] = useState(false);
  const [misses, setMisses] = useState(0);
  const [note, tell] = useNote('¡Soy la grúa Pipo! Mueve mi brazo y recoge las letras en orden.');
  const [letters, setLetters] = useState(() => mix(rounds[0]![0]));
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  useEffect(() => () => stopCraneMusic(), []);
  const word = rounds[round]![0];
  const next = word[picked.length]!;
  const reset = (n: number) => { setRound(n); setPicked([]); setLetters(mix(rounds[n]![0])); setPosition(2); };
  const grab = () => {
    if (busy || finished) return;
    const letter = letters[position];
    if (!letter) return;
    setBusy(true); setGrabbing(true); craneMotorSfx(true);
    window.setTimeout(() => {
      setGrabbing(false);
      if (letter === next) {
        const updated = [...picked, letter];
        setPicked(updated); sfx('coin'); say(letter.toLowerCase());
        tell(`¡Has recogido la letra ${letter}!`, 'good');
        if (updated.length === word.length) {
          say(word.toLowerCase());
          if (round + 1 === rounds.length) {
            setFinished(true); tell(`¡Has formado ${word}! ¡Misión cumplida!`, 'good');
            window.setTimeout(() => onDone(starsFor(misses, rounds.length)), 650);
          } else {
            tell(`¡${word} completada! Vamos con otra palabra.`, 'good');
            window.setTimeout(() => reset(round + 1), 900);
          }
        } else setLetters((old) => old.map((v, i) => i === position ? '' : v));
      } else {
        setMisses((n) => n + 1); sfx('bump'); tell(`Esa es la ${letter}. ¡Busca la ${next}!`, 'try');
      }
      setBusy(false);
    }, 560);
  };
  const move = (delta: number) => { craneMotorSfx(false); setPosition((p) => Math.max(0, Math.min(letters.length - 1, p + delta))); };
  const toggleMusic = () => { if (musicOn) { stopCraneMusic(); setMusicOn(false); } else { startCraneMusic(); setMusicOn(true); } };
  return <div className="stack pipo-crane-game">
    <div className="crane-hud"><span>🤖 GRÚA PIPO · PALABRA {round + 1}/{rounds.length}</span><strong>{picked.length}/{word.length}</strong><div><i style={{ width: `${picked.length / word.length * 100}%` }} /></div></div>
    <div className="crane-audio-row"><button type="button" className="btn crane-music-toggle" onClick={toggleMusic} aria-pressed={musicOn}>{musicOn ? '🔊 Música retro activada' : '🎵 Activar música retro'}</button><span>🦾 Sonidos robóticos al mover el brazo</span></div>
    <section className="crane-world" aria-label="Máquina grúa 3D rosa de Pipo">
      <div className="crane-lights"><i/><i/><i/><i/><i/></div>
      <div className="crane-top">PIPO · LETRAS MÁGICAS</div>
      <div className="crane-glass">
        <div className="crane-backdrop"><span>✦</span><span>✧</span><span>✦</span></div>
        <div className={`crane-rail ${grabbing ? 'reaching' : ''}`} style={{ left: `${8 + position * (84 / Math.max(1, letters.length - 1))}%` }}>
          <div className="crane-carriage"><div className="crane-cable"/><div className="crane-claw"><i/><i/></div></div>
        </div>
        <div className="crane-letter-pit">{letters.map((letter, i) => <button type="button" key={i} className={`crane-letter ${i === position ? 'selected' : ''} ${!letter ? 'removed' : ''}`} disabled={!letter || busy} onClick={() => setPosition(i)} aria-label={`Posición ${i + 1} letra ${letter || 'recogida'}`}>{letter || '✓'}</button>)}</div>
        <div className="crane-reflection"/>
      </div>
      <div className="crane-control"><div className="crane-pipo-face"><Pipo size={88} mood="happy"/></div><div className="crane-screen"><small>OBJETIVO</small><strong>{word.split('').join(' ')}</strong><span>{picked.length ? picked.join(' ') : '¡A por las letras!'}</span></div></div>
      <div className="crane-base"><span>♥</span><b>PIPO 3000</b><span>♥</span></div>
    </section>
    <div className="crane-word-slots" aria-label={`Palabra formada: ${picked.join(' ')}`}>{[...word].map((_, i) => <span key={i} className={picked[i] ? 'filled' : ''}>{picked[i] || '·'}</span>)}</div>
    <p className="hint-line">Mueve el brazo hasta la letra que necesitas: <strong>{next}</strong></p>
    <div className="crane-controls"><button type="button" className="btn" disabled={busy} onClick={() => move(-1)} aria-label="Mover brazo a la izquierda">◀</button><button type="button" className="btn primary crane-grab" disabled={busy || finished || !letters[position]} onClick={grab}>🦾 ¡Agarrar letra!</button><button type="button" className="btn" disabled={busy} onClick={() => move(1)} aria-label="Mover brazo a la derecha">▶</button></div>
    <Coach note={note}/>
  </div>;
}
