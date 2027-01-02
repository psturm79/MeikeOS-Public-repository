import { Juice } from './components/Juice.tsx';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Art } from './art/Art.tsx';
import { GameLogo } from './art/GameLogo.tsx';
import { Pipo } from './art/Pipo.tsx';
import { useStore } from './components/store.tsx';
import { Speaker } from './components/ui.tsx';
import { GAMES, type Game } from './games/index.ts';
import { say, sfx, unlockAudio, introMagicSfx, introFinishSfx, startAppAmbientMusic, startBiplaneMotorSfx } from './lib/audio.ts';
import { gameProgress, levelsOf } from './lib/progress.ts';
import { PRIZES, spinsAvailable } from './lib/rewards.ts';
import { Adults, useShelf, Videos } from './screens/Videos.tsx';
import { Wheel } from './screens/Wheel.tsx';
import { Podcasts } from './screens/Podcasts.tsx';
import { MusicStudio } from './screens/MusicStudio.tsx';

const route = () => decodeURIComponent(window.location.hash.replace(/^#\/?/, ''));

// Re-reads the route after subscribing, so a change during the first paint is never lost.
const onRoute = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};

export function App() {
  const id = useSyncExternalStore(onRoute, route);
  const [showIntro, setShowIntro] = useState(true);
  const [introStarted, setIntroStarted] = useState(false);
  const { background, sound } = useStore();
  const beginIntro = () => {
    // Advance the welcome UI immediately. Audio is optional and must never
    // prevent the intro from continuing on iOS Safari or in silent mode.
    setIntroStarted(true);
    try {
      unlockAudio();
      introMagicSfx();
      if (sound) { startAppAmbientMusic(); startBiplaneMotorSfx(); }
    } catch {
      // Keep the visual welcome flow usable if Web Audio is unavailable.
    }
  };
  const closeIntro = () => {
    setShowIntro(false);
    try { introFinishSfx(); } catch { /* Audio must not block navigation. */ }
  };
  useEffect(() => {
    if (!showIntro || !introStarted) return;
    const timer = window.setTimeout(() => { introFinishSfx(); setShowIntro(false); }, 7800);
    // Firework bursts accompany the New Year message only inside the welcome flash.
    if (sound) {
      sfx('firework');
      const fireworks = window.setInterval(() => sfx('firework'), 900);
      return () => { window.clearTimeout(timer); window.clearInterval(fireworks); };
    }
    return () => window.clearTimeout(timer);
  }, [showIntro, introStarted, sound]);
   useEffect(() => { window.scrollTo(0, 0); window.speechSynthesis?.cancel(); }, [id]);
  const game = GAMES.find((x) => x.id === id);
  useEffect(() => { document.body.style.background = PRIZES.find((p) => p.id === background)?.bg ?? ''; }, [background]);
  return (
    <div className="app">
      {showIntro && <WelcomeIntro started={introStarted} onStart={beginIntro} onClose={closeIntro} />}
      <Juice />
      <TopBar />
      {game ? <GameScreen key={game.id} game={game} />
        : id === 'ruleta' ? <Wheel />
          : id === 'videos' ? <Videos />
            : id === 'podcasts' ? <Podcasts />
              : id === 'musica' ? <MusicStudio />
                : id === 'adultos' ? <Adults /> : <Home />}
    </div>
  );
}


function WelcomeIntro({ started, onStart, onClose }: { started: boolean; onStart: () => void; onClose: () => void }) {
  const [fireworkBurst, setFireworkBurst] = useState(0);
  const launchFireworks = () => {
    setFireworkBurst((value) => value + 1);
    try { unlockAudio(); sfx('firework'); } catch { /* Visual celebration remains available without audio. */ }
  };
  return (
    <div className={`welcome-intro ${started ? "is-flying" : ""}`} role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <FireworksCanvas burst={fireworkBurst} />
      <div className={`welcome-biplane-flight ${started ? 'is-flying' : ''}`} aria-hidden="true">
        <svg className="welcome-biplane" viewBox="0 0 760 170" role="presentation">
          <defs>
            <linearGradient id="bi-wing" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fffefb"/><stop offset=".55" stopColor="#ffd5e8"/><stop offset="1" stopColor="#ed83b4"/></linearGradient>
            <linearGradient id="bi-fuselage" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fffdf7"/><stop offset=".45" stopColor="#ff9bc6"/><stop offset="1" stopColor="#df4c91"/></linearGradient>
            <linearGradient id="bi-banner" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffb5d7"/><stop offset="1" stopColor="#e83e91"/></linearGradient>
            <filter id="bi-shadow" x="-30%" y="-50%" width="160%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
          </defs>
          <!-- Long silk streamer, clearly trailing behind the tail. -->
          <path d="M22 48 C75 34 119 61 165 49 C209 38 244 49 286 48" fill="none" stroke="#b65c91" strokeWidth="3" strokeDasharray="5 7" opacity=".8"/>
          <path d="M17 25 Q8 42 17 61 L30 55 L30 31Z" fill="#e94a98" stroke="#a9477b" strokeWidth="3"/>
          <path d="M30 28 Q104 12 177 26 L274 35 L274 91 Q157 80 30 96Z" fill="url(#bi-banner)" stroke="#a9477b" strokeWidth="4" strokeLinejoin="round"/>
          <path d="M42 37 Q142 24 258 43" fill="none" stroke="#ffe8f3" strokeWidth="3" opacity=".9"/>
          <text x="151" y="69" textAnchor="middle" fontSize="34" fontWeight="900" fontFamily="system-ui,sans-serif" fill="#fff" stroke="#bd397c" strokeWidth="1.2" paintOrder="stroke">Meike</text>
          <path d="M227 46 C240 30 257 48 244 60 L227 76 L210 60 C197 48 214 30 227 46Z" fill="#fff" stroke="#c23e7e" strokeWidth="2"/>
          <!-- Tail wire and vintage empennage. -->
          <path d="M275 60 Q307 66 335 67" stroke="#956080" strokeWidth="4" fill="none" strokeDasharray="6 5"/>
          <g transform="translate(306 0)">
            <ellipse cx="198" cy="139" rx="177" ry="7" fill="#9d4b8a" opacity=".13" filter="url(#bi-shadow)"/>
            <!-- Far upper wing: broad, cambered, and unmistakably a second wing. -->
            <path d="M91 35 Q190 10 313 28 Q328 31 331 43 Q210 55 89 47 Q79 44 91 35Z" fill="url(#bi-wing)" stroke="#9e557e" strokeWidth="4"/>
            <path d="M101 39 Q210 25 316 35" fill="none" stroke="#fff" strokeWidth="4" opacity=".95"/>
            <!-- Interplane struts. -->
            <path d="M133 48 L151 106 M287 48 L271 105" stroke="#875274" strokeWidth="6" strokeLinecap="round"/>
            <path d="M133 48 L151 106 M287 48 L271 105" stroke="#ffe6f1" strokeWidth="2" strokeLinecap="round"/>
            <!-- Lower wing. -->
            <path d="M72 105 Q192 89 318 104 Q330 108 326 120 Q198 134 76 119 Q65 115 72 105Z" fill="url(#bi-wing)" stroke="#9e557e" strokeWidth="4"/>
            <path d="M83 110 Q200 99 316 111" fill="none" stroke="#fff" strokeWidth="4" opacity=".95"/>
            <!-- Tail fin and horizontal stabilizer. -->
            <path d="M73 80 L37 57 L40 91 L76 103Z" fill="#f28ab8" stroke="#925477" strokeWidth="4" strokeLinejoin="round"/>
            <path d="M63 93 L24 91 L18 100 L75 108" fill="#ffd7e8" stroke="#925477" strokeWidth="3"/>
            <!-- Slender fuselage, rounded nose pointing right. -->
            <path d="M48 75 Q64 65 93 66 L288 70 Q317 72 337 84 Q321 98 289 99 L91 100 Q59 99 48 88Z" fill="url(#bi-fuselage)" stroke="#925477" strokeWidth="4" strokeLinejoin="round"/>
            <path d="M70 78 Q183 74 298 81" fill="none" stroke="#fff" strokeWidth="4" opacity=".9"/>
            <path d="M78 92 Q188 97 295 91" fill="none" stroke="#c33d7d" strokeWidth="2" opacity=".45"/>
            <!-- Open cockpit and tiny smiling pilot goggles. -->
            <path d="M184 70 Q191 44 222 44 Q251 44 260 73Z" fill="#7fd7ef" stroke="#925477" strokeWidth="4"/>
            <path d="M196 68 Q207 50 224 51" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round"/>
            <circle cx="224" cy="58" r="10" fill="#ffe2a8" stroke="#925477" strokeWidth="3"/>
            <path d="M219 60 Q224 65 230 60" fill="none" stroke="#754c67" strokeWidth="2" strokeLinecap="round"/>
            <path d="M213 47 Q220 35 238 44 L244 51 L215 53Z" fill="#a96ad0" stroke="#754c67" strokeWidth="3"/>
            <path d="M224 42 L234 31 L244 43" fill="#ffda69" stroke="#754c67" strokeWidth="3"/>
            <!-- Landing gear: two small wheels clearly below the fuselage. -->
            <path d="M151 99 L143 119 M260 99 L269 119" stroke="#925477" strokeWidth="4" strokeLinecap="round"/>
            <circle cx="140" cy="123" r="10" fill="#fff" stroke="#754c67" strokeWidth="4"/>
            <circle cx="272" cy="123" r="10" fill="#fff" stroke="#754c67" strokeWidth="4"/>
            <circle cx="140" cy="123" r="3" fill="#e75a9d"/><circle cx="272" cy="123" r="3" fill="#e75a9d"/>
            <!-- Nose hub and large fast-spinning wooden propeller. -->
            <circle cx="337" cy="84" r="8" fill="#ffd86c" stroke="#754c67" strokeWidth="3"/>
            <g className="propeller">
              <path d="M337 84 Q316 52 326 28 Q340 13 348 33 Q351 53 341 82 Q363 112 348 136 Q334 149 326 128 Q323 108 334 87Z" fill="#f6c477" stroke="#895b69" strokeWidth="4"/>
              <path d="M337 84 Q326 55 333 35 M337 87 Q329 113 336 134" stroke="#fff0d4" strokeWidth="4" fill="none" strokeLinecap="round"/>
            </g>
            <circle cx="337" cy="84" r="7" fill="#ffe17a" stroke="#895b69" strokeWidth="2"/>
          </g>
          <path d="M748 75 l-16 -12 m16 12 -16 12" stroke="#f2a4cb" strokeWidth="4" strokeLinecap="round"/>
        </svg>
      </div>
      <div className="welcome-sparkles" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 8) % 97}%`, top: `${(i * 53 + 7) % 91}%`, animationDelay: `${-i * 0.19}s`, animationDuration: `${1.2 + (i % 5) * 0.35}s` }}>✦</i>)}
      </div>
      <div className="welcome-glow" aria-hidden="true" />
      <div className="welcome-stage">
        <FriendsShowcase welcome />
      </div>
      <div className="welcome-copy">
        <h1 id="welcome-title">¡Hola, guapa!</h1>
        <p>¡Vamos a aprender español!</p>
        <h2 className="welcome-new-year">¡Feliz Año 2027!</h2>
        <button type="button" className="welcome-fireworks-launch" onClick={launchFireworks}>✦ ¡Lanza más fuegos artificiales!</button>
        {!started ? <button type="button" className="btn primary welcome-start" onClick={onStart}>🎵 ¡Comenzar la magia!</button> : <button type="button" className="btn primary welcome-start" onClick={onClose}>¡Vamos!</button>}
        <span className="welcome-subtitle">✨ ¡Una aventura mágica te espera! ✨</span>
      </div>
    </div>
  );
}

function FireworksCanvas({ burst }: { burst: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context) return;
    let frame = 0;
    let raf = 0;
    let lastLaunch = 0;
    let width = 0;
    let height = 0;
    const particles: Array<{ x:number;y:number;vx:number;vy:number;life:number;max:number;hue:number;size:number;trail:Array<{x:number;y:number}> }> = [];
    const rockets: Array<{x:number;y:number;vx:number;vy:number;target:number;hue:number}> = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = element.clientWidth; height = element.clientHeight;
      element.width = Math.round(width*dpr); element.height = Math.round(height*dpr);
      context.setTransform(dpr,0,0,dpr,0,0);
    };
    resize();
    const observer = new ResizeObserver(resize); observer.observe(element);
    const launch = () => {
      const x = width * (.12 + Math.random()*.76);
      const target = height * (.12 + Math.random()*.48);
      rockets.push({x,y:height+12,vx:(Math.random()-.5)*1.8,vy:-(7+Math.random()*3),target,hue:Math.random()*360});
    };
    const explode = (x:number,y:number,hue:number) => {
      // Each visible burst gets its own low, punchy explosion sound.
      sfx('explosion');
      const count = 125 + Math.floor(Math.random()*65);
      for(let i=0;i<count;i++){
        const angle = Math.PI*2*i/count + Math.random()*.035;
        const speed = 1.5 + Math.random()*6.2;
        particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:0,max:48+Math.random()*42,hue:(hue+Math.random()*48-24+360)%360,size:1.8+Math.random()*2.8,trail:[]});
      }
      for(let i=0;i<24;i++){
        const angle=Math.random()*Math.PI*2, speed=1+Math.random()*2;
        particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:0,max:28+Math.random()*24,hue:48+Math.random()*20,size:2+Math.random()*2,trail:[]});
      }
    };
    const draw = () => {
      frame++;
      context.clearRect(0,0,width,height);
      if(frame-lastLaunch>25){launch();if(Math.random()>.18)launch();lastLaunch=frame;}
      context.globalCompositeOperation='lighter';
      for(let i=rockets.length-1;i>=0;i--){
        const r=rockets[i];if(!r)continue;r.x+=r.vx;r.y+=r.vy;r.vy+=.035;
        const glow=context.createRadialGradient(r.x,r.y,0,r.x,r.y,20);
        glow.addColorStop(0,'rgba(255,255,255,.95)');glow.addColorStop(.18,`hsla(${r.hue},100%,70%,.8)`);glow.addColorStop(1,'transparent');
        context.fillStyle=glow;context.beginPath();context.arc(r.x,r.y,20,0,Math.PI*2);context.fill();
        context.strokeStyle=`hsla(${r.hue},100%,75%,.8)`;context.lineWidth=2;context.beginPath();context.moveTo(r.x,r.y);context.lineTo(r.x-r.vx*3,r.y-r.vy*3);context.stroke();
        if(r.y<=r.target||r.vy>=-1){explode(r.x,r.y,r.hue);rockets.splice(i,1);}
      }
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];if(!p)continue;p.trail.push({x:p.x,y:p.y});if(p.trail.length>5)p.trail.shift();
        p.x+=p.vx;p.y+=p.vy;p.vx*=.985;p.vy=p.vy*.985+.045;p.life++;
        const alpha=Math.max(0,1-p.life/p.max);
        const firstTrail=p.trail[0];
        if(firstTrail&&p.trail.length>1){context.beginPath();context.moveTo(firstTrail.x,firstTrail.y);for(const t of p.trail.slice(1))context.lineTo(t.x,t.y);context.strokeStyle=`hsla(${p.hue},100%,72%,${alpha*.65})`;context.lineWidth=p.size*.8;context.stroke();}
        context.beginPath();context.arc(p.x,p.y,p.size*alpha,0,Math.PI*2);context.fillStyle=`hsla(${p.hue},100%,${70+alpha*20}%,${alpha})`;context.shadowBlur=14*alpha;context.shadowColor=`hsl(${p.hue},100%,65%)`;context.fill();context.shadowBlur=0;
        if(p.life>=p.max)particles.splice(i,1);
      }
      context.globalCompositeOperation='source-over';
      raf=requestAnimationFrame(draw);
    };
    launch();launch();launch();draw();
    return ()=>{cancelAnimationFrame(raf);observer.disconnect();};
  },[burst]);
  return <canvas ref={canvas} className="welcome-fireworks-canvas" aria-hidden="true" />;
}

function FriendsShowcase({ welcome = false }: { welcome?: boolean }) {
  return (
    <section className={welcome ? "friends-cinema friends-cinema-welcome" : "friends-cinema"} aria-label="Pipo arriba; abajo, la jirafa, el gato, el koala, el elefante y el perrito">
      <div className="cinema-sky" aria-hidden="true"><i /><i /><i /><i /><span>✦</span><span>✧</span><span>✦</span></div>
      <div className="cinema-heading">
        <span className="cinema-kicker">UNA PANDILLA MUY ESPECIAL</span>
        <strong>¡La magia empieza juntos!</strong>
        <small>Pipo y sus amigos te acompañan en cada aventura</small>
      </div>
      <span className="cinema-moon" aria-hidden="true">🌙</span>
      <div className="cinema-space-decor" aria-hidden="true">
        <span className="space-star space-star-one">✦</span>
        <span className="space-star space-star-two">✧</span>
        <span className="space-star space-star-three">✦</span>
        <span className="space-star space-star-four">✧</span>
        <span className="space-rocket">🚀</span>
        <span className="space-satellite">🛰️</span>
        <span className="space-ufo" aria-hidden="true">
          <svg viewBox="0 0 180 120" role="img" aria-label="Ovni rosa y turquesa">
            <defs>
              <linearGradient id="ufoHull" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff8ff"/><stop offset=".48" stopColor="#c9f8ff"/><stop offset="1" stopColor="#8c7bff"/></linearGradient>
              <linearGradient id="ufoDome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset=".55" stopColor="#9ef3ff"/><stop offset="1" stopColor="#edb8ff"/></linearGradient>
              <linearGradient id="ufoBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff47a" stopOpacity=".72"/><stop offset="1" stopColor="#fff47a" stopOpacity="0"/></linearGradient>
              <filter id="ufoGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <path d="M56 69 L35 116 Q90 128 145 116 L124 69Z" fill="url(#ufoBeam)" opacity=".8"/>
            <ellipse cx="90" cy="76" rx="76" ry="25" fill="#7951c9" opacity=".22"/>
            <path d="M17 67 Q90 24 163 67 Q150 94 90 96 Q30 94 17 67Z" fill="url(#ufoHull)" stroke="#7952c7" strokeWidth="4"/>
            <ellipse cx="90" cy="66" rx="74" ry="23" fill="url(#ufoHull)" stroke="#fff" strokeWidth="3"/>
            <path d="M55 61 C55 30 69 14 90 14 C111 14 125 30 125 61Z" fill="url(#ufoDome)" stroke="#8b69d6" strokeWidth="4"/>
            <ellipse cx="90" cy="59" rx="34" ry="9" fill="#fff" opacity=".45"/>
            <path d="M72 44 Q90 30 108 44" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8"/>
            <g filter="url(#ufoGlow)"><circle cx="40" cy="76" r="6" fill="#ffef65"/><circle cx="65" cy="86" r="6" fill="#ff79c8"/><circle cx="90" cy="89" r="6" fill="#8affdf"/><circle cx="115" cy="86" r="6" fill="#ff79c8"/><circle cx="140" cy="76" r="6" fill="#ffef65"/></g>
            <path d="M28 52 L18 43 M151 51 L162 41" stroke="#fff" strokeWidth="3" strokeLinecap="round"/>
            <path d="M90 5 V0 M12 92 L5 97 M168 91 L175 96" stroke="#ffe76c" strokeWidth="3" strokeLinecap="round"/>
          </svg>
        </span>
        <span className="space-saturn" aria-hidden="true">
          <svg viewBox="0 0 180 140" role="img" aria-label="Saturno dorado con anillos brillantes">
            <defs>
              <linearGradient id="saturnBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff5b4"/><stop offset=".42" stopColor="#f4bd69"/><stop offset="1" stopColor="#c77bdb"/></linearGradient>
              <linearGradient id="saturnRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff7c5"/><stop offset=".35" stopColor="#f7a8d7"/><stop offset=".7" stopColor="#a8eaff"/><stop offset="1" stopColor="#fff0a0"/></linearGradient>
              <linearGradient id="saturnBack" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#b879d6"/><stop offset=".5" stopColor="#fff0aa"/><stop offset="1" stopColor="#9b82e8"/></linearGradient>
              <filter id="saturnGlow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <ellipse cx="90" cy="72" rx="82" ry="27" transform="rotate(-17 90 72)" fill="none" stroke="url(#saturnBack)" strokeWidth="13" opacity=".85"/>
            <ellipse cx="90" cy="72" rx="82" ry="27" transform="rotate(-17 90 72)" fill="none" stroke="#fff" strokeWidth="2.5" opacity=".75"/>
            <circle cx="90" cy="68" r="39" fill="url(#saturnBody)" stroke="#d28ac1" strokeWidth="3"/>
            <path d="M56 54 Q90 68 124 54 M52 69 Q90 84 128 69 M60 87 Q90 97 120 87" fill="none" stroke="#fff0c1" strokeWidth="6" strokeLinecap="round" opacity=".7"/>
            <ellipse cx="90" cy="72" rx="82" ry="27" transform="rotate(-17 90 72)" fill="none" stroke="url(#saturnRing)" strokeWidth="11" filter="url(#saturnGlow)"/>
            <ellipse cx="90" cy="72" rx="82" ry="27" transform="rotate(-17 90 72)" fill="none" stroke="#fff" strokeWidth="2" opacity=".8"/>
            <circle cx="76" cy="63" r="4" fill="#75426e"/><circle cx="103" cy="63" r="4" fill="#75426e"/>
            <path d="M78 80 Q90 91 103 80" fill="none" stroke="#9d536e" strokeWidth="4" strokeLinecap="round"/>
            <circle cx="64" cy="75" r="5" fill="#f28caa" opacity=".8"/><circle cx="116" cy="75" r="5" fill="#f28caa" opacity=".8"/>
            <path d="M25 25 l5 10 10 5-10 5-5 10-5-10-10-5 10-5z M151 18 l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#fff3a1" opacity=".9"/>
          </svg>
        </span>
      </div>
      <svg className="cinema-rainbow" viewBox="0 0 500 240" preserveAspectRatio="none" aria-hidden="true">
        <path d="M 22 230 C 100 -5 400 -5 478 230" />
        <path d="M 34 230 C 108 12 392 12 466 230" />
        <path d="M 46 230 C 116 29 384 29 454 230" />
        <path d="M 58 230 C 124 46 376 46 442 230" />
        <path d="M 70 230 C 132 63 368 63 430 230" />
        <path d="M 82 230 C 140 80 360 80 418 230" />
        <path d="M 94 230 C 148 97 352 97 406 230" />
      </svg>
      <div className="cinema-pipo-stage">
        <button type="button" className="cinema-character cinema-pipo friend-vocal-button cinema-pipo-button" aria-label="Pipo cuenta un chiste" onClick={() => { sfx('tap'); say('¡Hola, Pupi! ¡Vamos a jugar!'); }}><div className="character-art"><Pipo size={300} mood={welcome ? "watch" : "cheer"} /></div><b>Pipo</b></button>
      </div>
      <div className="cinema-cast cinema-animal-row">
        <button type="button" className="cinema-character friend-giraffe friend-vocal-button" aria-label="Jirafa: escuchar la vocal a" onClick={() => { sfx('tap'); say('a'); }}><div className="character-art"><Art id="jirafa" size={260} /></div><span className="friend-vowel-badge" aria-hidden="true" >a</span><b>Jirafa</b></button>
        <button type="button" className="cinema-character friend-cat friend-vocal-button" aria-label="Gato: escuchar la vocal e" onClick={() => { sfx('tap'); say('e'); }}><div className="character-art"><Art id="gato" size={260} /></div><span className="friend-vowel-badge" aria-hidden="true" >e</span><b>Gato</b></button>
        <button type="button" className="cinema-character friend-koala friend-vocal-button" aria-label="Koala: escuchar la vocal i" onClick={() => { sfx('tap'); say('i'); }}><div className="character-art"><Art id="koala" size={260} /></div><span className="friend-vowel-badge" aria-hidden="true" >i</span><b>Koala</b></button>
        <button type="button" className="cinema-character friend-elephant friend-vocal-button" aria-label="Elefante: escuchar la vocal o" onClick={() => { sfx('tap'); say('o'); }}><div className="character-art"><Art id="elefante" size={260} /></div><span className="friend-vowel-badge" aria-hidden="true" >o</span><b>Elefante</b></button>
        <button type="button" className="cinema-character friend-dog friend-vocal-button" aria-label="Perrito: escuchar la vocal u" onClick={() => { sfx('tap'); say('u'); }}><div className="character-art"><Art id="perro" size={260} /></div><span className="friend-vowel-badge" aria-hidden="true" >u</span><b>Perrito</b></button>
      </div>
      <div className="cinema-confetti" aria-hidden="true">✦ ✧ ♥ ✧ ✦</div>
    </section>
  );
}

function TopBar() {
  const { progress, sound, toggleSound } = useStore();
  return (
    <header className="topbar">
      <a className="brand" href="#/"><Art id="corazón" size={40} /><span><strong>Mundo Mágico</strong><small>de Meike</small></span></a>
      <button type="button" className="pill" aria-pressed={sound} onClick={toggleSound}><Speaker />{sound ? 'Sí' : 'No'}<span className="sr-only"> sonido</span></button>
      <span className="pill" data-testid="stars"><Art id="estrella" size={24} />{progress.stars}<span className="sr-only"> estrellas</span></span>
    </header>
  );
}

function Home() {
  const { progress, prizes, reset } = useStore();
  const [shelf] = useShelf();
  const spins = spinsAvailable(progress, prizes);
  const [confirm, setConfirm] = useState(false);
  const greeting = '¡Hola, Meike! Soy Pipo. ¿Qué quieres descubrir hoy?';
  return (
    <main>
      <section className="hero">
        <div>
          <h1>¡Hola, Meike!</h1>
          <p>Soy Pipo. ¿Qué quieres descubrir hoy?</p>
          <div className="row left">
            <button type="button" className="btn" onClick={() => say(greeting)}><Speaker /> Escuchar</button>
            <button type="button" className="btn primary" onClick={() => { sfx('tap'); window.location.hash = `/${GAMES[Math.floor(Math.random() * GAMES.length)]!.id}`; }}>Sorpréndeme</button>
          </div>
        </div>
      </section>
      <FriendsShowcase />
      <nav className="extras" aria-label="Premios, vídeos y podcasts">
        <a className={`extra ${spins ? 'ready' : ''}`} href="#/ruleta"><Art id="trofeo" size={48} /><span><strong>Ruleta mágica</strong><small>{spins ? `${spins} ${spins === 1 ? 'tirada' : 'tiradas'}` : `Colección: ${prizes.length}`}</small></span></a>
        {shelf.hidden
          ? <a className="extra quiet" href="#/adultos"><Art id="libro" size={48} /><span><strong>Adultos</strong></span></a>
          : <a className="extra" href="#/videos"><Art id="oreja" size={48} /><span><strong>Vídeos</strong><small>para aprender</small></span></a>}
        <a className="extra podcast-extra" href="#/podcasts"><span className="podcast-extra-icon">🎧</span><span><strong>Radio Pipo</strong><small>Podcasts infantiles</small></span></a>
        <a className="extra music-extra" href="#/musica"><span className="music-extra-icon">🎹</span><span><strong>Estudio musical</strong><small>6 juegos de música</small></span></a>
      </nav>
      <h2>Elige un juego</h2>
      <nav className="grid" aria-label="Juegos">
        {GAMES.map((g) => {
          const { best, unlocked, plays } = gameProgress(progress, g.id);
          const stars = Object.values(best).reduce((x, y) => x + y, 0);
          const total = levelsOf(g.id);
          const state = Object.keys(best).length >= total ? 'done' : plays ? 'going' : 'new';
          return (
            <a key={g.id} className={`game-card ${g.tint} ${state}`} href={`#/${g.id}`} data-testid="game-card" data-state={state}
              onClick={() => sfx('tap')}>
              {stars > 0 && <span className="badge">★ {stars}<span className="sr-only"> estrellas</span></span>}
              <span className="tile-art"><GameLogo id={g.id} title={g.title} /></span>
              <h3>{g.title}</h3>
              <p>{g.goal}</p>
              <span className="tile-levels" role="img" aria-label={`Nivel ${unlocked} de ${total} desbloqueado`}>
                {total > 3 ? <span className="wide">{Object.keys(best).length}/{total} niveles</span>
                  : Array.from({ length: total }, (_, i) => <span key={i} className={best[i + 1] ? 'won' : i < unlocked ? 'open' : 'locked'}>{i < unlocked ? i + 1 : '🔒'}</span>)}
              </span>
              <span className="status">{state === 'done' ? 'Completado' : state === 'going' ? 'Seguir' : 'Jugar'}</span>
            </a>
          );
        })}
      </nav>
      <footer>
        <div className="footer-mascot" aria-label="Pipo, el amigo peludito que abraza un corazón rojo">
          <Pipo size={230} mood="cheer" />
        </div>
        <p>Aquí puedes equivocarte, volver a intentar y celebrar cada palabra nueva.</p>
        {confirm
          ? <div className="row"><span>¿Borrar estrellas y niveles?</span><button type="button" className="btn small" onClick={() => { reset(); setConfirm(false); }}>Sí, borrar</button><button type="button" className="btn small" onClick={() => setConfirm(false)}>No</button></div>
          : <button type="button" className="link" onClick={() => setConfirm(true)}>Reiniciar progreso</button>}
        <p className="dedication">Para Meike con amor<br /><strong>Papá ❤️</strong></p>
      </footer>
    </main>
  );
}

