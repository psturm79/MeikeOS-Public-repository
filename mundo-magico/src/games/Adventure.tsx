import { useEffect, useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Pipo } from '../art/Pipo.tsx';
import { Ask, Speaker, type GameProps } from '../components/ui.tsx';
import { STORIES } from '../data/content.ts';
import { say, sfx, startAdventureMusic, stopAdventureMusic } from '../lib/audio.ts';
import { starsFor } from '../lib/logic.ts';

export function Adventure({ level, onDone }: GameProps) {
  const story = STORIES[level - 1]!;
  const [at, setAt] = useState(0);
  const [asked, setAsked] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [meaning, setMeaning] = useState('');
  const [musicOn, setMusicOn] = useState(false);
  const scene = story.scenes[at]!;
  const pending = scene.ask && !asked.includes(at);

  useEffect(() => () => {
    // Stop the adventure soundtrack when leaving this game.
    stopAdventureMusic();
  }, []);

  const toggleMusic = () => {
    if (musicOn) {
      stopAdventureMusic();
      setMusicOn(false);
      return;
    }
    startAdventureMusic();
    setMusicOn(true);
  };

  return (
    <div className="stack">
      <div className={`scene ${story.sky}`}>
        <Pipo size={130} />
        {scene.art.map((a) => <Art key={a} id={a} label={a} size={92} />)}
      </div>
      <div className="row">
        <button type="button" className={`btn small ${musicOn ? 'on' : ''}`} aria-pressed={musicOn} onClick={toggleMusic}>
          {musicOn ? '🔊 Música activada' : '🎵 Activar música'}
        </button>
      </div>
      <h3>{story.title}</h3>
      <p className="story-text" data-testid="story">{scene.text}</p>
      <div className="row">
        <button type="button" className="btn" onClick={() => say(scene.text)}><Speaker /> Escuchar</button>
        {scene.vocab.map(([w, m]) => <button type="button" key={w} className="chip" onClick={() => { setMeaning(`${w}: ${m}`); say(`${w}. ${m}`); }}>{w}</button>)}
      </div>
      {meaning && <p className="hint-line" role="status">{meaning}</p>}
      {pending ? (
        <Ask key={at} question={scene.ask!} button="Seguir la aventura" onMiss={() => setMisses((m) => m + 1)} onRight={() => setAsked([...asked, at])} />
      ) : scene.choices.length ? (
        <div className="stack">
          <p className="question">¿Qué hace Pipo?</p>
          {scene.choices.map(([text, to]) => <button type="button" key={text} className="option choice" onClick={() => { sfx('tap'); setMeaning(''); setAt(to); }}>{text}</button>)}
        </div>
      ) : (
        <button type="button" className="btn primary" data-testid="next" onClick={() => onDone(starsFor(misses, 3))}>Fin del cuento</button>
      )}
    </div>
  );
}
