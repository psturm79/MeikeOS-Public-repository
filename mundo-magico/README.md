# Mundo Mágico de Meike 🌈💗

**Mundo Mágico de Meike** es una aplicación web educativa para aprender español jugando con Pipo. Combina minijuegos, aventuras, música interactiva, vídeos seleccionados por un adulto, podcasts infantiles y una ruleta de premios. Está pensada para móvil, tableta y ordenador, sin cuentas infantiles ni anuncios propios.

> **Alcance actual de la rama:** 22 juegos y 76 niveles, además de cuatro secciones complementarias principales: Ruleta mágica, Vídeos para aprender, Radio Pipo y Estudio musical. La Zona de adultos permite gestionar la selección de vídeos. La presencia de una función en el catálogo no sustituye la validación del commit actual mediante CI y pruebas E2E.

## Qué incluye

### 22 juegos · 76 niveles

| N.º | Juego | Qué se aprende o practica |
|---:|---|---|
| 1 | Abecedario mágico | Reconocimiento de letras y sonidos |
| 2 | Palabras mágicas | Ordenar letras y formar palabras |
| 3 | El ahorcado | Vocabulario y ortografía |
| 4 | Parejas mágicas | Relacionar ilustraciones y palabras |
| 5 | Estudio de arte | Creatividad, dibujo y misiones |
| 6 | Reto del español | Preguntas y explicaciones |
| 7 | Escucha y encuentra | Comprensión auditiva y vocabulario |
| 8 | Construye la frase | Orden de palabras y puntuación |
| 9 | La aventura de Pipo | Historias y comprensión |
| 10 | Laboratorio de verbos | Verbos y conjugación |
| 11 | Clasifica y descubre | Clasificación de vocabulario |
| 12 | Detectives de lectura | Lectura, secuencias y comprensión |
| 13 | Pipo: La aventura retro | Plataformas, mundos y letras |
| 14 | Tetris de palabras | Encajar letras para construir palabras |
| 15 | Supermercado mágico 3D | Alimentos, compras y vocabulario cotidiano |
| 16 | La grúa de letras de Pipo | Recoger letras con una grúa mecánica |
| 17 | Dardos mágicos 3D | Acertar letras para completar palabras |
| 18 | Space Invaders: Oraciones galácticas | Ordenar palabras para construir oraciones |
| 19 | Pipo Meteor: Carrera Extrema | Carreras por escenarios temáticos y recogida de letras |
| 20 | Pipo Phrase Scramble | Ordenar palabras para formar frases |
| 21 | El piano mágico de Pipo | Tocar notas, acordes y canciones |
| 22 | Pipo Turbo: la gran carrera | Carreras, turbo y recogida de letras |

La progresión configurada suma **76 niveles**: 12 juegos iniciales con 3 niveles cada uno, la aventura retro con 9, los juegos 14–18 con 3 cada uno, los juegos 19–20 con 5 cada uno y los juegos 21–22 con 3 cada uno.

### Secciones complementarias

#### 🎡 Ruleta mágica
- Ruleta de premios ilustrados y colección de recompensas.
- Las tiradas se obtienen al completar niveles nuevos; no hay compras.
- Fondos desbloqueados que se pueden activar.
- Efectos de giro y celebración, con vibración solo en dispositivos que la admitan.
- En iPhone Safari la web no promete vibración física: utiliza animación y sonido.

#### 📺 Vídeos para aprender
- Reproductor de YouTube integrado en la aplicación.
- Biblioteca personal de vídeos seleccionados y aprobados por un adulto.
- Los vídeos aprobados se guardan localmente en el dispositivo.
- La sección puede ocultarse desde la Zona de adultos.
- Si el reproductor incrustado no funciona, el usuario puede decidir abrir el vídeo en YouTube.

#### 🎧 Radio Pipo
- Biblioteca de cinco fuentes de cuentos, audiocuentos y contenido en español.
- Filtros temáticos para explorar historias, aventuras, emociones y cuentos.
- Detalles sobre cada fuente y enlaces a sus páginas originales.
- Los contenidos se reproducen en las webs de sus creadores; pueden tener cookies, publicidad o enlaces externos. Se recomienda supervisión adulta.

#### 🎹 Estudio musical de Pipo
Seis instrumentos interactivos creados con Web Audio:
1. Piano mágico de dos octavas.
2. Sintetizador galáctico con forma de onda y controles de sonido.
3. Batería electrónica con pads y secuenciador de 16 pasos.
4. Guitarra eléctrica con cuerdas y acordes.
5. Bajo eléctrico con patrones rítmicos.
6. Violín mágico con cuerdas y notas.

Los sonidos se generan en el navegador; no se necesita descargar pistas musicales externas. La reproducción comienza mediante interacción del usuario.

