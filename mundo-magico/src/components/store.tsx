import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { setSound, startAppAmbientMusic, unlockAudio } from '../lib/audio.ts';
import { pickPrize, spinsAvailable } from '../lib/rewards.ts';
import { complete, emptyProgress, parseProgress, type Progress } from '../lib/progress.ts';

const KEY = 'meikeProgress';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

interface Store {
  progress: Progress; sound: boolean;
  finish: (game: string, level: number, stars: number) => void;
  toggleSound: () => void; reset: () => void;
  prizes: string[]; background: string;
  spin: () => string | null; useBackground: (id: string) => void;
}
const readPrizes = (): string[] => {
  try { const d: unknown = JSON.parse(read('meikePrizes') ?? '[]'); return Array.isArray(d) ? d.filter((x) => typeof x === 'string') : []; } catch { return []; }
};
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(() => parseProgress(read(KEY), read('meikeStars')));
  const [sound, setOn] = useState(() => { const on = read('meikeSound') !== 'off'; setSound(on); return on; });

  const update = useCallback((next: (p: Progress) => Progress) => setProgress((p) => {
    const n = next(p);
    write(KEY, JSON.stringify(n));
    return n;
  }), []);

  const [prizes, setPrizes] = useState(readPrizes);
  const [background, setBackground] = useState(() => read('meikeBg') ?? '');

  const value = useMemo<Store>(() => ({
    progress, sound,
    finish: (game, level, stars) => update((p) => complete(p, game, level, stars)),
    toggleSound: () => { if (!sound) { unlockAudio(); startAppAmbientMusic(); } setSound(!sound); write('meikeSound', sound ? 'off' : 'on'); setOn(!sound); },
    reset: () => {
      write('meikeStars', '0'); write('meikePrizes', '[]'); write('meikeBg', '');
      setPrizes([]); setBackground(''); update(emptyProgress);
    },
    prizes, background,
    // The prize is saved before any animation, so reloading can never repeat or lose a spin.
    spin: () => {
      const stored = readPrizes();
      const owned = stored.length >= prizes.length ? stored : prizes;
      const prize = spinsAvailable(progress, owned) > 0 ? pickPrize(owned) : null;
      if (!prize) { setPrizes(owned); return null; }
      write('meikePrizes', JSON.stringify([...owned, prize.id]));
      setPrizes([...owned, prize.id]);
      return prize.id;
    },
    useBackground: (id) => { write('meikeBg', id); setBackground(id); },
  }), [progress, sound, update, prizes, background]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}
