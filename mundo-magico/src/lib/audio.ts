let enabled = true;
let ctx: AudioContext | undefined;
let resumePending: Promise<void> | undefined;

// Browsers only let sound start from a tap: asking earlier can leave iOS stuck in silence.
const touched = () => typeof navigator === 'undefined' || navigator.userActivation?.hasBeenActive !== false;

/** Start or resume the shared audio context directly from a user gesture (required by iOS Safari). */
export function unlockAudio() {
  if (!enabled || typeof AudioContext === 'undefined' || !touched()) return;
  try {
    if (!ctx) {
      // On iPhone, "playback" keeps the music audible with the ring/silent switch on silent.
      const session = (navigator as { audioSession?: { type: string } }).audioSession;
      if (session) session.type = 'playback';
      ctx = new AudioContext();
    }
    // Ask again on every call: an earlier request made outside a tap may never answer.
    if (ctx.state !== 'running') resumePending = ctx.resume().then(() => {}).catch(() => {});
  } catch {
    // Audio is an enhancement; the game remains playable if the device blocks it.
  }
}

// Any tap wakes the sound up again, also after a phone call or switching apps.
if (typeof window !== 'undefined') {
  for (const type of ['touchend', 'click', 'keydown']) window.addEventListener(type, () => unlockAudio(), true);
}

export const soundOn = () => enabled;

export const setSound = (on: boolean) => {
  enabled = on;
  if (!on) {
    window.speechSynthesis?.cancel();
    stopAppAmbientMusic();
  }
};

export const canSpeak = () => !!window.speechSynthesis && typeof SpeechSynthesisUtterance === 'function';

function rank(v: SpeechSynthesisVoice): number {
  const lang = v.lang.toLowerCase().replace('_', '-');
  const name = v.name.toLowerCase();
  let score = lang === 'es-mx' ? 140 : lang === 'es-us' ? 125 : lang === 'es-419' ? 120
    : /^es-(co|ar|cl|pe|ve|ec|do|pr)/.test(lang) ? 110 : 80;
  // Prefer clear, natural Spanish voices; do not bias toward a deep masculine voice.
  if (/enhanced|premium|natural|neural/.test(name)) score += 30;
  if (/paulina|m[oó]nica|luciana|camila|sof[ií]a|valentina|sabina|helena/.test(name)) score += 20;
  if (/compact|novelty/.test(name)) score -= 25;
  return score;
}

/** Must be called from a tap on iOS, so speech starts synchronously without timers. */
export function say(text: string, rate = 1.08) {
  if (!enabled || !canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es')).sort((a, b) => rank(b) - rank(a))[0];
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? 'es-MX';
  // Brighter pitch and lively pacing make Pipo sound younger and easier to follow.
  u.rate = Math.max(1.05, rate);
  u.pitch = 1.72;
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
  spin: [[392, 0], [523, 0.12], [659, 0.24], [784, 0.36], [988, 0.48]],
  win: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32]],
  dart: [[740, 0], [520, 0.05], [880, 0.12]],
  laser: [[220, 0], [440, 0.04], [880, 0.09]],
  explosion: [[110, 0], [82, 0.08], [55, 0.16]],
  firework: [[392, 0], [784, 0.12], [1175, 0.24], [1568, 0.36]],
} as const;

/** Friendly tones synthesised in the browser: no audio files to download or license. */
export function sfx(name: keyof typeof tunes) {
  // The picture celebrates too (see components/Juice.tsx), even with the sound off.
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('juice', { detail: name }));
  playTune(name);
}

