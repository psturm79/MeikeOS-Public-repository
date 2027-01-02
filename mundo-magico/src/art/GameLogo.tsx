import type { CSSProperties } from 'react';

const MARKS: Record<string,{symbol:string; accent:string; name:string}> = {
  abecedario:{symbol:'🔤',accent:'#ff4fa3',name:'Abecedario mágico'},
  palabras:{symbol:'🧩',accent:'#9a63e8',name:'Palabras mágicas'},
  ahorcado:{symbol:'🎈',accent:'#ff7e9f',name:'Ahorcado feliz'},
  parejas:{symbol:'🐶',accent:'#9b69e8',name:'Parejas mágicas'},
  arte:{symbol:'🎨',accent:'#e84b9b',name:'Estudio de arte'},
  reto:{symbol:'🏆',accent:'#f2ad30',name:'Reto del español'},
  escucha:{symbol:'🎧',accent:'#5cb9ed',name:'Escucha y encuentra'},
  frases:{symbol:'📖',accent:'#e85caa',name:'Construye la frase'},
  aventura:{symbol:'🗺️',accent:'#e99c43',name:'La aventura de Pipo'},
  verbos:{symbol:'⚗️',accent:'#a45ce8',name:'Laboratorio de verbos'},
  clasifica:{symbol:'🧺',accent:'#5dbb83',name:'Clasifica y descubre'},
  detectives:{symbol:'🔎',accent:'#6e9edb',name:'Detectives de lectura'},
  retro:{symbol:'👾',accent:'#55c87a',name:'Pipo: La aventura retro'},
  'tetris-palabras':{symbol:'🟪',accent:'#7e62ec',name:'Tetris de palabras'},
  supermercado:{symbol:'🛒',accent:'#e84e9d',name:'Supermercado mágico 3D'},
  'grua-pipo':{symbol:'🕹️',accent:'#e65baf',name:'La grúa de letras de Pipo'},
  'dardos-letras':{symbol:'🎯',accent:'#ed6b9b',name:'Dardos mágicos 3D'},
  'space-invaders-frases':{symbol:'🛸',accent:'#7a68e8',name:'Space Invaders: Oraciones galácticas'},
  'pipo-meteor-racing':{symbol:'🏎️',accent:'#e84b9b',name:'Pipo Meteor: Carrera Extrema'},
  'pipo-frase-scramble':{symbol:'💬',accent:'#a65be9',name:'Pipo Phrase Scramble'},
};

export function GameLogo({id,title}:{id:string;title:string}) {
  const item=MARKS[id] ?? {symbol:'✨',accent:'#df69b4',name:title};
  const style={'--game-accent':item.accent} as CSSProperties;
  return <span className="game-logo" style={style} role="img" aria-label={item.name}>
    <span className="game-logo-halo"/>
    <span className="game-logo-spark spark-one">✦</span>
    <span className="game-logo-spark spark-two">✧</span>
    <span className="game-logo-mark">{item.symbol}</span>
    <span className="game-logo-orbit"/>
  </span>;
}
