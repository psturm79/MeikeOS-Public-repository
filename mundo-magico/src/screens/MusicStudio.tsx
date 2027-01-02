import { startAppAmbientMusic, stopAppAmbientMusic } from '../lib/audio.ts';
import { useMemo, useRef, useState, type CSSProperties,useEffect} from 'react';
import { Pipo } from '../art/Pipo.tsx';
type Mode = 'piano' | 'synth' | 'drums' | 'guitar' | 'bass' | 'violin';
type Wave = OscillatorType;
const MODES: { id: Mode; icon: string; name: string; tag: string; desc: string; color: string }[] = [
 {id:'piano',icon:'🎹',name:'Piano mágico',tag:'TOCA MÚSICA DE VERDAD',desc:'Teclas, acordes y melodías con dos octavas.',color:'#ff4eaa'},
 {id:'synth',icon:'🎛️',name:'Sintetizador galáctico',tag:'DISEÑA TU SONIDO',desc:'Crea sonidos y transforma la música con efectos.',color:'#8b5cf6'},
 {id:'drums',icon:'🥁',name:'Batería electrónica',tag:'SIENTE EL RITMO',desc:'Pads y secuenciador para construir ritmos.',color:'#ff963d'},
 {id:'guitar',icon:'🎸',name:'Guitarra eléctrica',tag:'ACORDES Y SOLOS',desc:'Toca cuerdas, prueba acordes y haz solos.',color:'#18a9b8'},
 {id:'bass',icon:'🎸',name:'Bajo eléctrico',tag:'EL GROOVE',desc:'Crea líneas graves y patrones que hagan bailar.',color:'#e64bba'},
 {id:'violin',icon:'🎻',name:'Violín mágico',tag:'MELODÍAS CON ALMA',desc:'Explora notas y melodías de cuerda.',color:'#42a978'}
];
const NOTES=['DO','DO♯','RE','RE♯','MI','FA','FA♯','SOL','SOL♯','LA','LA♯','SI'];
const freq=(n:number)=>440*Math.pow(2,(n-69)/12);
export function MusicStudio(){
 const [mode,setMode]=useState<Mode|null>(null),[octave,setOctave]=useState(4),[wave,setWave]=useState<Wave>('sawtooth');
 const [cutoff,setCutoff]=useState(4200),[resonance,setResonance]=useState(8),[delay,setDelay]=useState(24),[reverb,setReverb]=useState(28),[distortion,setDistortion]=useState(0);
 const [synthNote,setSynthNote]=useState(60),[drumPattern,setDrumPattern]=useState<number[][]>(()=>Array.from({length:4},()=>Array(16).fill(0)));
 const [bpm,setBpm]=useState(110),[guitarChord,setGuitarChord]=useState('C'),[bassPattern,setBassPattern]=useState<number[]>([0,0,7,0,5,0,3,0]),[playing,setPlaying]=useState(false);
 const [message,setMessage]=useState('¡Bienvenida al estudio musical de Pipo! Elige tu instrumento.');
 const audioRef=useRef<AudioContext|null>(null),timers=useRef<number[]>([]);
 useEffect(()=>{stopAppAmbientMusic();return()=>startAppAmbientMusic();},[]);
 const selected=MODES.find(item=>item.id===mode);
 const pianoNotes=useMemo(()=>Array.from({length:24},(_,i)=>({midi:60+i+(octave-4)*12,black:[1,3,6,8,10].includes(i%12),label:NOTES[i%12]!})),[octave]);
 const audio=()=>{if(typeof window==='undefined'||typeof AudioContext==='undefined')return null;audioRef.current??=new AudioContext();if(audioRef.current.state!=='running')void audioRef.current.resume();return audioRef.current;};
 const stopTimers=()=>{timers.current.forEach(window.clearTimeout);timers.current=[];setPlaying(false);};
 const schedule=(fn:()=>void,ms:number)=>{timers.current.push(window.setTimeout(fn,ms));};
 const playNote=(midi:number,kind:Wave='triangle',duration=.65,velocity=.16)=>{
  const c=audio();if(!c)return;const t=c.currentTime,o=c.createOscillator(),amp=c.createGain(),filter=c.createBiquadFilter();
  o.type=kind;o.frequency.setValueAtTime(freq(midi),t);filter.type='lowpass';filter.frequency.value=mode==='synth'?cutoff:6200;filter.Q.value=mode==='synth'?resonance:.7;
  amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(velocity,t+.025);amp.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(filter).connect(amp).connect(c.destination);o.start(t);o.stop(t+duration+.04);
  if(mode==='synth'&&delay>0){const d=c.createDelay(1),wet=c.createGain();d.delayTime.value=.12+delay/1000;wet.gain.value=delay/180;amp.connect(d).connect(wet).connect(c.destination);}
  if(mode==='synth'&&distortion>0){const shaper=c.createWaveShaper(),curve=new Float32Array(44100),amount=distortion*8;for(let i=0;i<curve.length;i++){const x=i*2/curve.length-1;curve[i]=(1+amount)*x/(1+amount*Math.abs(x));}shaper.curve=curve;o.connect(shaper).connect(c.destination);}
  if(mode==='synth'&&reverb>0){const d=c.createDelay(2),wet=c.createGain();d.delayTime.value=.22;wet.gain.value=reverb/160;amp.connect(d).connect(wet).connect(c.destination);}
 };
 const playDrum=(which:number)=>{const c=audio();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();if(which===0){o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);}else if(which===1){o.type='triangle';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(75,t+.12);}else{o.type='square';o.frequency.setValueAtTime(which===2?8500:1250,t);o.frequency.exponentialRampToValueAtTime(300,t+.06);}g.gain.setValueAtTime(which===2?.045:.2,t);g.gain.exponentialRampToValueAtTime(.0001,t+(which===2?.08:.24));o.connect(g).connect(c.destination);o.start(t);o.stop(t+.26);};
 const toggleStep=(row:number,step:number)=>setDrumPattern(old=>old.map((line,r)=>r===row?line.map((v,i)=>i===step?1-v:v):line));
 const playBeat=()=>{stopTimers();setPlaying(true);const stepMs=60000/bpm/4;for(let step=0;step<16;step++){const current=step;schedule(()=>drumPattern.forEach((line,row)=>{if(line[current])playDrum(row);}),step*stepMs);}schedule(()=>setPlaying(false),16*stepMs+50);};
 const chords:Record<string,number[]>={C:[48,52,55,60],G:[43,47,50,55],Am:[45,48,52,57],F:[41,45,48,53],D:[50,54,57,62],Em:[40,43,47,52]};
 const strum=(chord=guitarChord)=>{chords[chord]!.forEach((n,i)=>schedule(()=>playNote(n,'sawtooth',.9,.11),i*48));setMessage('¡Ese acorde suena genial!');};
 const playBass=()=>{stopTimers();setPlaying(true);bassPattern.forEach((n,i)=>schedule(()=>playNote(40+n,'triangle',.28,.23),i*(60000/bpm/2)));schedule(()=>setPlaying(false),bassPattern.length*(60000/bpm/2)+50);};
 const enter=(id:Mode)=>{stopTimers();setMode(id);setMessage('¡A tocar! Experimenta y crea tu propia música.');window.scrollTo({top:0,behavior:'smooth'});};
 return <main className="music-page">
  <div className="music-top"><a className="btn small" href="#/">← Volver a Mundo Mágico</a><span className="music-studio-pill">✦ ESTUDIO DE PIPO ✦</span></div>
  <section className="music-hero"><div className="music-hero-copy"><span>BIENVENIDA A TU UNIVERSO SONORO</span><h1>¡Música mágica!</h1><h2>Seis instrumentos. Tu propia banda.</h2><p>Toca, inventa sonidos y crea canciones como una auténtica estrella.</p><div className="music-hero-tags"><b>🎹 Instrumentos tocables</b><b>🎧 Efectos espaciales</b><b>🌟 Música hecha por ti</b></div></div><div className="music-hero-pipo"><Pipo size={190} mood="cheer"/></div><span className="music-note-float">♫</span><span className="music-note-float two">♪</span></section>
  {!mode&&<><section className="music-arcade-heading"><div><span>ELIGE TU INSTRUMENTO</span><h2>¡Tu escenario te espera!</h2><p>Cada portal abre un instrumento que puedes tocar de verdad.</p></div><div className="music-arcade-stamp">★<b>PLAY</b><small>ALL DAY</small></div></section>
   <section className="music-mode-grid" aria-label="Instrumentos musicales">{MODES.map((m,i)=><button type="button" key={m.id} className="music-mode" style={{'--mode-color':m.color,'--mode-index':i} as CSSProperties} onClick={()=>enter(m.id)}><span className="music-mode-orbit" aria-hidden="true"/><span className="music-mode-number">INSTRUMENTO 0{i+1}</span><span className="music-mode-icon">{m.icon}</span><span className="music-mode-tag">{m.tag}</span><strong>{m.name}</strong><small>{m.desc}</small><span className="music-mode-go">ENTRAR AL ESTUDIO <b>↗</b></span></button>)}</section></>}
  {mode&&selected&&<section className="music-console music-game-stage">
   <div className="music-console-head"><div><span className="music-console-kicker">ESTUDIO DE PIPO · {selected.tag}</span><h2>{selected.icon} {selected.name}</h2></div><div className="music-stage-tools"><button type="button" className="music-back" onClick={()=>{stopTimers();setMode(null);}}>← TODOS LOS INSTRUMENTOS</button></div></div>
   <div className="music-message" role="status">💗 {message}</div>
   {mode==='piano'&&<div className="music-game instrument-workspace">
    <div className="instrument-toolbar"><button type="button" onClick={()=>setOctave(v=>Math.max(2,v-1))}>− Octava</button><b>OCTAVA {octave}</b><button type="button" onClick={()=>setOctave(v=>Math.min(6,v+1))}>+ Octava</button></div>
    <div className="instrument-display"><span>PIANO DE PIPO · SONIDO MUSICAL</span><strong>♪ DO — {octave}</strong><small>Toca las teclas blancas y negras. ¡Puedes tocar varias!</small></div>
    <div className="real-piano" aria-label="Teclado de piano de dos octavas">{pianoNotes.map((key,i)=><button type="button" key={i} className={key.black?'real-key black':'real-key'} onPointerDown={e=>{e.preventDefault();playNote(key.midi,'triangle',1.05,.2);}}><span>{key.label}</span>{!key.black&&<small>{Math.floor(i/12)+octave}</small>}</button>)}</div>
    <div className="instrument-actions">{['C','G','Am','F'].map(chord=><button type="button" key={chord} onClick={()=>{chords[chord]!.forEach(n=>playNote(n,'triangle',1,.12));setMessage('Acorde '+chord+' 🎶');}}>Acorde {chord}</button>)}</div>
    <p className="music-hint">Prueba los acordes y crea una melodía. El teclado responde al tacto y al ratón.</p>
   </div>}
   {mode==='synth'&&<div className="music-game instrument-workspace synth-workspace">
    <div className="synth-screen"><span>◉ PIPO SYNTH · SOUND DESIGN LAB</span><strong>{wave.toUpperCase()}</strong><small>FREQUENCY MODULATOR · LIVE SOUND</small><div className="synth-waveform">{Array.from({length:36},(_,i)=><i key={i} style={{height:(18+Math.abs(Math.sin(i*.48)*Math.cos(i*.13))*76)+'%'}}/>)}</div></div>
    <div className="synth-controls"><label>Forma de onda<select value={wave} onChange={e=>setWave(e.target.value as Wave)}><option value="sine">Senoidal · suave</option><option value="triangle">Triangular · cálida</option><option value="square">Cuadrada · retro</option><option value="sawtooth">Diente de sierra · potente</option></select></label>
     <label>Filtro / brillo <b>{cutoff} Hz</b><input type="range" min="180" max="9000" step="20" value={cutoff} onChange={e=>setCutoff(Number(e.target.value))}/></label>
     <label>Resonancia <b>{resonance}</b><input type="range" min="1" max="22" value={resonance} onChange={e=>setResonance(Number(e.target.value))}/></label>
     <label>Eco / delay <b>{delay}%</b><input type="range" min="0" max="85" value={delay} onChange={e=>setDelay(Number(e.target.value))}/></label>
     <label>Espacio / reverb <b>{reverb}%</b><input type="range" min="0" max="85" value={reverb} onChange={e=>setReverb(Number(e.target.value))}/></label>
     <label>Distorsión <b>{distortion}%</b><input type="range" min="0" max="100" value={distortion} onChange={e=>setDistortion(Number(e.target.value))}/></label></div>
    <div className="synth-keybed">{Array.from({length:13},(_,i)=><button type="button" key={i} onClick={()=>{setSynthNote(48+i);playNote(48+i,wave,1,.2);}}>{NOTES[i%12]}<small>{48+i}</small></button>)}</div>
    <button type="button" className="music-action primary synth-big-play" onClick={()=>playNote(synthNote,wave,1.8,.22)}>▶ PROBAR MI SONIDO</button>
    <p className="music-hint">Mueve los controles y toca las teclas para escuchar cómo cambia tu sintetizador en directo.</p>
   </div>}
   {mode==='drums'&&<div className="music-game instrument-workspace">
    <div className="instrument-toolbar"><label>Tempo <b>{bpm} BPM</b><input type="range" min="60" max="180" value={bpm} onChange={e=>setBpm(Number(e.target.value))}/></label></div>
    <div className="drum-pads">{['🥁','🪘','🎩','✨'].map((icon,i)=><button type="button" key={icon} onClick={()=>playDrum(i)}><span>{icon}</span><b>{['Bombo','Caja','Hi-hat','Platillo'][i]}</b></button>)}</div>
    <h3>CREA TU PATRÓN · 16 PASOS</h3><div className="step-sequencer">{drumPattern.map((line,row)=><div className="step-row" key={row}><b>{['KICK','SNARE','HAT','FX'][row]}</b>{line.map((on,step)=><button type="button" aria-label={['Bombo','Caja','Hi-hat','Efecto'][row]+' paso '+(step+1)} aria-pressed={!!on} className={(on?'on ':'')+(step%4===0?'beat-start':'')} key={step} onClick={()=>toggleStep(row,step)}/>)}</div>)}</div>
    <div className="instrument-actions"><button type="button" className="music-action primary" onClick={playBeat}>▶ {playing?'REPRODUCIENDO':'REPRODUCIR RITMO'}</button><button type="button" onClick={stopTimers}>■ PARAR</button><button type="button" onClick={()=>setDrumPattern(Array.from({length:4},()=>Array(16).fill(0)))}>LIMPIAR</button></div>
   </div>}
   {mode==='guitar'&&<div className="music-game instrument-workspace">
    <div className="instrument-display"><span>GUITARRA ELÉCTRICA · AMPLIFICADOR PIPO</span><strong>¡SUBE EL VOLUMEN!</strong><small>Elige un acorde o toca cada cuerda.</small></div>
    <div className="guitar-strings">{[64,59,55,50,45,40].map((n,i)=><button type="button" key={n} onClick={()=>playNote(n,'sawtooth',1.2,.17)}><span>{['E','B','G','D','A','E'][i]}</span><i/></button>)}</div>
    <div className="chord-selector">{Object.keys(chords).map(chord=><button type="button" className={guitarChord===chord?'selected':''} key={chord} onClick={()=>setGuitarChord(chord)}>{chord}</button>)}</div>
    <button type="button" className="music-action primary synth-big-play" onClick={()=>strum()}>🎸 TOCAR ACORDE {guitarChord}</button>
    <p className="music-hint">Elige C, G, Am, F, D o Em y rasguea las cuerdas para crear tu canción.</p>
   </div>}
   {mode==='bass'&&<div className="music-game instrument-workspace">
    <div className="instrument-display bass-display"><span>DEEP BASS · PIPO GROOVE STATION</span><strong>FEEL THE LOW END</strong><small>Diseña una línea de bajo y dale vida.</small></div>
    <div className="bass-pads">{bassPattern.map((n,i)=><button type="button" key={i} onClick={()=>playNote(40+n,'triangle',.4,.24)}>{NOTES[(40+n)%12]}<small>PASO {i+1}</small></button>)}</div>
    <div className="chord-selector">{[0,3,5,7,10,12].map(n=><button type="button" key={n} onClick={()=>setBassPattern(old=>old.map((v,i)=>i===0?n:v))}>{['DO','MI♭','FA','SOL','SI♭','DO+'][[0,3,5,7,10,12].indexOf(n)]}</button>)}</div>
    <div className="instrument-actions"><button type="button" className="music-action primary" onClick={playBass}>▶ TOCAR GROOVE</button><button type="button" onClick={()=>setBassPattern([0,0,7,0,5,0,3,0].map(()=>[0,0,7,0,5,0,3,0][Math.floor(Math.random()*8)]!))}>🎲 SORPRÉNDEME</button><button type="button" onClick={stopTimers}>■ PARAR</button></div>
   </div>}
   {mode==='violin'&&<div className="music-game instrument-workspace">
    <div className="instrument-display violin-display"><span>VIOLÍN MÁGICO · CUERDAS DE ESTRELLAS</span><strong>♫ CANTA CON PIPO ♫</strong><small>Elige una cuerda y toca las notas.</small></div>
    <div className="violin-strings">{[55,62,69,76].map((base,i)=><button type="button" key={base} onClick={()=>playNote(base,'sawtooth',1.35,.12)}><span>{['SOL','RE','LA','MI'][i]}</span><i/><small>CUERDA {i+1}</small></button>)}</div>
    <div className="violin-notes">{Array.from({length:12},(_,i)=><button type="button" key={i} onClick={()=>playNote(67+i,'sawtooth',1.1,.12)}>{NOTES[(7+i)%12]}</button>)}</div>
    <p className="music-hint">Explora las cuatro cuerdas y crea melodías largas y brillantes.</p>
   </div>}
  </section>}
  <footer className="music-footer"><Pipo size={90} mood="happy"/><p>¡La música está en todas partes! Sigue creando, Meike. 💖</p></footer>
 </main>;
}