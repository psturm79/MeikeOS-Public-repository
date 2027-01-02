import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Pipo } from '../art/Pipo.tsx';

type Mode = 'libre' | 'spray' | 'acuarela' | 'neon' | 'pixel' | 'simetria' | 'plantillas' | 'formas';
const MODES: { id: Mode; name: string; emoji: string; note: string; color: string }[] = [
  { id: 'libre', name: 'Lienzo libre', emoji: '🖌️', note: 'Pinceles suaves y trazos creativos', color: '#ff5ca8' },
  { id: 'spray', name: 'Laboratorio spray', emoji: '🎨', note: 'Aerosol, salpicaduras y estrellas', color: '#9b6bff' },
  { id: 'acuarela', name: 'Acuarela mágica', emoji: '🌈', note: 'Capas translúcidas y mezclas', color: '#39bde0' },
  { id: 'neon', name: 'Neón galáctico', emoji: '✨', note: 'Luz brillante sobre noche espacial', color: '#23d9cf' },
  { id: 'pixel', name: 'Pixel atelier', emoji: '👾', note: 'Arte retro cuadro a cuadro', color: '#ffb83f' },
  { id: 'simetria', name: 'Mandala cósmico', emoji: '🌸', note: 'Simetría radial en 6 y 12 partes', color: '#f06ac1' },
  { id: 'plantillas', name: 'Fábrica de plantillas', emoji: '🦋', note: 'Colorea criaturas y mundos fantásticos', color: '#67c98e' },
  { id: 'formas', name: 'Escultor de formas', emoji: '💎', note: 'Crea con sellos, figuras y patrones', color: '#6f8cff' },
];
const COLORS = ['#ff3e9d','#ff5a55','#ff9e38','#ffd83d','#71d65c','#20cdb8','#35a8ff','#8065ff','#c15ce8','#7540a5','#40244d','#ffffff','#20243a','#9b6b55'];
const TEMPLATES = [
  { id: 'mariposa', name: 'Mariposa', emoji: '🦋' },
  { id: 'cohete', name: 'Cohete', emoji: '🚀' },
  { id: 'castillo', name: 'Castillo', emoji: '🏰' },
  { id: 'gato', name: 'Gatito', emoji: '🐱' },
  { id: 'flor', name: 'Jardín', emoji: '🌼' },
  { id: 'planeta', name: 'Planeta', emoji: '🪐' },
];
const TEMPLATE_PATHS: Record<string, string> = {
  mariposa: 'M600 340 C470 80 220 140 300 360 C360 500 510 470 600 340 C690 470 840 500 900 360 C980 140 730 80 600 340 M600 340 C520 450 530 610 600 650 C670 610 680 450 600 340 M600 340 Q550 250 510 190 M600 340 Q650 250 690 190',
  cohete: 'M600 130 C430 300 460 520 600 570 C740 520 770 300 600 130 M500 470 L400 600 L530 550 M700 470 L800 600 L670 550 M540 560 Q500 680 600 720 Q700 680 660 560 M600 250 A55 55 0 1 0 600 360 A55 55 0 1 0 600 250',
  castillo: 'M280 650 V340 H390 V250 H490 V340 H710 V250 H810 V340 H920 V650 Z M390 250 V170 H490 V250 M710 250 V170 H810 V250 M540 650 V500 Q600 420 660 500 V650 M340 410 H430 V500 H340 Z M770 410 H860 V500 H770 Z',
  gato: 'M390 300 L350 120 L510 230 Q600 190 690 230 L850 120 L810 300 Q900 500 730 620 Q600 700 470 620 Q300 500 390 300 M500 430 A20 25 0 1 0 500 480 A20 25 0 1 0 500 430 M700 430 A20 25 0 1 0 700 480 A20 25 0 1 0 700 430 M550 530 Q600 570 650 530',
  flor: 'M600 350 C420 220 430 60 600 210 C770 60 780 220 600 350 C730 500 650 610 600 440 C550 610 470 500 600 350 M600 440 V700 M600 570 Q450 500 430 620 Q530 660 600 620 M600 610 Q760 500 790 620 Q680 670 600 650',
  planeta: 'M600 400 A190 190 0 1 0 600 401 M250 420 Q600 120 950 420 Q600 720 250 420 M520 300 A55 55 0 1 0 520 410 A55 55 0 1 0 520 300 M700 500 A35 35 0 1 0 700 570 A35 35 0 1 0 700 500',
};

