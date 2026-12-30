import { useEffect, useRef, useState, type PointerEvent } from 'react';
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
  const down = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    history.current = [...history.current.slice(-9), ctx().getImageData(0, 0, 800, 800)];
    const p = point(e);
    const shape = SHAPES[tool];
    if (shape) {
      const c = ctx();
      c.save(); c.translate(...p); c.scale(1 + size / 10, 1 + size / 10); c.fillStyle = color; c.fill(new Path2D(shape)); c.restore();
      setUsed((u) => ({ stamps: u.stamps + 1, colors: [...new Set([...u.colors, color])] }));
    } else {
      last.current = p;
      stroke(p, p);
      if (tool === 'pincel') setUsed((u) => ({ ...u, colors: [...new Set([...u.colors, color])] }));
    }
  };
  const move = (e: PointerEvent) => {
    if (!last.current) return;
    const p = point(e);
    stroke(last.current, p);
    last.current = p;
  };
  const up = () => { last.current = null; };

  const save = () => canvas.current!.toBlob(async (blob) => {
    if (!blob) return;
    const file = new File([blob], 'mi-obra-magica.png', { type: 'image/png' });
    try {
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; }
    } catch { return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  return (
    <div className="stack">
      <Coach note={note} />
      <p className="hint-line">Colores: {used.colors.length}/{mission.colors}{mission.stamps ? ` · Sellos: ${used.stamps}/${mission.stamps}` : ''}</p>
      <div className="easel">
        <canvas ref={canvas} width={800} height={800} data-testid="canvas" aria-label="Lienzo para dibujar" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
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
