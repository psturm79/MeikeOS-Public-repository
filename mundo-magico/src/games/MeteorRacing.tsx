import { useEffect, useState } from 'react';
import { Pipo } from '../art/Pipo.tsx';
import { Coach, Dots, useNote, type GameProps } from '../components/ui.tsx';
import { say, sfx } from '../lib/audio.ts';
import { starsFor } from '../lib/logic.ts';

const TRACKS = [
  { name:'Ciudad de colores', mood:'city', day:'☀️', sub:'Rascacielos, puentes y tráfico divertido', target:'L U Z', word:'LUZ', obstacles:[0,2,0,1,2,0,1,2,0,1,2,0] },
  { name:'Desierto turbo', mood:'desert', day:'🌅', sub:'Dunas gigantes, cactus y arena dorada', target:'S O L', word:'SOL', obstacles:[2,0,1,2,0,1,2,0,1,2,0,1] },
  { name:'Autopista arcoíris', mood:'highway', day:'🌤️', sub:'Túneles, puentes y adelantamientos', target:'R U T A', word:'RUTA', obstacles:[1,2,0,1,2,0,1,2,0,1,2,0] },
  { name:'Circuito neón nocturno', mood:'night', day:'🌙', sub:'Curvas luminosas y luces de neón', target:'N O C H E', word:'NOCHE', obstacles:[0,1,2,0,1,2,0,1,2,0,1,2] },
  { name:'Lluvia de meteoritos', mood:'meteor', day:'☄️', sub:'¡La carrera cósmica más emocionante!', target:'E S T R E L L A', word:'ESTRELLA', obstacles:[2,1,0,2,1,0,2,1,0,2,1,0] },
] as const;
const STEPS = 12;
export function MeteorRacing({ level, onDone }: GameProps) {
  const track = TRACKS[level - 1]!;
  const [lane,setLane] = useState(1);
  const [step,setStep] = useState(0);
  const [coins,setCoins] = useState(0);
  const [misses,setMisses] = useState(0);
  const [note,tell] = useNote('¡Pisa el acelerador! Cambia de carril para esquivar los obstáculos y recoge estrellas.');
  const [finished,setFinished] = useState(false);
  const obstacle = track.obstacles[step]!;
  const drive = () => {
    if(finished) return;
    if(lane===obstacle){setMisses(n=>n+1);tell('¡Uuuy! Rozaste un obstáculo. ¡Sigue, piloto!', 'try');sfx('bump');}
    else {setCoins(n=>n+1);tell('¡Adelantamiento perfecto! ¡Una estrella más!', 'good');sfx('coin');}
    const next=step+1;
    setStep(next);
    if(next>=STEPS){setFinished(true);sfx('win');say('¡Meta alcanzada! ¡Eres una piloto increíble!');}
  };
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a'){e.preventDefault();setLane(v=>Math.max(0,v-1));}if(e.key==='ArrowRight'||e.key.toLowerCase()==='d'){e.preventDefault();setLane(v=>Math.min(2,v+1));}if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();drive();}};
    window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
  });
  return <div className="stack meteor-racing">
    <div className="race-hud"><div><span className="race-chip">{track.day} PISTA {level}/5</span><h2>{track.name}</h2><p>{track.sub}</p></div><strong>{step}/{STEPS}<small>TRAMOS</small></strong></div>
    <div className={`race-world race-${track.mood}`} aria-label={track.name}>
      <div className="race-sky"><span className="race-sun">{track.day}</span><i className="race-cloud cloud-a"/><i className="race-cloud cloud-b"/><span className="race-landmark">{level===1?'🏙️':level===2?'🌵':level===3?'🌉':level===4?'🌃':'☄️'}</span></div>
      <div className="race-road"><div className="race-rails"/><div className="race-lanes"><i/><i/></div><div className="race-obstacle" style={{left:`${16+obstacle*34}%`}}>{level===5?'☄️':level===2?'🌵':'🚧'}</div><div className="race-player" style={{left:`${16+lane*34}%`}}><span>🏎️</span><b>PIPO</b></div><div className="race-speed-lines"><i/><i/><i/><i/><i/></div></div>
      <div className="race-track-label">{track.word.split('').join('  ')} <small>¡Palabra turbo!</small></div>
    </div>
    <div className="race-progress"><span style={{width:`${step/STEPS*100}%`}}/></div>
    <div className="race-score"><span>⭐ {coins} estrellas</span><span>💥 {misses} roces</span><span>🏁 {Math.round(step/STEPS*100)}%</span></div>
    {!finished?<><p className="hint-line">Esquiva el obstáculo y pulsa acelerar. ¡Elige tu carril!</p><div className="race-controls"><button type="button" className="btn" aria-label="Carril izquierdo" onClick={()=>setLane(v=>Math.max(0,v-1))}>◀</button><button type="button" className="btn primary race-boost" onClick={drive}>⚡ ¡ACELERAR!</button><button type="button" className="btn" aria-label="Carril derecho" onClick={()=>setLane(v=>Math.min(2,v+1))}>▶</button></div><div className="race-lane-pick">{[0,1,2].map(n=><button type="button" key={n} className={lane===n?'selected':''} onClick={()=>setLane(n)}>Carril {n+1}</button>)}</div></>:<section className="race-finish"><Pipo size={112} mood="cheer"/><h2>¡META! 🏆</h2><p>¡Has completado {track.name} y reunido {coins} estrellas!</p><button type="button" className="btn primary big-btn" onClick={()=>onDone(starsFor(misses,STEPS))}>¡Recibir mi trofeo!</button></section>}
    <Coach note={note}/>
  </div>;
}
