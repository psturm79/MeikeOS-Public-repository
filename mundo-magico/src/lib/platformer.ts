/** Pure platformer rules (no DOM): units are tiles and seconds, stepped at a fixed rate. */
import { HEIGHT, type RetroLevel } from '../data/retro.ts';

export const STEP = 1 / 60;
export const PLAYER = { w: 0.7, h: 0.9 };
const RUN = 5, GRAVITY = 30, JUMP = 13, COYOTE = 0.1, BUFFER = 0.12;

export interface Input { left: boolean; right: boolean; jump: boolean }
export type Event = 'jump' | 'letter' | 'star' | 'block' | 'secret' | 'checkpoint' | 'oops' | 'laugh' | 'closed' | 'calm' | 'win';
export interface Foe { x: number; dir: 1 | -1; min: number; max: number; alive: boolean }
export interface State {
  x: number; y: number; vy: number; ground: boolean; coyote: number; buffer: number; held: boolean;
  spawn: number; letters: number[]; taken: string[]; used: string[]; stars: number; falls: number;
  enemies: Foe[]; guardian: (Foe & { bumps: number }) | null; won: boolean; atDoor: boolean;
}

export const createState = (level: RetroLevel): State => ({
  x: 1, y: 8 - PLAYER.h, vy: 0, ground: true, coyote: 0, buffer: 0, held: false,
  spawn: 1, letters: [], taken: [], used: [], stars: 0, falls: 0,
  enemies: level.enemies.map(([min, max]) => ({ x: max - 0.8, dir: -1, min, max, alive: true })),
  guardian: level.guardian ? { x: level.guardian[1] - 1.4, dir: -1, min: level.guardian[0], max: level.guardian[1], alive: true, bumps: 0 } : null,
  won: false, atDoor: false,
});

const tileAt = (level: RetroLevel, x: number, y: number) => (y < 0 || y >= HEIGHT ? '.' : level.rows[y]![x] ?? '.');
const solid = (level: RetroLevel, s: State, x: number, y: number) => {
  if (x < 0 || x >= level.rows[0]!.length) return true;
  const t = tileAt(level, x, y);
  return t === '#' || t === 'B' || (t === 'H' && s.used.includes(`${x},${y}`));
};
const cells = (from: number, size: number) => {
  const out: number[] = [];
  for (let i = Math.floor(from); i <= Math.floor(from + size - 1e-6); i++) out.push(i);
  return out;
};
const overlaps = (s: State, x: number, y: number, w: number, h: number) =>
  s.x < x + w && s.x + PLAYER.w > x && s.y < y + h && s.y + PLAYER.h > y;

/** Advances one tick, mutating `s`. Returns what happened, for sounds and messages. */
export function step(level: RetroLevel, s: State, input: Input, dt = STEP): Event[] {
  const events: Event[] = [];
  if (s.won) return events;

  // Jump: forgiving (coyote time and buffered press), shorter if the button is released.
  if (input.jump && !s.held) s.buffer = BUFFER;
  s.coyote = s.ground ? COYOTE : s.coyote - dt;
  if (s.buffer > 0 && s.coyote > 0) { s.vy = -JUMP; s.buffer = 0; s.coyote = 0; s.ground = false; events.push('jump'); }
  s.buffer -= dt;
  if (!input.jump && s.held && s.vy < -JUMP / 2) s.vy = -JUMP / 2;
  s.held = input.jump;

  const dx = (Number(input.right) - Number(input.left)) * RUN * dt;
  if (dx) {
    s.x += dx;
    const edge = Math.floor(dx > 0 ? s.x + PLAYER.w - 1e-6 : s.x);
    if (cells(s.y, PLAYER.h).some((y) => solid(level, s, edge, y))) s.x = dx > 0 ? edge - PLAYER.w : edge + 1;
  }

  s.vy = Math.min(s.vy + GRAVITY * dt, 18);
  const feet = s.y + PLAYER.h;
  const head = s.y;
  s.y += s.vy * dt;
  s.ground = false;
  if (s.vy > 0) {
    const row = Math.floor(s.y + PLAYER.h - 1e-6);
    if (cells(s.x, PLAYER.w).some((x) => solid(level, s, x, row)) && feet <= row + 1e-6) { s.y = row - PLAYER.h; s.vy = 0; s.ground = true; }
  } else {
    const row = Math.floor(s.y);
    for (const x of cells(s.x, PLAYER.w)) {
      const t = tileAt(level, x, row);
      const key = `${x},${row}`;
      const hidden = t === 'H' && !s.used.includes(key) && head >= row + 1 - 1e-6;
      if (!hidden && !solid(level, s, x, row)) continue;
      if ((t === 'B' || hidden) && !s.used.includes(key)) { s.used.push(key); s.stars++; events.push(t === 'B' ? 'block' : 'secret'); }
      s.y = row + 1; s.vy = 0;
      break;
    }
  }

  // Things to pick up or touch.
  let atDoor = false;
  let hurt = s.y > HEIGHT + 1;
  for (const x of cells(s.x, PLAYER.w)) for (const y of cells(s.y, PLAYER.h)) {
    const t = tileAt(level, x, y);
    const key = `${x},${y}`;
    if (t === 'o' && !s.taken.includes(key)) { s.taken.push(key); s.stars++; events.push('star'); }
    if (t === 'L' && !s.taken.includes(key)) {
      s.taken.push(key);
      s.letters.push(level.rows[y]!.slice(0, x).split('L').length - 1);
      events.push('letter');
    }
    if (t === '^' && overlaps(s, x + 0.2, y + 0.45, 0.6, 0.55)) hurt = true;
    if (t === 'C' && s.spawn < x) { s.spawn = x; events.push('checkpoint'); }
    if (t === 'F') atDoor = true;
  }
  const complete = s.letters.length === level.letters.length;

  const patrol = (f: Foe, width: number, speed: number) => {
    f.x += f.dir * speed * dt;
    if (f.x < f.min) { f.x = f.min; f.dir = 1; }
    if (f.x > f.max - width) { f.x = f.max - width; f.dir = -1; }
  };
  const fromAbove = (top: number) => s.vy > 0 && feet <= top + 0.35;
  for (const foe of s.enemies) {
    if (!foe.alive) continue;
    patrol(foe, 0.8, 1.2);
    if (!overlaps(s, foe.x, 7.3, 0.8, 0.7)) continue;
    if (fromAbove(7.3)) { foe.alive = false; s.vy = -8; events.push('laugh'); } else hurt = true;
  }
  const g = s.guardian;
  if (g?.alive) {
    patrol(g, 1.4, 1);
    if (complete) { g.alive = false; events.push('calm'); }
    else if (overlaps(s, g.x, 6.8, 1.4, 1.2)) {
      if (fromAbove(6.8)) { s.vy = -11; g.bumps++; events.push('laugh'); if (g.bumps >= 3) { g.alive = false; events.push('calm'); } }
      else hurt = true;
    }
  }

  if (hurt) {
    s.falls++; s.x = s.spawn; s.y = 8 - PLAYER.h; s.vy = 0; s.ground = true; s.buffer = 0;
    events.push('oops');
    return events;
  }
  if (atDoor) {
    if (complete) { s.won = true; events.push('win'); }
    else if (!s.atDoor) events.push('closed');
  }
  s.atDoor = atDoor;
  return events;
}

/** Stars for the level: three for no falls, two for a few, one for finishing. */
export const rating = (falls: number) => (falls === 0 ? 3 : falls <= 3 ? 2 : 1);