function GameScreen({ game }: { game: Game }) {
  const { progress, finish } = useStore();
  const unlocked = gameProgress(progress, game.id).unlocked;
  const total = levelsOf(game.id);
  const label = (l: number) => (game.id === 'retro' ? `${Math.ceil(l / 3)}-${((l - 1) % 3) + 1}` : String(l));
  const [level, setLevel] = useState(unlocked);
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);

  const start = (l: number) => { setLevel(l); setResult(null); setRun((r) => r + 1); };
  const done = (stars: number) => {
    finish(game.id, level, stars);
    setResult(stars);
    sfx('win');
    say('¡Hurra! ¡Muy bien! ¡Lo has conseguido!');
    window.scrollTo(0, 0);
  };
  const { Play } = game;

  return (
    <main className="game">
      <div className="game-head">
        <a className="btn small" href="#/">← Juegos</a>
        <button type="button" className="btn small" onClick={() => start(level)}>Reiniciar</button>
      </div>
      <h1 ref={title} tabIndex={-1}>{game.title}</h1>
      <p className="goal">{game.goal}</p>
      <div className="levels" role="group" aria-label="Nivel">
        {Array.from({ length: total }, (_, i) => i + 1).map((l) => (
          <button type="button" key={l} className={`btn small ${l === level ? 'on' : ''}`} aria-pressed={l === level} disabled={l > unlocked} onClick={() => start(l)}>
            Nivel {label(l)}{l > unlocked ? ' 🔒' : ''}
          </button>
        ))}
      </div>
      {result === null ? <Play key={run} level={level} onDone={done} /> : (
        <div className="stack card finish" data-testid="finish">
          <Pipo mood="cheer" size={180} />
          <h2>¡Lo lograste!</h2>
          <div className="row" role="img" aria-label={`${result} estrellas`}>{[1, 2, 3].map((n) => <span key={n} className={n <= result ? 'earned' : 'faded'}><Art id="estrella" size={72} /></span>)}</div>
          <a className="btn" href="#/ruleta">Ir a la ruleta</a>
          <button type="button" className="btn" onClick={() => start(level)}>Jugar otra vez</button>
          {level < total && <button type="button" className="btn primary" onClick={() => start(level + 1)}>Siguiente nivel</button>}
          <a className="btn" href="#/">Elegir otro juego</a>
        </div>
      )}
    </main>
  );
}
