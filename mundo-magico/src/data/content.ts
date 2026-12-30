export interface Sentence { art: string; tiles: string[] }
const sent = (art: string, text: string): Sentence => ({ art, tiles: text.split(' ') });
export const SENTENCES: Sentence[][] = [
  [sent('gato', 'El gato duerme .'), sent('sol', 'El sol brilla .'), sent('pez', 'El pez nada .'), sent('perro', 'El perro corre .'), sent('flor', 'La flor crece .'), sent('conejo', 'El conejo salta .')],
  [sent('comer', 'Yo como una manzana .'), sent('leer', 'Ana lee un libro .'), sent('leche', 'El gato toma leche .'), sent('casa', 'Mi casa es rosa .'), sent('jugar', 'Los niños juegan juntos .'), sent('luna', 'La luna es blanca .')],
  [sent('perro', '¿ Dónde está el perro ?'), sent('mariposa', '¡ Qué bonita es la mariposa !'), sent('escuela', 'Hoy voy a la escuela .'), sent('estrella', 'Por la noche veo estrellas .'), sent('helado', '¿ Quieres un helado de uva ?'), sent('mochila', 'Mi lápiz está en la mochila .')],
];

export interface Question { q: string; options: string[]; why: string }
/** The first option is always the right one; the game shuffles them. */
const q = (text: string, options: string, why: string): Question => ({ q: text, options: options.split('|'), why });
export const QUIZ: Question[][] = [
  [
    q('¿Qué palabra empieza con M?', 'mesa|sol|uva', 'Mesa empieza con la letra M.'),
    q('¿Cuál es un color?', 'rosa|correr|perro', 'Rosa es un color (y también una flor).'),
    q('¿Cuál es un animal?', 'gato|feliz|azul', 'El gato es un animal.'),
    q('¿Cuál lleva la letra Ñ?', 'niña|nube|luna', 'Niña tiene una Ñ, con su rayita.'),
    q('¿Qué palabra rima con luna?', 'cuna|mesa|flor', 'Luna y cuna terminan igual: -una.'),
    q('¿Cuál se come?', 'pan|silla|libro', 'El pan es comida.'),
    q('¿Qué usas para escribir?', 'el lápiz|la leche|la cama', 'Con el lápiz escribimos y dibujamos.'),
    q('¿Cuántas vocales tiene el español?', 'cinco|tres|diez', 'Son A, E, I, O, U.'),
  ],
  [
    q('Completa: ___ gata es pequeña.', 'La|El|Los', 'Gata es femenino y singular: la gata.'),
    q('¿Cuál es el plural de «flor»?', 'flores|flors|flor', 'Si termina en consonante, agregamos -es.'),
    q('Completa: Yo ___ nueve lápices.', 'tengo|tienes|tiene', 'Con «yo» decimos «tengo».'),
    q('¿Qué es lo contrario de «grande»?', 'pequeño|alto|rojo', 'Grande y pequeño son opuestos.'),
    q('¿Cuál está bien escrita?', 'La casa es grande.|la Casa Es grande|la casa es grande', 'Empieza con mayúscula y termina con punto.'),
    q('Completa: Los perros ___ en el parque.', 'corren|corre|corro', '«Los perros» son varios: corren.'),
    q('¿Qué día va después del lunes?', 'martes|domingo|jueves', 'Lunes, martes, miércoles…'),
    q('¿Cuántas sílabas tiene «mariposa»?', 'cuatro|dos|seis', 'Ma-ri-po-sa: cuatro palmadas.'),
  ],
  [
    q('¿Qué palabra lleva tilde?', 'árbol|casa|gato', 'Se escribe árbol, con tilde en la primera A.'),
    q('Completa: Nosotros ___ a la escuela.', 'vamos|van|voy', 'Con «nosotros» decimos «vamos».'),
    q('¿Cuál es un verbo?', 'saltar|bonito|mesa', 'Un verbo dice una acción.'),
    q('¿Cuál es un adjetivo?', 'suave|dormir|zapato', 'Un adjetivo dice cómo es algo.'),
    q('¿Cómo empieza una pregunta en español?', '¿|¡|.', 'Las preguntas van entre ¿ y ?.'),
    q('Completa: Ayer es pasado; mañana es ___.', 'futuro|presente|antes', 'Mañana todavía no ha llegado.'),
    q('¿Qué palabra significa casi lo mismo que «feliz»?', 'contento|triste|cansado', 'Feliz y contento son sinónimos.'),
    q('Completa: La niña ___ contenta hoy.', 'está|es|son', 'Para cómo te sientes hoy usamos «estar».'),
  ],
];

