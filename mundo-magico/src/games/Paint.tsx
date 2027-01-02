import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, useNote, type GameProps } from '../components/ui.tsx';

const COLORS: [string, string][] = [['#ff3aa6', 'rosa'], ['#ff3b4e', 'rojo'], ['#ff9c2e', 'naranja'], ['#ffd21f', 'amarillo'], ['#2fbd5f', 'verde'], ['#2fc9e0', 'turquesa'], ['#2f7df0', 'azul'], ['#8c57ff', 'morado'], ['#8c5a2a', 'marrón'], ['#45183f', 'negro']];
const MISSIONS = [
  { text: 'Dibuja algo usando 2 colores.', colors: 2, stamps: 0, model: '' },
  { text: 'Pinta la casa: usa 3 colores y pon 2 sellos.', colors: 3, stamps: 2, model: 'casa' },
  { text: 'Pinta la mariposa con 4 colores y 3 sellos.', colors: 4, stamps: 3, model: 'mariposa' },
];
const SHAPES: Record<string, string> = {
  estrella: 'M0-22L6-8 21-7 10 3 13 18 0 10-13 18-10 3-21-7-6-8Z',
  corazón: 'M0 18C-30-4-16-28 0-10 16-28 30-4 0 18Z',
  flor: 'M0-8C-6-28 26-20 8-4 28 0 16 28 2 8-2 30-28 14-8 2-30-6-12-28 0-8Z',
};

