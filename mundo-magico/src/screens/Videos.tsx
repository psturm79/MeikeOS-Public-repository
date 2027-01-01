import { useState, type FormEvent } from 'react';
import { Pipo } from '../art/Pipo.tsx';
import { kidsVideoId, parseShelf, TOPICS, type Video, type VideoShelf } from '../lib/videos.ts';

const KEY = 'meikeVideos';
const load = () => { try { return parseShelf(localStorage.getItem(KEY)); } catch { return parseShelf(null); } };

export function useShelf() {
  const [shelf, setShelf] = useState(load);
  const save = (next: VideoShelf) => { setShelf(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ } };
  return [shelf, save] as const;
}

export function Videos() {
  const [shelf] = useShelf();
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [confirmExternal, setConfirmExternal] = useState(false);
  return (
    <main className="game">
      <div className="game-head"><a className="btn small" href="#/">← Juegos</a><a className="btn small" href="#/adultos">Zona de adultos</a></div>
      <h1>Vídeos para aprender</h1>
      {shelf.hidden ? <p>Esta sección está escondida. Un adulto puede activarla.</p> : (
        <div className="stack">
          <p className="goal">Elige un vídeo y míralo aquí mismo, dentro de Mundo Mágico.</p>
          {!shelf.items.length && <div className="card flash"><Pipo size={120} mood="think" /><p>Todavía no hay vídeos aprobados. Pide a un adulto que elija algunos.</p></div>}
          {activeVideo ? (
            <section className="card video-player" aria-label={`Reproductor de ${activeVideo.title}`}>
              <div className="video-player-head">
                <div><h2>{activeVideo.title}</h2><p>{activeVideo.topic} · {activeVideo.lang} · {activeVideo.age}</p></div>
                <button type="button" className="btn small" onClick={() => setActiveVideo(null)} aria-label="Cerrar vídeo">✕ Cerrar</button>
              </div>
              <div className="video-frame">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeVideo.id}?playsinline=1&rel=0`}
                  title={`Vídeo: ${activeVideo.title}`}
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
              <p className="video-note">Si el reproductor integrado no carga, puedes abrir el vídeo directamente en YouTube.</p>
              <button type="button" className="btn small" onClick={() => setConfirmExternal(true)}>▶ Abrir vídeo en YouTube</button>
              {confirmExternal && (
                <div className="adult-dialog-backdrop">
                  <section className="card adult-dialog" role="alertdialog" aria-modal="true" aria-labelledby="external-video-title">
                    <h2 id="external-video-title">Vas a salir de Mundo Mágico</h2>
                    <p>El vídeo se abrirá en YouTube, fuera de esta aplicación.</p>
                    <div className="row">
                      <button type="button" className="btn small" onClick={() => setConfirmExternal(false)}>Quedarme aquí</button>
                      <a className="btn primary small" href={`https://www.youtube.com/watch?v=${activeVideo.id}`} target="_blank" rel="noreferrer">Sí, abrir vídeo</a>
                    </div>
                  </section>
                </div>
              )}
            </section>
          ) : shelf.items.map((v) => (
            <button type="button" key={v.id} className="option video video-choice" onClick={() => setActiveVideo(v)}>
              <span className="video-play" aria-hidden="true">▶</span>
              <strong>{v.title}</strong><small>{v.topic} · {v.lang} · {v.age}</small>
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
    if (!id) { setError('Pega un enlace de YouTube válido (youtube.com/watch o youtu.be).'); return; }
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
          <p className="goal">Mira cada vídeo completo antes de aprobarlo y comprueba que el contenido es apropiado para Meike. Esta lista se guarda solo en este dispositivo y no sustituye los controles parentales.</p>
          <form className="stack card" onSubmit={add}>
            <label className="field">Enlace de YouTube <input name="url" type="url" required /></label>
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
