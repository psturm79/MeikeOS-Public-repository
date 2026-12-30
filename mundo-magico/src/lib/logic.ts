export type Rng = () => number;

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export const sample = <T,>(items: readonly T[], n: number, rng: Rng = Math.random): T[] =>
  shuffle(items, rng).slice(0, n);

/** 3 stars without mistakes, 2 with a few, 1 for finishing: effort is always rewarded. */
export function starsFor(mistakes: number, rounds: number): 1 | 2 | 3 {
  if (mistakes <= 0) return 3;
  return mistakes <= Math.ceil(rounds / 3) ? 2 : 1;
}

/** Removes accents for comparisons, but keeps Ñ as its own letter. */
export function plain(text: string): string {
  return text.toUpperCase().normalize('NFD').replace(/(?!\u0303)[\u0300-\u036f]/g, '').normalize('NFC');
}

/** Scrambled letter tiles that never come out already solved. */
export function scramble(word: string, rng: Rng = Math.random): string[] {
  const letters = [...word];
  if (new Set(letters).size < 2) return letters;
  let out = shuffle(letters, rng);
  if (out.join('') === word) out = [...out.slice(1), out[0]!];
  return out;
}

export function correctPrefix(built: readonly string[], target: readonly string[]): number {
  let n = 0;
  while (n < built.length && built[n] === target[n]) n++;
  return n;
}

export const sentenceMatches = (built: readonly string[], target: readonly string[]) =>
  built.length === target.length && correctPrefix(built, target) === target.length;

export interface Card { key: string; pair: string; kind: 'picture' | 'word' }
export interface MemoryState { cards: Card[]; open: number[]; matched: string[]; misses: number }

export function newMemory(pairs: readonly string[], rng: Rng = Math.random): MemoryState {
  const cards = pairs.flatMap((pair): Card[] => [
    { key: `${pair}-picture`, pair, kind: 'picture' },
    { key: `${pair}-word`, pair, kind: 'word' },
  ]);
  return { cards: shuffle(cards, rng), open: [], matched: [], misses: 0 };
}

export function flip(s: MemoryState, i: number): MemoryState {
  const card = s.cards[i];
  if (!card || s.open.length >= 2 || s.open.includes(i) || s.matched.includes(card.pair)) return s;
  return { ...s, open: [...s.open, i] };
}

/** Resolves two open cards: keeps a match, otherwise turns both back. */
export function settle(s: MemoryState): MemoryState {
  if (s.open.length < 2) return s;
  const [a, b] = s.open.map((i) => s.cards[i]!);
  return a!.pair === b!.pair
    ? { ...s, open: [], matched: [...s.matched, a!.pair] }
    : { ...s, open: [], misses: s.misses + 1 };
}

export const solved = (word: string, guessed: readonly string[]) =>
  [...plain(word)].every((c) => guessed.includes(c));

export const wrongGuesses = (word: string, guessed: readonly string[]) =>
  guessed.filter((c) => !plain(word).includes(c)).length;
