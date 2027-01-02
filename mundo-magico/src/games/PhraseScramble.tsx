import { useState } from 'react';
import { Art } from '../art/Art.tsx';
import { Coach, Dots, Speaker, useNote, type GameProps } from '../components/ui.tsx';
import { say, sfx } from '../lib/audio.ts';
import { starsFor } from '../lib/logic.ts';

const SETS = [
  [['¡','Hola',',','Pipo','!'],['El','gato','come','pescado','.'],['Meike','juega','con','Pipo','.']],
  [['La','jirafa','tiene','un','cuello','largo','.'],['Mi','amiga','lee','un','cuento','.'],['Los','niños','juegan','en','el','parque','.']],
  [['¿','Dónde','está','mi','mochila','?'],['Hoy','aprendemos','palabras','nuevas','.'],['El','perrito','corre','muy','rápido','.']],
  [['Mañana','iremos','juntos','a','la','playa','.'],['La','pequeña','estrella','brilla','en','el','cielo','.'],['Después','de','jugar','vamos','a','merendar','.']],
  [['Aunque','llueva',',','seguiremos','nuestra','aventura','.'],['Cuando','termines','la','frase',',','pulsa','comprobar','.'],['Meike','y','Pipo','descubren','un','mundo','mágico','.']],
] as const;
const ART=['corazón','gato','estrella','libro','mapa'];
const scramble=(words:readonly string[])=>{const out=[...words];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j]!,out[i]!];}if(out.every((w,i)=>w===words[i]))out.reverse();return out;};
const format=(words:readonly string[])=>words.join(' ').replace(/ ([,.!?])/g,'$1').replace(/([¡¿]) /g,'$1');
export function PhraseScramble({level,onDone}:GameProps){
  const rounds=SETS[level-1]!;const [round,setRound]=useState(0);const [bank,setBank]=useState(()=>scramble(rounds[0]!));const [picked,setPicked]=useState<string[]>([]);const [mistakes,setMistakes]=useState(0);const [note,tell]=useNote('¡El laboratorio de Pipo está mezclado! Toca las palabras en el orden correcto.');const [won,setWon]=useState(false);
  const target=rounds[round]!;const remaining=bank.filter((w,i)=>!picked.includes(String(i))).map((w)=>w);
  const add=(word:string)=>{if(won)return;const next=[...picked,word];setPicked(next);sfx('tap');};
  const check=()=>{if(format(picked)===format(target)){setWon(true);tell('¡Frase perfecta! ¡Has ordenado todas las palabras!', 'good');say(format(target));sfx('win');}else{setMistakes(n=>n+1);sfx('bump');tell('¡Casi! Revisa el orden y vuelve a intentarlo.', 'try');}};
  const next=()=>{if(round+1===rounds.length){onDone(starsFor(mistakes,rounds.length));return;}const n=round+1;setRound(n);setBank(scramble(rounds[n]!));setPicked([]);setWon(false);tell('¡Nueva frase! Vamos a construirla.');};
  const used= new Set<number>();
  const entries=bank.map((word,index)=>({word,index}));
  const chosen=picked.map((word,i)=>({word,index:bank.findIndex((v,j)=>v===word&& !picked.slice(0,i).includes(v))}));
  const choose=(index:number)=>{const word=bank[index]!;if(picked.length<bank.length&&!picked.includes(`#${index}`)){setPicked(v=>[...v,`#${index}`]);sfx('tap');}};
  const built=picked.map(token=>token.startsWith('#')?bank[Number(token.slice(1))]!:token);
  const isCorrect=format(built)===format(target);
  return <div className="stack phrase-scramble">
    <div className="phrase-banner"><span>🧠 LABORATORIO DE FRASES</span><strong>NIVEL {level} · RETO {round+1}/{rounds.length}</strong><div className="phrase-stars">✨ ✨ ✨</div></div>
    <Dots at={round} total={rounds.length}/>
    <div className="phrase-scene"><div className="phrase-orbit orbit-a">✦</div><div className="phrase-orbit orbit-b">✧</div><Art id={ART[level-1]!} size={110}/><h2>¡Construye una oración mágica!</h2><p>Coloca las palabras en el orden correcto.</p></div>
    <div className="phrase-answer" aria-label="Frase que estás construyendo">{built.length?built.map((w,i)=><button type="button" key={i} disabled={won} onClick={()=>setPicked(v=>v.filter((_,k)=>k!==i))}>{w}</button>):<span>Toca las palabras de abajo para empezar…</span>}</div>
    <div className="phrase-bank">{entries.map(({word,index})=><button type="button" key={index} disabled={picked.includes(`#${index}`)||won} className={picked.includes(`#${index}`)?'used':''} onClick={()=>choose(index)}>{word}</button>)}</div>
    {!won?<div className="row"><button type="button" className="btn primary" disabled={built.length!==bank.length} onClick={check}>✨ Comprobar frase</button><button type="button" className="btn" onClick={()=>{setPicked([]);tell('¡Vamos de nuevo! Toca las palabras en orden.');}}>↻ Reiniciar</button><button type="button" className="btn" onClick={()=>say(format(target))}><Speaker/> Oír frase</button></div>:<div className="phrase-win"><strong>¡BRILLANTE! 🌟</strong><p>{format(target)}</p><button type="button" className="btn primary" onClick={next}>{round+1===rounds.length?'Terminar nivel':'Siguiente frase →'}</button></div>}
    <Coach note={note}/>
  </div>;
}
