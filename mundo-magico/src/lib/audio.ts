let enabled = true;
let ctx: AudioContext | undefined;

export const setSound = (on: boolean) => {
  enabled = on;
  if (!on) window.speechSynthesis?.cancel();
};

export const canSpeak = () => !!window.speechSynthesis && typeof SpeechSynthesisUtterance === 'function';

function rank(v: SpeechSynthesisVoice): number {
  const lang = v.lang.toLowerCase().replace('_', '-');
  const name = v.name.toLowerCase();
  let score = lang === 'es-mx' ? 140 : lang === 'es-us' ? 125 : lang === 'es-419' ? 120
    : /^es-(co|ar|cl|pe|ve|ec|do|pr)/.test(lang) ? 110 : 80;
  // Prefer a warm, youthful-sounding masculine Spanish voice when the device has one.
  // Voice inventories vary by browser/OS; pitch and pacing below provide a cheerful fallback.
  if (/diego|jorge|pablo|carlos|juan|miguel|andres|andrés|male|masculin|hombre/.test(name)) score += 65;
  if (/paulina|m[oó]nica|luciana|camila|sof[ií]a|valentina|sabina|helena|female|mujer/.test(name)) score -= 15;
  if (/enhanced|premium|natural|neural/.test(name)) score += 20;
  if (/compact|novelty/.test(name)) score -= 30;
  return score;
}

/** Must be called from a tap on iOS, so it speaks synchronously (no timers). */
export function say(text: string, rate = 0.92) {
  if (!enabled || !canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es')).sort((a, b) => rank(b) - rank(a))[0];
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? 'es-MX';
  u.rate = Math.max(0.98, rate);
  u.pitch = 1.48;
  u.volume = 1;
  synth.speak(u);
}

const tunes = {
  tap: [[520, 0]],
  jump: [[440, 0], [660, 0.06], [880, 0.12]],
  coin: [[988, 0], [1319, 0.07]],
  bump: [[190, 0], [130, 0.08]],
  good: [[660, 0], [880, 0.09]],
  soft: [[330, 0], [294, 0.12]],
  win: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32]],
} as const;

/** Friendly tones synthesised in the browser: no audio files to download or license. */
export function sfx(name: keyof typeof tunes) {
  if (!enabled || typeof AudioContext === 'undefined') return;
  ctx ??= new AudioContext();
  // Without an audio device the promise stays pending and Firefox rejects it on navigation.
  ctx.resume().catch(() => {});
  const audioContext = ctx;
  for (const [freq, at] of tunes[name]) {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const t = audioContext.currentTime + at;
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(gain).connect(audioContext.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  // A short, family-friendly applause burst layered over the victory fanfare.
  // It is generated locally with filtered noise, so it needs no remote audio asset.
  if (name === 'win') {
    for (let i = 0; i < 22; i++) {
      const length = Math.floor(audioContext.sampleRate * 0.055);
      const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
      const channel = buffer.getChannelData(0);
      for (let j = 0; j < length; j++) channel[j] = (Math.random() * 2 - 1) * (1 - j / length);
      const clap = audioContext.createBufferSource();
      const filter = audioContext.createBiquadFilter();
      const gain = audioContext.createGain();
      const at = audioContext.currentTime + 0.34 + i * 0.055;
      clap.buffer = buffer;
      filter.type = 'highpass';
      filter.frequency.value = 850;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.11, at + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.052);
      clap.connect(filter).connect(gain).connect(audioContext.destination);
      clap.start(at);
      clap.stop(at + 0.056);
    }
    // Bright rising "woo!" tones add a playful crowd-cheer cue.
    [520, 660, 790].forEach((frequency, index) => {
      const cheer = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const at = audioContext.currentTime + 0.42 + index * 0.07;
      cheer.type = 'sine';
      cheer.frequency.setValueAtTime(frequency, at);
      cheer.frequency.exponentialRampToValueAtTime(frequency * 1.35, at + 0.24);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.035, at + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
      cheer.connect(gain).connect(audioContext.destination);
      cheer.start(at);
      cheer.stop(at + 0.3);
    });
  }
}


const retroNotes = [659,784,988,784,659,523,587,659,784,659,587,523,587,659,784,988,880,784,659,587,523,587,659,784,659,587,523,440,523,587,659,523];
let retroTimer: ReturnType<typeof setInterval> | undefined;
let retroIndex = 0;

/** Original, lightweight looping platform-game melody, started by the player's tap. */
export function startRetroMusic() {
  if (!enabled || typeof AudioContext === 'undefined') return () => {};
  ctx ??= new AudioContext();
  const audioContext = ctx;
  audioContext.resume().catch(() => {});
  if (retroTimer) clearInterval(retroTimer);
  retroIndex = 0;
  const playNote = () => {
    if (!enabled || audioContext.state !== 'running') return;
    const freq = retroNotes[retroIndex % retroNotes.length]!;
    const now = audioContext.currentTime;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    osc.connect(gain).connect(audioContext.destination);
    osc.start(now); osc.stop(now + 0.18);
    if (retroIndex % 4 === 0) {
      const bass = audioContext.createOscillator();
      const bassGain = audioContext.createGain();
      bass.type = 'triangle';
      bass.frequency.setValueAtTime(freq / 4, now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.035, now + 0.01);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
      bass.connect(bassGain).connect(audioContext.destination);
      bass.start(now); bass.stop(now + 0.18);
    }
    retroIndex++;
  };
  playNote();
  retroTimer = setInterval(playNote, 190);
  return () => {
    if (retroTimer) clearInterval(retroTimer);
    retroTimer = undefined;
  };
}