function playTune(name: keyof typeof tunes) {
  if (!enabled || typeof AudioContext === 'undefined') return;
  unlockAudio();
  if (!ctx) return;
  // On iOS, schedule tones only after the gesture-triggered resume has completed.
  // Scheduling against a suspended context can leave every tone in the past and silent.
  const audioContext = ctx;
  if (audioContext.state !== 'running') {
    const asked = Date.now();
    void resumePending?.then(() => {
      // A sound that is late by more than a moment is dropped, not piled up with the others.
      if (enabled && Date.now() - asked < 600 && audioContext.state === 'running') playTune(name);
    });
    return;
  }
  if (name === 'spin') {
    // A clearly audible sequence of wheel ticks that lasts through the whole spin.
    const notes = [440, 554, 659, 784, 659, 554, 784, 988, 784, 659, 880, 1047, 880, 784, 988, 1175, 988, 784];
    notes.forEach((freq, index) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const at = audioContext.currentTime + index * 0.135;
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, at);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.78, at + 0.095);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.075, at + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
      osc.connect(gain).connect(audioContext.destination);
      osc.start(at);
      osc.stop(at + 0.12);
    });
  } else {
    for (const [freq, at] of tunes[name]) {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const t = audioContext.currentTime + at;
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(gain).connect(audioContext.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    }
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
    // Layered rising crowd-like cheers over the clapping for a celebratory finish.
    [440, 554, 659, 784, 880].forEach((frequency, index) => {
      const cheer = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const at = audioContext.currentTime + 0.42 + index * 0.07;
      cheer.type = 'sine';
      cheer.frequency.setValueAtTime(frequency, at);
      cheer.frequency.exponentialRampToValueAtTime(frequency * 1.35, at + 0.24);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.055, at + 0.04);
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


const adventureNotes = [523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,1046.5,880,783.99,659.25,587.33];
let adventureTimer: ReturnType<typeof setInterval> | undefined;
let adventureIndex = 0;

/** Gentle, original storybook-style background music; starts from the player's tap for iOS Safari. */
export function startAdventureMusic() {
  if (!enabled || typeof AudioContext === 'undefined') return () => {};
  unlockAudio();
  if (!ctx) return () => {};
  const audioContext = ctx;
  if (adventureTimer) clearInterval(adventureTimer);
  adventureIndex = 0;
  const playNote = () => {
    if (!enabled || audioContext.state !== 'running') return;
    const now = audioContext.currentTime;
    const freq = adventureNotes[adventureIndex % adventureNotes.length]!;
    const melody = audioContext.createOscillator();
    const melodyGain = audioContext.createGain();
    melody.type = 'sine';
    melody.frequency.setValueAtTime(freq, now);
    melodyGain.gain.setValueAtTime(0.0001, now);
    melodyGain.gain.linearRampToValueAtTime(0.027, now + 0.08);
    melodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
    melody.connect(melodyGain).connect(audioContext.destination);
    melody.start(now);
    melody.stop(now + 0.64);
    if (adventureIndex % 2 === 0) {
      const harmony = audioContext.createOscillator();
      const harmonyGain = audioContext.createGain();
      harmony.type = 'triangle';
      harmony.frequency.setValueAtTime(freq / 2, now);
      harmonyGain.gain.setValueAtTime(0.0001, now);
      harmonyGain.gain.linearRampToValueAtTime(0.012, now + 0.1);
      harmonyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      harmony.connect(harmonyGain).connect(audioContext.destination);
      harmony.start(now);
      harmony.stop(now + 0.74);
    }
    adventureIndex++;
  };
  void audioContext.resume().then(() => {
    if (enabled && audioContext.state === 'running') playNote();
  }).catch(() => {});
  adventureTimer = setInterval(playNote, 650);
  return stopAdventureMusic;
}

export function stopAdventureMusic() {
  if (adventureTimer) clearInterval(adventureTimer);
  adventureTimer = undefined;
}


const craneNotes = [659.25, 523.25, 587.33, 392, 440, 523.25, 659.25, 587.33, 523.25, 440, 392, 329.63, 392, 440, 523.25, 440];
let craneTimer: ReturnType<typeof setInterval> | undefined;
let craneIndex = 0;

/** Original cheerful 8-bit arcade loop for Pipo's letter crane. Starts after a player tap. */
export function startCraneMusic() {
  if (!enabled || typeof AudioContext === 'undefined') return;
  unlockAudio();
  if (!ctx) return;
  const audioContext = ctx;
  if (craneTimer) clearInterval(craneTimer);
  craneIndex = 0;
  const play = () => {
    if (!enabled || audioContext.state !== 'running') return;
    const now = audioContext.currentTime;
    const freq = craneNotes[craneIndex % craneNotes.length]!;
    const lead = audioContext.createOscillator();
    const leadGain = audioContext.createGain();
    lead.type = 'square';
    lead.frequency.setValueAtTime(freq, now);
    leadGain.gain.setValueAtTime(0.0001, now);
    leadGain.gain.linearRampToValueAtTime(0.018, now + 0.012);
    leadGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.145);
    lead.connect(leadGain).connect(audioContext.destination);
    lead.start(now); lead.stop(now + 0.155);
    if (craneIndex % 2 === 0) {
      const bass = audioContext.createOscillator();
      const bassGain = audioContext.createGain();
      bass.type = 'triangle';
      bass.frequency.setValueAtTime(freq / 2, now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.025, now + 0.01);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      bass.connect(bassGain).connect(audioContext.destination);
      bass.start(now); bass.stop(now + 0.17);
    }
    craneIndex++;
  };
  void audioContext.resume().then(() => { if (enabled && audioContext.state === 'running') play(); }).catch(() => {});
  craneTimer = setInterval(play, 180);
}

export function stopCraneMusic() {
  if (craneTimer) clearInterval(craneTimer);
  craneTimer = undefined;
}

/** Short servo/motor whirr with a mechanical click when the claw reaches. */
export function craneMotorSfx(grab = false) {
  if (!enabled || typeof AudioContext === 'undefined') return;
  unlockAudio();
  if (!ctx) return;
  const audioContext = ctx;
  const play = () => {
    if (!enabled || audioContext.state !== 'running') return;
    const now = audioContext.currentTime;
    const motor = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    motor.type = 'sawtooth';
    motor.frequency.setValueAtTime(grab ? 145 : 95, now);
    motor.frequency.exponentialRampToValueAtTime(grab ? 520 : 310, now + 0.13);
    motor.frequency.exponentialRampToValueAtTime(grab ? 120 : 75, now + 0.28);
    filter.type = 'lowpass'; filter.frequency.value = 900;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.31);
    motor.connect(filter).connect(gain).connect(audioContext.destination);
    motor.start(now); motor.stop(now + 0.32);
    if (grab) {
      const click = audioContext.createOscillator();
      const clickGain = audioContext.createGain();
      click.type = 'square'; click.frequency.setValueAtTime(780, now + 0.22);
      clickGain.gain.setValueAtTime(0.0001, now + 0.22);
      clickGain.gain.linearRampToValueAtTime(0.045, now + 0.23);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.31);
      click.connect(clickGain).connect(audioContext.destination);
      click.start(now + 0.22); click.stop(now + 0.32);
    }
  };
  if (audioContext.state === 'running') play();
  else void audioContext.resume().then(play).catch(() => {});
}


