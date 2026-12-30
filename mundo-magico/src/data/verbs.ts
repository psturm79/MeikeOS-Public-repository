export const PERSONS = ['yo', 'tú', 'ella', 'nosotros', 'ellos'] as const;
export interface Verb { inf: string; forms: [string, string, string, string, string]; rest: string; art: string }

export const VERBS: Verb[] = [
  { inf: 'ser', forms: ['soy', 'eres', 'es', 'somos', 'son'], rest: 'de aquí', art: 'mapa' },
  { inf: 'estar', forms: ['estoy', 'estás', 'está', 'estamos', 'están'], rest: 'en casa', art: 'casa' },
  { inf: 'tener', forms: ['tengo', 'tienes', 'tiene', 'tenemos', 'tienen'], rest: 'un libro', art: 'libro' },
  { inf: 'hacer', forms: ['hago', 'haces', 'hace', 'hacemos', 'hacen'], rest: 'la cama', art: 'cama' },
  { inf: 'ir', forms: ['voy', 'vas', 'va', 'vamos', 'van'], rest: 'a la escuela', art: 'escuela' },
  { inf: 'jugar', forms: ['juego', 'juegas', 'juega', 'jugamos', 'juegan'], rest: 'en el parque', art: 'jugar' },
  { inf: 'comer', forms: ['como', 'comes', 'come', 'comemos', 'comen'], rest: 'una manzana', art: 'comer' },
  { inf: 'vivir', forms: ['vivo', 'vives', 'vive', 'vivimos', 'viven'], rest: 'en una isla', art: 'isla' },
];

/** Level 1: three verbs, yo/tú. Level 2: six verbs, adds ella. Level 3: everything. */
export const verbScope = (level: number) => ({
  verbs: VERBS.slice(0, [3, 6, 8][level - 1]),
  persons: [...PERSONS.keys()].slice(0, [2, 3, 5][level - 1]),
});
