/** Canvas drawing for «Pipo Turbo»: a road in perspective, scenery, karts and effects. Original art. */
import { ART } from '../art/art.ts';
import { curveAt, type Race } from '../lib/race.ts';

export const W = 400, H = 300;
const HORIZON = 112, FAR = 170;
const THEMES = [
  { sky: ['#69d2ff', '#ffe3f4'], hill: ['#ff9ecf', '#7fdc9a'], grass: ['#6fd685', '#61c877'], road: ['#8f7aa8', '#85709e'] },
  { sky: ['#7a4fd0', '#ffb36b'], hill: ['#d9488c', '#2fa8c9'], grass: ['#ffd98a', '#f7cb73'], road: ['#7d6a8c', '#736082'] },
  { sky: ['#12052e', '#7b2ea8'], hill: ['#ff5cb3', '#45c9c4'], grass: ['#3a1d6e', '#33185f'], road: ['#51407a', '#49396f'] },
] as const;

const cache = new Map<string, HTMLImageElement>();
function picture(id: string): HTMLImageElement {
  let img = cache.get(id);
  if (!img) {
    img = new Image();
    img.src = id === 'pipo' ? '/assets/pipo-v1.webp' : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">${ART[id]}</svg>`)}`;
    cache.set(id, img);
  }
  return img;
}
const draw = (g: CanvasRenderingContext2D, id: string, x: number, y: number, size: number) => {
  const img = picture(id);
  if (img.complete && img.naturalWidth) g.drawImage(img, x - size / 2, y - size, size, size);
};

function kart(g: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, driver: string, lean = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(lean);
  g.fillStyle = '#0003';
  g.beginPath(); g.ellipse(0, 0, s * 0.62, s * 0.12, 0, 0, 7); g.fill();
  draw(g, driver, 0, -s * 0.22, s * 0.8);
  g.fillStyle = color;
  g.beginPath(); g.roundRect(-s * 0.46, -s * 0.38, s * 0.92, s * 0.28, s * 0.12); g.fill();
  g.fillStyle = '#fff';
  g.fillRect(-s * 0.3, -s * 0.29, s * 0.6, s * 0.05);
  g.fillStyle = '#2b1740';
  for (const side of [-0.56, 0.36]) { g.beginPath(); g.roundRect(s * side, -s * 0.24, s * 0.2, s * 0.24, s * 0.07); g.fill(); }
  g.restore();
}

