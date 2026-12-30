# Mundo Mágico de Meike

App para aprender español con Pipo: 12 juegos, 3 niveles cada uno, sin cuentas, anuncios ni analítica. El progreso se guarda solo en el navegador.

## Comandos (Node 24 LTS; mínimo 22.18)
```sh
npm ci            # la primera vez, sin lockfile: npm install
npm run dev
npm run lint
npm run typecheck
npm test          # lógica y contenido (node:test)
npm run build     # genera dist/ y dist/sw.js
npx playwright install chromium webkit
npm run test:e2e  # los 12 juegos en iPhone 390/430, escritorio y tablet
```

## Estructura
`src/games` un archivo por juego · `src/data` contenido · `src/art` ilustraciones SVG y Pipo · `src/lib` lógica pura, voz y progreso ·
`src/components` piezas comunes · `scripts` generación del service worker.

## Decisiones
- **Ilustraciones SVG dentro del paquete:** no hay peticiones de imágenes que puedan fallar o quedar en caché antigua.
- **Sonidos sintetizados (Web Audio) y voz del navegador:** sin archivos de audio. La voz depende de las instaladas en el dispositivo;
  sin sonido, "Escucha y encuentra" muestra la palabra escrita.
- **Un solo CSS con variables de diseño** en lugar de CSS Modules: la app es pequeña y los juegos comparten casi todos los componentes.
- **Navegación por `#/juego`:** no requiere reglas de servidor.
- **Cartas sin volteo 3D:** evita los problemas de `backface-visibility` en Safari.
- **Sin presión:** no hay límite de tiempo; el reloj de "Clasifica" es opcional y solo informa.

## Despliegue (solo tras aprobar la PR)
El proyecto Pages es de subida directa; fusionar no publica.
```sh
npm run build
npx wrangler pages deploy dist --project-name=mundo-magico-meike --branch=preview   # vista previa
npx wrangler pages deploy dist --project-name=mundo-magico-meike --branch=main      # producción
```
Rollback: panel de Cloudflare → Deployments → `16c6d669` → *Rollback to this deployment*.

## Licencia
Código, ilustraciones y sonidos originales de este proyecto, bajo la licencia MIT del repositorio. React: MIT.
