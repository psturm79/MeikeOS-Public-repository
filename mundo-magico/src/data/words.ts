export type Category = 'animales' | 'comida' | 'colores' | 'casa' | 'naturaleza' | 'escuela' | 'acciones' | 'cosas';
export interface Word { id: string; say: string; cat: Category }

const group = (cat: Category, list: string): Word[] =>
  list.split(',').map((say) => ({ id: say.replace(/^(el|la|las) /, ''), say, cat }));

export const WORDS: Word[] = [
  ...group('animales', 'el gato,el perro,el pez,el oso,el delfín,el elefante,la jirafa,el koala,el ñandú,la tortuga,la vaca,el zorro,el conejo,la mariposa'),
  ...group('comida', 'el helado,la manzana,el queso,la uva,el wafle,el pan,la leche,el plátano'),
  ...group('colores', 'rojo,azul,verde,amarillo'),
  ...group('casa', 'la casa,la cama,la silla,la mesa,la lámpara'),
  ...group('naturaleza', 'el árbol,la flor,la isla,la luna,la nube,la rosa,el sol,la estrella,el arcoíris'),
  ...group('escuela', 'el libro,el lápiz,la mochila,la regla,la escuela'),
  ...group('acciones', 'correr,saltar,nadar,dormir,comer,leer,jugar,pintar'),
  ...group('cosas', 'el barco,el xilófono,el yoyó,el corazón'),
];

export const word = (id: string): Word => {
  const w = WORDS.find((x) => x.id === id);
  if (!w) throw new Error(`Unknown word: ${id}`);
  return w;
};

export const ALPHABET: [string, string][] = 'A árbol,B barco,C casa,D delfín,E elefante,F flor,G gato,H helado,I isla,J jirafa,K koala,L luna,M manzana,N nube,Ñ ñandú,O oso,P pez,Q queso,R rosa,S sol,T tortuga,U uva,V vaca,W wafle,X xilófono,Y yoyó,Z zorro'
  .split(',').map((x) => x.split(' ') as [string, string]);
