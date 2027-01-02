import { Juice } from './components/Juice.tsx';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Art } from './art/Art.tsx';
import { GameLogo } from './art/GameLogo.tsx';
import { Pipo } from './art/Pipo.tsx';
import { PipoVoiceStudio } from './components/PipoVoiceStudio.tsx';
import { useStore } from './components/store.tsx';
import { Speaker } from './components/ui.tsx';
import { GAMES, type Game } from './games/index.ts';
import { say, sfx, stopVoice } from './lib/audio.ts';
import { LivelyPipo } from './art/LivelyPipo.tsx';
import { Moon } from './art/Moon.tsx';
import { useGaze } from './lib/gaze.ts';
import { WelcomeIntro } from './welcome/WelcomeIntro.tsx';
import { gameProgress, levelsOf } from './lib/progress.ts';
import { PRIZES, spinsAvailable } from './lib/rewards.ts';
import { Adults, useShelf, Videos } from './screens/Videos.tsx';
import { Wheel } from './screens/Wheel.tsx';
import { Podcasts } from './screens/Podcasts.tsx';
import { MusicStudio } from './screens/MusicStudio.tsx';
import { PaintStudio } from './screens/PaintStudio.tsx';

const route = () => decodeURIComponent(window.location.hash.replace(/^#\/?/, ''));

// Re-reads the route after subscribing, so a change during the first paint is never lost.
const onRoute = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};

export function App() {
  const id = useSyncExternalStore(onRoute, route);
  const [showIntro, setShowIntro] = useState(true);
  const { background } = useStore();
   useEffect(() => { window.scrollTo(0, 0); stopVoice(); }, [id]);
  const game = GAMES.find((x) => x.id === id);
  useEffect(() => { document.body.style.background = PRIZES.find((p) => p.id === background)?.bg ?? ''; }, [background]);
  return (
    <div className="app">
      {showIntro && <WelcomeIntro onClose={() => setShowIntro(false)} />}
      <Juice />
      <TopBar />
      {game ? <GameScreen key={game.id} game={game} />
        : id === 'ruleta' ? <Wheel />
          : id === 'videos' ? <Videos />
            : id === 'podcasts' ? <Podcasts />
              : id === 'musica' ? <MusicStudio />
                : id === 'pintura' ? <PaintStudio />
              : id === 'voz' ? <PipoVoiceStudio />
                : id === 'adultos' ? <Adults /> : <Home />}
    </div>
  );
}


function FriendsShowcase() {
  const scene = useRef<HTMLElement>(null);
  useGaze(scene);
  return (
    <section ref={scene} className="friends-cinema" aria-label="Pipo arriba; abajo, la jirafa, el gato, el koala, el elefante y el perrito">
      <div className="cinema-sky" aria-hidden="true"><i /><i /><i /><i /><span>✦</span><span>✧</span><span>✦</span></div>
      <div className="cinema-heading">
        <span className="cinema-kicker">UNA PANDILLA MUY ESPECIAL</span>
        <strong>¡La magia empieza juntos!</strong>
        <small>Pipo y sus amigos te acompañan en cada aventura</small>
      </div>
      <span className="cinema-moon"><Moon /></span>
      <div className="cinema-space-decor" aria-hidden="true">
        <span className="space-star space-star-one">✦</span>
        <span className="space-star space-star-two">✧</span>
        <span className="space-star space-star-three">✦</span>
        <span className="space-star space-star-four">✧</span>
        <span className="space-rocket" data-gaze-target="1">🚀</span>
        <span className="space-satellite">🛰️</span>
        <span className="space-ufo" aria-hidden="true">
          <svg viewBox="0 0 180 120" role="img" aria-label="Ovni rosa y turquesa">
            <defs>
              <linearGradient id="ufoHull" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff8ff"/><stop offset=".48" stopColor="#c9f8ff"/><stop offset="1" stopColor="#8c7bff"/></linearGradient>
              <linearGradient id="ufoDome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset=".55" stopColor="#9ef3ff"/><stop offset="1" stopColor="#edb8ff"/></linearGradient>
              <linearGradient id="ufoBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff47a" stopOpacity=".72"/><stop offset="1" stopColor="#fff47a" stopOpacity="0"/></linearGradient>
              <filter id="ufoGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <path d="M56 69 L35 116 Q90 128 145 116 L124 69Z" fill="url(#ufoBeam)" opacity=".8"/>
            <ellipse cx="90" cy="76" rx="76" ry="25" fill="#7951c9" opacity=".22"/>
            <path d="M17 67 Q90 24 163 67 Q150 94 90 96 Q30 94 17 67Z" fill="url(#ufoHull)" stroke="#7952c7" strokeWidth="4"/>
            <ellipse cx="90" cy="66" rx="74" ry="23" fill="url(#ufoHull)" stroke="#fff" strokeWidth="3"/>
            <path d="M55 61 C55 30 69 14 90 14 C111 14 125 30 125 61Z" fill="url(#ufoDome)" stroke="#8b69d6" strokeWidth="4"/>
            <ellipse cx="90" cy="59" rx="34" ry="9" fill="#fff" opacity=".45"/>
            <path d="M72 44 Q90 30 108 44" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8"/>
            <g filter="url(#ufoGlow)"><circle cx="40" cy="76" r="6" fill="#ffef65"/><circle cx="65" cy="86" r="6" fill="#ff79c8"/><circle cx="90" cy="89" r="6" fill="#8affdf"/><circle cx="115" cy="86" r="6" fill="#ff79c8"/><circle cx="140" cy="76" r="6" fill="#ffef65"/></g>
            <path d="M28 52 L18 43 M151 51 L162 41" stroke="#fff" strokeWidth="3" strokeLinecap="round"/>
            <path d="M90 5 V0 M12 92 L5 97 M168 91 L175 96" stroke="#ffe76c" strokeWidth="3" strokeLinecap="round"/>
          </svg>
        </span>
        <span className="space-saturn" aria-hidden="true">
          <svg viewBox="0 0 180 140" role="img" aria-label="Saturno dorado con anillos brillantes">
            <defs>
              <linearGradient id="saturnBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff5b4"/><stop offset=".42" stopColor="#f4bd69"/><stop offset="1" stopColor="#c77bdb"/></linearGradient>
              <linearGradient id="saturnRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff7c5"/><stop offset=".35" stopColor="#f7a8d7"/><stop offset=".7" stopColor="#a8eaff"/><stop offset="1" stopColor="#fff0a0"/></linearGradient>
              <linearGradient id="saturnBack" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#b879d6"/><stop offset=".5" stopColor="#fff0aa"/><stop offset="1" stopColor="#9b82e8"/></linearGradient>
              <filter id="saturnGlow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <ellipse cx="90" cy="72" rx="82" ry="27" transform="rotate(-17 90 72)" fill="none" stroke="url(#saturnBack)" strokeWidth="13" opacity=".85"/>
            <ellipse cx="90" cy="72" rx="82" ry="27" transform="rotate(-17 90 72)" fill="none" stroke="#fff" strokeWidth="2.5" opacity=".75"/>
            <circle cx="90" cy="68" r="39" fill="url(#saturnBody)" stroke="#d28ac1" strokeWidth="3"/>
            <path d="M56 54 Q90 68 124 54 M52 69 Q90 84 128 69 M60 87 Q90 97 120 87" fill="none" stroke="#fff0c1" strokeWidth="6" strokeLinecap="round" opacity=".7"/>
            <ellipse cx="90" cy="72" rx="82" ry="27" transform="rotate(-17 90 72)" fill="none" stroke="url(#saturnRing)" strokeWidth="11" filter="url(#saturnGlow)"/>
            <ellipse cx="90" cy="72" rx="82" ry="27" transform="rotate(-17 90 72)" fill="none" stroke="#fff" strokeWidth="2" opacity=".8"/>
            <circle cx="76" cy="63" r="4" fill="#75426e"/><circle cx="103" cy="63" r="4" fill="#75426e"/>
            <path d="M78 80 Q90 91 103 80" fill="none" stroke="#9d536e" strokeWidth="4" strokeLinecap="round"/>
            <circle cx="64" cy="75" r="5" fill="#f28caa" opacity=".8"/><circle cx="116" cy="75" r="5" fill="#f28caa" opacity=".8"/>
            <path d="M25 25 l5 10 10 5-10 5-5 10-5-10-10-5 10-5z M151 18 l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#fff3a1" opacity=".9"/>
          </svg>
        </span>
      </div>
      <svg className="cinema-rainbow" viewBox="0 0 500 240" preserveAspectRatio="none" aria-hidden="true">
        <path d="M 22 230 C 100 -5 400 -5 478 230" />
        <path d="M 34 230 C 108 12 392 12 466 230" />
        <path d="M 46 230 C 116 29 384 29 454 230" />
        <path d="M 58 230 C 124 46 376 46 442 230" />
        <path d="M 70 230 C 132 63 368 63 430 230" />
        <path d="M 82 230 C 140 80 360 80 418 230" />
        <path d="M 94 230 C 148 97 352 97 406 230" />
      </svg>
      <div className="cinema-pipo-stage">
        <button type="button" className="cinema-character cinema-pipo friend-vocal-button cinema-pipo-button" aria-label="Pipo cuenta un chiste" onClick={() => { sfx('tap'); say('¡Hola, Pupi! ¡Vamos a jugar!'); }}><div className="character-art"><LivelyPipo size={300} /></div><b>Pipo</b></button>
      </div>
      <div className="cinema-cast cinema-animal-row">
        <button type="button" className="cinema-character friend-giraffe friend-vocal-button" aria-label="Jirafa: escuchar la vocal a" onClick={() => { sfx('tap'); say('a'); }}><div className="character-art"><Art id="jirafa" size={260} /></div><span className="friend-vowel-badge" aria-hidden="true" >a</span><b>Jirafa</b></button>
        <button type="button" className="cinema-character friend-cat friend-vocal-button" aria-label="Gato: escuchar la vocal e" onClick={() => { sfx('tap'); say('e'); }}><div className="character-art"><Art id="gato" size={260} /></div><span className="friend-vowel-badge" aria-hidden="true" >e</span><b>Gato</b></button>
        <button type="button" className="cinema-character friend-koala friend-vocal-button" aria-label="Koala: escuchar la vocal i" onClick={() => { sfx('tap'); say('i'); }}><div className="character-art"><Art id="koala" size={260} /></div><span className="friend-vowel-badge" aria-hidden="true" >i</span><b>Koala</b></button>
        <button type="button" className="cinema-character friend-elephant friend-vocal-button" aria-label="Elefante: escuchar la vocal o" onClick={() => { sfx('tap'); say('o'); }}><div className="character-art"><Art id="elefante" size={260} /></div><span className="friend-vowel-badge" aria-hidden="true" >o</span><b>Elefante</b></button>
        <button type="button" className="cinema-character friend-dog friend-vocal-button" aria-label="Perrito: escuchar la vocal u" onClick={() => { sfx('tap'); say('u'); }}><div className="character-art"><Art id="perro" size={260} /></div><span className="friend-vowel-badge" aria-hidden="true" >u</span><b>Perrito</b></button>
      </div>
      <div className="cinema-confetti" aria-hidden="true">✦ ✧ ♥ ✧ ✦</div>
    </section>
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
  const { progress, prizes, reset } = useStore();
  const [shelf] = useShelf();
  const spins = spinsAvailable(progress, prizes);
  const [confirm, setConfirm] = useState(false);
  const greeting = '¡Hola, Meike! Soy Pipo. ¿Qué quieres descubrir hoy?';
  return (
    <main>
      <section className="hero">
        <div>
          <h1>¡Hola, Meike!</h1>
          <p>Soy Pipo. ¿Qué quieres descubrir hoy?</p>
          <div className="row left">
            <button type="button" className="btn" onClick={() => say(greeting)}><Speaker /> Escuchar</button>
            <button type="button" className="btn primary" onClick={() => { sfx('tap'); window.location.hash = `/${GAMES[Math.floor(Math.random() * GAMES.length)]!.id}`; }}>Sorpréndeme</button>
          </div>
        </div>
      </section>
      <FriendsShowcase />
      <nav className="extras" aria-label="Premios, vídeos y podcasts">
        <a className={`extra ${spins ? 'ready' : ''}`} href="#/ruleta"><Art id="trofeo" size={48} /><span><strong>Ruleta mágica</strong><small>{spins ? `${spins} ${spins === 1 ? 'tirada' : 'tiradas'}` : `Colección: ${prizes.length}`}</small></span></a>
        {shelf.hidden
          ? <a className="extra quiet" href="#/adultos"><Art id="libro" size={48} /><span><strong>Adultos</strong></span></a>
          : <a className="extra" href="#/videos"><Art id="oreja" size={48} /><span><strong>Vídeos</strong><small>para aprender</small></span></a>}
        <a className="extra podcast-extra" href="#/podcasts"><span className="podcast-extra-icon">🎧</span><span><strong>Radio Pipo</strong><small>Podcasts infantiles</small></span></a>
        <a className="extra music-extra" href="#/musica"><span className="music-extra-icon">🎹</span><span><strong>Estudio musical</strong><small>6 juegos de música</small></span></a>
        <a className="extra paint-extra" href="#/pintura"><span className="paint-extra-icon">🎨</span><span><strong>Galaxia de Pintura</strong><small>8 estudios creativos</small></span></a>
        <a className="extra voice-extra" href="#/voz"><span className="music-extra-icon">🎙️</span><span><strong>Voz de Pipo</strong><small>Elige cómo habla</small></span></a>
      </nav>
      <h2>Elige un juego</h2>
      <nav className="grid" aria-label="Juegos">
        {GAMES.map((g) => {
          const { best, unlocked, plays } = gameProgress(progress, g.id);
          const stars = Object.values(best).reduce((x, y) => x + y, 0);
          const total = levelsOf(g.id);
          const state = Object.keys(best).length >= total ? 'done' : plays ? 'going' : 'new';
          return (
            <a key={g.id} className={`game-card ${g.tint} ${state}`} href={`#/${g.id}`} data-testid="game-card" data-state={state}
              onClick={() => sfx('tap')}>
              {stars > 0 && <span className="badge">★ {stars}<span className="sr-only"> estrellas</span></span>}
              <span className="tile-art"><GameLogo id={g.id} title={g.title} /></span>
              <h3>{g.title}</h3>
              <p>{g.goal}</p>
              <span className="tile-levels" role="img" aria-label={`Nivel ${unlocked} de ${total} desbloqueado`}>
                {total > 3 ? <span className="wide">{Object.keys(best).length}/{total} niveles</span>
                  : Array.from({ length: total }, (_, i) => <span key={i} className={best[i + 1] ? 'won' : i < unlocked ? 'open' : 'locked'}>{i < unlocked ? i + 1 : '🔒'}</span>)}
              </span>
              <span className="status">{state === 'done' ? 'Completado' : state === 'going' ? 'Seguir' : 'Jugar'}</span>
            </a>
          );
        })}
      </nav>
      <footer>
        <div className="footer-mascot" aria-label="Pipo, el amigo peludito que abraza un corazón rojo">
          <Pipo size={230} mood="cheer" />
        </div>
        <p>Aquí puedes equivocarte, volver a intentar y celebrar cada palabra nueva.</p>
        {confirm
          ? <div className="row"><span>¿Borrar estrellas y niveles?</span><button type="button" className="btn small" onClick={() => { reset(); setConfirm(false); }}>Sí, borrar</button><button type="button" className="btn small" onClick={() => setConfirm(false)}>No</button></div>
          : <button type="button" className="link" onClick={() => setConfirm(true)}>Reiniciar progreso</button>}
        <p className="dedication">Para Meike con amor<br /><strong>Papá ❤️</strong></p>
      </footer>
    </main>
  );
}

function GameScreen({ game }: { game: Game }) {
  const { progress, finish } = useStore();
  const unlocked = gameProgress(progress, game.id).unlocked;
  const total = levelsOf(game.id);
  const label = (l: number) => (game.id === 'retro' ? `${Math.ceil(l / 3)}-${((l - 1) % 3) + 1}` : String(l));
  const [level, setLevel] = useState(unlocked);
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);

  const start = (l: number) => { setLevel(l); setResult(null); setRun((r) => r + 1); };
  const done = (stars: number) => {
    finish(game.id, level, stars);
    setResult(stars);
    sfx('win');
    say('¡Hurra! ¡Muy bien! ¡Lo has conseguido!');
    window.scrollTo(0, 0);
  };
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
        {Array.from({ length: total }, (_, i) => i + 1).map((l) => (
          <button type="button" key={l} className={`btn small ${l === level ? 'on' : ''}`} aria-pressed={l === level} disabled={l > unlocked} onClick={() => start(l)}>
            Nivel {label(l)}{l > unlocked ? ' 🔒' : ''}
          </button>
        ))}
      </div>
      {result === null ? <Play key={run} level={level} onDone={done} /> : (
        <div className="stack card finish" data-testid="finish">
          <Pipo mood="cheer" size={180} />
          <h2>¡Lo lograste!</h2>
          <div className="row" role="img" aria-label={`${result} estrellas`}>{[1, 2, 3].map((n) => <span key={n} className={n <= result ? 'earned' : 'faded'}><Art id="estrella" size={72} /></span>)}</div>
          <a className="btn" href="#/ruleta">Ir a la ruleta</a>
          <button type="button" className="btn" onClick={() => start(level)}>Jugar otra vez</button>
          {level < total && <button type="button" className="btn primary" onClick={() => start(level + 1)}>Siguiente nivel</button>}
          <a className="btn" href="#/">Elegir otro juego</a>
        </div>
      )}
    </main>
  );
}