export const HANGMAN: [string, string, string][][] = [
  [['SOL', 'sol', 'Da luz y calor'], ['GATO', 'gato', 'Dice «miau»'], ['LUNA', 'luna', 'Se ve de noche'], ['CASA', 'casa', 'Allí vives'], ['FLOR', 'flor', 'Huele muy rico'], ['PAN', 'pan', 'Se hornea']],
  [['ESTRELLA', 'estrella', 'Brilla en el cielo'], ['MANZANA', 'manzana', 'Fruta roja o verde'], ['ESCUELA', 'escuela', 'Lugar donde aprendes'], ['CONEJO', 'conejo', 'Salta y tiene orejas largas'], ['MOCHILA', 'mochila', 'Lleva tus libros'], ['TORTUGA', 'tortuga', 'Camina despacio']],
  [['ARCOÍRIS', 'arcoíris', 'Colores después de la lluvia'], ['CORAZÓN', 'corazón', 'Símbolo del amor'], ['MARIPOSA', 'mariposa', 'Insecto con alas bonitas'], ['ELEFANTE', 'elefante', 'Tiene una trompa larga'], ['XILÓFONO', 'xilófono', 'Instrumento de colores'], ['ÑANDÚ', 'ñandú', 'Ave grande que corre']],
];

export interface Scene { art: string[]; text: string; vocab: [string, string][]; ask?: Question; choices: [string, number][] }
export interface Story { title: string; sky: string; scenes: Scene[] }
export const STORIES: Story[] = [
  { title: 'El bosque de la estrella', sky: 'night', scenes: [
    { art: ['estrella', 'árbol'], text: 'Una estrella pequeña cayó en el bosque. Pipo quiere ayudarla a volver al cielo.', vocab: [['bosque', 'un lugar con muchos árboles'], ['cielo', 'donde están las nubes y las estrellas']], choices: [['Ir por el río', 1], ['Subir la montaña', 2]] },
    { art: ['pez', 'estrella'], text: 'En el río, un pez naranja les muestra un barco de hojas.', vocab: [['río', 'agua que corre'], ['hojas', 'las partes verdes de un árbol']], ask: q('¿Quién les ayuda?', 'un pez|un gato|una vaca', 'El pez les muestra el barco.'), choices: [['Subir al barco', 3]] },
    { art: ['oso', 'estrella'], text: 'En la montaña, un oso amable les presta una escalera muy larga.', vocab: [['montaña', 'un lugar muy alto'], ['escalera', 'sirve para subir']], ask: q('¿Qué les presta el oso?', 'una escalera|un libro|un pan', 'El oso presta una escalera.'), choices: [['Usar la escalera', 3]] },
    { art: ['luna', 'estrella'], text: 'La luna sonríe: la estrella ya está en casa. ¡Gracias, Pipo!', vocab: [['sonríe', 'pone cara feliz']], ask: q('¿Dónde está la estrella al final?', 'en el cielo, con la luna|en el río|en la mochila', 'La estrella volvió a casa, al cielo.'), choices: [] },
  ] },
  { title: 'La merienda compartida', sky: 'day', scenes: [
    { art: ['manzana', 'pan'], text: 'Es la hora de la merienda. Pipo tiene pan y una manzana. ¿A quién invita?', vocab: [['merienda', 'comida pequeña de la tarde'], ['invita', 'ofrece compartir']], choices: [['Al conejo', 1], ['Al perro', 2]] },
    { art: ['conejo', 'manzana'], text: 'El conejo está feliz. Lava la manzana y la corta en dos.', vocab: [['lava', 'limpia con agua'], ['corta', 'parte en trozos']], ask: q('¿Qué hace primero el conejo?', 'lava la manzana|duerme|canta', 'Primero la lava, después la corta.'), choices: [['Buscar un lugar', 3]] },
    { art: ['perro', 'pan'], text: 'El perro trae leche. Ahora hay pan y leche para todos.', vocab: [['trae', 'llega con algo'], ['todos', 'cada uno de ellos']], ask: q('¿Qué trae el perro?', 'leche|queso|uva', 'El perro trae leche.'), choices: [['Buscar un lugar', 3]] },
    { art: ['árbol', 'corazón'], text: 'Comen juntos bajo un árbol. Compartir hace la merienda más rica.', vocab: [['juntos', 'unos con otros'], ['bajo', 'debajo de']], ask: q('¿Por qué es más rica la merienda?', 'porque comparten|porque llueve|porque corren', 'Compartir es lo que la hace especial.'), choices: [] },
  ] },
  { title: 'El misterio de la biblioteca', sky: 'room', scenes: [
    { art: ['libro', 'lupa'], text: 'En la biblioteca, un libro morado desapareció. Pipo encuentra dos pistas.', vocab: [['biblioteca', 'lugar con muchos libros'], ['desapareció', 'ya no se ve'], ['pista', 'señal para resolver algo']], choices: [['Seguir las huellas', 1], ['Escuchar el ruido', 2]] },
    { art: ['gato', 'mochila'], text: 'Las huellas pequeñas llegan hasta una mochila. ¡El gato está dentro, medio dormido!', vocab: [['huellas', 'marcas de los pies'], ['dentro', 'en el interior']], ask: q('¿Dónde está el gato?', 'en la mochila|en la cama|en el árbol', 'El gato está dentro de la mochila.'), choices: [['Mirar debajo del gato', 3]] },
    { art: ['ñandú', 'silla'], text: 'El ruido viene de una silla. Un ñandú curioso lee con mucha atención.', vocab: [['ruido', 'algo que se oye'], ['curioso', 'quiere saber más']], ask: q('¿Qué hace el ñandú?', 'lee|nada|pinta', 'El ñandú está leyendo.'), choices: [['Pedirle el libro', 3]] },
    { art: ['libro', 'corazón'], text: 'Era el libro morado. Ahora todos lo leen en voz alta, por turnos.', vocab: [['turnos', 'primero uno y después otro']], ask: q('¿Cómo leen el libro?', 'por turnos|corriendo|sin mirar', 'Leen por turnos, en voz alta.'), choices: [] },
  ] },
];

