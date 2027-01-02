import { soundEffect } from '../lib/audio.ts';
import { rocket } from '../lib/kartSounds.ts';
import { renderEngine } from './engineSound.ts';
import { PLANE_SECONDS, ROCKET_FROM } from './flight.ts';

/** Engine that travels from left to right with the plane, then the rocket. Returns how to stop it. */
export function startFlightSound(): () => void {
  let source: AudioBufferSourceNode | undefined;
  soundEffect((a) => {
    const data = renderEngine(a.sampleRate, PLANE_SECONDS);
    const buffer = a.createBuffer(1, data.length, a.sampleRate);
    buffer.getChannelData(0).set(data);
    source = a.createBufferSource();
    source.buffer = buffer;
    const gain = a.createGain();
    const t = a.currentTime, end = t + PLANE_SECONDS;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.2, t + 1.2);
    gain.gain.exponentialRampToValueAtTime(0.34, t + PLANE_SECONDS * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    // A gentle Doppler: brighter while arriving, deeper while leaving.
    source.playbackRate.setValueAtTime(1.08, t);
    source.playbackRate.linearRampToValueAtTime(0.93, end);
    let node: AudioNode = source.connect(gain);
    if (a.createStereoPanner) {
      const pan = a.createStereoPanner();
      pan.pan.setValueAtTime(-0.85, t);
      pan.pan.linearRampToValueAtTime(0.85, end);
      node = node.connect(pan);
    }
    node.connect(a.destination);
    source.start(t);
  });
  const launch = window.setTimeout(() => rocket(2.4), ROCKET_FROM * 1000);
  return () => {
    window.clearTimeout(launch);
    try { source?.stop(); } catch { /* already finished */ }
  };
}
