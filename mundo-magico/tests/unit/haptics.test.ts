import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canVibrate, spinPattern, stopVibration, vibrate } from '../../src/lib/haptics.ts';
import { parseSettings } from '../../src/audio/voiceProfiles.ts';

test('wheel ticks are short, slow down and fit in the spin', () => {
  const p = spinPattern(2600);
  assert.ok(p.reduce((a, b) => a + b, 0) <= 2600);
  assert.ok(p.filter((_, i) => i % 2 === 0).every((buzz) => buzz <= 20));
  const pauses = p.filter((_, i) => i % 2 === 1);
  assert.deepEqual(pauses, [...pauses].sort((a, b) => a - b));
});

test('no vibration support or switched off: nothing happens, nothing breaks', () => {
  assert.equal(canVibrate({}), false);
  vibrate(10, true, {} as Navigator);
  stopVibration({} as Navigator);
  const calls: unknown[] = [];
  const nav = { vibrate: (x: unknown) => calls.push(x) } as unknown as Navigator;
  vibrate(10, false, nav);
  vibrate(20, true, nav);
  assert.deepEqual(calls, [20]);
  assert.equal(parseSettings('{"haptics":false}').haptics, false);
  assert.equal(parseSettings(null).haptics, true);
});
