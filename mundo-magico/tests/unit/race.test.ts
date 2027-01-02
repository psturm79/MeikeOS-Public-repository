import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KEYS, SONGS } from '../../src/data/songs.ts';
import { createRace, drive, TRACKS, turbo } from '../../src/lib/race.ts';

test('every syllable of every song has a key', () => {
  const keys = new Set(KEYS.map((k) => k[0]));
  for (const song of SONGS.flat()) for (const [word, notes] of song.words) {
    assert.equal(notes.length, word.split('-').length, `${song.title}: ${word}`);
    assert.ok(notes.every((n) => keys.has(n)));
  }
});

test('every track finishes, even without steering, and letters are on the road', () => {
  TRACKS.forEach((track, i) => {
    const race = createRace(i + 1);
    for (let n = 0; n < 60 * 180 && !race.finished; n++) drive(race, 0, 1 / 60);
    assert.ok(race.finished);
    assert.ok(race.time < 90, `${track.name}: ${race.time}`);
    assert.equal(race.things.filter((t) => t.kind === 'letter').map((t) => t.letter).join(''), track.word);
  });
});

test('steering through the letters spells the word and can win', () => {
  const race = createRace(1);
  for (let n = 0; n < 60 * 180 && !race.finished; n++) {
    const goal = race.things.filter((t) => t.z > race.z && (t.kind === 'letter' || t.kind === 'pad')).sort((a, b) => a.z - b.z)[0];
    drive(race, goal && Math.abs(goal.x - race.x) > 0.05 ? Math.sign(goal.x - race.x) : 0, 1 / 60);
    turbo(race);
  }
  assert.equal(race.letters, 'SOL');
  assert.equal(race.place, 1);
});

test('turbo needs three stars', () => {
  const race = createRace(1);
  assert.deepEqual(turbo(race), []);
  race.stars = 3;
  assert.deepEqual(turbo(race), ['turbo']);
  assert.equal(race.stars, 0);
});
