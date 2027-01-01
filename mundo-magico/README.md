# Mundo Mágico de Meike

App para aprender español con Pipo: 13 juegos y 45 niveles (12 juegos de 3 niveles y un plataformas de 3 mundos × 3 niveles), sin cuentas, anuncios ni analítica. El progreso se guarda solo en el navegador.

## Comandos (Node 24 LTS; mínimo 22.18)
```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test          # lógica y contenido (node:test)
npm run build     # genera dist/ y dist/sw.js
npx playwright install chromium webkit
npm run test:e2e  # los 13 juegos en iPhone 390/430, escritorio y tableta
```

## Estructura
`src/games` un archivo por juego · `src/data` contenido · `src/art` ilustraciones SVG y Pipo · `src/lib` lógica pura, voz y progreso ·
`src/components` piezas comunes · `scripts` generación del service worker.

## Pipo: La aventura retro
Plataformas original. Se reúnen letras o sílabas para abrir la puerta; hay estrellas, bloques mágicos y escondidos, banderas de control y un
guardián al final de cada mundo. Controles: ◀ ▶ y «Saltar» en pantalla, o flechas/A·D y espacio; `P` pausa. No hay soporte de mando.
Las reglas están en `src/lib/platformer.ts` y los niveles en `src/data/retro.ts`.

## Imágenes
`public/assets/pipo-v1.webp` es Pipo, el de la app y los iconos. `public/assets/amigo-corazon-v1.webp` es otro personaje, que acompaña el pie
de la portada. Ambas se generaron con ChatGPT para este proyecto. Si cambian, hay que subir el número de versión del nombre.

## Pendiente
- Probar en dispositivos reales (iPhone, iPad, Android), incluida la voz y los controles táctiles.
- Revisar el contenido en español y aprobar los vídeos.

## Decisiones
- **Ilustraciones SVG dentro del paquete:** no hay peticiones de imágenes que puedan fallar o quedar en caché antigua.
- **Sonidos sintetizados (Web Audio) y voz del navegador:** sin archivos de audio. La voz depende de las instaladas en el dispositivo;
  sin sonido, "Escucha y encuentra" muestra la palabra escrita.
- **Un solo CSS con variables de diseño** en lugar de CSS Modules: la app es pequeña y los juegos comparten casi todos los componentes.
- **Navegación por `#/juego`:** no requiere reglas de servidor.
- **Cartas sin volteo 3D:** evita los problemas de `backface-visibility` en Safari.
- **Sin presión:** no hay límite de tiempo; el reloj de "Clasifica" es opcional y solo informa.

## Despliegue (solo tras aprobar la PR)
El workflow de vista previa de Cloudflare es solo manual y está desactivado en GitHub.
El proyecto Pages es de subida directa; fusionar no publica.
```sh
npm run build
npx wrangler pages deploy dist --project-name=mundo-magico-meike --branch=preview   # vista previa
npx wrangler pages deploy dist --project-name=mundo-magico-meike --branch=main      # producción
```
Rollback: panel de Cloudflare → Deployments → `16c6d669` → *Rollback to this deployment*.

## Licencia
Código, ilustraciones (incluidas las imágenes de `public/assets/`) y sonidos originales de este proyecto, bajo la licencia MIT del repositorio. React: MIT.


## Catálogo ampliado — juegos 17 y 18

- **Dardos mágicos 3D:** lanza dardos a las letras en el orden correcto para completar palabras, con diana tridimensional, controles táctiles y efectos arcade.
- **Space Invaders: Oraciones galácticas:** dispara a naves invasoras que transportan palabras y ordénalas para construir oraciones completas.
- **Celebración mágica:** fuegos artificiales y confeti a pantalla completa, por encima de los límites del marco del juego, con efectos de audio sintetizados localmente.

Ambos juegos incluyen tres niveles de dificultad. La implementación está en la rama `claude/mundo-magico-review`; su estado de calidad depende de los resultados de CI y E2E del commit actual.
