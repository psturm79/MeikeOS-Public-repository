export interface GameProgress { unlocked: number; best: Record<string, number>; plays: number }
export interface Progress { stars: number; games: Record<string, GameProgress> }

export const LEVELS = 3;
/** Retro has three worlds of three levels; the new racing and phrase games have five themed stages. */
export const levelsOf = (id: string) => (id === 'retro' ? 9 : id === 'pipo-meteor-racing' || id === 'pipo-frase-scramble' ? 5 : id === 'parejas' ? 4 : LEVELS);
export const emptyProgress = (): Progress => ({ stars: 0, games: {} });
export const gameProgress = (p: Progress, id: string): GameProgress =>
  p.games[id] ?? { unlocked: 1, best: {}, plays: 0 };

/** Records a finished level: adds stars, keeps the best result, unlocks the next level. */
export function complete(p: Progress, id: string, level: number, stars: number): Progress {
  const g = gameProgress(p, id);
  return {
    stars: p.stars + stars,
    games: {
      ...p.games,
      [id]: {
        plays: g.plays + 1,
        unlocked: Math.max(g.unlocked, Math.min(levelsOf(id), level + 1)),
        best: { ...g.best, [level]: Math.max(g.best[level] ?? 0, stars) },
      },
    },
  };
}

/** Never throws: corrupt storage starts fresh. `legacyStars` is the old app's `meikeStars`. */
export function parseProgress(raw: string | null, legacyStars: string | null = null): Progress {
  const legacy = Math.max(0, Math.floor(Number(legacyStars) || 0));
  try {
    const d = JSON.parse(raw ?? 'null') as Partial<Progress> | null;
    if (d && typeof d.stars === 'number' && d.games && typeof d.games === 'object') {
      return { stars: d.stars, games: d.games };
    }
  } catch { /* fall through */ }
  return { stars: legacy, games: {} };
}
