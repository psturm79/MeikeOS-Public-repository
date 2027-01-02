import type { ComponentType } from 'react';
import type { GameProps } from '../components/ui.tsx';
import { Adventure } from './Adventure.tsx';
import { Alphabet } from './Alphabet.tsx';
import { Builder } from './Builder.tsx';
import { Detective } from './Detective.tsx';
import { Hangman } from './Hangman.tsx';
import { Listening } from './Listening.tsx';
import { Memory } from './Memory.tsx';
import { Piano } from './Piano.tsx';
import { Kart } from './Kart.tsx';
import { Paint } from './Paint.tsx';
import { Retro } from './Retro.tsx';
import { Quiz } from './Quiz.tsx';
import { Sentences } from './Sentences.tsx';
import { Supermarket } from './Supermarket.tsx';
import { PipoCrane } from './PipoCrane.tsx';
import { Sort } from './Sort.tsx';
import { Verbs } from './Verbs.tsx';
import { WordTetris } from './WordTetris.tsx';
import { DartLetters } from './DartLetters.tsx';
import { SpaceSentences } from './SpaceSentences.tsx';
import { MeteorRacing } from './MeteorRacing.tsx';
import { PhraseScramble } from './PhraseScramble.tsx';

export interface Game { id: string; title: string; goal: string; art: string; tint: string; Play: ComponentType<GameProps> }
const g = (id: string, title: string, goal: string, art: string, tint: string, Play: Game['Play']): Game => ({ id, title, goal, art, tint, Play });

export const GAMES: Game[] = [
  g('abecedario', 'Abecedario mágico', 'Reconoce letras y sus sonidos', 'bloques', 'pink', Alphabet),
  g('palabras', 'Palabras mágicas', 'Ordena letras y forma palabras', 'poción', 'lila', Builder),
  g('ahorcado', 'El ahorcado', 'Adivina la palabra antes de completar el dibujo', 'nube', 'blush', Hangman),
  g('parejas', 'Parejas mágicas', 'Une dibujos y palabras', 'parejas', 'lila', Memory),
  g('arte', 'Estudio de arte', 'Cumple misiones pintando', 'paleta', 'berry', Paint),
  g('reto', 'Reto del español', 'Responde y aprende el porqué', 'trofeo', 'blush', Quiz),
  g('escucha', 'Escucha y encuentra', 'Oye la palabra y toca el dibujo', 'oreja', 'lila', Listening),
  g('frases', 'Construye la frase', 'Ordena palabras y signos', 'libro', 'pink', Sentences),
  g('aventura', 'La aventura de Pipo', 'Elige el camino del cuento', 'mapa', 'blush', Adventure),
  g('verbos', 'Laboratorio de verbos', 'Mezcla personas y verbos', 'correr', 'berry', Verbs),
  g('clasifica', 'Clasifica y descubre', 'Pon cada cosa en su cesta', 'cestas', 'blush', Sort),
  g('detectives', 'Detectives de lectura', 'Lee, ordena y resuelve', 'lupa', 'lila', Detective),
  g('retro', 'Pipo: La aventura retro', 'Salta y reúne letras', 'saltar', 'pink', Retro),
  g('tetris-palabras', 'Tetris de palabras', 'Encaja letras y construye palabras', 'bloques', 'berry', WordTetris),
  g('supermercado', 'Supermercado mágico 3D', 'Haz la compra, ayuda a la cajera y paga', 'cestas', 'pink', Supermarket),
  g('grua-pipo', 'La grúa de letras de Pipo', 'Atrapa letras con el brazo mecánico y forma palabras', 'bloques', 'berry', PipoCrane),
  g('dardos-letras', 'Dardos mágicos 3D', 'Lanza dardos y acierta las letras para formar palabras', 'trofeo', 'pink', DartLetters),
  g('space-invaders-frases', 'Space Invaders: Oraciones galácticas', 'Dispara a los invasores en orden y construye oraciones', 'saltar', 'lila', SpaceSentences),
  g('pipo-meteor-racing', 'Pipo Meteor: Carrera Extrema', 'Compite por ciudades, desiertos, autopistas y pistas cósmicas', 'correr', 'berry', MeteorRacing),
  g('pipo-frase-scramble', 'Pipo Phrase Scramble', 'Ordena palabras y construye frases cada vez más brillantes', 'libro', 'pink', PhraseScramble),
  g('piano', 'El piano mágico de Pipo', 'Toca canciones y forma sus palabras', 'xilófono', 'berry', Piano),
  g('kart', 'Pipo Turbo: la gran carrera', 'Corre, usa el turbo y recoge letras', 'trofeo', 'pink', Kart),
];
