import type { CSSProperties, ReactNode } from 'react';

const MARKS: Record<string,{accent:string;name:string}> = {
  abecedario:{accent:'#ff4fa3',name:'Abecedario mágico'}, palabras:{accent:'#9a63e8',name:'Palabras mágicas'},
  ahorcado:{accent:'#ff7e9f',name:'Ahorcado feliz'}, parejas:{accent:'#9b69e8',name:'Parejas mágicas'},
  arte:{accent:'#e84b9b',name:'Estudio de arte'}, reto:{accent:'#f2ad30',name:'Reto del español'},
  escucha:{accent:'#5cb9ed',name:'Escucha y encuentra'}, frases:{accent:'#e85caa',name:'Construye la frase'},
  aventura:{accent:'#e99c43',name:'La aventura de Pipo'}, verbos:{accent:'#a45ce8',name:'Laboratorio de verbos'},
  clasifica:{accent:'#5dbb83',name:'Clasifica y descubre'}, detectives:{accent:'#6e9edb',name:'Detectives de lectura'},
  retro:{accent:'#55c87a',name:'Pipo: La aventura retro'}, 'tetris-palabras':{accent:'#7e62ec',name:'Tetris de palabras'},
  supermercado:{accent:'#e84e9d',name:'Supermercado mágico 3D'}, 'grua-pipo':{accent:'#e65baf',name:'La grúa de letras de Pipo'},
  'dardos-letras':{accent:'#ed6b9b',name:'Dardos mágicos 3D'}, 'space-invaders-frases':{accent:'#7a68e8',name:'Space Invaders: Oraciones galácticas'},
  'pipo-meteor-racing':{accent:'#e84b9b',name:'Pipo Meteor: Carrera Extrema'}, 'pipo-frase-scramble':{accent:'#a65be9',name:'Pipo Phrase Scramble'}
};

