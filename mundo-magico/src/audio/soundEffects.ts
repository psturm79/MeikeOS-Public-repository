/** Pipo's sound bank. Everything is synthesised by this code or recorded with the licensed voice. */
import { say, soundEffect } from '../lib/audio.ts';

type Note = [freq: number, at: number, len?: number, to?: number];

const play = (notes: Note[], type: OscillatorType = 'triangle') => soundEffect((a) => {
  for (const [freq, at, len = 0.22, to] of notes) {
    const t = a.currentTime + at;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + len);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.18, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(gain).connect(a.destination);
    osc.start(t);
    osc.stop(t + len + 0.02);
  }
});

const clap = () => soundEffect((a) => {
  const buffer = a.createBuffer(1, Math.floor(a.sampleRate * 0.05), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  for (let i = 0; i < 36; i++) {
    const source = a.createBufferSource();
    const filter = a.createBiquadFilter();
    const gain = a.createGain();
    source.buffer = buffer;
    filter.type = 'highpass';
    filter.frequency.value = 700 + Math.random() * 900;
    gain.gain.value = 0.16 + Math.random() * 0.1;
    source.connect(filter).connect(gain).connect(a.destination);
    source.start(a.currentTime + i * 0.045 + Math.random() * 0.03);
  }
});

export const SOUND_BANK: { id: string; label: string; play: () => void }[] = [
  { id: 'risa', label: '😄 Risa', play: () => say('¡Ja, ja, ja, ja! ¡Qué divertido!') },
  { id: 'bravo', label: '🎉 ¡Bravo!', play: () => { clap(); say('¡Bieeen! ¡Bravo! ¡Hurraaa!'); } },
  { id: 'aplausos', label: '👏 Aplausos', play: clap },
  { id: 'magia', label: '✨ Magia', play: () => play([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [880 + i * 220, i * 0.05, 0.3]), 'sine') },
  { id: 'boing', label: '🦘 Boing', play: () => play([[180, 0, 0.35, 720], [720, 0.2, 0.25, 360]], 'sine') },
  { id: 'bien', label: '✅ ¡Bien!', play: () => play([[660, 0], [880, 0.1], [1320, 0.2, 0.35]]) },
  { id: 'casi', label: '💛 Casi', play: () => play([[440, 0, 0.25], [392, 0.18, 0.35]], 'sine') },
  { id: 'victoria', label: '🏆 Victoria', play: () => play([[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36, 0.6]]) },
  { id: 'ruleta', label: '🎡 Ruleta', play: () => play(Array.from({ length: 12 }, (_, i) => [500 + (i % 4) * 140, i * i * 0.009, 0.07]), 'square') },
];
