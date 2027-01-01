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
  if (/paulina|m[oó]nica|luciana|camila|sof[ií]a|valentina|sabina|helena|female|mujer/.test(name)) score += 55;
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
  u.rate = rate;
  u.pitch = 1.2;
  synth.speak(u);
}

const tunes = {
  tap: [[520, 0]],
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
  for (const [freq, at] of tunes[name]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime + at;
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }
}