export function Paint({ level, onDone }: GameProps) {
  const mission = MISSIONS[level - 1]!;
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<[number, number] | null>(null);
  const history = useRef<ImageData[]>([]);
  const [color, setColor] = useState(COLORS[0]![0]);
  const [size, setSize] = useState(14);
  const [tool, setTool] = useState('pincel');
  const [used, setUsed] = useState<{ colors: string[]; stamps: number }>({ colors: [], stamps: 0 });
  const [note, tell] = useNote(mission.text);

  const [cursor, setCursor] = useState<[number, number]>([400, 400]);
  const [pen, setPen] = useState(false);
  const [download, setDownload] = useState('');

  const ctx = () => canvas.current!.getContext('2d', { willReadFrequently: true })!;
  const blank = () => { const c = ctx(); c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 800, 800); };
  useEffect(blank, []);

  const point = (e: PointerEvent): [number, number] => {
    const r = canvas.current!.getBoundingClientRect();
    return [((e.clientX - r.left) * 800) / r.width, ((e.clientY - r.top) * 800) / r.height];
  };
  const stroke = (a: [number, number], b: [number, number]) => {
    const c = ctx();
    c.strokeStyle = tool === 'borrador' ? '#fffdf6' : color;
    c.lineWidth = tool === 'borrador' ? size * 3 : size;
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(...a); c.lineTo(b[0] + 0.1, b[1]); c.stroke();
  };
  const remember = () => { history.current = [...history.current.slice(-9), ctx().getImageData(0, 0, 800, 800)]; };
  /** Starts a stroke, or places a stamp. Shared by pointer and keyboard. */
  const begin = (p: [number, number]) => {
    remember();
    const shape = SHAPES[tool];
    if (shape) {
      const c = ctx();
      c.save(); c.translate(...p); c.scale(1 + size / 10, 1 + size / 10); c.fillStyle = color; c.fill(new Path2D(shape)); c.restore();
      setUsed((u) => ({ stamps: u.stamps + 1, colors: [...new Set([...u.colors, color])] }));
    } else {
      stroke(p, p);
      if (tool === 'pincel') setUsed((u) => ({ ...u, colors: [...new Set([...u.colors, color])] }));
    }
  };
  const down = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = point(e);
    begin(p);
    if (!SHAPES[tool]) last.current = p;
    setCursor(p);
  };
  const move = (e: PointerEvent) => {
    if (!last.current) return;
    const p = point(e);
    stroke(last.current, p);
    last.current = p;
  };
  const up = () => { last.current = null; };

  const key = (e: KeyboardEvent) => {
    const delta = ({ ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] } as Record<string, [number, number]>)[e.key];
    if (delta) {
      e.preventDefault();
      const p: [number, number] = [Math.min(780, Math.max(20, cursor[0] + delta[0])), Math.min(780, Math.max(20, cursor[1] + delta[1]))];
      if (pen && !SHAPES[tool]) stroke(cursor, p);
      setCursor(p);
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (e.repeat) return;
      if (SHAPES[tool]) { begin(cursor); tell('Sello puesto.'); return; }
      if (!pen) begin(cursor);
      setPen(!pen);
      tell(pen ? 'Lápiz arriba.' : 'Lápiz abajo. Muévete con las flechas.');
    }
  };

  // Built synchronously so Safari still sees the tap when the share sheet opens.
  const save = () => {
    const url = canvas.current!.toDataURL('image/png');
    const bytes = Uint8Array.from(atob(url.split(',')[1]!), (c) => c.charCodeAt(0));
    const file = new File([bytes], 'mi-obra-magica.png', { type: 'image/png' });
    const fallback = () => {
      setDownload(url);
      const a = document.createElement('a');
      a.href = url; a.download = file.name; document.body.append(a); a.click(); a.remove();
      tell('Tu dibujo está listo. Si no se descargó, toca «Descargar dibujo».');
    };
    if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
      navigator.share({ files: [file] }).catch((error: unknown) => { if ((error as Error).name !== 'AbortError') fallback(); });
    } else fallback();
  };

  return (
    <div className="stack">
      <Coach note={note} />
      <p className="hint-line">Colores: {used.colors.length}/{mission.colors}{mission.stamps ? ` · Sellos: ${used.stamps}/${mission.stamps}` : ''}</p>
      <div className="easel">
        <canvas ref={canvas} width={800} height={800} data-testid="canvas" tabIndex={0} role="application" aria-label="Lienzo para dibujar. Flechas para mover, espacio para bajar o subir el lápiz o poner un sello." onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        <span className={`cursor ${pen ? 'down' : ''}`} style={{ left: `${cursor[0] / 8}%`, top: `${cursor[1] / 8}%`, background: color }} aria-hidden="true" />
        {mission.model && <div className="outline"><Art id={mission.model} /></div>}
      </div>
      <div className="swatches">{COLORS.map(([hex, name]) => <button type="button" key={hex} className={`swatch ${color === hex ? 'on' : ''}`} style={{ background: hex }} aria-label={`Color ${name}`} aria-pressed={color === hex} onClick={() => setColor(hex)} />)}</div>
      <div className="row">{['pincel', 'borrador', ...Object.keys(SHAPES)].map((t) => <button type="button" key={t} className={`btn small ${tool === t ? 'on' : ''}`} aria-pressed={tool === t} onClick={() => setTool(t)}>{t}</button>)}</div>
      <label className="range">Grosor <input type="range" min="4" max="36" value={size} onChange={(e) => setSize(+e.target.value)} /></label>
      <div className="row">
        <button type="button" className="btn" onClick={() => { const h = history.current.pop(); if (h) ctx().putImageData(h, 0, 0); }}>Deshacer</button>
        <button type="button" className="btn" onClick={() => { history.current.push(ctx().getImageData(0, 0, 800, 800)); blank(); setUsed({ colors: [], stamps: 0 }); tell('Hoja nueva. ¡A crear!'); }}>Limpiar</button>
        <button type="button" className="btn" onClick={save}>Guardar</button>
      </div>
      {download && <a className="btn" href={download} download="mi-obra-magica.png" data-testid="download">Descargar dibujo</a>}
      <button
        type="button" className="btn primary" data-testid="done"
        onClick={() => {
          if (!used.colors.length && !used.stamps) { tell('Primero dibuja algo en la hoja.', 'try'); return; }
          const colorsOk = used.colors.length >= mission.colors, stampsOk = used.stamps >= mission.stamps;
          onDone(colorsOk && stampsOk ? 3 : colorsOk || (mission.stamps > 0 && stampsOk) ? 2 : 1);
        }}
      >¡Terminé mi obra!</button>
    </div>
  );
}
