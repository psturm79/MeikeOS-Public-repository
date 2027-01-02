import type { Progress } from './progress.ts';
import type { Rng } from './logic.ts';

export interface Prize { id: string; kind: 'pegatina' | 'estrella' | 'insignia' | 'fondo'; name: string; art: string; hue?: number; bg?: string }

const stickers = 'gato,perro,pez,oso,delfín,elefante,jirafa,koala,tortuga,conejo,mariposa,flor,arcoíris,corazón,luna,sol,helado,barco,xilófono,yoyó,zorro,vaca,uva,queso,pan,plátano,leche,wafle,casa,árbol'
  .split(',').map((art): Prize => ({ id: `p-${art}`, kind: 'pegatina', name: `Pegatina de ${art}`, art }));
const stars = ([['rosa', 290], ['turquesa', 140], ['lavanda', 230], ['coral', 320], ['menta', 80], ['dorada', 0]] as const)
  .map(([name, hue]): Prize => ({ id: `s-${name}`, kind: 'estrella', name: `Estrella ${name}`, art: 'estrella', hue }));
const badges = ([['Exploradora', 'mapa'], ['Lectora', 'libro'], ['Artista', 'paleta'], ['Detective', 'lupa'], ['Campeona', 'trofeo'], ['Buena escucha', 'oreja']] as const)
  .map(([name, art]): Prize => ({ id: `b-${art}`, kind: 'insignia', name: `Insignia ${name}`, art }));
const backgrounds = ([
  ['fresa', 'corazón', 'linear-gradient(#ffd6ea,#fff5fb)'],
  ['lavanda', 'flor', 'linear-gradient(#eadcff,#fff3fb)'],
  ['laguna', 'isla', 'linear-gradient(#ffe0f1,#dcfaff)'],
  ['atardecer', 'sol', 'linear-gradient(#ffd0e4,#fff0cf)'],
] as const).map(([name, art, bg]): Prize => ({ id: `f-${name}`, kind: 'fondo', name: `Fondo ${name}`, art, bg }));

export const PRIZES: Prize[] = [...stickers, ...stars, ...badges, ...backgrounds];

/** One spin per level completed for the first time. Replays earn nothing extra. */
export const spinsEarned = (p: Progress) => Object.values(p.games).reduce((n, g) => n + Object.keys(g.best).length, 0);
export const spinsAvailable = (p: Progress, owned: readonly string[]) => Math.max(0, spinsEarned(p) - owned.length);

/** Every prize is new until the collection is complete. */
export function pickPrize(owned: readonly string[], rng: Rng = Math.random): Prize | null {
  const left = PRIZES.filter((x) => !owned.includes(x.id));
  return left[Math.floor(rng() * left.length)] ?? null;
}
