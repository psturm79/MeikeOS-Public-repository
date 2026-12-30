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