function Illustration({id}:{id:string}) {
  const tile=(x:number,y:number,t:string,c:string,rot=0)=><g transform={`translate(${x} ${y}) rotate(${rot})`}><rect x="-15" y="-15" width="30" height="30" rx="8" fill={c} stroke="#fff" strokeWidth="3"/><text y="7" textAnchor="middle" fontSize="19" fontWeight="900" fill="#fff" stroke="none">{t}</text></g>;
  let art:ReactNode;
  switch(id){
    case 'abecedario': art=<>{tile(37,44,'A','#4f9bc4',-12)}{tile(65,57,'B','#7a62c8',8)}{tile(43,76,'C','#ee6ba8',-5)}<path d="M25 25q12-15 24 0M63 20q10-9 19 2" fill="none" stroke="#f4a928" strokeWidth="4" strokeLinecap="round"/></>;break;
    case 'palabras': art=<><path d="M25 54 48 31l12 12-23 23zM51 67l22-22 12 12-22 22z" fill="#9cdb72" stroke="#4b8c48" strokeWidth="3"/><path d="m44 39 8-8 12 12-8 8M35 63l-9 9" fill="none" stroke="#fff" strokeWidth="4"/><circle cx="73" cy="27" r="8" fill="#ffd45c"/><path d="M22 83h58" stroke="#8e63d7" strokeWidth="5" strokeLinecap="round"/></>;break;
    case 'ahorcado': art=<><path d="M28 80V22h43M28 32h30v10" fill="none" stroke="#9c6a48" strokeWidth="6" strokeLinecap="round"/><path d="M58 42v8" stroke="#9c6a48" strokeWidth="3"/><path d="M43 63c-12-13-3-27 9-27s21 14 9 27l-9 13z" fill="#ff536d" stroke="#bd3657" strokeWidth="3"/><path d="M52 76q-7 9-2 13" fill="none" stroke="#555" strokeWidth="2"/><ellipse cx="46" cy="50" rx="3" ry="5" fill="#fff"/></>;break;
    case 'parejas': art=<><rect x="18" y="24" width="64" height="58" rx="12" fill="#b9a2f5" stroke="#fff" strokeWidth="4"/><path d="M31 44q-7-17 5-15l8 8 8-8q12-2 5 15l-13 13z" fill="#ff759f" stroke="#a94f82" strokeWidth="2"/><circle cx="67" cy="45" r="10" fill="#ffd45c"/><path d="M61 45h12M67 39v12" stroke="#fff" strokeWidth="3"/></>;break;
    case 'arte': art=<><path d="M51 18C25 18 15 38 20 57s23 28 43 20c9-4 8-13 2-17-7-5-3-12 5-12 10 0 12-8 7-17-5-9-14-13-26-13z" fill="#ffb5d8" stroke="#b94c91" strokeWidth="3"/>{['#ef5b83','#f5c64c','#6cc5a1','#6b9ee8'].map((c,i)=><circle key={i} cx={35+i*12} cy={38+(i%2)*12} r="5" fill={c}/>) }<path d="m57 69 25-35 7 5-25 35-12 7z" fill="#f3bd55" stroke="#8d623b" strokeWidth="2"/></>;break;
    case 'reto': art=<><path d="m50 16 10 22 24 3-18 16 5 24-21-12-21 12 5-24-18-16 24-3z" fill="#ffd34f" stroke="#c58b28" strokeWidth="3"/><path d="m50 31 5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z" fill="#fff3a2"/></>;break;
    case 'escucha': art=<><path d="M24 56V46a26 26 0 0 1 52 0v10" fill="none" stroke="#4a9bc7" strokeWidth="9"/><rect x="17" y="49" width="15" height="27" rx="7" fill="#73c9ec" stroke="#fff" strokeWidth="3"/><rect x="68" y="49" width="15" height="27" rx="7" fill="#73c9ec" stroke="#fff" strokeWidth="3"/><path d="M87 36q12 14 0 28M78 40q7 10 0 20" fill="none" stroke="#4a9bc7" strokeWidth="3" strokeLinecap="round"/></>;break;
    case 'frases': art=<><path d="M24 20h49a8 8 0 0 1 8 8v40a8 8 0 0 1-8 8H43L27 87v-11h-3a8 8 0 0 1-8-8V28a8 8 0 0 1 8-8z" fill="#fff" stroke="#bd77b0" strokeWidth="3"/><path d="M30 39h35M30 51h29M30 63h22" stroke="#a16ac1" strokeWidth="5" strokeLinecap="round"/><path d="m64 62 6 6 11-14" fill="none" stroke="#62b97b" strokeWidth="5"/></>;break;
    case 'aventura': art=<><path d="M20 31 50 17l30 14v40L50 87 20 71z" fill="#8bd3a0" stroke="#477e63" strokeWidth="3"/><path d="m20 31 30 16 30-16M50 47v40M35 23l30 16" fill="none" stroke="#fff" strokeWidth="3"/><path d="m48 48 9-4-3 10-9 4z" fill="#ef648f"/></>;break;
    case 'verbos': art=<><path d="M50 18v12M34 30h32l-5 12H39z" fill="#b18ae8" stroke="#7049a3" strokeWidth="3"/><path d="M40 42h20l13 31H27z" fill="#b5e7d0" stroke="#4c9875" strokeWidth="3"/><path d="M34 62q16-10 32 0" fill="none" stroke="#fff" strokeWidth="4"/><circle cx="50" cy="57" r="5" fill="#f4c84d"/></>;break;
    case 'clasifica': art=<><path d="M20 45h60l-6 34H26z" fill="#8ad2a0" stroke="#4e986d" strokeWidth="3"/><path d="M30 45V34h40v11" fill="none" stroke="#4e986d" strokeWidth="5"/><path d="M36 28q-8-13 3-15 10 2 7 15M57 28q-5-14 7-15 10 5 2 15" fill="#ff9fbd" stroke="#b65c83" strokeWidth="2"/><circle cx="50" cy="59" r="7" fill="#ffd35b"/></>;break;
    case 'detectives': art=<><circle cx="45" cy="43" r="24" fill="#bce9fa" stroke="#4d83ad" strokeWidth="6"/><path d="m63 62 19 19" stroke="#79527a" strokeWidth="10" strokeLinecap="round"/><circle cx="45" cy="43" r="11" fill="#fff" opacity=".8"/><path d="m40 43 4 4 8-9" fill="none" stroke="#62b97b" strokeWidth="4"/></>;break;
    case 'retro': art=<><rect x="18" y="26" width="64" height="48" rx="8" fill="#5c4d9d" stroke="#fff" strokeWidth="4"/><path d="M30 50h17M38 42v16" stroke="#fff" strokeWidth="5" strokeLinecap="round"/><circle cx="63" cy="45" r="5" fill="#ff86b8"/><circle cx="72" cy="56" r="5" fill="#ffd45c"/><path d="M29 19h8M63 17h8M50 12v8" stroke="#59d69b" strokeWidth="4" strokeLinecap="round"/></>;break;
    case 'tetris-palabras': art=<>{tile(35,34,'L','#8e6be2')}{tile(65,34,'A','#e76fae')}{tile(35,64,'S','#56b7dc')}{tile(65,64,'O','#79c78d')}</>;break;
    case 'supermercado': art=<><path d="M18 29h10l8 42h39l10-31H32" fill="#ff8fba" stroke="#a84d7e" strokeWidth="4" strokeLinejoin="round"/><circle cx="43" cy="80" r="6" fill="#79527a"/><circle cx="70" cy="80" r="6" fill="#79527a"/><path d="M43 28v-9h18v9" fill="none" stroke="#67b77a" strokeWidth="5"/><path d="M48 43v18M60 43v18" stroke="#fff" strokeWidth="3"/></>;break;
    case 'grua-pipo': art=<><path d="M22 22h48v10H22zM28 32v37M65 32v17" fill="#e96db0" stroke="#9c4a83" strokeWidth="3"/><path d="M65 49q0 15 13 15" fill="none" stroke="#9c4a83" strokeWidth="4"/><path d="m77 64-7 9 13 0z" fill="#ffd04f" stroke="#a77b32" strokeWidth="2"/><rect x="37" y="49" width="22" height="23" rx="5" fill="#fff" stroke="#9c4a83" strokeWidth="2"/><text x="48" y="66" textAnchor="middle" fontSize="17" fontWeight="900" fill="#9c4a83" stroke="none">A</text></>;break;
    case 'dardos-letras': art=<><circle cx="50" cy="50" r="34" fill="#fff" stroke="#e36b9f" strokeWidth="5"/><circle cx="50" cy="50" r="22" fill="#f7b3d2" stroke="#fff" strokeWidth="3"/><circle cx="50" cy="50" r="9" fill="#ffd04f" stroke="#bd8740" strokeWidth="2"/><path d="m78 20-29 30 5-18 17-17z" fill="#6c9fe1" stroke="#3d6498" strokeWidth="2"/><path d="m71 15 10-5-3 12z" fill="#ef769e"/></>;break;
    case 'space-invaders-frases': art=<><path d="M50 17 58 29 73 25 69 41 83 50 69 59 73 75 58 71 50 84 42 71 27 75 31 59 17 50 31 41 27 25 42 29z" fill="#8d79ed" stroke="#51409e" strokeWidth="3"/><rect x="37" y="42" width="26" height="17" rx="5" fill="#fff"/><circle cx="44" cy="50" r="3" fill="#51409e"/><circle cx="56" cy="50" r="3" fill="#51409e"/></>;break;
    case 'pipo-meteor-racing': art=<><path d="M18 63h64l-8-20H39L27 52z" fill="#f05a9a" stroke="#a53d73" strokeWidth="3"/><path d="M42 43 51 31h17l8 12" fill="#a8e4fa" stroke="#4e8eaf" strokeWidth="3"/><circle cx="34" cy="67" r="8" fill="#51405e" stroke="#fff" strokeWidth="3"/><circle cx="70" cy="67" r="8" fill="#51405e" stroke="#fff" strokeWidth="3"/><path d="m19 28 10 4-8 8M82 19l-9 7 10 5" stroke="#f0a83b" strokeWidth="4" fill="none"/></>;break;
    default: art=<><path d="M22 24h56v47H22z" fill="#fff" stroke="#a16ac1" strokeWidth="3"/><path d="M31 39h38M31 51h30M31 63h20" stroke="#a16ac1" strokeWidth="5" strokeLinecap="round"/><path d="m62 66 7 7 13-17" fill="none" stroke="#63bd82" strokeWidth="5"/></>;
  }
  return <svg viewBox="0 0 100 100" className="game-logo-art" aria-hidden="true" focusable="false"><defs><linearGradient id="gameLogoBg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff45e"/><stop offset=".28" stopColor="#ff62c2"/><stop offset=".62" stopColor="#9b55ff"/><stop offset="1" stopColor="#28d9ff"/></linearGradient><radialGradient id="gameLogoGlow"><stop stopColor="#fff" stopOpacity=".95"/><stop offset=".42" stopColor="#fff" stopOpacity=".18"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="44" fill="url(#gameLogoBg)" stroke="#fff" strokeWidth="2"/><circle cx="50" cy="50" r="38" fill="url(#gameLogoGlow)"/><path d="m50 3 4 9 10 1-8 7 2 10-8-5-8 5 2-10-8-7 10-1zM91 68l3 6 6 1-5 4 1 7-5-4-5 4 1-7-5-4 7-1zM12 69l3 5 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#fff" opacity=".8"/>{art}</svg>;
}

export function GameLogo({id,title}:{id:string;title:string}) {
  const item=MARKS[id] ?? {accent:'#df69b4',name:title};
  const style={'--game-accent':item.accent} as CSSProperties;
  return <span className="game-logo" style={style} role="img" aria-label={item.name}>
    <span className="game-logo-halo"/>
    <span className="game-logo-art-wrap"><Illustration id={id}/></span>
    <span className="game-logo-spark spark-one">✦</span><span className="game-logo-spark spark-two">✧</span>
  </span>;
}
