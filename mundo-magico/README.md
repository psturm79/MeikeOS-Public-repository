# Mundo Mágico del Español

A mobile-first Spanish learning web app for a 9-year-old learner.

## Phase 1

- Responsive home dashboard and six learning worlds.
- Working navigation between sections.
- Interactive Spanish alphabet preview, including Ñ.
- Spanish pronunciation with the browser Speech Synthesis API.
- Installable PWA manifest.
- No backend, account, API key or paid dependency.

The other five worlds are represented in the navigation and will be implemented in later phases.

## Preview locally

Open `index.html` in a browser. For PWA/service-worker testing, serve this folder over localhost or HTTPS.

## Free hosting

This folder can be deployed as a static site to Cloudflare Pages. Set the build command to empty and the output directory to `mundo-magico` when deploying the repository root, or connect this folder as the project root if the deployment workflow supports it.

No build step is required.

## Privacy

The app does not collect personal information. Phase 1 does not save a child profile or progress. Speech uses the browser's built-in speech synthesis when available.