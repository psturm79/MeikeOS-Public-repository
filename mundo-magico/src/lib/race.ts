/** Pure rules of «Pipo Turbo» (no DOM). Distance in metres; x is -1..1 across the road. */
export interface Thing { z: number; x: number; kind: 'star' | 'letter' | 'puddle' | 'pad'; letter?: string; done: boolean }
export interface Rival { art: string; x: number; z: number; speed: number; finished: boolean }
export interface Race { z: number; x: number; speed: number; time: number; boost: number; stars: number; slow: number; letters: string; things: Thing[]; rivals: Rival[]; place: number; finished: boolean; length: number; word: string }
export type RaceEvent = 'star' | 'letter' | 'puddle' | 'pad' | 'turbo' | 'finish';

export const TRACKS = [
  { name: 'Pradera Arcoíris', word: 'SOL', length: 2200, rival: 47 },
  { name: 'Playa del Atardecer', word: 'MAR', length: 2700, rival: 50 },
  { name: 'Galaxia de Caramelo', word: 'LUNA', length: 3200, rival: 53 },
] as const;
const TOP = 60;

export const curveAt = (z: number) => Math.sin(z / 170) * Math.sin(z / 410 + 1);

export function createRace(level: number): Race {
  const { length, word, rival } = TRACKS[level - 1]!;
  const things: Thing[] = [];
  const lanes = [-0.6, 0, 0.6];
  for (let i = 1, z = 120; z < length - 80; i++, z += 70) {
    const kind = i % 7 === 3 ? 'pad' : i % 4 === 2 ? 'puddle' : 'star';
    things.push({ z, x: lanes[(i * 5 + level) % 3]!, kind, done: false });
  }
  [...word].forEach((letter, i) => things.push({ z: Math.round(((i + 1) * length) / (word.length + 1)) + 35, x: lanes[(i + level) % 3]!, kind: 'letter', letter, done: false }));
  return {
    z: 0, x: 0, speed: 0, time: 0, boost: 0, stars: 0, slow: 0, letters: '', things, length, word, place: 4, finished: false,
    rivals: ['gato', 'koala', 'zorro'].map((art, i) => ({ art, x: lanes[i]!, z: 8 + i * 4, speed: rival - i * 2.5, finished: false })),
  };
}

/** Uses three stars for a burst of speed. */
export function turbo(r: Race): RaceEvent[] {
  if (r.finished || r.stars < 3 || r.boost > 0) return [];
  r.stars -= 3;
  r.boost = 2.2;
  return ['turbo'];
}

/** Advances the race, mutating `r`. `steer` is -1, 0 or 1. */
export function drive(r: Race, steer: number, dt: number): RaceEvent[] {
  if (r.finished) return [];
  const events: RaceEvent[] = [];
  r.time += dt;
  r.boost = Math.max(0, r.boost - dt);
  r.slow = Math.max(0, r.slow - dt);
  const off = Math.abs(r.x) > 1;
  const target = r.boost ? TOP * 1.5 : r.slow ? TOP * 0.5 : off ? TOP * 0.6 : TOP;
  r.speed += (target - r.speed) * Math.min(1, dt * 2);
  const before = r.z;
  r.z += r.speed * dt;
  // Curves push gently outwards, never more than steering can correct.
  r.x = Math.max(-1.25, Math.min(1.25, r.x + steer * 1.7 * dt - curveAt(r.z) * 0.5 * dt));
  for (const t of r.things) {
    if (t.done || t.z <= before || t.z > r.z || Math.abs(t.x - r.x) > 0.36) continue;
    t.done = true;
    if (t.kind === 'star') r.stars++;
    if (t.kind === 'pad') r.boost = Math.max(r.boost, 1.4);
    if (t.kind === 'puddle') { if (r.boost) continue; r.slow = 1.1; }
    if (t.kind === 'letter') r.letters += t.letter;
    events.push(t.kind);
  }
  for (const o of r.rivals) {
    if (o.finished) continue;
    // A little rubber band keeps the race close for a child.
    const gap = o.z - r.z;
    o.z += o.speed * (gap > 60 ? 0.85 : gap < -90 ? 1.12 : 1) * dt;
    if (o.z >= r.length) o.finished = true;
  }
  r.place = 1 + r.rivals.filter((o) => o.finished || o.z > r.z).length;
  if (r.z >= r.length) { r.finished = true; events.push('finish'); }
  return events;
}

export const raceStars = (place: number) => (place === 1 ? 3 : place === 2 ? 2 : 1);