export function paint(g: CanvasRenderingContext2D, r: Race, level: number, steer: number, clock: number, calm: boolean) {
  const t = THEMES[level - 1]!;
  g.save();
  if (r.slow > 0.8 && !calm) g.translate(Math.sin(clock * 60) * 5, 0);
  const sky = g.createLinearGradient(0, 0, 0, HORIZON);
  sky.addColorStop(0, t.sky[0]); sky.addColorStop(1, t.sky[1]);
  g.fillStyle = sky; g.fillRect(-10, 0, W + 20, HORIZON);
  if (level === 3) for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * Math.abs(Math.sin(clock + i))})`; g.fillRect((i * 97) % W, (i * 53) % (HORIZON - 20), 2, 2); }
  else { g.fillStyle = '#fff3a8'; g.beginPath(); g.arc(W * 0.78, 38, 22, 0, 7); g.fill(); }
  const pan = curveAt(r.z) * 60 + r.z * 0.02;
  t.hill.forEach((color, layer) => {
    g.fillStyle = color; g.beginPath(); g.moveTo(-10, HORIZON);
    for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, HORIZON - 18 - (1 - layer) * 14 - Math.sin((x + pan * (layer + 1) * 4) / (46 - layer * 16)) * (16 - layer * 6));
    g.lineTo(W + 10, HORIZON); g.fill();
  });

  // Screen position of a point `d` metres ahead and `lane` across the road.
  const project = (d: number, lane: number) => {
    const s = 9 / (d + 9);
    const bend = curveAt(r.z + d) * d * d * 0.012;
    return { x: W / 2 + (lane * 150 + bend - r.x * 110) * s, y: HORIZON + (H - HORIZON) * s, s };
  };
  g.fillStyle = t.grass[0]; g.fillRect(-10, HORIZON, W + 20, H - HORIZON);
  for (let d = FAR; d > 0; d -= 3) {
    const stripe = Math.floor((r.z + d) / 9) % 2;
    const a = project(d, 0), b = project(Math.max(0, d - 3), 0);
    const band = (wa: number, wb: number, color: string) => {
      g.fillStyle = color; g.beginPath();
      g.moveTo(a.x - wa * a.s, a.y); g.lineTo(a.x + wa * a.s, a.y); g.lineTo(b.x + wb * b.s, b.y + 1); g.lineTo(b.x - wb * b.s, b.y + 1); g.fill();
    };
    g.fillStyle = t.grass[stripe]!; g.fillRect(-10, a.y, W + 20, b.y - a.y + 1);
    band(176, 176, stripe ? '#fff' : '#ff4f9d');
    band(158, 158, t.road[stripe]!);
    if (stripe) { band(4, 4, '#fff'); }
  }

  const sprites: { d: number; paint: () => void }[] = [];
  for (let i = Math.ceil((r.z + 6) / 40); i * 40 < r.z + FAR; i++) {
    const d = i * 40 - r.z;
    sprites.push({ d, paint: () => { const p = project(d, i % 2 ? 1.6 : -1.6); draw(g, level === 3 ? 'estrella' : i % 3 ? 'árbol' : 'flor', p.x, p.y, 150 * p.s); } });
  }
  for (const thing of r.things) {
    const d = thing.z - r.z;
    if (thing.done || d < 0 || d > FAR) continue;
    sprites.push({ d, paint: () => {
      const p = project(d, thing.x), size = 70 * p.s, hover = Math.sin(clock * 5 + thing.z) * 5 * p.s;
      if (thing.kind === 'star') draw(g, 'estrella', p.x, p.y + hover, size);
      if (thing.kind === 'puddle') { g.fillStyle = '#5b3a1ecc'; g.beginPath(); g.ellipse(p.x, p.y, size * 0.7, size * 0.18, 0, 0, 7); g.fill(); }
      if (thing.kind === 'pad') ['#ff4f6d', '#ffd21f', '#2fbd5f', '#2f7df0'].forEach((c, i) => { g.fillStyle = c; g.fillRect(p.x - size * 0.6, p.y - (i + 1) * size * 0.09, size * 1.2, size * 0.09); });
      if (thing.kind === 'letter') {
        g.fillStyle = '#fff'; g.strokeStyle = '#d81b7f'; g.lineWidth = Math.max(1, 5 * p.s);
        g.beginPath(); g.arc(p.x, p.y - size * 0.6 + hover, size * 0.5, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#45183f'; g.font = `900 ${size * 0.65}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(thing.letter!, p.x, p.y - size * 0.58 + hover);
      }
    } });
  }
  r.rivals.forEach((o, i) => {
    const d = o.z - r.z;
    if (d < -4 || d > FAR) return;
    sprites.push({ d: Math.max(0, d), paint: () => { const p = project(Math.max(0, d), o.x); kart(g, p.x, p.y, 92 * p.s, ['#ffb03a', '#4fb6e8', '#55d488'][i]!, o.art); } });
  });
  sprites.sort((a, b) => b.d - a.d).forEach((s) => s.paint());

  const px = W / 2, py = H - 12;
  if (r.boost > 0) {
    ['#ff4f6d', '#ff9c2e', '#ffe45a', '#55d488', '#4fb6e8', '#8d52d6'].forEach((c, i) => { g.fillStyle = c; g.globalAlpha = 0.75; g.fillRect(px - 36 + i * 12, py - 8, 12, 20 + Math.sin(clock * 30 + i) * 8); });
    g.globalAlpha = 1;
    if (!calm) { g.strokeStyle = '#fffc'; g.lineWidth = 2; for (let i = 0; i < 24; i++) { const a = i * 2.4 + Math.floor(clock * 20), far = 150 + (i % 5) * 18; g.beginPath(); g.moveTo(px + Math.cos(a) * far, HORIZON + Math.sin(a) * far * 0.7); g.lineTo(px + Math.cos(a) * (far + 60), HORIZON + Math.sin(a) * (far + 60) * 0.7); g.stroke(); } }
  }
  if (r.boost > 0) {
    // Twin rocket flames and a trail of smoke behind Pipo's kart.
    for (const x of [px - 24, px + 24]) {
      ([[13, 58, '#ff4f2e'], [9, 42, '#ffb02e'], [5, 24, '#fff7b0']] as const).forEach(([wide, long, color], i) => {
        g.fillStyle = color; g.beginPath(); g.moveTo(x - wide, py - 46); g.lineTo(x + wide, py - 46); g.lineTo(x, py - 46 + long + (calm ? 0 : Math.sin(clock * 45 + i + x) * 9)); g.fill();
      });
      if (!calm) for (let i = 0; i < 5; i++) { const age = (clock * 2.5 + i / 5) % 1; g.fillStyle = `rgba(255,255,255,${0.55 * (1 - age)})`; g.beginPath(); g.arc(x + Math.sin(i * 7 + clock * 9) * 22 * age, py - 12 + age * 18, 4 + age * 13, 0, 7); g.fill(); }
    }
  }
  kart(g, px, py - (r.boost > 0 ? 40 : 0) + (calm ? 0 : Math.sin(clock * 30) * (r.speed > 5 ? 1.5 : 0)), 104, '#ff3f95', 'pipo', steer * 0.09);
  if (r.finished && !calm) for (let i = 0; i < 90; i++) { g.fillStyle = `hsl(${i * 47} 90% 60%)`; g.fillRect((i * 67) % W, (i * 41 + clock * 130) % H, 6, 10); }
  g.restore();
}