export function PaintStudio() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const previous = useRef<[number, number] | null>(null);
  const history = useRef<string[]>([]);
  const [mode, setMode] = useState<Mode>('libre');
  const [color, setColor] = useState(COLORS[0]!);
  const [size, setSize] = useState(12);
  const [template, setTemplate] = useState('mariposa');
  const [symmetry, setSymmetry] = useState(8);
  const [message, setMessage] = useState('¡Tu imaginación no tiene límites!');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, el.width, el.height);
  }, []);

  const point = (e: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const rect = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - rect.left) * e.currentTarget.width / rect.width, (e.clientY - rect.top) * e.currentTarget.height / rect.height];
  };
  const saveHistory = () => {
    const el = canvas.current;
    if (!el) return;
    history.current = [...history.current.slice(-19), el.toDataURL()];
  };
  const paintSegment = (ctx: CanvasRenderingContext2D, a: [number, number], b: [number, number], mirror = false) => {
    const draw = (x1: number, y1: number, x2: number, y2: number) => {
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = size;
      if (mode === 'neon') { ctx.shadowColor = color; ctx.shadowBlur = 24; ctx.globalAlpha = .95; }
      if (mode === 'acuarela') { ctx.globalAlpha = .16; ctx.lineWidth = size * 2.8; ctx.shadowColor = color; ctx.shadowBlur = 9; }
      if (mode === 'pixel') { ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; ctx.lineWidth = Math.max(8, Math.round(size / 5) * 5); x2 = Math.round(x2 / 12) * 12; y2 = Math.round(y2 / 12) * 12; x1 = Math.round(x1 / 12) * 12; y1 = Math.round(y1 / 12) * 12; }
      if (mode === 'spray') {
        const distance = Math.max(1, Math.hypot(x2 - x1, y2 - y1));
        for (let i = 0; i < Math.min(120, distance * 1.4); i++) {
          const t = Math.random(), angle = Math.random() * Math.PI * 2, radius = Math.random() * size * 2.8;
          ctx.globalAlpha = .65; ctx.beginPath(); ctx.arc(x1 + (x2-x1)*t + Math.cos(angle)*radius, y1 + (y2-y1)*t + Math.sin(angle)*radius, Math.random()*2.2+0.5, 0, Math.PI*2); ctx.fill();
        }
      } else {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        if (mode === 'formas') { ctx.beginPath(); ctx.arc(x2, y2, size * .72, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.restore();
    };
    if (mode === 'simetria') {
      const cx = 600, cy = 360, dx = a[0]-cx, dy = a[1]-cy, ex = b[0]-cx, ey = b[1]-cy;
      for (let i=0;i<symmetry;i++) {
        const angle = i * Math.PI * 2 / symmetry, cos = Math.cos(angle), sin = Math.sin(angle);
        const rotate = (x:number,y:number):[number,number] => [cx+x*cos-y*sin, cy+x*sin+y*cos];
        const p1=rotate(dx,dy), p2=rotate(ex,ey); draw(p1[0],p1[1],p2[0],p2[1]);
      }
    } else if (mirror) draw(1200-a[0],a[1],1200-b[0],b[1]);
    else draw(a[0],a[1],b[0],b[1]);
  };

  const start = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    saveHistory(); drawing.current = true; previous.current = point(e);
    const p = previous.current; const ctx = e.currentTarget.getContext('2d');
    if (ctx && p) paintSegment(ctx, p, p);
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !previous.current) return;
    const p = point(e), ctx = e.currentTarget.getContext('2d');
    if (ctx) paintSegment(ctx, previous.current, p);
    previous.current = p;
  };
  const stop = () => { drawing.current = false; previous.current = null; };
  const undo = () => {
    const el = canvas.current, src = history.current.pop();
    if (!el || !src) { setMessage('¡No hay más pasos para deshacer!'); return; }
    const img = new Image(); img.onload = () => { const ctx=el.getContext('2d'); ctx?.clearRect(0,0,el.width,el.height); ctx?.drawImage(img,0,0); setRevision(v=>v+1); }; img.src=src;
  };
  const clear = () => { const el=canvas.current,ctx=el?.getContext('2d'); if (!el||!ctx) return; saveHistory(); ctx.fillStyle='#fff';ctx.fillRect(0,0,el.width,el.height);setMessage('Lienzo nuevo. ¡A crear!'); };
  const download = () => { const el=canvas.current;if(!el)return;const a=document.createElement('a');a.download='obra-de-meike.png';a.href=el.toDataURL('image/png');a.click();setMessage('¡Tu obra está lista para guardar!'); };
  const addStamp = (symbol: string) => { const el=canvas.current,ctx=el?.getContext('2d');if(!el||!ctx)return;saveHistory();ctx.save();ctx.font='100px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(symbol,600,360);ctx.restore();setMessage('¡Sello mágico añadido!'); };
  const applyTemplate = (id: string) => { const el=canvas.current,ctx=el?.getContext('2d'); if(!el||!ctx)return; saveHistory(); setTemplate(id); setMode('plantillas'); ctx.save(); ctx.strokeStyle='#8c7198'; ctx.lineWidth=9; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.setLineDash([3,2]); ctx.stroke(new Path2D(TEMPLATE_PATHS[id])); ctx.restore(); setMessage('¡Plantilla preparada! Pinta encima y dale vida con tus colores.'); };
  return (
    <main className="paint-studio">
      <header className="paint-hero">
        <div><span className="paint-kicker">PIPO CREATIVE LAB · EXPERIENCIA ARTÍSTICA</span><h1>🌈 Galaxia de Pintura</h1><p>Ocho universos creativos. Miles de formas de imaginar, mezclar y crear.</p></div>
        <div className="paint-mascot"><Pipo size={104} mood="cheer" /></div>
      </header>
      <section className="paint-modes" aria-label="Ocho estudios de pintura">
        {MODES.map(m=><button type="button" key={m.id} className={mode===m.id?'paint-mode active':'paint-mode'} onClick={()=>{setMode(m.id);setMessage(m.note);}}><span className="paint-mode-icon">{m.emoji}</span><strong>{m.name}</strong><small>{m.note}</small></button>)}
      </section>
      <section className="paint-workbench">
        <aside className="paint-tools">
          <h2>Paleta infinita</h2><div className="paint-swatches">{COLORS.map(c=><button type="button" key={c} aria-label={'Color '+c} aria-pressed={color===c} className={color===c?'paint-swatch selected':'paint-swatch'} style={{background:c}} onClick={()=>setColor(c)} />)}</div>
          <label className="paint-slider">Tamaño del trazo <strong>{size}px</strong><input type="range" min="2" max="54" value={size} onChange={e=>setSize(Number(e.target.value))}/></label>
          {mode==='simetria'&&<div className="paint-segment"><strong>Simetría</strong><button onClick={()=>setSymmetry(6)} className={symmetry===6?'selected':''}>6 pétalos</button><button onClick={()=>setSymmetry(8)} className={symmetry===8?'selected':''}>8 pétalos</button><button onClick={()=>setSymmetry(12)} className={symmetry===12?'selected':''}>12 pétalos</button></div>}
          {mode==='plantillas'&&<div className="paint-template-list"><strong>Plantillas</strong>{TEMPLATES.map(t=><button type="button" key={t.id} className={template===t.id?'selected':''} onClick={()=>applyTemplate(t.id)}>{t.emoji} {t.name}</button>)}</div>}
          {mode==='formas'&&<div className="paint-stamps"><strong>Sellos</strong>{['⭐','💖','🌈','🪐','🦄','🌻','🦋','🎈'].map(s=><button type="button" key={s} onClick={()=>addStamp(s)}>{s}</button>)}</div>}
          <div className="paint-actions"><button type="button" onClick={undo}>↶ Deshacer</button><button type="button" onClick={clear}>⌫ Limpiar</button><button type="button" className="export" onClick={download}>↓ Guardar PNG</button></div>
        </aside>
        <div className="paint-canvas-wrap">
          <div className="paint-canvas-head"><strong>MI LIENZO · 1200 × 720</strong><span>✦ Se guarda en tu dispositivo</span></div>
          <div className="paint-canvas-stage">
            
            <canvas ref={canvas} width={1200} height={720} aria-label="Lienzo de pintura interactivo" onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} />
            <div className="paint-canvas-glow" aria-hidden="true" />
          </div>
          <div className="paint-message" role="status">{message}</div>
          <div className="paint-quick-stamps">{['⭐','💗','✨','🌸','🦋','☁️','🌈','🪄'].map(s=><button type="button" key={s} onClick={()=>addStamp(s)}>{s}</button>)}</div>
        </div>
      </section>
      <p className="paint-footer">Hecho con imaginación para Meike · Cada trazo cuenta. 💖</p>
    </main>
  );
}
