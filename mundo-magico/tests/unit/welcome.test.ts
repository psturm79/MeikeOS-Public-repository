import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gazeOffset } from '../../src/lib/gaze.ts';
import { glide, onPath } from '../../src/welcome/flight.ts';
import { renderEngine } from '../../src/welcome/engineSound.ts';

test('pupils look towards the target and never leave their limit', () => {
  assert.deepEqual(gazeOffset({ x: 0, y: 0 }, null, 8), { x: 0, y: 0 });
  const up = gazeOffset({ x: 100, y: 300 }, { x: 100, y: 0 }, 8);
  assert.equal(up.x, 0);
  assert.equal(up.y, -8);
  const far = gazeOffset({ x: 0, y: 0 }, { x: 900, y: -900 }, 8);
  assert.ok(Math.hypot(far.x, far.y) <= 8.001);
});

test('the plane sweeps left to right, high in the middle, without jumps', () => {
  let last = onPath(0);
  assert.ok(last.x < 0, 'enters from outside the left edge');
  for (let i = 1; i <= 200; i++) {
    const p = onPath(glide(i / 200));
    assert.ok(p.x >= last.x, 'always moves forward');
    assert.ok(Math.hypot(p.x - last.x, p.y - last.y) < 0.05, 'smooth');
    if (p.x > 0.25 && p.x < 0.9) assert.ok(p.y < 0.5, 'stays above Pipo');
    last = p;
  }
  assert.ok(last.x > 1, 'leaves on the right');
});

test('the engine is finite, audible, never clipped and chugs', () => {
  let seed = 1;
  const data = renderEngine(8000, 2, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
  assert.equal(data.length, 16000);
  assert.ok(data.every((v) => Number.isFinite(v) && Math.abs(v) <= 1));
  const energy = Array.from({ length: 200 }, (_, i) => data.slice(i * 80, i * 80 + 80).reduce((a, v) => a + v * v, 0) / 80);
  assert.ok(Math.max(...energy) > Math.min(...energy) * 3, 'pulses, not a flat hum');
});
