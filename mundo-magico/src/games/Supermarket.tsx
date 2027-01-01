import { useMemo, useState } from 'react';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';
import { say, sfx } from '../lib/audio.ts';
import { starsFor } from '../lib/logic.ts';

type Product = { id: string; name: string; emoji: string; price: number; shelf: string };
const LIST: Product[] = [
  { id: 'leche', name: 'Leche', emoji: '🥛', price: 2, shelf: 'Lácteos' },
  { id: 'carne', name: 'Carne', emoji: '🥩', price: 5, shelf: 'Carnicería' },
  { id: 'verduras', name: 'Vegetales', emoji: '🥦', price: 3, shelf: 'Frutería' },
  { id: 'queso', name: 'Queso', emoji: '🧀', price: 3, shelf: 'Lácteos' },
  { id: 'chocomelk', name: 'Chocomel', emoji: '🥤', price: 2, shelf: 'Bebidas' },
  { id: 'chocolate', name: 'Chocolate', emoji: '🍫', price: 2, shelf: 'Dulces' },
  { id: 'helados', name: 'Helados', emoji: '🍦', price: 3, shelf: 'Congelados' },
];
const CASHIER_QUESTIONS = [
  { q: '¿Qué debes hacer antes de pagar?', options: ['Guardar la compra en la cesta', 'Salir corriendo', 'Dejar la comida'], answer: 0, hint: '¡Primero ponemos todo en la cesta!' },
  { q: '¿Qué recibes después de pagar?', options: ['Un recibo', 'Una bicicleta', 'Un balón'], answer: 0, hint: 'La cajera te da un recibo.' },
  { q: '¿Qué hacemos si la cajera nos saluda?', options: ['Saludar con educación', 'Gritar', 'Ignorarla'], answer: 0, hint: 'Decimos hola y somos amables.' },
];
export function Supermarket({ level, onDone }: GameProps) {
  const required = useMemo(() => LIST, []);
  const [basket, setBasket] = useState<string[]>([]);
  const [stage, setStage] = useState<'shop' | 'cashier' | 'payment' | 'done'>('shop');
  const [answer, setAnswer] = useState<number | null>(null);
  const [paid, setPaid] = useState(false);
  const [note, tell] = useNote('¡Bienvenida al supermercado! Busca los siete productos de tu lista.');
  const total = required.reduce((sum, p) => sum + p.price, 0);
  const currentQuestion = CASHIER_QUESTIONS[(level - 1) % CASHIER_QUESTIONS.length]!;
  const add = (p: Product) => {
    if (basket.includes(p.id)) return;
    setBasket((items) => [...items, p.id]);
    sfx('coin');
    say(p.name);
    tell(`¡Muy bien! Has encontrado ${p.name.toLowerCase()}.`, 'good');
  };
  const checkout = () => {
    if (basket.length !== required.length) return;
    setStage('cashier'); setAnswer(null);
    tell('¡Has encontrado todo! Vamos a la caja.', 'good'); sfx('good');
  };
  const choose = (i: number) => {
    setAnswer(i);
    if (i === currentQuestion.answer) { sfx('good'); say('¡Correcto!'); tell('¡Muy bien! La cajera está contenta.', 'good'); }
    else { sfx('bump'); tell(currentQuestion.hint, 'try'); }
  };
  const pay = () => { setPaid(true); setStage('done'); sfx('win'); say('¡Compra pagada! ¡Excelente trabajo!'); };
  return <div className="stack market-game">
    <div className="market-hud"><span>🛒 Lista de la compra</span><strong>{basket.length} / {required.length}</strong><div className="market-progress"><span style={{ width: `${basket.length / required.length * 100}%` }} /></div></div>
    {stage === 'shop' && <>
      <p className="hint-line">Toca los productos de las estanterías para guardarlos en tu cesta.</p>
      <section className="market-scene" aria-label="Supermercado 3D de bloques">
        <div className="market-sign">🏪 SUPERMERCADO MÁGICO</div>
        <div className="market-aisle">
          {['Lácteos', 'Carnicería', 'Frutería', 'Bebidas', 'Dulces', 'Congelados'].map((shelf) => <div className="market-shelf" key={shelf}>
            <strong>{shelf}</strong><div className="market-products">{required.filter((p) => p.shelf === shelf).map((p) => <button type="button" key={p.id} className={basket.includes(p.id) ? 'market-product collected' : 'market-product'} disabled={basket.includes(p.id)} onClick={() => add(p)} aria-label={`${p.name}, ${p.price} euros`}>
              <span>{p.emoji}</span><b>{p.name}</b><small>{p.price} €</small>{basket.includes(p.id) && <i>✓</i>}
            </button>)}</div>
          </div>)}
        </div><div className="market-floor">🧺 TU CESTA · {basket.length} PRODUCTOS</div>
      </section>
      <div className="market-basket">{required.filter((p) => basket.includes(p.id)).map((p) => <span key={p.id}>{p.emoji}</span>)}</div>
      <button type="button" className="btn primary big-btn" disabled={basket.length !== required.length} onClick={checkout}>Ir a la caja →</button>
    </>}
    {stage === 'cashier' && <section className="market-checkout card">
      <div className="cashier-avatar">👩‍💼</div><h2>¡Hola! Soy la cajera Ana.</h2><p>Has traído todos tus productos. Vamos a practicar buenos modales.</p>
      <h3>{currentQuestion.q}</h3><div className="options">{currentQuestion.options.map((option, i) => <button type="button" key={option} className={answer === i ? (i === currentQuestion.answer ? 'option right' : 'option wrong') : 'option'} onClick={() => choose(i)}>{option}</button>)}</div>
      {answer === currentQuestion.answer && <button type="button" className="btn primary" onClick={() => setStage('payment')}>Continuar al pago →</button>}
    </section>}
    {stage === 'payment' && <section className="market-checkout card">
      <div className="cashier-avatar">🧾</div><h2>Vamos a pagar</h2><p>La cajera ha pasado todos los productos por la caja.</p>
      <div className="market-receipt"><strong>RECIBO DE COMPRA</strong>{required.map((p) => <div key={p.id}><span>{p.emoji} {p.name}</span><b>{p.price} €</b></div>)}<hr/><div className="receipt-total"><strong>TOTAL</strong><strong>{total} €</strong></div></div>
      <p>¿Cómo puedes pagar en la caja?</p><div className="options two"><button type="button" className="option" onClick={pay}>💳 Con tarjeta</button><button type="button" className="option" onClick={pay}>💶 Con dinero</button></div>
    </section>}
    {stage === 'done' && <section className="market-checkout card finish"><div className="cashier-avatar">🎉</div><h2>¡Compra pagada!</h2><p>Has encontrado todo, saludado a la cajera y pagado {total} €. ¡Eres una gran compradora!</p><div className="market-basket">{required.map((p) => <span key={p.id}>{p.emoji}</span>)}</div><button type="button" className="btn primary" onClick={() => onDone(starsFor(0, required.length))}>¡Recoger mis estrellas!</button></section>}
    <Coach note={note} />
  </div>;
}
