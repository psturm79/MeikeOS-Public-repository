/** Levels of «Pipo: La aventura retro». Original designs, built from small safe segments. */
export type Segment = 'gap2' | 'gap3' | 'wall1' | 'wall2' | 'thorn' | 'enemy' | 'block' | 'secret' | 'ledge' | 'guardian';

export interface RetroLevel { word: string; letters: string[]; rows: string[]; enemies: [number, number][]; guardian: [number, number] | null; hint: string }

export const HEIGHT = 9;
const GROUND = 8;

/** Legend: # ground · B magic block · H hidden block · o star · L letter · ^ thorns · C checkpoint · F door */
function build(letters: string[], obstacles: Segment[], hint: string): RetroLevel {
  const columns: string[][] = [];
  const enemies: [number, number][] = [];
  let guardian: [number, number] | null = null;
  const add = (width: number, floor = true) => {
    const start = columns.length;
    for (let i = 0; i < width; i++) columns.push(Array.from({ length: HEIGHT }, (_, y) => (floor && y === GROUND ? '#' : '.')));
    return start;
  };
  const put = (x: number, y: number, tile: string) => { columns[x]![y] = tile; };
  const segment = (kind: Segment) => {
    const at = add(kind === 'guardian' ? 11 : 6);
    if (kind === 'gap2' || kind === 'gap3') for (let i = 0; i < (kind === 'gap2' ? 2 : 3); i++) put(at + 2 + i, GROUND, '.');
    if (kind === 'wall1' || kind === 'wall2') put(at + 3, 7, '#');
    if (kind === 'wall2') put(at + 3, 6, '#');
    if (kind === 'thorn') put(at + 3, 7, '^');
    if (kind === 'enemy') enemies.push([at + 2, at + 5]);
    if (kind === 'block') put(at + 3, 5, 'B');
    if (kind === 'secret') put(at + 2, 5, 'H');
    if (kind === 'ledge') { for (let i = 2; i < 5; i++) put(at + i, 6, '#'); put(at + 3, 5, 'o'); }
    if (kind === 'guardian') guardian = [at + 4, at + 8];
  };

  add(5);
  const total = Math.max(obstacles.length, letters.length);
  for (let i = 0; i < total; i++) {
    if (obstacles[i]) segment(obstacles[i]!);
    if (i === Math.floor(total / 2)) put(add(4) + 2, 7, 'C');
    if (letters[i]) { const at = add(5); put(at + 3, 7, 'L'); put(at + 1, 6, 'o'); }
  }
  const end = add(6);
  put(end + 3, 7, 'F');
  return { word: letters.join(''), letters, rows: Array.from({ length: HEIGHT }, (_, y) => columns.map((c) => c[y]).join('')), enemies, guardian, hint };
}

export const WORLDS = ['Prado de fresa', 'Cueva de cristal', 'Cielo de algodón'];

export const RETRO: RetroLevel[] = [
  build(['S', 'O', 'L'], ['wall1', 'block', 'gap2'], 'Camina con las flechas y salta los huecos.'),
  build(['F', 'L', 'O', 'R'], ['gap2', 'enemy', 'secret', 'wall1'], 'Salta encima de las gominolas para hacerlas reír.'),
  build(['N', 'U', 'B', 'E'], ['wall2', 'enemy', 'gap2', 'guardian'], 'Reto final: pasa junto al dragón dormilón.'),
  build(['C', 'A', 'S', 'A'], ['gap3', 'block', 'thorn', 'ledge'], 'No pises los cristales: sáltalos.'),
  build(['L', 'I', 'B', 'R', 'O'], ['thorn', 'enemy', 'gap3', 'secret', 'wall2'], 'Golpea los bloques desde abajo. Algunos están escondidos.'),
  build(['N', 'I', 'Ñ', 'O'], ['gap3', 'thorn', 'enemy', 'guardian'], 'Reto final: el guardián se calma con todas las letras.'),
  build(['LU', 'NA'], ['gap3', 'wall2', 'enemy', 'thorn'], 'Ahora junta sílabas para formar la palabra.'),
  build(['PE', 'LO', 'TA'], ['enemy', 'gap3', 'ledge', 'thorn', 'wall2', 'secret'], 'Busca estrellas en lo alto.'),
  build(['MA', 'RI', 'PO', 'SA'], ['gap3', 'enemy', 'thorn', 'wall2', 'guardian'], 'El último reto. ¡Tú puedes!'),
];
