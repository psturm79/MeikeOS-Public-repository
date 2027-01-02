# Auditoría (30-12-2026, rama `claude/mundo-magico-review`, base `fa2dab1`)

## Estado encontrado
- Sin framework: `index.html`, `app.js` (20 KB en pocas líneas), `styles.css`, `sw.js`, seis juegos.
- Cloudflare Pages `mundo-magico-meike`: **Direct Upload** (sin conexión a Git). Comando de build vacío, salida `mundo-magico`, rama `main`, sin Functions.
  Los 14 despliegues revisados son manuales (`ad_hoc`). **Fusionar en `main` no publica nada.**
- Producción actual: despliegue `16c6d669` (7 archivos). Es el punto de rollback.

## Dibujos de Parejas mágicas
`.memory-face` estaba en `display:none` y solo se mostraba con la clase `flipped` o `done`. Antes del commit `c03d508`, una carta abierta no recibía `flipped`,
así que el dibujo quedaba oculto hasta acertar. Antes de `d324343` las "imágenes" eran emojis.

## Página en blanco o sin estilos (inferido, no reproducido)
No pude abrir los despliegues antiguos desde mi entorno. Lo que sí muestran los datos:
- Mensajes "Fix HTML content type" / "Safari MIME": la subida directa por API permite declarar tipos MIME erróneos, y con `X-Content-Type-Options: nosniff`
  el navegador rechaza CSS/JS mal etiquetados.
- En `e2329ded` cambiaron los hashes de `index.html`, `_headers` y el manifest; 2,5 minutos después `16c6d669` volvió a los anteriores ("known-good site shell").

## Otros fallos
- Service worker: caché con nombre fijo (`v2`), guardaba respuestas de error y devolvía `index.html` cuando fallaba un CSS o JS.
- CI rota: buscaba funciones (`alphabetGame`…) y clases (`.world-card`) que no existen. El smoke test falla y la rama de trabajo no la disparaba.
- Estudio de arte: registraba eventos `pointer` y `touch` a la vez (sellos dobles en móvil) y añadía un listener global en cada apertura.
- Voz: se lanzaba desde temporizadores; iOS solo la garantiza tras un toque.
- Contenido: "ARCOIRIS" y "CORAZON" sin tilde; el progreso solo eran estrellas, sin niveles.

## Plan de migración (aplicado)
Vite + React + TypeScript dentro de `mundo-magico/`, salida estática `dist/`, mismo proyecto y dominio. Las estrellas antiguas (`meikeStars`) se conservan.
El nuevo `sw.js` usa la misma URL, así que sustituye al anterior y borra sus cachés.

## Actualización v2.0 (1 de enero de 2027)
- Acciones de GitHub fijadas por SHA; Semgrep sin avisos.
- Workflow de vista previa de Cloudflare: solo `workflow_dispatch` (antes se lanzaba con cada push).
- Juego 13 y colección ampliada a 46 premios (45 niveles).
- Probado en local (Chromium móvil y escritorio): 25 pruebas unitarias y 86 de navegador. WebKit y Firefox se prueban en CI.
- Sin probar en dispositivos físicos. Imágenes de Pipo y del segundo personaje integradas.