#### 🔐 Zona de adultos
- Acceso mediante una pregunta matemática.
- Añadir y quitar enlaces de YouTube aprobados.
- Definir título, tema y edad recomendada.
- Mostrar u ocultar la sección de vídeos.
- La selección se guarda localmente y no reemplaza los controles parentales del dispositivo ni la supervisión adulta.

### Experiencia de bienvenida y recompensas
- Pantalla de bienvenida con Pipo y sus amigos.
- Animación de biplano con pancarta de bienvenida y fuegos artificiales.
- Sonidos ambientales y efectos sujetos a interacción y al control de sonido.
- Progreso y estrellas guardados localmente en el navegador.
- El Pipo oficial debe conservar su identidad visual y sus recursos canónicos.

## Tecnología

- React 19
- TypeScript
- Vite
- Node.js 22.18 o superior (Node 24 LTS recomendado)
- CSS con variables de diseño compartidas
- Web Audio API para instrumentos y efectos sintetizados
- Web Speech API para voz cuando el navegador la soporte
- Playwright para pruebas end-to-end
- Cloudflare Pages para alojamiento estático

## Desarrollo local

Desde la raíz del repositorio:

```bash
cd mundo-magico
npm ci
npm run dev
```

Validaciones:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium webkit
npm run test:e2e
```

Consulta `package.json` y los workflows para los scripts y navegadores configurados en el commit actual.

## Estructura principal

- `src/App.tsx` — rutas, bienvenida, navegación y portada.
- `src/games/` — los 22 juegos.
- `src/screens/Wheel.tsx` — Ruleta mágica.
- `src/screens/Videos.tsx` — vídeos y Zona de adultos.
- `src/screens/Podcasts.tsx` — Radio Pipo.
- `src/screens/MusicStudio.tsx` — Estudio musical.
- `src/lib/` — audio, vídeos, progreso, recompensas y lógica.
- `src/art/` — Pipo e ilustraciones.
- `src/styles/app.css` — estilos de la aplicación.
- `tests/` — pruebas unitarias y E2E.
- `docs/` — auditoría, checklist iOS y capturas.

## Accesibilidad, privacidad y seguridad infantil

- Interfaz adaptable a móvil, tableta y escritorio.
- Controles táctiles y alternativas de teclado donde estén implementadas.
- Respeto a `prefers-reduced-motion` en animaciones compatibles.
- El sonido no debe iniciarse sin interacción del usuario y respeta el control global cuando se usa desde la aplicación.
- El progreso y la biblioteca de vídeos se guardan localmente en el navegador.
- No se requieren cuentas, ni se incorporan anuncios propios o analítica de comportamiento.
- Los vídeos y podcasts enlazan con servicios externos: un adulto debe revisar las fuentes y acompañar su uso.
- La app no sustituye controles parentales ni supervisión adulta.
- No se debe afirmar que se ha probado físicamente en iPhone/iPad o Android si esas pruebas no se han realizado.

## Despliegue

El destino es el proyecto Cloudflare Pages existente `mundo-magico-meike`. Los cambios de la rama de revisión no autorizan un despliegue de producción. Mantener el dominio y la infraestructura actuales; usar solo previews autorizadas.

## Estado y colaboración

Rama de trabajo: `claude/mundo-magico-review`.

Antes de dar por terminada una entrega, comprobar lint, TypeScript, tests unitarios, build, Playwright E2E y el estado de GitHub Actions del SHA exacto. Documentar fallos y pruebas pendientes. No fusionar, modificar `main`, publicar producción ni saltarse Semgrep Guardian sin autorización expresa del propietario.

- [Repositorio](https://github.com/psturm79/MeikeOS-Public-repository)
- [Pull Request #2](https://github.com/psturm79/MeikeOS-Public-repository/pull/2)
- [GitHub Actions](https://github.com/psturm79/MeikeOS-Public-repository/actions)
- [Preview](https://preview-pr-2.mundo-magico-meike.pages.dev)

## Licencia

El código y los recursos originales del proyecto se distribuyen bajo la licencia MIT del repositorio. Los servicios, podcasts, vídeos, bibliotecas y otros contenidos externos conservan sus propias condiciones y licencias.


## Nuevo estudio creativo

- **Estudio musical de Pipo:** seis instrumentos interactivos —piano, sintetizador, batería electrónica/secuenciador, guitarra, bajo y violín— generados con Web Audio.
- **Galaxia de Pintura:** ocho estudios creativos interactivos —lienzo libre, aerosol, acuarela, neón, pixel art, mandalas simétricos, plantillas para colorear y escultor de formas— con paleta amplia, control de tamaño, sellos, deshacer y exportación PNG.
