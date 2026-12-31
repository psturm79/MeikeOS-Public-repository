import { useState, type FormEvent } from 'react';
import { Pipo } from '../art/Pipo.tsx';
import { kidsVideoId, parseShelf, TOPICS, videoUrl, type Video, type VideoShelf } from '../lib/videos.ts';

const KEY = 'meikeVideos';
const load = () => { try { return parseShelf(localStorage.getItem(KEY)); } catch { return parseShelf(null); } };

export function useShelf() {
  const [shelf, setShelf] = useState(load);
  const save = (next: VideoShelf) => { setShelf(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ } };
  return [shelf, save] as const;
}

export function Videos() {
  const [shelf] = useShelf();
  const [leaving, setLeaving] = useState<Video | null>(null);
  return (
    <main className="game">
      <div className="game-head"><a className="btn small" href="#/">← Juegos</a><a className="btn small" href="#/adultos">Zona de adultos</a></div>
      <h1>Vídeos para aprender</h1>
      {shelf.hidden ? <p>Esta sección está escondida. Un adulto puede activarla.</p> : (
        <div className="stack">
          <p className="goal">Se abren fuera de la aplicación, en YouTube Kids, y necesitan internet.</p>
          {!shelf.items.length && <div className="card flash"><Pipo size={120} mood="think" /><p>Todavía no hay vídeos aprobados. Pide a un adulto que elija algunos.</p></div>}
          {leaving ? (
            <div className="card flash" role="alertdialog" aria-labelledby="leave-title">
              <h2 id="leave-title">Vas a salir de Mundo Mágico</h2>
              <p>Se abrirá «{leaving.title}» en YouTube Kids. ¿Hay un adulto contigo?</p>
              <a className="btn primary" href={videoUrl(leaving.id)} target="_blank" rel="noopener noreferrer" onClick={() => setLeaving(null)}>Sí, abrir vídeo</a>
              <button type="button" className="btn" onClick={() => setLeaving(null)}>Quedarme aquí</button>
            </div>
          ) : shelf.items.map((v) => (
            <button type="button" key={v.id} className="option video" onClick={() => setLeaving(v)}>
              <strong>{v.title}</strong><small>{v.topic} · {v.lang} · {v.age} · YouTube Kids</small>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}

export function Adults() {
  const [shelf, save] = useShelf();
  const [[a, b]] = useState(() => [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  const unlock = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (Number(new FormData(e.currentTarget).get('answer')) === a! * b!) setOpen(true);
    else setError('No es correcto.');
  };
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form);
    const id = kidsVideoId(String(data.get('url')));
    const title = String(data.get('title')).trim();
    if (!id) { setError('Solo se admiten enlaces https://www.youtubekids.com/watch?v=…'); return; }
    if (!title) { setError('Escribe un título.'); return; }
    const video = { id, title, topic: String(data.get('topic')), lang: 'Español', age: String(data.get('age')).trim() || '9 años' };
    save({ ...shelf, items: [...shelf.items.filter((v) => v.id !== id), video] });
    setError(''); form.reset();
  };

  return (
    <main className="game">
      <div className="game-head"><a className="btn small" href="#/">← Juegos</a></div>
      <h1>Zona de adultos</h1>
      {!open ? (
        <form className="stack card" onSubmit={unlock}>
          <label className="field">¿Cuánto es {a} × {b}? <input name="answer" inputMode="numeric" autoComplete="off" /></label>
          <button type="submit" className="btn primary">Entrar</button>
        </form>
      ) : (
        <div className="stack">
          <p className="goal">Mira cada vídeo completo antes de aprobarlo y comprueba que se abre en YouTube Kids. Esta lista se guarda solo en este dispositivo y no sustituye los controles parentales.</p>
          <form className="stack card" onSubmit={add}>
            <label className="field">Enlace de YouTube Kids <input name="url" type="url" required /></label>
            <label className="field">Título <input name="title" required maxLength={80} /></label>
            <label className="field">Tema <select name="topic">{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></label>
            <label className="field">Edad recomendada <input name="age" defaultValue="9 años" maxLength={20} /></label>
            <button type="submit" className="btn primary">Aprobar vídeo</button>
          </form>
          {shelf.items.map((v) => (
            <div key={v.id} className="card row"><strong>{v.title}</strong><button type="button" className="btn small" onClick={() => save({ ...shelf, items: shelf.items.filter((x) => x.id !== v.id) })}>Quitar</button></div>
          ))}
          <button type="button" className="btn" aria-pressed={shelf.hidden} onClick={() => save({ ...shelf, hidden: !shelf.hidden })}>{shelf.hidden ? 'Mostrar la sección de vídeos' : 'Esconder la sección de vídeos'}</button>
        </div>
      )}
      <p role="alert">{error}</p>
    </main>
  );
}
