/** One voice at a time: a recorded clip when the phrase has one, the device's voice otherwise. */
import phrases from './phrases.json' with { type: 'json' };
import { PROFILES, type VoiceSettings } from './voiceProfiles.ts';

const CLIPS = new Map(Object.entries(phrases).map(([key, text]) => [text, key]));
export const clipFor = (text: string) => CLIPS.get(text);
export const PHRASES = phrases;

export interface VoiceDeps {
  enabled: () => boolean;
  settings: () => VoiceSettings;
  context: () => AudioContext | undefined;
  load: (url: string) => Promise<ArrayBuffer>;
  /** The device's own speech. */
  speak: (text: string, rate: number, pitch: number, volume: number) => void;
  hush: () => void;
}

export function createVoiceManager(deps: VoiceDeps) {
  const decoded = new Map<string, AudioBuffer>();
  let turn = 0;
  let playing: AudioBufferSourceNode | undefined;

  function stop() {
    turn++;
    try { playing?.stop(); } catch { /* already finished */ }
    playing = undefined;
    deps.hush();
  }

  function speak(text: string, rate = 1.08) {
    stop();
    if (!deps.enabled()) return;
    const mine = turn;
    const chosen = deps.settings();
    const profile = PROFILES[chosen.profile];
    // «Despacio» buttons ask for a rate below 1: keep that meaning in both kinds of voice.
    const slow = Math.min(1, rate);
    const device = () => deps.speak(text, slow * profile.rate * chosen.rate, profile.pitch, chosen.volume);
    const key = clipFor(text);
    const ctx = key ? deps.context() : undefined;
    if (!key || !ctx) return device();
    const url = `/audio/pipo/${chosen.profile}-${key}.mp3`;
    const ready = decoded.get(url);
    const buffer = ready ? Promise.resolve(ready) : deps.load(url).then((data) => ctx.decodeAudioData(data));
    void buffer.then((audio) => {
      decoded.set(url, audio);
      // Something else was said, or the screen changed, while this clip was loading.
      if (mine !== turn || !deps.enabled()) return;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = audio;
      source.playbackRate.value = chosen.rate;
      gain.gain.value = chosen.volume;
      source.connect(gain).connect(ctx.destination);
      source.start();
      playing = source;
    }).catch(() => { if (mine === turn) device(); });
  }

  return { speak, stop };
}
