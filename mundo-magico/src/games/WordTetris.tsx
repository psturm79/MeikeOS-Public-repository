import { useCallback, useEffect, useMemo, useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { say, sfx } from '../lib/audio.ts';
import { shuffle, starsFor } from '../lib/logic.ts';

const WORDS = [
  [['SOL', 'sol'], ['GATO', 'gato'], ['LUNA', 'luna'], ['FLOR', 'flor']],
  [['PERRO', 'perro'], ['QUESO', 'queso'], ['BARCO', 'barco'], ['NUBE', 'nube']],
  [['MARIPOSA', 'mariposa'], ['TORTUGA', 'tortuga'], ['ESTRELLA', 'estrella'], ['MOCHILA', 'mochila']],
] as const;
const ROWS = 8;
const COLS = 9;

type Falling = { letter: string; col: number; row: number };

export function WordTetris({ level, onDone }: GameProps) {
  const words = WORDS[level - 1]!;
  const [round, setRound] = useState(0);
  const [board, setBoard] = useState<(string | null)[]>(() => Array(ROWS * COLS).fill(null));
  const [falling, setFalling] = useState<Falling | null>(null);
  const [bag, setBag] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const [placed, setPlaced] = useState(0);
  const [note, tell] = useNote('Mueve cada letra y déjala caer para construir la palabra.');
  const current = words[round];
  const target = current?.[0] ?? '';
  const art = current?.[1] ?? 'estrella';

  const nextLetter = useCallback(() => {
    const letters = [...target, ...shuffle(['A','E','I','O','U','M','P','S']).slice(0, 3)];
    setBag(shuffle(letters));
    setFalling({ letter: letters[0]!, col: Math.floor(COLS / 2), row: 0 });
  }, [target]);

  useEffect(() => { nextLetter(); }, [nextLetter]);

  const lock = useCallback((piece: Falling) => {
    let row = ROWS - 1;
    while (row > 0 && !board[row * COLS + piece.col]) row--;
    if (board[row * COLS + piece.col]) row++;
    if (row >= ROWS) {
      setBoard(Array(ROWS * COLS).fill(null));
      setMisses((m) => m + 1);
      tell('¡Uy! La torre llegó arriba. Empezamos otra vez.', 'try');
      nextLetter();
      return;
    }
    const next = [...board];
    next[row * COLS + piece.col] = piece.letter;
    setBoard(next);
    const word = next.slice((ROWS - 1) * COLS, ROWS * COLS).filter(Boolean).join('');
    if (word === target) {
      sfx('good'); say(target.toLowerCase());
      tell(`¡Palabra formada: ${target.toLowerCase()}!`, 'good');
      setPlaced((n) => n + 1);
      if (round + 1 >= words.length) onDone(starsFor(misses, words.length));
      else {
        setRound((n) => n + 1);
        setBoard(Array(ROWS * COLS).fill(null));
      }
      return;
    }
    const remaining = bag.slice(1);
    if (!remaining.length) {
      setMisses((m) => m + 1);
      setBoard(Array(ROWS * COLS).fill(null));
      tell('Vamos a probar otra vez. Mira las letras de la palabra.', 'try');
      nextLetter();
    } else {
      setBag(remaining);
      setFalling({ letter: remaining[0]!, col: Math.floor(COLS / 2), row: 0 });
    }
  }, [board, bag, misses, nextLetter, onDone, round, target, tell, words.length]);

  useEffect(() => {
    if (!falling) return;
    const timer = window.setInterval(() => {
      setFalling((piece) => {
        if (!piece) return null;
        if (piece.row >= ROWS - 1 || board[(piece.row + 1) * COLS + piece.col]) {
          window.setTimeout(() => lock(piece), 0);
          return null;
        }
        return { ...piece, row: piece.row + 1 };
      });
    }, 850);
    return () => clearInterval(timer);
  }, [falling, board, lock]);

  const move = (delta: number) => setFalling((p) => p ? { ...p, col: Math.max(0, Math.min(COLS - 1, p.col + delta)) } : p);
  const drop = () => {
    if (!falling) return;
    const piece = { ...falling };
    let row = piece.row;
    while (row < ROWS - 1 && !board[(row + 1) * COLS + piece.col]) row++;
    lock({ ...piece, row });
    setFalling(null);
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); drop(); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  const cells = useMemo(() => board.map((letter, i) => ({ letter, active: !!falling && i === falling.row * COLS + falling.col })), [board, falling]);

  return (
    <div className="stack word-tetris">
      <div className="card flash word-tetris-prompt">
        <Art id={art} size={76} />
        <div><p className="hint-line">Palabra {round + 1} de {words.length}</p><h2>{target.split('').join(' ')}</h2><p>¡Construye la palabra con bloques que caen!</p></div>
      </div>
      <div className="word-tetris-board" role="grid" aria-label="Tablero de letras">
        {cells.map((cell, i) => <div key={i} role="gridcell" className={`word-tetris-cell ${cell.active ? 'active' : ''} ${cell.letter ? 'filled' : ''}`}>{cell.active ? falling?.letter : cell.letter}</div>)}
      </div>
      <p className="hint-line">Coloca las letras de izquierda a derecha en la fila inferior.</p>
      <div className="row word-tetris-controls">
        <button type="button" className="btn" onClick={() => move(-1)} aria-label="Mover izquierda">◀</button>
        <button type="button" className="btn primary" onClick={drop}>⬇ Soltar</button>
        <button type="button" className="btn" onClick={() => move(1)} aria-label="Mover derecha">▶</button>
      </div>
      <Coach note={note} />
    </div>
  );
}
