import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { clipFor, createVoiceManager, PHRASES, type VoiceDeps } from '../../src/audio/PipoVoiceManager.ts';
import { DEFAULTS, parseSettings, PROFILE_IDS, saveSettings, settings } from '../../src/audio/voiceProfiles.ts';

const tick = () => new Promise((r) => setTimeout(r, 0));
function setup(over: Partial<VoiceDeps> = {}) {
  const log: string[] = [];
  const ctx = {
    destination: {},
    decodeAudioData: async () => ({}),
    createGain: () => ({ gain: { value: 0 }, connect: (x: unknown) => x }),
    createBufferSource: () => ({ playbackRate: { value: 1 }, connect: (x: unknown) => x, start: () => log.push('start'), stop: () => log.push('stop') }),
  } as unknown as AudioContext;
  const manager = createVoiceManager({
    enabled: () => true, settings: () => DEFAULTS, context: () => ctx,
    load: async (url) => { log.push(url); return new ArrayBuffer(1); },
    speak: (text) => log.push(`device:${text}`), hush: () => {}, ...over,
  });
  return { log, manager };
}

test('a recorded phrase plays the clip of the chosen profile', async () => {
  const { log, manager } = setup({ settings: () => ({ ...DEFAULTS, profile: 'nino' }) });
  manager.speak(PHRASES['preview-hola']);
  await tick();
  assert.deepEqual(log, ['/audio/pipo/nino-preview-hola.mp3', 'start']);
});

test('a phrase without recording, or a clip that fails, uses the device voice', async () => {
  const { log, manager } = setup({ load: async () => { throw new Error('offline'); } });
  manager.speak('gato');
  manager.speak(PHRASES.nivel);
  await tick();
  assert.deepEqual(log, ['device:gato', `device:${PHRASES.nivel}`]);
});

test('speaking again or stopping cancels what came before', async () => {
  const { log, manager } = setup();
  manager.speak(PHRASES['preview-hola']);
  manager.speak(PHRASES['preview-guau']);
  await tick();
  assert.equal(log.filter((x) => x === 'start').length, 1);
  manager.stop();
  assert.equal(log.at(-1), 'stop');
});

test('muted: nothing is loaded or spoken', async () => {
  const { log, manager } = setup({ enabled: () => false });
  manager.speak(PHRASES.nivel);
  await tick();
  assert.deepEqual(log, []);
});

test('settings are validated and kept', () => {
  assert.deepEqual(parseSettings('{bad'), DEFAULTS);
  assert.deepEqual(parseSettings('{"profile":"x","rate":9,"volume":-1,"effects":false}'), { profile: 'nina', rate: 1.2, volume: 0, effects: false, haptics: true });
  saveSettings({ profile: 'cartoon' });
  assert.equal(settings().profile, 'cartoon');
});

test('every profile has every clip, nothing extra is shipped, and the licence is documented', () => {
  const dir = new URL('../../public/audio/pipo/', import.meta.url);
  const expected = PROFILE_IDS.flatMap((p) => Object.keys(PHRASES).map((k) => `${p}-${k}.mp3`)).sort();
  assert.deepEqual(readdirSync(dir).sort(), expected);
  assert.match(readFileSync(new URL('../../SOUND_CREDITS.md', import.meta.url), 'utf8'), /public\/audio\/pipo[\s\S]*Apache-2\.0/);
  assert.ok(existsSync(new URL('../../scripts/generate-voices.py', import.meta.url)));
  assert.equal(clipFor('¡Correcto!'), 'correcto');
});