/** Sparkling rising chime for the magical welcome animation. */
export function introMagicSfx() {
  if (!enabled || typeof AudioContext === 'undefined') return;
  unlockAudio();
  if (!ctx) return;
  const audioContext = ctx;
  const play = () => {
    if (!enabled || audioContext.state !== 'running') return;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      const at = audioContext.currentTime + i * 0.105;
      const tone = audioContext.createOscillator();
      const gain = audioContext.createGain();
      tone.type = 'sine'; tone.frequency.setValueAtTime(freq, at);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(0.075, at + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.48);
      tone.connect(gain).connect(audioContext.destination);
      tone.start(at); tone.stop(at + 0.5);
    });
  };
  if (audioContext.state === 'running') play();
  else void audioContext.resume().then(play).catch(() => {});
}

/** Short celebratory sparkle/fanfare when Pipo's intro closes. */
export function introFinishSfx() {
  if (!enabled || typeof AudioContext === 'undefined') return;
  unlockAudio();
  if (!ctx) return;
  const audioContext = ctx;
  const play = () => {
    if (!enabled || audioContext.state !== 'running') return;
    const now = audioContext.currentTime;
    [659.25, 880, 1046.5, 1318.5, 1568].forEach((freq, i) => {
      const at = now + i * 0.075;
      const tone = audioContext.createOscillator();
      const gain = audioContext.createGain();
      tone.type = i < 2 ? 'triangle' : 'sine';
      tone.frequency.setValueAtTime(freq, at);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(0.09, at + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.38);
      tone.connect(gain).connect(audioContext.destination);
      tone.start(at); tone.stop(at + 0.4);
    });
  };
  if (audioContext.state === 'running') play();
  else void audioContext.resume().then(play).catch(() => {});
}

