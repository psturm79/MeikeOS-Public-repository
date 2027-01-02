import { useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Ask, Coach, Speaker, useNote, type GameProps } from '../components/ui.tsx';
import { READINGS } from '../data/content.ts';
import { say } from '../lib/audio.ts';
import { shuffle, starsFor } from '../lib/logic.ts';

export function Detective({ level, onDone }: GameProps) {
  const reading = READINGS[level - 1]!;
  const [step, setStep] = useState(0); // 0 read · 1 order events · 2+ questions
  const [misses, setMisses] = useState(0);
  const [order, setOrder] = useState<string[]>([]);
  const [events] = useState(() => { const s = shuffle(reading.events); return s.join() === reading.events.join() ? s.reverse() : s; });
  const [note, tell] = useNote('Lee la historia. Toca las palabras subrayadas.');
  const miss = () => setMisses((m) => m + 1);

  const text = (
    <p className="story-text">
      {reading.text.split(' ').map((w, i) => {
        const key = w.replace(/[.,]/g, '');
        const meaning = reading.glossary[key];
        return <span key={i}>{meaning ? <button type="button" className="gloss" onClick={() => { tell(`${key}: ${meaning}.`); say(`${key}. ${meaning}`); }}>{w}</button> : w}{' '}</span>;
      })}
    </p>
  );

  if (step >= 2) {
    const i = step - 2;
    return (
      <Ask key={i} question={reading.questions[i]!} onMiss={miss}
        button={i + 1 < reading.questions.length ? 'Siguiente pregunta' : 'Caso resuelto'}
        onRight={() => (i + 1 < reading.questions.length ? setStep(step + 1) : onDone(starsFor(misses, 4)))}>
        <details><summary>Volver a mirar la historia</summary><p className="story-text">{reading.text}</p></details>
      </Ask>
    );
  }

  return (
    <div className="stack">
      <div className="card flash"><Art id={reading.art} label={reading.art} size={100} /><h3>{reading.title}</h3></div>
      {text}
      <button type="button" className="btn" onClick={() => say(reading.text, 0.85)}><Speaker /> Escuchar la historia</button>
      {step === 0 && <button type="button" className="btn primary" data-testid="start" onClick={() => { setStep(1); tell('¿Qué pasó primero? Toca en orden.'); }}>Ya leí, ¡a investigar!</button>}
      {step === 1 && (
        <>
          <p className="question">Ordena lo que pasó</p>
          {events.map((e) => (
            <button
              type="button" key={e} className={`option ${order.includes(e) ? 'right' : ''}`} disabled={order.includes(e)}
              data-order={reading.events.indexOf(e)}
              onClick={() => {
                if (reading.events[order.length] !== e) { miss(); tell('Eso pasó en otro momento. Vuelve a leer.', 'try'); return; }
                setOrder([...order, e]);
                tell('¡Buena pista!', 'good');
              }}
            >{order.includes(e) ? `${order.indexOf(e) + 1}. ` : ''}{e}</button>
          ))}
          {order.length === events.length && <button type="button" className="btn primary" data-testid="next" onClick={() => setStep(2)}>Responder preguntas</button>}
        </>
      )}
      <Coach note={note} />
    </div>
  );
}
