import { useEffect, useRef, useState } from 'react';
import { Art } from './art/Art.tsx';
import { Pipo } from './art/Pipo.tsx';
import { useStore } from './components/store.tsx';
import { Speaker } from './components/ui.tsx';
import { GAMES, type Game } from './games/index.ts';
import { say, sfx } from './lib/audio.ts';
import { gameProgress, LEVELS } from './lib/progress.ts';

const route = () => decodeURIComponent(window.location.hash.replace(/^#\/?/, ''));

export function App() {
  const [id, setId] = useState(route);
  useEffect(() => {
    const change = () => { setId(route()); window.scrollTo(0, 0); window.speechSynthesis?.cancel(); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  const game = GAMES.find((x) => x.id === id);
  return (
    <div className="app">
      <TopBar />
      {game ? <GameScreen key={game.id} game={game} /> : <Home />}
    </div>
  );
}

function TopBar() {
  const { progress, sound, toggleSound } = useStore();
  return (
    <header className="topbar">
      <a className="brand" href="#/"><Art id="corazón" size={40} /><span><strong>Mundo Mágico</strong><small>de Meike</small></span></a>
      <button type="button" className="pill" aria-pressed={sound} onClick={toggleSound}><Speaker />{sound ? 'Sí' : 'No'}<span className="sr-only"> sonido</span></button>
      <span className="pill" data-testid="stars"><Art id="estrella" size={24} />{progress.stars}<span className="sr-only"> estrellas</span></span>
    </header>
  );
}

function Home() {
  const { progress, reset } = useStore();
  const [confirm, setConfirm] = useState(false);
  const greeting = '¡Hola, Meike! Soy Pipo. ¿Qué quieres descubrir hoy?';
  return (
    <main>
      <section className="hero">
        <Pipo size={170} />
        <div>
          <h1>¡Hola, Meike!</h1>
          <p>Soy Pipo. ¿Qué quieres descubrir hoy?</p>
          <div className="row left">
            <button type="button" className="btn" onClick={() => say(greeting)}><Speaker /> Escuchar</button>
            <button type="button" className="btn primary" onClick={() => { sfx('tap'); window.location.hash = `/${GAMES[Math.floor(Math.random() * GAMES.length)]!.id}`; }}>Sorpréndeme</button>
          </div>
        </div>
      </section>
      <h2>Elige un juego</h2>
      <nav className="grid" aria-label="Juegos">
        {GAMES.map((g) => {
          const best = Object.values(gameProgress(progress, g.id).best).reduce((a, b) => a + b, 0);
          return (
            <a key={g.id} className={`game-card ${g.tint}`} href={`#/${g.id}`} data-testid="game-card">
              <Art id={g.art} size={88} />
              <h3>{g.title}</h3>
              <p>{g.goal}</p>
              <span className="meter" role="img" aria-label={`${best} de ${LEVELS * 3} estrellas`}><span style={{ width: `${(best / (LEVELS * 3)) * 100}%` }} /></span>
            </a>
          );
        })}
      </nav>
      <footer>
        <p>Aquí puedes equivocarte, volver a intentar y celebrar cada palabra nueva.</p>
        {confirm
          ? <div className="row"><span>¿Borrar estrellas y niveles?</span><button type="button" className="btn small" onClick={() => { reset(); setConfirm(false); }}>Sí, borrar</button><button type="button" className="btn small" onClick={() => setConfirm(false)}>No</button></div>
          : <button type="button" className="link" onClick={() => setConfirm(true)}>Reiniciar progreso</button>}
      </footer>
    </main>
  );
}

function GameScreen({ game }: { game: Game }) {
  const { progress, finish } = useStore();
  const unlocked = gameProgress(progress, game.id).unlocked;
  const [level, setLevel] = useState(unlocked);
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);

  const start = (l: number) => { setLevel(l); setResult(null); setRun((r) => r + 1); };
  const done = (stars: number) => { finish(game.id, level, stars); setResult(stars); sfx('win'); window.scrollTo(0, 0); };
  const { Play } = game;

  return (
    <main className="game">
      <div className="game-head">
        <a className="btn small" href="#/">← Juegos</a>
        <button type="button" className="btn small" onClick={() => start(level)}>Reiniciar</button>
      </div>
      <h1 ref={title} tabIndex={-1}>{game.title}</h1>
      <p className="goal">{game.goal}</p>
      <div className="levels" role="group" aria-label="Nivel">
        {Array.from({ length: LEVELS }, (_, i) => i + 1).map((l) => (
          <button type="button" key={l} className={`btn small ${l === level ? 'on' : ''}`} aria-pressed={l === level} disabled={l > unlocked} onClick={() => start(l)}>
            Nivel {l}{l > unlocked ? ' 🔒' : ''}
          </button>
        ))}
      </div>
      {result === null ? <Play key={run} level={level} onDone={done} /> : (
        <div className="stack card finish" data-testid="finish">
          <Pipo mood="cheer" size={180} />
          <h2>¡Lo lograste!</h2>
          <div className="row" role="img" aria-label={`${result} estrellas`}>{[1, 2, 3].map((n) => <span key={n} className={n <= result ? 'earned' : 'faded'}><Art id="estrella" size={72} /></span>)}</div>
          <button type="button" className="btn" onClick={() => start(level)}>Jugar otra vez</button>
          {level < LEVELS && <button type="button" className="btn primary" onClick={() => start(level + 1)}>Siguiente nivel</button>}
          <a className="btn" href="#/">Elegir otro juego</a>
        </div>
      )}
    </main>
  );
}
