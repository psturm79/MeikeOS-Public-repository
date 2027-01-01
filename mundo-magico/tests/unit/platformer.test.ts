import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RETRO } from '../../src/data/retro.ts';
import { createState, rating, step, type Event, type Input, type State } from '../../src/lib/platformer.ts';
import { complete, emptyProgress, gameProgress, levelsOf } from '../../src/lib/progress.ts';
import { PRIZES } from '../../src/lib/rewards.ts';
import { wantsJump } from '../bot.ts';

const flat = (marks: Record<string, string> = {}, enemies: [number, number][] = []) => {
  const rows = Array.from({ length: 9 }, (_, y) => Array.from({ length: 20 }, (_, x) => marks[`${x},${y}`] ?? (y === 8 ? '#' : '.')).join(''));
  return { word: 'A', letters: ['A'], rows, enemies, guardian: null, hint: '' };
};
const idle: Input = { left: false, right: false, jump: false };
const run = (level: ReturnType<typeof flat>, s: State, input: Partial<Input>, frames: number) => {
  const events: Event[] = [];
  for (let i = 0; i < frames; i++) events.push(...step(level, s, { ...idle, ...input }));
  return events;
};

test('movement, jump and landing', () => {
  const level = flat();
  const s = createState(level);
  run(level, s, { right: true }, 60);
  assert.ok(Math.abs(s.x - 6) < 0.01);
  assert.deepEqual(run(level, s, { jump: true }, 1), ['jump']);
  run(level, s, { jump: true }, 20);
  assert.ok(s.y < 5);
  run(level, s, {}, 90);
  assert.ok(s.ground && Math.abs(s.y - 7.1) < 0.001);
});

test('walls and the level edge stop Pipo', () => {
  const level = flat({ '4,7': '#' });
  const s = createState(level);
  run(level, s, { right: true }, 120);
  assert.ok(Math.abs(s.x - 3.3) < 0.001);
  run(level, s, { left: true }, 120);
  assert.equal(s.x, 0);
});

test('a fall returns to the checkpoint and keeps what was collected', () => {
  const level = flat({ '2,7': 'o', '3,7': 'C', '6,8': '.', '7,8': '.', '8,8': '.' });
  const s = createState(level);
  const events = run(level, s, { right: true }, 100);
  assert.ok(events.includes('checkpoint') && events.includes('oops'));
  assert.equal(s.falls, 1);
  assert.equal(s.stars, 1);
  assert.ok(s.x >= 3 && s.x < 6);
});

test('the door needs every letter', () => {
  const closed = flat({ '2,7': 'F' });
  const s = createState(closed);
  assert.equal(run(closed, s, { right: true }, 30).filter((e) => e === 'closed').length, 1);
  assert.equal(s.won, false);
  const open = flat({ '2,7': 'L', '4,7': 'F' });
  const t = createState(open);
  const events = run(open, t, { right: true }, 60);
  assert.ok(events.includes('letter') && events.includes('win'));
  assert.equal(t.won, true);
});

test('magic and hidden blocks give one star each', () => {
  for (const [tile, event] of [['B', 'block'], ['H', 'secret']] as const) {
    const level = flat({ '1,5': tile });
    const s = createState(level);
    const events = [...run(level, s, { jump: true }, 30), ...run(level, s, {}, 40), ...run(level, s, { jump: true }, 30)];
    assert.equal(events.filter((e) => e === event).length, 1);
    assert.equal(s.stars, 1);
  }
});

test('touching a gummy sends Pipo back; landing on it makes it laugh', () => {
  const level = flat({}, [[3, 6]]);
  const s = createState(level);
  assert.ok(run(level, s, { right: true }, 40).includes('oops'));
  const t = createState(level);
  t.x = t.enemies[0]!.x; t.y = 5; t.ground = false;
  assert.ok(run(level, t, {}, 40).includes('laugh'));
  assert.equal(t.falls, 0);
});

test('a new state is a clean restart; rating rewards careful play', () => {
  assert.deepEqual(createState(RETRO[2]!), createState(RETRO[2]!));
  assert.deepEqual([0, 2, 9].map(rating), [3, 2, 1]);
});

test('three worlds of three levels, and every level can be finished', () => {
  assert.equal(RETRO.length, levelsOf('retro'));
  RETRO.forEach((level, i) => {
    assert.ok(level.rows.every((r) => r.length === level.rows[0]!.length));
    assert.equal(level.rows.join('').split('L').length - 1, level.letters.length);
    const s = createState(level);
    for (let frame = 0; frame < 60 * 60 && !s.won; frame++) {
      const view = { x: s.x, y: s.y, vy: s.vy, ground: s.ground, foes: s.enemies.filter((f) => f.alive).map((f) => f.x), guard: s.guardian?.alive ? s.guardian.x : null };
      step(level, s, { left: false, right: true, jump: wantsJump(view, level.rows) });
    }
    assert.ok(s.won, `level ${i + 1}: stuck at x=${s.x.toFixed(1)}, letters ${s.letters.length}/${level.letters.length}, falls ${s.falls}`);
  });
});

test('retro progress unlocks up to nine levels and there is a prize for every level', () => {
  let p = emptyProgress();
  for (let l = 1; l <= 9; l++) p = complete(p, 'retro', l, 3);
  assert.equal(gameProgress(p, 'retro').unlocked, 9);
  assert.ok(PRIZES.length >= 12 * 3 + 9);
});