export interface Reading { title: string; art: string; text: string; glossary: Record<string, string>; events: string[]; questions: Question[] }
export const READINGS: Reading[] = [
  { title: 'El paseo de Lola', art: 'perro', text: 'Lola es una perrita. Primero come su comida. Después camina al parque. Al final duerme en su cama.',
    glossary: { perrita: 'una perra pequeña', camina: 'va a pie', parque: 'lugar para jugar al aire libre' },
    events: ['Lola come', 'Lola va al parque', 'Lola duerme'],
    questions: [q('¿Quién es Lola?', 'una perrita|una niña|una gata', 'Lola es una perrita.'), q('¿Dónde duerme?', 'en su cama|en el parque|en la escuela', 'Duerme en su cama.')] },
  { title: 'El jardín de Tomás', art: 'flor', text: 'El sábado, Tomás planta una semilla en el jardín. Luego la riega cada mañana. Muchos días después nace una flor amarilla, y Tomás salta de alegría.',
    glossary: { planta: 'pone en la tierra', semilla: 'de ella nace una planta', riega: 'le echa agua', alegría: 'mucha felicidad' },
    events: ['Tomás planta la semilla', 'Tomás riega cada mañana', 'Nace una flor'],
    questions: [q('¿Cuándo planta la semilla?', 'el sábado|el lunes|de noche', 'La planta el sábado.'), q('¿De qué color es la flor?', 'amarilla|azul|roja', 'Es una flor amarilla.'), q('¿Por qué salta Tomás?', 'porque nació la flor|porque tiene frío|porque perdió algo', 'Está feliz porque nació su flor.')] },
  { title: 'La carta en la botella', art: 'barco', text: 'Nina pasea en barco con su abuelo. Ve una botella que flota cerca de una isla. Dentro hay una carta con un mapa. Nina lee la carta y escribe una respuesta para su nueva amiga.',
    glossary: { abuelo: 'el papá de tu mamá o papá', flota: 'no se hunde', carta: 'un mensaje escrito', respuesta: 'lo que contestas' },
    events: ['Nina ve una botella', 'Encuentra la carta', 'Escribe una respuesta'],
    questions: [q('¿Con quién pasea Nina?', 'con su abuelo|con su gato|sola', 'Pasea con su abuelo.'), q('¿Qué hay dentro de la botella?', 'una carta con un mapa|un pez|un helado', 'Hay una carta con un mapa.'), q('¿Para qué escribe Nina?', 'para contestar a su amiga|para hacer la tarea|para vender el barco', 'Quiere responder a su nueva amiga.')] },
];
