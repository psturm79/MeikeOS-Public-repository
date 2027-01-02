import { useMemo, useState, type CSSProperties } from 'react';
import { Pipo } from '../art/Pipo.tsx';

type Show = { id:string; title:string; maker:string; description:string; age:string; kind:string; color:string; url:string; tags:string[]; detail:string };
const SHOWS:Show[] = [
  {id:'spanish-stories',title:'Spanish Stories for Kids',maker:'Marcelo · Spanish Stories for Kids',description:'Cuentos originales completamente en español, con vocabulario, frase del día y una pregunta para conversar.',age:'Desde 6 años',kind:'Cuentos para aprender',color:'#ff65ba',url:'https://spanishstoriesforkids.com/cuentos',tags:['Cuentos','Aprender español','Vocabulario'],detail:'63 cuentos publicados; cada episodio puede escucharse gratis y más de 60 tienen texto completo para seguir la narración.'},
  {id:'suenacuentos',title:'Sueñacuentos',maker:'Elena Lostalé',description:'Audiocuentos dramatizados, divertidos y emocionantes, con historias y valores para escuchar despiertos o antes de dormir.',age:'Infantil · escuchar en familia',kind:'Aventuras y valores',color:'#8c68f5',url:'https://poderato.com/shows/sue-acuentos',tags:['Aventuras','Valores','Antes de dormir'],detail:'Catálogo público con 119 episodios. Algunos relatos incluyen advertencias de edad o de contenido; conviene que un adulto los revise antes.'},
  {id:'radioteca',title:'Cuentos infantiles · ALER',maker:'ALER · Radioteca',description:'Colección radiofónica de cuentos infantiles de América Latina para imaginar, descubrir y escuchar otras voces.',age:'Infantil · selección adulta',kind:'Cuentos latinoamericanos',color:'#24bfe0',url:'https://radioteca.net/audioseries/cuentos-infantiles/',tags:['América Latina','Radio teatro','Cuentos'],detail:'62 cuentos. La colección sigue en línea, aunque Radioteca dejó de actualizarse en 2020. Licencia CC BY-NC-SA 4.0: atribución, uso no comercial y compartir igual.'},
  {id:'unicef',title:'Cuentos que Cuidan',maker:'UNICEF México',description:'Siete historias para hablar en familia sobre emociones, respeto, igualdad, inclusión y derechos de la infancia.',age:'Para escuchar juntos',kind:'Emociones y convivencia',color:'#ff9d42',url:'https://www.unicef.org/mexico/informes/cuentos-que-cuidan-relatos-para-la-infancia',tags:['Emociones','Amistad','Familia'],detail:'Serie gratuita de siete episodios y materiales para conversar.'},
  {id:'audiocuentos',title:'Audiocuentos',maker:'Marta Díaz de Otazu · Audiocuentos.net',description:'Fábulas, cuentos tradicionales, historias de África y aventuras narradas en español.',age:'Infantil · escuchar en familia',kind:'Fábulas y fantasía',color:'#e95aa9',url:'https://audiocuentos.net/',tags:['Fábulas','Fantasía','Tradición oral'],detail:'Biblioteca de cuentos en español con reproductores gratuitos en su propia web; incluye filtros por edad y duración.'}
];
const FILTERS=['Todos','Cuentos','Aprender español','Aventuras','Emociones','Antes de dormir'];
export function Podcasts(){
 const [filter,setFilter]=useState('Todos');
 const [expanded,setExpanded]=useState<string|null>(null);
 const shows=useMemo(()=>filter==='Todos'?SHOWS:SHOWS.filter(s=>s.tags.some(t=>t.toLowerCase().includes(filter.toLowerCase()))||s.kind.toLowerCase().includes(filter.toLowerCase())),[filter]);
 return <main className="podcast-page">
  <div className="podcast-top"><a className="btn small" href="#/">← Volver a la magia</a><span className="podcast-live">✦ BIBLIOTECA DE AUDIO ✦</span></div>
  <section className="podcast-hero">
   <div className="podcast-hero-stars" aria-hidden="true">✦　✧　★　✧　✦</div>
   <div className="podcast-hero-copy"><span className="podcast-kicker">PONTE LOS AURICULARES</span><h1>¡Radio Pipo!</h1><h2>Historias que encienden la imaginación</h2><p>Un universo de cuentos, aventuras y palabras nuevas. Elige una historia y deja volar tu imaginación.</p><span className="podcast-free">🎧 5 fuentes gratuitas · En español</span></div>
   <div className="podcast-pipo"><Pipo size={210} mood="cheer"/></div>
   <span className="podcast-planet planet-a">🪐</span><span className="podcast-planet planet-b">⭐</span><span className="podcast-planet planet-c">💫</span>
  </section>
  <section className="podcast-feature">
   <div><span className="podcast-kicker">ELIGE TU AVENTURA</span><h2>¿Qué te apetece escuchar?</h2><p>Hay cuentos para reír, soñar, aprender y compartir.</p></div>
   <div className="podcast-filters" role="group" aria-label="Filtrar podcasts">{FILTERS.map(f=><button type="button" key={f} className={filter===f?'active':''} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div>
  </section>
  <section className="podcast-grid" aria-live="polite">
   {shows.map((s,i)=><article className="podcast-card" key={s.id} style={{'--podcast-accent':s.color} as CSSProperties}>
    <div className="podcast-cover"><span className="podcast-cover-orbit"/><span className="podcast-cover-number">{String(i+1).padStart(2,'0')}</span><span className="podcast-cover-icon">{['📚','🌙','🌎','💖','🦁'][SHOWS.findIndex(x=>x.id===s.id)]}</span><span className="podcast-cover-spark">✦</span><span className="podcast-cover-label">RADIO PIPO</span></div>
    <div className="podcast-card-body"><span className="podcast-kind">{s.kind}</span><h3>{s.title}</h3><p className="podcast-maker">{s.maker}</p><p>{s.description}</p><div className="podcast-meta"><span>👧 {s.age}</span><span>🆓 Gratis</span></div>
     <button type="button" className="podcast-details" aria-expanded={expanded===s.id} onClick={()=>setExpanded(expanded===s.id?null:s.id)}>{expanded===s.id?'Ocultar detalles':'¿Qué encontrarás?'} <span>{expanded===s.id?'−':'＋'}</span></button>
     {expanded===s.id&&<p className="podcast-detail-text">{s.detail}</p>}
     <a className="podcast-listen" href={s.url} target="_blank" rel="noopener noreferrer">▶ ESCUCHAR GRATIS <span>↗</span></a>
    </div>
   </article>)}
  </section>
  {!shows.length&&<p className="podcast-empty">No hay programas en este filtro. ¡Prueba otro!</p>}
  <section className="podcast-note"><span>💗</span><div><strong>Un rincón seguro para escuchar</strong><p>Los programas pertenecen a sus creadores y se reproducen desde sus páginas oficiales. Algunas webs externas pueden mostrar publicidad, cookies o enlaces adicionales. Un adulto debe revisar cada fuente y acompañar la escucha.</p></div></section>
  <footer className="podcast-footer"><Pipo size={94} mood="happy"/><p>Una historia más, una palabra nueva. ¡Qué aventura, Pupi!</p><a href="#/">Volver a Mundo Mágico</a></footer>
 </main>;
}
