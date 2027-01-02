import { audioOut } from './audio.ts';

export const VOICES = [['piano', '🎹 Piano'], ['campanas', '🔔 Campanas'], ['xilofono', '🪵 Xilófono'], ['robot', '🤖 Robot'], ['burbujas', '🫧 Burbujas'], ['gatito', '🐱 Gatito']] as const;
export type Voice = (typeof VOICES)[number][0];

interface Tone { f: number; to?: number; type?: OscillatorType; vol?: number; len?: number; at?: number }

export function tone({ f, to, type = 'sine', vol = 0.12, len = 0.4, at = 0 }: Tone) {
  const a = audioOut();
  if (!a) return;
  const t = a.currentTime + at;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + len);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + len + 0.02);
}

export function playNote(voice: Voice, f: number) {
  if (voice === 'piano') { tone({ f, type: 'triangle', vol: 0.18, len: 0.7 }); tone({ f: f * 2, vol: 0.05, len: 0.35 }); }
  if (voice === 'campanas') [1, 2.76, 5.4].forEach((m, i) => tone({ f: f * m, vol: 0.12 / (i + 1), len: 1.4 / (i + 1) }));
  if (voice === 'xilofono') { tone({ f: f * 2, vol: 0.2, len: 0.18 }); tone({ f: f * 6, vol: 0.04, len: 0.06 }); }
  if (voice === 'robot') [0, 0.08, 0.16].forEach((at) => tone({ f: at === 0.08 ? f * 1.5 : f, type: 'square', vol: 0.06, len: 0.09, at }));
  if (voice === 'burbujas') tone({ f: f * 0.6, to: f * 2.4, vol: 0.2, len: 0.22 });
  if (voice === 'gatito') { tone({ f: f * 1.3, to: f * 2, type: 'sawtooth', vol: 0.05, len: 0.16 }); tone({ f: f * 2, to: f * 1.1, type: 'sawtooth', vol: 0.05, len: 0.3, at: 0.15 }); }
}

export const FX: [string, () => void][] = [
  ['✨ Magia', () => [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => tone({ f: 700 + i * 180, vol: 0.07, len: 0.3, at: i * 0.05 }))],
  ['🥁 Tambor', () => [0, 0.16, 0.32].forEach((at) => tone({ f: 170, to: 45, vol: 0.35, len: 0.15, at }))],
  ['🚀 Cohete', () => tone({ f: 90, to: 1800, type: 'sawtooth', vol: 0.07, len: 0.9 })],
  ['🐸 Rana', () => [0, 0.18].forEach((at) => tone({ f: 130, to: 260, type: 'square', vol: 0.08, len: 0.14, at }))],
];
