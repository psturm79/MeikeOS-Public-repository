# Mundo Mágico del Español

A mobile-first Spanish learning web app for Meike (age 9).

## Current features

- Responsive home dashboard with six learning worlds.
- Interactive Spanish alphabet, including Ñ, example vocabulary and browser speech.
- Word-building game using picture clues and letter selection.
- Hangman with Spanish vocabulary, category hints and six attempts.
- Drawing studio with touch-friendly canvas, color palette, brush size, eraser and PNG export.
- Memory game matching picture/word pairs.
- Five-question Spanish spelling and grammar quiz.
- Local star counter stored in the browser.
- PWA manifest and basic offline cache.
- No account, backend, API key, analytics or advertising.

## Preview locally

Open `index.html` in a browser. For PWA/service-worker testing, serve this folder over localhost or HTTPS.

## Free hosting

Deploy this folder to Cloudflare Pages as a static site:

- Framework preset: None
- Build command: leave empty (or use `exit 0` if the dashboard requires a command)
- Build output directory: `mundo-magico` when the repository root is the project root
- No build step is required.

Connect the GitHub repository and use the development branch for previews. Keep production on the main branch until reviewed.

## Privacy and limitations

- No personal profile or server-side data collection.
- Learning stars are stored locally in the browser.
- Drawings are exported by the user as PNG files; they are not uploaded.
- Pronunciation uses the browser's built-in Speech Synthesis API when available.
- The application does not load external fonts or third-party analytics.
- The app is an educational companion, not a replacement for adult guidance.

## Development

All app files are contained in this directory. Keep unrelated repository and Debian project files unchanged.

## Cross-device and browser support

The interface uses responsive layouts for wide desktop/laptop screens, tablets and phones. It supports current standards-based browsers and does not require an app-store installation.

Automated browser smoke tests run in GitHub Actions with Playwright against Chromium, Firefox and WebKit. Each engine is checked at laptop (1440px), tablet (820px) and phone (390px) viewport sizes. The checks open the home screen and all six learning worlds and detect JavaScript errors and horizontal overflow.

The service worker uses network-first caching for same-origin application files: online devices receive current fixes, while previously downloaded files remain available offline.

To run the same checks locally:
```sh
npm install --no-save playwright
npx playwright install chromium firefox webkit
BROWSER=chromium node mundo-magico/tests/browser-smoke.cjs
BROWSER=firefox node mundo-magico/tests/browser-smoke.cjs
BROWSER=webkit node mundo-magico/tests/browser-smoke.cjs
```

## Cloudflare Pages deployment settings

Create a Cloudflare Pages project connected to this GitHub repository and select the branch intended for production after review.

- Framework preset: **None**
- Build command: leave empty
- Build output directory: **mundo-magico**
- Root directory: repository root
- No environment variables or secrets are required.

The `_headers` file supplies basic security and privacy response headers. The project is static and can be served by any static HTTPS host, not only Cloudflare Pages.
