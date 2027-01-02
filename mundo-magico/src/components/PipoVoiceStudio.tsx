import { useEffect, useState } from 'react';
import { PHRASES } from '../audio/PipoVoiceManager.ts';
import { SOUND_BANK } from '../audio/soundEffects.ts';
import { PROFILE_IDS, PROFILES, saveSettings, settings, type VoiceSettings } from '../audio/voiceProfiles.ts';
import { Pipo } from '../art/Pipo.tsx';
import { say, stopVoice } from '../lib/audio.ts';
import { useStore } from './store.tsx';
import { Speaker } from './ui.tsx';
import './voice.css';

const SAMPLES = [PHRASES['preview-hola'], PHRASES['preview-guau'], PHRASES['preview-ooh'], PHRASES['preview-orgullo'], PHRASES.palabra, PHRASES.despedida];

export function PipoVoiceStudio() {
  const { sound, toggleSound } = useStore();
  const [chosen, setChosen] = useState<VoiceSettings>(settings);
  const change = (next: Partial<VoiceSettings>) => setChosen(saveSettings(next));
  useEffect(() => stopVoice, []);

  return (
    <main className="stack voice-studio">
      <a className="btn small" href="#/">← Inicio</a>
      <h1>La voz de Pipo</h1>
      <Pipo size={140} mood="cheer" />
      <div className="vs-profiles" role="group" aria-label="Voz">
        {PROFILE_IDS.map((id) => (
          <button type="button" key={id} className={`btn ${chosen.profile === id ? 'on' : ''}`} aria-pressed={chosen.profile === id}
            onClick={() => { change({ profile: id }); say(PHRASES['preview-hola']); }}>
            <strong>{PROFILES[id].label}</strong><small>{PROFILES[id].hint}</small>
          </button>
        ))}
      </div>
      <h2>Escucha cómo habla</h2>
      {SAMPLES.map((text) => <button type="button" key={text} className="btn" onClick={() => say(text)}><Speaker /> {text}</button>)}
      <label className="vs-slider">Velocidad
        <input type="range" min="0.8" max="1.2" step="0.05" value={chosen.rate} onChange={(e) => change({ rate: Number(e.target.value) })} />
      </label>
      <label className="vs-slider">Volumen de la voz
        <input type="range" min="0" max="1" step="0.1" value={chosen.volume} onChange={(e) => change({ volume: Number(e.target.value) })} />
      </label>
      <div className="row">
        <button type="button" className="btn small" aria-pressed={!sound} onClick={toggleSound}>{sound ? '🔊 Silenciar todo' : '🔇 Activar sonido'}</button>
        <button type="button" className="btn small" aria-pressed={chosen.effects} onClick={() => change({ effects: !chosen.effects })}>{chosen.effects ? '✨ Efectos: sí' : '✨ Efectos: no'}</button>
      </div>
      <h2>Sonidos</h2>
      <div className="vs-bank">{SOUND_BANK.map((s) => <button type="button" key={s.id} className="btn" onClick={s.play}>{s.label}</button>)}</div>
      <p className="hint-line">Voces sintéticas en español, no son grabaciones de niños.</p>
    </main>
  );
}
