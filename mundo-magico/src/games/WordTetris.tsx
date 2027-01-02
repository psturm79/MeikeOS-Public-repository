import { useCallback, useEffect, useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { say, sfx } from '../lib/audio.ts';
import { starsFor } from '../lib/logic.ts';

const WORDS = [
  [['SOL', 'sol'], ['GATO', 'gato'], ['LUNA', 'luna'], ['FLOR', 'flor']],
  [['PERRO', 'perro'], ['QUESO', 'queso'], ['BARCO', 'barco'], ['NUBE', 'nube']],
  [['MARIPOSA', 'mariposa'], ['TORTUGA', 'tortuga'], ['ESTRELLA', 'estrella'], ['MOCHILA', 'mochila']],
] as const;
const ROWS = 8;
const COLS = 9;
type Piece = { col: number; row: number };

export function WordTetris({ level, onDone }: GameProps) {
  const words = WORDS[level - 1]!;
  const [round, setRound] = useState(0);
  const [placed, setPlaced] = useState(0);
  const [piece, setPiece] = useState<Piece>({ col: 4, row: 0 });
  const [misses, setMisses] = useState(0);
  const [board, setBoard] = useState<(string | null)[]>(Array(ROWS * COLS).fill(null));
  const [note, tell] = useNote('Mueve el bloque y suéltalo en la columna que sigue para formar la palabra.');
  const [paused, setPaused] = useState(false);
  const [roundKey, setRoundKey] = useState(0);
  const [finished, setFinished] = useState(false);
  const [word, art] = words[round]!;
  const letter = word[placed]!;
  const expectedCol = placed;

  const resetWord = useCallback(() => {
    setPlaced(0);
    setBoard(Array(ROWS * COLS).fill(null));
    setPiece({ col: 4, row: 0 });
    setRoundKey((n) => n + 1);
  }, []);

  const land = useCallback((at: Piece) => {
    if (at.col !== expectedCol) {
      setMisses((n) => n + 1);
      tell('¡Casi! Coloca las letras de izquierda a derecha. Inténtalo otra vez.', 'try');
      resetWord();
      return;
    }
    const next = [...board];
    next[(ROWS - 1) * COLS + at.col] = letter;
    setBoard(next);
    sfx('good');
    say(letter.toLowerCase());
    if (placed + 1 === word.length) {
      tell(`¡Formaste «${word.toLowerCase()}»! ¡Muy bien!`, 'good');
      say(word.toLowerCase());
      if (round + 1 === words.length) {
        setFinished(true);
        window.setTimeout(() => onDone(starsFor(misses, words.length)), 850);
      } else {
        window.setTimeout(() => {
          setRound((n) => n + 1);
          setPlaced(0);
          setBoard(Array(ROWS * COLS).fill(null));
          setPiece({ col: 4, row: 0 });
          setRoundKey((n) => n + 1);
        }, 850);
      }
    } else {
      setPlaced((n) => n + 1);
      setPiece({ col: 4, row: 0 });
    }
  }, [board, expectedCol, letter, misses, onDone, placed, resetWord, round, tell, word, words.length]);

  useEffect(() => {
    if (paused || finished) return;
    const timer = window.setInterval(() => {
      setPiece((p) => {
        if (p.row >= ROWS - 1) {
          window.setTimeout(() => land(p), 0);
          return p;
        }
        return { ...p, row: p.row + 1 };
      });
    }, 850);
    return () => clearInterval(timer);
  }, [land, paused, finished, roundKey]);

  const move = (delta: number) => setPiece((p) => ({ ...p, col: Math.max(0, Math.min(COLS - 1, p.col + delta)) }));
  const drop = () => {
    if (paused || finished) return;
    land({ ...piece, row: ROWS - 1 });
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); drop(); }
      if (e.key === 'Escape') setPaused((p) => !p);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  return (
    <div className="stack word-tetris">
      <div className="card flash word-tetris-prompt">
        <Art id={art} size={72} />
        <div><p className="hint-line">Palabra {round + 1} de {words.length}</p><h2>{word.split('').join(' ')}</h2><p>¡Encaja las letras en orden!</p></div>
      </div>
      <div className="word-tetris-board" role="grid" aria-label="Tablero de bloques de letras">
        {Array.from({ length: ROWS }, (_, row) => Array.from({ length: COLS }, (_, col) => {
          const index = row * COLS + col;
          const active = piece.row === row && piece.col === col;
          return <div key={index} role="gridcell" className={`word-tetris-cell ${active ? 'active' : ''} ${board[index] ? 'filled' : ''}`}>{board[index] ?? (active ? letter : '')}</div>;
        }))}
      </div>
      <p className="hint-line">Siguiente letra: <strong>{letter}</strong> · Bloques colocados: {placed}/{word.length}</p>
      <div className="row word-tetris-controls">
        <button type="button" className="btn" onClick={() => move(-1)} disabled={paused || finished} aria-label="Mover izquierda">◀</button>
        <button type="button" className="btn primary" onClick={drop} disabled={paused || finished}>⬇ Soltar</button>
        <button type="button" className="btn" onClick={() => move(1)} disabled={paused || finished} aria-label="Mover derecha">▶</button>
        <button type="button" className="btn small" onClick={() => setPaused((p) => !p)}>{paused ? 'Continuar' : 'Pausa'}</button>
      </div>
      <Coach note={note} />
    </div>
  );
}
