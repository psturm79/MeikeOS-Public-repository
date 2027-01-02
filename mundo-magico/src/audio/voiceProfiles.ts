/** Pipo's voice profiles and the adult-free, local settings a child can change. */
import voices from './voices.json' with { type: 'json' };

export type ProfileId = keyof typeof voices;
export const PROFILES = voices;
export const PROFILE_IDS = Object.keys(voices) as ProfileId[];

export interface VoiceSettings { profile: ProfileId; rate: number; volume: number; effects: boolean; haptics: boolean }
export const DEFAULTS: VoiceSettings = { profile: 'nina', rate: 1, volume: 1, effects: true, haptics: true };
const KEY = 'meikeVoice';

const within = (v: unknown, low: number, high: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(high, Math.max(low, v)) : fallback;

export function parseSettings(raw: string | null): VoiceSettings {
  try {
    const d = JSON.parse(raw ?? '{}') as Partial<Record<keyof VoiceSettings, unknown>>;
    return {
      profile: PROFILE_IDS.includes(d.profile as ProfileId) ? (d.profile as ProfileId) : DEFAULTS.profile,
      rate: within(d.rate, 0.8, 1.2, DEFAULTS.rate),
      volume: within(d.volume, 0, 1, DEFAULTS.volume),
      effects: d.effects !== false,
      haptics: d.haptics !== false,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

const load = () => { try { return parseSettings(localStorage.getItem(KEY)); } catch { return { ...DEFAULTS }; } };
let current = typeof localStorage === 'undefined' ? { ...DEFAULTS } : load();

export const settings = () => current;
export function saveSettings(change: Partial<VoiceSettings>): VoiceSettings {
  current = parseSettings(JSON.stringify({ ...current, ...change }));
  try { localStorage.setItem(KEY, JSON.stringify(current)); } catch { /* private mode */ }
  return current;
}
