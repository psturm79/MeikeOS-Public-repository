/** Songs for «Pipo Piano». Traditional or public-domain melodies, plus one written for this app. */
export const KEYS = [
  ['do', 261.63], ['re', 293.66], ['mi', 329.63], ['fa', 349.23], ['sol', 392], ['la', 440], ['si', 493.88], ['do2', 523.25], ['re2', 587.33],
] as const;
export type Note = (typeof KEYS)[number][0];
export interface Song { title: string; emoji: string; words: [string, Note[]][] }

/** Each word is written with its syllables separated by "-", one note per syllable. */
const song = (title: string, emoji: string, text: string, notes: string): Song => {
  const all = notes.split(' ') as Note[];
  let at = 0;
  return { title, emoji, words: text.split(' ').map((w) => [w, all.slice(at, (at += w.split('-').length))]) };
};

export const SONGS: Song[][] = [
  [
    song('La cucaracha', '🪳', 'La cu-ca-ra-cha la cu-ca-ra-cha ya no pue-de ca-mi-nar', 'do do do fa la do do do fa la fa fa mi mi re re do'),
    song('Mi burrito alegre', '🫏', 'Mi bu-rri-to tro-ta ya con su som-bre-ri-to va', 'sol mi sol mi do re mi fa re fa re mi re do'),
  ],
  [
    song('Estrellita', '⭐', 'Es-tre-lli-ta bri-lla ya lin-da lu-ce de cris-tal', 'do do sol sol la la sol fa fa mi mi re re do'),
    song('Cumpleaños feliz', '🎂', 'Cum-ple-a-ños fe-liz te de-se-o fe-liz', 'sol sol la sol do2 si sol sol la sol re2 do2'),
  ],
  [
    song('Himno a la alegría', '🎼', 'La a-le-grí-a de can-tar nos ha-ce muy fe-li-ces', 'mi mi fa sol sol fa mi re do do re mi mi re re'),
  ],
];
