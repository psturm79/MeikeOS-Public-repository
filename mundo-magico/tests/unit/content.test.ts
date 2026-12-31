import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ART } from '../../src/art/art.ts';
import { plain } from '../../src/lib/logic.ts';
import { HANGMAN, QUIZ, READINGS, SENTENCES, STORIES } from '../../src/data/content.ts';
import { VERBS, verbScope } from '../../src/data/verbs.ts';
import { ALPHABET, WORDS } from '../../src/data/words.ts';

test('every picture referenced by the content exists and is not empty', () => {
  const ids = [
    ...WORDS.map((w) => w.id), ...ALPHABET.map((a) => a[1]), ...VERBS.map((v) => v.art),
    ...SENTENCES.flat().map((s) => s.art), ...HANGMAN.flat().map((h) => h[1]),
    ...STORIES.flatMap((s) => s.scenes.flatMap((x) => x.art)), ...READINGS.map((r) => r.art),
  ];
  for (const id of ids) assert.ok((ART[id]?.length ?? 0) > 20, `missing art: ${id}`);
  for (const [id, svg] of Object.entries(ART)) assert.doesNotMatch(svg, /undefined|NaN|href=|<image/, id);
});

test('alphabet has 27 letters, each starting its example word', () => {
  assert.equal(ALPHABET.length, 27);
  for (const [letter, w] of ALPHABET) assert.equal(plain(w)[0], letter);
});

test('questions have distinct options and an explanation', () => {
  const all = [...QUIZ.flat(), ...READINGS.flatMap((r) => r.questions), ...STORIES.flatMap((s) => s.scenes.flatMap((x) => x.ask ?? []))];
  for (const q of all) {
    assert.equal(new Set(q.options).size, q.options.length, q.q);
    assert.ok(q.why.length > 0, q.q);
  }
});

test('every story branch leads forward to an ending', () => {
  for (const story of STORIES) story.scenes.forEach((scene, i) => {
    if (!scene.choices.length) assert.equal(i, story.scenes.length - 1);
    for (const [, to] of scene.choices) assert.ok(to > i && to < story.scenes.length);
  });
});

test('glossary words appear in their reading; verb forms are distinct', () => {
  for (const r of READINGS) for (const key of Object.keys(r.glossary)) assert.ok(r.text.includes(key), key);
  for (const v of VERBS) assert.equal(new Set(v.forms).size, 5, v.inf);
  assert.deepEqual([1, 2, 3].map((l) => verbScope(l).verbs.length), [3, 6, 8]);
});

test('difficulty really grows and Spanish text is well formed', () => {
  const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const grows = (xs: number[]) => assert.ok(xs[0]! < xs[1]! && xs[1]! <= xs[2]!, String(xs));
  grows(HANGMAN.map((l) => avg(l.map(([w]) => w.length))));
  grows(SENTENCES.map((l) => avg(l.map((s) => s.tiles.length))));
  grows(READINGS.map((r) => r.text.length));
  const texts = JSON.stringify([QUIZ, HANGMAN, SENTENCES, STORIES, READINGS]);
  assert.equal(texts, texts.normalize('NFC'));
  for (const question of QUIZ.flat()) {
    if (question.q.includes('?')) assert.ok(question.q.includes('¿'), question.q);
    assert.equal(new Set(question.options).size, question.options.length, question.q);
  }
});