type AmbientTrack = { name: string; melody: number[]; bass: number[]; lead: OscillatorType; tempo: number; sparkleEvery: number };
const ambientTracks: AmbientTrack[] = [
  {
    name: 'Bosque de caramelos',
    melody: [523,659,784,880,784,659,587,698,880,1047,880,698,659,784,988,1175,988,784,659,587,523,659,784,988,880,784,659,523,587,659,784,659],
    bass: [131,147,165,196,175,147,131,110], lead: 'triangle', tempo: 245, sparkleEvery: 3,
  },
  {
    name: 'Viaje entre las estrellas',
    melody: [392,523,659,784,988,784,659,523,440,587,740,880,1175,880,740,587,494,659,784,988,1319,988,784,659,523,659,784,1047,1319,1047,784,659],
    bass: [98,110,131,147,165,147,131,110], lead: 'sine', tempo: 225, sparkleEvery: 2,
  },
  {
    name: 'Cascada de burbujas',
    melody: [784,698,659,523,587,659,784,880,1047,880,784,659,698,784,988,880,784,698,659,587,523,587,698,784,880,784,698,659,587,523,587,659],
    bass: [131,165,147,196,175,165,147,131], lead: 'sine', tempo: 285, sparkleEvery: 2,
  },
  {
    name: 'Carnaval de Pipo',
    melody: [659,784,880,1047,988,880,784,659,784,988,1175,1319,1175,988,880,784,698,880,1047,1175,1047,880,698,659,784,988,880,784,659,587,659,784],
    bass: [165,196,220,196,175,220,196,165], lead: 'triangle', tempo: 205, sparkleEvery: 4,
  },
];
let ambientTimer: ReturnType<typeof setInterval> | undefined;
let ambientIndex = 0;
let ambientTrackIndex = 0;
let ambientTrackBeat = 0;
let ambientOrder = [0, 1, 2, 3];

/** Four original, imaginative chiptune themes take turns as the app's background soundtrack. */
export function startAppAmbientMusic() {
  if (!enabled || typeof AudioContext === 'undefined') return;
  unlockAudio();
  if (!ctx) return;
  const audioContext = ctx;
  if (ambientTimer) clearInterval(ambientTimer);
  ambientTimer = undefined;
  ambientIndex = 0;
  ambientTrackBeat = 0;
  ambientOrder = [0, 1, 2, 3];
  // Rotate the starting theme on each fresh session so the same song is not always first.
  const shift = Math.floor(Math.random() * ambientOrder.length);
  ambientOrder = [...ambientOrder.slice(shift), ...ambientOrder.slice(0, shift)];
  const play = () => {
    if (!enabled || audioContext.state !== 'running') return;
    const track = ambientTracks[ambientOrder[ambientTrackIndex]!]!;
    const now = audioContext.currentTime;
    const note = track.melody[ambientIndex % track.melody.length]!;
    const bassFreq = track.bass[Math.floor(ambientIndex / 2) % track.bass.length]!;
    const lead = audioContext.createOscillator();
    const leadGain = audioContext.createGain();
    lead.type = track.lead;
    lead.frequency.setValueAtTime(note, now);
    leadGain.gain.setValueAtTime(0.0001, now);
    leadGain.gain.linearRampToValueAtTime(0.05, now + 0.025);
    leadGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.29);
    lead.connect(leadGain).connect(audioContext.destination);
    lead.start(now); lead.stop(now + 0.31);

    if (ambientIndex % 2 === 0) {
      const bass = audioContext.createOscillator();
      const bassGain = audioContext.createGain();
      bass.type = 'triangle';
      bass.frequency.setValueAtTime(bassFreq, now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.055, now + 0.035);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      bass.connect(bassGain).connect(audioContext.destination);
      bass.start(now); bass.stop(now + 0.42);
    }

    if (ambientIndex % track.sparkleEvery === 0) {
      const sparkle = audioContext.createOscillator();
      const sparkleGain = audioContext.createGain();
      sparkle.type = 'sine';
      sparkle.frequency.setValueAtTime(note * 2, now + 0.035);
      sparkleGain.gain.setValueAtTime(0.0001, now + 0.035);
      sparkleGain.gain.linearRampToValueAtTime(0.018, now + 0.065);
      sparkleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
      sparkle.connect(sparkleGain).connect(audioContext.destination);
      sparkle.start(now + 0.035); sparkle.stop(now + 0.24);
    }

    ambientIndex++;
    ambientTrackBeat++;
    // Let each theme play for two complete melodic passes before a smooth hand-off.
    if (ambientTrackBeat >= track.melody.length * 2) {
      ambientTrackBeat = 0;
      ambientTrackIndex = (ambientTrackIndex + 1) % ambientOrder.length;
      ambientIndex = 0;
      const nextTrack = ambientTracks[ambientOrder[ambientTrackIndex]!]!;
      if (ambientTimer) clearInterval(ambientTimer);
      ambientTimer = setInterval(play, nextTrack.tempo);
    }
  };
  if (audioContext.state === 'running') play();
  else void audioContext.resume().then(() => { if (enabled && audioContext.state === 'running') play(); }).catch(() => {});
  const firstTrack = ambientTracks[ambientOrder[ambientTrackIndex]!]!;
  ambientTimer = setInterval(play, firstTrack.tempo);
}

