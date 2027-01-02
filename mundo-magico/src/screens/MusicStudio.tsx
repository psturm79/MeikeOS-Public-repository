import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { Pipo } from '../art/Pipo.tsx';

type Mode='piano'|'ritmo'|'eco'|'notas'|'compositor'|'instrumentos';
type Tone='sine'|'triangle'|'square'|'sawtooth';
const LETTERS='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
const NOTES=[261.63,277.18,293.66,311.13,329.63,349.23,369.99,392,415.3,440,466.16,493.88];
const MODES:{id:Mode;icon:string;name:string;tag:string;desc:string;color:string}[]=[
 {id:'piano',icon:'🎹',name:'Piano de letras',tag:'CREA PALABRAS',desc:'Toca letras, forma palabras y cambia el sonido.',color:'#ff4eaa'},
 {id:'ritmo',icon:'🥁',name:'Ritmo explosivo',tag:'MARCA EL COMPÁS',desc:'Crea ritmos con tambores, palmas y sonidos.',color:'#ff9b35'},
 {id:'eco',icon:'🎼',name:'Eco musical',tag:'MEMORIA MUSICAL',desc:'Escucha la secuencia y repite las notas.',color:'#8b5cf6'},
 {id:'notas',icon:'🎯',name:'Caza-notas',tag:'OÍDO MUSICAL',desc:'Encuentra la nota que Pipo está buscando.',color:'#13b9d1'},
 {id:'compositor',icon:'🌈',name:'Compositor galáctico',tag:'INVENTA TU CANCIÓN',desc:'Coloca notas y crea una melodía original.',color:'#e84cbd'},
 {id:'instrumentos',icon:'🎺',name:'Adivina el sonido',tag:'¿QUÉ INSTRUMENTO SUENA?',desc:'Reconoce sonidos y descubre instrumentos.',color:'#42b985'}
];
const noteName=(n:number)=>['DO','DO♯','RE','RE♯','MI','FA','FA♯','SOL','SOL♯','LA','LA♯','SI'][n%12]!;
const WORDS=['PIPO','MEIKE','GATO','LUNA','SOL','AMOR','MUSICA','FLOR'];
export function MusicStudio(){
 const [mode,setMode]=useState<Mode|null>(null);
 const [tone,setTone]=useState<Tone>('triangle');
 const [effect,setEffect]=useState('eco');
 const [word,setWord]=useState('');
 const [sequence,setSequence]=useState<number[]>([]);
 const [target,setTarget]=useState<number[]>([]);
 const [round,setRound]=useState(0);
 const [message,setMessage]=useState('¡Bienvenida a tu estudio musical! Toca una tecla para empezar.');
 const [score,setScore]=useState(0);
 const [rhythm,setRhythm]=useState<number[]>([]);
 const [instrument,setInstrument]=useState(0);
 const [composer,setComposer]=useState<number[]>([0,2,4,7,4,2,0]);
 const [playing,setPlaying]=useState(false);\n const [celebrating,setCelebrating]=useState(false);
 const context=useRef<AudioContext|null>(null);
 const audio=()=>{if(typeof window==='undefined'||typeof AudioContext==='undefined')return null;context.current??=new AudioContext();if(context.current.state!=='running')void context.current.resume();return context.current;};
 const play=(index:number,wave:Tone=tone,duration=.34)=>{
  const c=audio();if(!c)return;const t=c.currentTime;const freq=NOTES[((index%12)+12)%12]!*Math.pow(2,Math.floor(index/12));
  const osc=c.createOscillator(),gain=c.createGain(),filter=c.createBiquadFilter();osc.type=wave;osc.frequency.setValueAtTime(freq,t);filter.type='lowpass';filter.frequency.value=effect==='brillo'?5200:effect==='suave'?1100:3200;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.18,t+.018);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.connect(filter).connect(gain).connect(c.destination);osc.start(t);osc.stop(t+duration+.03);
  if(effect==='eco'){const delay=c.createDelay();const echo=c.createGain();delay.delayTime.value=.19;echo.gain.value=.2;gain.connect(delay).connect(echo).connect(c.destination);}
 };
 const celebrate=()=>{setCelebrating(true);window.setTimeout(()=>setCelebrating(false),1500);const c=audio();if(!c)return;const t=c.currentTime;[523.25,659.25,783.99,1046.5].forEach((hz,i)=>{const o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner();o.type=i===3?'sine':'triangle';o.frequency.setValueAtTime(hz,t+i*.085);g.gain.setValueAtTime(.0001,t+i*.085);g.gain.exponentialRampToValueAtTime(.13,t+i*.085+.025);g.gain.exponentialRampToValueAtTime(.0001,t+i*.085+.42);p.pan.value=(i%2?1:-1)*.45;o.connect(g).connect(p).connect(c.destination);o.start(t+i*.085);o.stop(t+i*.085+.45);});};
 const letter=(l:string)=>{const index=LETTERS.indexOf(l);if(index<0)return;play(index);setWord(v=>(v+l).slice(-16));setMessage('¡Qué bien suena esa letra!');};
 const playWord=()=>{[...word].forEach((l,i)=>window.setTimeout(()=>play(LETTERS.indexOf(l)),i*190));};
 const newEcho=()=>{const next=Array.from({length:3+Math.min(round,3)},()=>Math.floor(Math.random()*8));setTarget(next);setSequence([]);setRound(v=>v+1);setMessage('Escucha con atención y repite las notas en el mismo orden.');next.forEach((n,i)=>window.setTimeout(()=>play(n),450+i*520));};
 const tapEcho=(n:number)=>{play(n);const next=[...sequence,n];setSequence(next);if(next.length===target.length){if(next.every((v,i)=>v===target[i])){setScore(v=>v+1);setMessage('¡ECO PERFECTO! ¡Tu oído es increíble!');celebrate();}else setMessage('¡Casi! Escucha otra vez e inténtalo.');}};
 const noteTarget=round%8;
 const startNoteRound=()=>{setRound(v=>v+1);setMessage('Pipo busca la nota '+noteName(noteTarget)+'. ¡Encuéntrala!');};
 const chooseNote=(n:number)=>{play(n);if(n%12===noteTarget){setScore(v=>v+1);setMessage('¡La encontraste! ¡Nota perfecta!');celebrate();}else setMessage('Esa nota no es. Prueba otra vez.');};
 const drum=(n:number)=>{const c=audio();if(!c)return;const t=c.currentTime;const osc=c.createOscillator(),gain=c.createGain();osc.type=n===0?'sine':'triangle';osc.frequency.setValueAtTime(n===0?130:n===1?210:420,t);osc.frequency.exponentialRampToValueAtTime(n===0?42:n===1?95:180,t+.13);gain.gain.setValueAtTime(.22,t);gain.gain.exponentialRampToValueAtTime(.001,t+.2);osc.connect(gain).connect(c.destination);osc.start(t);osc.stop(t+.21);setRhythm(v=>[...v,n].slice(-16));};
 const playRhythm=()=>{setPlaying(true);rhythm.forEach((n,i)=>window.setTimeout(()=>drum(n),i*230));window.setTimeout(()=>setPlaying(false),rhythm.length*230+250);};
 const playComposer=()=>{setPlaying(true);composer.forEach((n,i)=>window.setTimeout(()=>play(n),i*260));window.setTimeout(()=>setPlaying(false),composer.length*260+300);};
 const addComposer=(n:number)=>setComposer(v=>[...v,n].slice(-16));
 const instrumentNames=['Piano','Campanita','Bajo','Robot'];
 const instrumentWaves:Tone[]=['triangle','sine','square','sawtooth'];
 const playInstrument=(n:number)=>{setInstrument(n);play(4,instrumentWaves[n],.65);};
 const selected=MODES.find(m=>m.id===mode);
 const pianoKeys=useMemo(()=>LETTERS.map((l,i)=>({l,i,black:[1,3,6,8,10].includes(i%12)})),[]);
 return <main className="music-page">
  <div className="music-top"><a className="btn small" href="#/">← Volver a Mundo Mágico</a><span className="music-studio-pill">✦ ESTUDIO DE PIPO ✦</span></div>
  <section className="music-hero"><div className="music-hero-copy"><span>BIENVENIDA A TU UNIVERSO SONORO</span><h1>¡Música mágica!</h1><h2>Juega, inventa y haz que las letras suenen.</h2><p>Seis aventuras musicales para descubrir ritmos, notas, instrumentos y crear tus propias canciones.</p><div className="music-hero-tags"><b>🎹 Piano interactivo</b><b>🎧 Efectos de sonido</b><b>🌟 Canciones originales</b></div></div><div className="music-hero-pipo"><Pipo size={190} mood="cheer"/></div><span className="music-note-float">♫</span><span className="music-note-float two">♪</span></section>
  <section className="music-arcade-heading"><div><span>ELIGE TU AVENTURA</span><h2>Seis mundos. Mil maneras de sonar.</h2><p>Cada portal abre un juego distinto. ¡Toca, escucha y descubre!</p></div><div className="music-arcade-stamp">★<b>PLAY</b><small>ALL DAY</small></div></section>
  <section className="music-mode-grid" aria-label="Seis juegos musicales">{MODES.map((m,i)=><button type="button" key={m.id} className={mode===m.id?'music-mode active':'music-mode'} style={{'--mode-color':m.color,'--mode-index':i} as CSSProperties} onClick={()=>{setMode(m.id);setMessage('¡Vamos a jugar a '+m.name+'!');setWord('');setSequence([]);setTarget([]);window.scrollTo({top:0,behavior:'smooth'});}}><span className="music-mode-orbit" aria-hidden="true"/><span className="music-mode-number">AVENTURA 0{i+1}</span><span className="music-mode-icon">{m.icon}</span><span className="music-mode-tag">{m.tag}</span><strong>{m.name}</strong><small>{m.desc}</small><span className="music-mode-go">{mode===m.id?'★ ESTÁS JUGANDO':'ENTRAR AL JUEGO'} <b>↗</b></span></button>)}</section>
  {mode&&selected&&<section className={'music-console music-game-stage'+(celebrating?' music-celebrating':'')} key={mode}>\n   {celebrating&&<div className="music-fireworks" aria-hidden="true"><span>✨</span><span>⭐</span><span>💖</span><span>🎉</span><span>✨</span><span>🌟</span></div>}
   <div className="music-console-head"><div><span className="music-console-kicker">PORTAL DE JUEGO · {selected.tag}</span><h2>{selected.icon} {selected.name}</h2></div><div className="music-stage-tools"><span className="music-score">⭐ {score}</span><button type="button" className="music-back" onClick={()=>setMode(null)}>← VOLVER A LOS SEIS JUEGOS</button></div></div>
   <div className="music-message" role="status">💗 {message}</div>
   {mode==='piano'&&<div className="music-game piano-game">
    <div className="music-controls"><label>Sonido <select value={tone} onChange={e=>setTone(e.target.value as Tone)}><option value="sine">Cristal suave</option><option value="triangle">Piano redondo</option><option value="square">8 bits retro</option><option value="sawtooth">Sintetizador espacial</option></select></label><label>Efecto <select value={effect} onChange={e=>setEffect(e.target.value)}><option value="eco">Eco mágico</option><option value="brillo">Brillante</option><option value="suave">Suave y cálido</option><option value="seco">Sin efecto</option></select></label></div>
    <div className="piano-display"><span>PALABRA MUSICAL</span><strong>{word||'T U   P A L A B R A'}</strong><small>{word.length} letras · toca las teclas para escribir y escuchar</small></div>
    <div className="piano-keys" aria-label="Teclado de letras">{pianoKeys.map(k=><button type="button" key={k.l} className={k.black?'piano-key black-key':'piano-key'} onClick={()=>letter(k.l)}><span>{k.l}</span><small>{noteName(k.i)}</small></button>)}</div>
    <div className="music-actions"><button type="button" className="music-action primary" disabled={!word} onClick={playWord}>▶ Escuchar palabra</button><button type="button" className="music-action" onClick={()=>setWord('')}>⌫ Borrar</button><button type="button" className="music-action" onClick={()=>{const w=WORDS[Math.floor(Math.random()*WORDS.length)]!;setWord(w);[...w].forEach((l,i)=>window.setTimeout(()=>play(LETTERS.indexOf(l)),i*190));}}>✨ Palabra sorpresa</button></div>
    <p className="music-hint">Cada letra tiene su propia nota. ¡Escribe tu nombre, una palabra secreta o inventa una melodía!</p>
   </div>}
   {mode==='ritmo'&&<div className="music-game"><h3>¡Crea tu propio ritmo!</h3><p>Toca los instrumentos y construye una secuencia. Después pulsa reproducir.</p><div className="drum-pads">{['🥁','👏','🔔'].map((v,i)=><button type="button" key={v} onClick={()=>drum(i)}><span>{v}</span><b>{['Bombo','Palmas','Campana'][i]}</b></button>)}</div><div className="rhythm-track">{rhythm.length?rhythm.map((n,i)=><span key={i}>{['🥁','👏','🔔'][n]}</span>):'Tu ritmo aparecerá aquí'}</div><div className="music-actions"><button className="music-action primary" type="button" disabled={!rhythm.length||playing} onClick={playRhythm}>▶ Reproducir ritmo</button><button className="music-action" type="button" onClick={()=>setRhythm([])}>Limpiar</button></div></div>}
   {mode==='eco'&&<div className="music-game"><h3>Escucha y repite</h3><p>Pipo tocará una secuencia. Repite las notas en el mismo orden.</p><div className="echo-lights">{Array.from({length:8},(_,n)=><button type="button" key={n} onClick={()=>tapEcho(n)}>{['🔴','🟠','🟡','🟢','🔵','🟣','💗','⭐'][n]}<small>{noteName(n)}</small></button>)}</div><div className="music-actions"><button className="music-action primary" type="button" onClick={newEcho}>🎼 Nueva secuencia</button><span>{sequence.length}/{target.length||3} notas</span></div></div>}
   {mode==='notas'&&<div className="music-game"><h3>¿Dónde está esa nota?</h3><p>Escucha el reto de Pipo y encuentra la nota correcta.</p><div className="note-target">{noteName(noteTarget)}</div><div className="note-options">{Array.from({length:12},(_,n)=>n).map(n=><button type="button" key={n} onClick={()=>chooseNote(n)}>{noteName(n)}</button>)}</div><button className="music-action primary" type="button" onClick={startNoteRound}>🎯 Nuevo reto</button></div>}
   {mode==='compositor'&&<div className="music-game"><h3>Tu canción, tus reglas</h3><p>Añade notas, cambia su orden y escucha tu creación. ¡Es una melodía original!</p><div className="composer-track">{composer.map((n,i)=><button type="button" key={i} onClick={()=>play(n)} title={'Reproducir '+noteName(n)}>{noteName(n)}</button>)}</div><div className="composer-add">{[0,2,4,5,7,9,11].map(n=><button type="button" key={n} onClick={()=>addComposer(n)}>＋ {noteName(n)}</button>)}</div><p className="music-hint">🎵 Canciones para tocar: melodías tradicionales de dominio público.</p><div className="composer-add"><button type="button" onClick={()=>setComposer([0,0,7,7,9,9,7,5,5,4,4,2,2,0])}>⭐ Estrellita</button><button type="button" onClick={()=>setComposer([4,4,5,7,7,5,4,2,0,0,2,4,4,2,2])}>🎶 Oda a la alegría</button></div><div className="music-actions"><button className="music-action primary" type="button" disabled={playing} onClick={playComposer}>▶ Escuchar canción</button><button className="music-action" type="button" onClick={()=>setComposer([])}>Nueva canción</button><button className="music-action" type="button" onClick={()=>setComposer([0,2,4,7,4,2,0])}>Restaurar melodía</button></div></div>}
   {mode==='instrumentos'&&<div className="music-game"><h3>¿Qué instrumento escuchas?</h3><p>Escucha los cuatro sonidos y descubre cómo cambia cada uno.</p><div className="instrument-grid">{instrumentNames.map((name,i)=><button type="button" key={name} className={instrument===i?'chosen':''} onClick={()=>playInstrument(i)}><span>{['🎹','🔔','🎸','🤖'][i]}</span><b>{name}</b><small>{['Tecla cálida','Campanita clara','Bajo profundo','Sintetizador'][i]}</small></button>)}</div><p className="music-hint">Sonidos sintetizados aquí mismo, sin anuncios ni descargas.</p></div>}
  </section>}
  <footer className="music-footer"><Pipo size={90} mood="happy"/><p>¡La música está en todas partes! Sigue creando, Meike. 💖</p></footer>
 </main>;
}
