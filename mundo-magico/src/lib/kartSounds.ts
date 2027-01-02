/** Sounds of «Pipo Turbo», synthesised live: motor, rocket turbo, skids and crashes. */
import { audioOut, effectsEnabled } from './audio.ts';

// Phone speakers barely play anything under 150 Hz, so every sound lives above that.
function noise(a: AudioContext, seconds: number) {
  const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * seconds), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = a.createBufferSource();
  source.buffer = buffer;
  return source;
}

interface Burst { from: number; to: number; len: number; vol: number; type?: BiquadFilterType; at?: number; attack?: number }

/** Filtered noise sweeping from one pitch to another: wind, fire, water, tyres. */
function burst({ from, to, len, vol, type = 'bandpass', at = 0, attack = 0.03 }: Burst) {
  const a = effectsEnabled() ? audioOut() : undefined;
  if (!a) return;
  const t = a.currentTime + at;
  const source = noise(a, len);
  const filter = a.createBiquadFilter();
  const gain = a.createGain();
  filter.type = type;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + len);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  source.connect(filter).connect(gain).connect(a.destination);
  source.start(t);
  source.stop(t + len);
}

function sweep(type: OscillatorType, from: number, to: number, len: number, vol: number, at = 0) {
  const a = effectsEnabled() ? audioOut() : undefined;
  if (!a) return;
  const t = a.currentTime + at;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + len);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + len + 0.02);
}

/** Space-rocket launch: ignition blast, rising roar, crackling flames and a jet whistle. */
export function rocket(len = 2.2) {
  burst({ from: 1800, to: 180, len: 0.5, vol: 0.5, type: 'lowpass', attack: 0.01 });
  burst({ from: 300, to: 3200, len, vol: 0.34, attack: 0.35 });
  burst({ from: 500, to: 900, len, vol: 0.2, type: 'lowpass', attack: 0.15 });
  sweep('sawtooth', 160, 1100, len * 0.8, 0.08);
  sweep('sawtooth', 163, 1125, len * 0.8, 0.06);
  sweep('sine', 900, 2800, len * 0.9, 0.04, 0.15);
  for (let at = 0.1; at < len * 0.85; at += 0.07 + Math.random() * 0.06) burst({ from: 2600, to: 1200, len: 0.05, vol: 0.16, at, attack: 0.004 });
}

export const splash = () => { burst({ from: 2400, to: 250, len: 0.45, vol: 0.35 }); sweep('sine', 500, 160, 0.35, 0.18); };
export const skid = () => { burst({ from: 2100, to: 1500, len: 0.32, vol: 0.12 }); sweep('sawtooth', 950, 780, 0.28, 0.025); };
export const whoosh = () => burst({ from: 250, to: 2600, len: 0.5, vol: 0.28, attack: 0.25 });
export const horn = () => [0, 0.17].forEach((at) => { sweep('square', 392, 390, 0.13, 0.07, at); sweep('square', 494, 492, 0.13, 0.07, at); });
/** «Brrrm, brrrm» on the starting line. */
export const revUp = () => [0, 0.42].forEach((at) => { sweep('sawtooth', 150, 420, 0.22, 0.12, at); sweep('sawtooth', 420, 160, 0.2, 0.1, at + 0.2); });

/** A continuous motor: the pitch climbs with the speed and drops at every gear change. */
export function engine() {
  const a = audioOut();
  if (!a) return { rev: () => {}, stop: () => {} };
  const filter = a.createBiquadFilter();
  const pulse = a.createGain();
  const master = a.createGain();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  pulse.gain.value = 0.75;
  master.gain.value = 0.0001;
  const parts = ([['sawtooth', 1, 0.07], ['sawtooth', 2.02, 0.045], ['square', 0.5, 0.04]] as const).map(([type, ratio, vol]) => {
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.value = 110 * ratio;
    gain.gain.value = vol;
    osc.connect(gain).connect(filter);
    osc.start();
    return { osc, ratio };
  });
  // The «put-put» of the cylinders.
  const beat = a.createOscillator();
  const depth = a.createGain();
  beat.frequency.value = 18;
  depth.gain.value = 0.25;
  beat.connect(depth).connect(pulse.gain);
  beat.start();
  filter.connect(pulse).connect(master).connect(a.destination);

  return {
    rev(speed: number, boost: boolean) {
      const now = a.currentTime;
      const gear = Math.min(3, Math.floor(speed / 17));
      const hz = 130 + gear * 35 + ((speed - gear * 17) / 17) * 110 + (boost ? 90 : 0);
      for (const { osc, ratio } of parts) osc.frequency.setTargetAtTime(hz * ratio, now, 0.05);
      beat.frequency.setTargetAtTime(14 + speed * 0.6, now, 0.1);
      filter.frequency.setTargetAtTime(700 + speed * 22, now, 0.1);
      master.gain.setTargetAtTime(effectsEnabled() && speed > 0 ? 1 : 0.0001, now, 0.06);
    },
    stop() {
      for (const { osc } of parts) osc.stop();
      beat.stop();
      master.disconnect();
    },
  };
}
