import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { setSound } from '../lib/audio.ts';
import { complete, emptyProgress, parseProgress, type Progress } from '../lib/progress.ts';

const KEY = 'meikeProgress';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

interface Store {
  progress: Progress; sound: boolean;
  finish: (game: string, level: number, stars: number) => void;
  toggleSound: () => void; reset: () => void;
}
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(() => parseProgress(read(KEY), read('meikeStars')));
  const [sound, setOn] = useState(() => { const on = read('meikeSound') !== 'off'; setSound(on); return on; });

  const update = useCallback((next: (p: Progress) => Progress) => setProgress((p) => {
    const n = next(p);
    write(KEY, JSON.stringify(n));
    return n;
  }), []);

  const value = useMemo<Store>(() => ({
    progress, sound,
    finish: (game, level, stars) => update((p) => complete(p, game, level, stars)),
    toggleSound: () => { setSound(!sound); write('meikeSound', sound ? 'off' : 'on'); setOn(!sound); },
    reset: () => { write('meikeStars', '0'); update(emptyProgress); },
  }), [progress, sound, update]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}
