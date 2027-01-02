import { test } from 'node:test';
import assert from 'node:assert/strict';
import { correctPrefix, flip, newMemory, plain, scramble, sentenceMatches, settle, shuffle, solved, starsFor, wrongGuesses } from '../../src/lib/logic.ts';
import { pickPrize, PRIZES, spinsAvailable, spinsEarned } from '../../src/lib/rewards.ts';
import { kidsVideoId, parseShelf } from '../../src/lib/videos.ts';
import { complete, emptyProgress, gameProgress, parseProgress } from '../../src/lib/progress.ts';

test('shuffle keeps every item and does not mutate the input', () => {
  const input = [1, 2, 3, 4];
  assert.deepEqual(shuffle(input).sort(), [1, 2, 3, 4]);
  assert.deepEqual(input, [1, 2, 3, 4]);
});

test('word building: tiles are never pre-solved and prefixes are detected', () => {
  for (const rng of [() => 0, () => 0.5, () => 0.999]) {
    assert.notEqual(scramble('SOL', rng).join(''), 'SOL');
    assert.deepEqual(scramble('CASA', rng).sort(), ['A', 'A', 'C', 'S']);
  }
  assert.equal(correctPrefix(['C', 'A', 'A'], ['C', 'A', 'S', 'A']), 2);
});

test('sentence validation needs the exact order and punctuation', () => {
  const target = ['El', 'gato', 'duerme', '.'];
  assert.equal(sentenceMatches(target, target), true);
  assert.equal(sentenceMatches(['El', 'gato', 'duerme'], target), false);
  assert.equal(sentenceMatches(['gato', 'El', 'duerme', '.'], target), false);
});

test('hangman ignores accents but keeps Ñ as its own letter', () => {
  assert.equal(plain('corazón'), 'CORAZON');
  assert.equal(plain('ñandú'), 'ÑANDU');
  assert.equal(solved('ÑANDÚ', ['Ñ', 'A', 'N', 'D', 'U']), true);
  assert.equal(solved('ÑANDÚ', ['A', 'N', 'D', 'U']), false);
  assert.equal(wrongGuesses('SOL', ['S', 'X', 'Z']), 2);
});

test('memory: match stays, mismatch turns back, third card is ignored', () => {
  let s = newMemory(['sol', 'pez'], () => 0.999);
  const at = (pair: string, kind: string) => s.cards.findIndex((c) => c.pair === pair && c.kind === kind);
  s = flip(flip(s, at('sol', 'picture')), at('sol', 'picture'));
  assert.equal(s.open.length, 1);
  s = flip(s, at('pez', 'word'));
  assert.equal(flip(s, at('sol', 'word')), s);
  s = settle(s);
  assert.deepEqual([s.open, s.matched, s.misses], [[], [], 1]);
  s = settle(flip(flip(s, at('sol', 'picture')), at('sol', 'word')));
  assert.deepEqual(s.matched, ['sol']);
  assert.equal(flip(s, at('sol', 'word')), s);
});

test('memory boards provide 12, 16, 20 and 24 cards, each pair exactly twice', () => {
  for (const pairCount of [6, 8, 10, 12]) {
    const state = newMemory(Array.from({ length: pairCount }, (_, i) => `pair-${i}`), () => 0.5);
    assert.equal(state.cards.length, pairCount * 2);
    assert.equal(new Set(state.cards.map((card) => card.pair)).size, pairCount);
    for (const pair of state.cards.map((card) => card.pair)) {
      assert.equal(state.cards.filter((card) => card.pair === pair).length, 2);
    }
  }
});

test('scoring always rewards finishing', () => {
  assert.equal(starsFor(0, 6), 3);
  assert.equal(starsFor(2, 6), 2);
  assert.equal(starsFor(50, 6), 1);
});

test('progress adds stars, keeps the best score and unlocks up to level 3', () => {
  let p = complete(emptyProgress(), 'reto', 1, 3);
  p = complete(p, 'reto', 1, 1);
  assert.equal(p.stars, 4);
  assert.deepEqual(gameProgress(p, 'reto'), { unlocked: 2, plays: 2, best: { '1': 3 } });
  assert.equal(gameProgress(complete(p, 'reto', 3, 1), 'reto').unlocked, 3);
});

test('stored progress: corrupt data is safe and old stars are kept', () => {
  assert.deepEqual(parseProgress('{oops', '12'), { stars: 12, games: {} });
  assert.deepEqual(parseProgress(null, 'abc'), { stars: 0, games: {} });
  assert.equal(parseProgress('{"stars":5,"games":{}}', '99').stars, 5);
});

test('prizes: one spin per new level, never repeated, only for real levels', () => {
  const p = complete(complete(emptyProgress(), 'reto', 1, 2), 'reto', 1, 3);
  assert.equal(spinsEarned(p), 1);
  assert.equal(spinsAvailable(p, ['p-gato']), 0);
  assert.equal(new Set(PRIZES.map((x) => x.id)).size, PRIZES.length);
  assert.ok(PRIZES.length >= 36, 'at least one new prize for every level');
  const all = PRIZES.map((x) => x.id);
  assert.equal(pickPrize(all), null);
  assert.equal(pickPrize(all.slice(1))!.id, all[0]);
});

test('videos: accepts standard YouTube and YouTube Kids watch links safely', () => {
  assert.equal(kidsVideoId('https://www.youtubekids.com/watch?v=abcdefghijk'), 'abcdefghijk');
  assert.equal(kidsVideoId('https://www.youtube.com/watch?v=abcdefghijk'), 'abcdefghijk');
  assert.equal(kidsVideoId('https://youtu.be/abcdefghijk'), 'abcdefghijk');
  for (const bad of ['http://www.youtube.com/watch?v=abcdefghijk', 'https://www.youtubekids.com.evil.test/watch?v=abcdefghijk', 'https://www.youtube.com/search?v=abcdefghijk', 'javascript:alert(1)', 'https://www.youtubekids.com/watch?v=short']) {
    assert.equal(kidsVideoId(bad), null, bad);
  }
  assert.deepEqual(parseShelf('{"items":[{"id":"x","title":"y"}]}').items, []);
  assert.deepEqual(parseShelf('not json'), { items: [], hidden: false });
});