export function stopAppAmbientMusic() {
  if (ambientTimer) clearInterval(ambientTimer);
  ambientTimer = undefined;
}

/** The shared audio context, for games that synthesise their own instruments. */
export function audioOut(): AudioContext | undefined {
  unlockAudio();
  return enabled ? ctx : undefined;
}



let biplaneMotorTimer: ReturnType<typeof setTimeout> | undefined;
let biplaneMotorNodes: AudioScheduledSourceNode[] = [];
/** Warm, low vintage radial-engine putter with propeller flutter and a soft pass-by pitch sweep. */
export function startBiplaneMotorSfx() {
  if (!enabled || typeof AudioContext === 'undefined') return;
  unlockAudio();
  if (!ctx) return;
  stopBiplaneMotorSfx();
  const audioContext = ctx;
  const start = () => {
    if (!enabled || audioContext.state !== 'running') return;
    const now = audioContext.currentTime;
    const engine = audioContext.createOscillator();
    const cylinders = audioContext.createOscillator();
    const propellerPulse = audioContext.createOscillator();
    const pulseDepth = audioContext.createGain();
    const engineTone = audioContext.createBiquadFilter();
    const master = audioContext.createGain();
    const rumble = audioContext.createBiquadFilter();
    const rumbleGain = audioContext.createGain();

    engine.type = 'sawtooth';
    engine.frequency.setValueAtTime(82, now);
    engine.frequency.linearRampToValueAtTime(64, now + 4.2);
    engine.frequency.linearRampToValueAtTime(88, now + 8.3);
    cylinders.type = 'triangle';
    cylinders.frequency.setValueAtTime(164, now);
    cylinders.frequency.linearRampToValueAtTime(128, now + 4.2);
    cylinders.frequency.linearRampToValueAtTime(176, now + 8.3);

    // Repeating propeller beat: a slow vintage "brrr-putt-putt" instead of a beep.
    propellerPulse.type = 'sine';
    propellerPulse.frequency.setValueAtTime(11.5, now);
    pulseDepth.gain.setValueAtTime(0.24, now);
    propellerPulse.connect(pulseDepth);
    engineTone.type = 'lowpass';
    engineTone.frequency.setValueAtTime(430, now);
    engineTone.Q.setValueAtTime(0.65, now);
    const pulsed = audioContext.createGain();
    pulsed.gain.setValueAtTime(0.72, now);
    pulseDepth.connect(pulsed.gain);
    engine.connect(engineTone);
    cylinders.connect(engineTone);
    engineTone.connect(pulsed).connect(master);

    // Gentle airy vibration underneath the engine, filtered so it stays soft on a phone speaker.
    const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 1.5, audioContext.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) noiseData[i] = (Math.random() * 2 - 1) * 0.18;
    const air = audioContext.createBufferSource();
    air.buffer = noiseBuffer;
    air.loop = true;
    rumble.type = 'lowpass';
    rumble.frequency.setValueAtTime(760, now);
    rumbleGain.gain.setValueAtTime(0.0001, now);
    rumbleGain.gain.linearRampToValueAtTime(0.012, now + 0.8);
    air.connect(rumble).connect(rumbleGain).connect(master);

    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.075, now + 0.65);
    master.gain.setValueAtTime(0.075, now + 7.3);
    master.gain.linearRampToValueAtTime(0.0001, now + 8.8);
    master.connect(audioContext.destination);

    engine.start(now); cylinders.start(now); propellerPulse.start(now); air.start(now);
    engine.stop(now + 8.9); cylinders.stop(now + 8.9); propellerPulse.stop(now + 8.9); air.stop(now + 8.9);
    biplaneMotorNodes = [engine, cylinders, propellerPulse, air];
  };
  if (audioContext.state === 'running') start();
  else void audioContext.resume().then(start).catch(() => {});
  biplaneMotorTimer = setTimeout(stopBiplaneMotorSfx, 9100);
}
export function stopBiplaneMotorSfx() {
  if (biplaneMotorTimer) clearTimeout(biplaneMotorTimer);
  biplaneMotorTimer = undefined;
  biplaneMotorNodes.forEach((node) => { try { node.stop(); } catch { /* Already stopped. */ } });
  biplaneMotorNodes = [];
}
