# Claude handoff — Mundo Mágico de Meike

## Mission

Review, stabilize, and professionally improve the existing **Mundo Mágico de Meike** Spanish-learning web app for a child. Preserve the existing product identity, Pipo mascot, pink/magical visual language, learning intent, and Cloudflare Pages hosting. The current owner-approved v2.0 scope is **18 complete, polished, genuinely interactive learning games across 60 levels**. The original 12-game specification below remains the foundation; the six-game extension is mandatory and supersedes any older 12-game-only wording.

Repository: https://github.com/psturm79/MeikeOS-Public-repository
Application directory: `mundo-magico/`
Production Cloudflare Pages project: `mundo-magico-meike`
Current production project domain: `https://mundo-magico-meike.pages.dev`

## Non-negotiable working rules

1. **Audit before changing anything.** Inspect the entire `mundo-magico/` directory, Git history, Cloudflare Pages configuration, deployment workflow, service worker, asset paths, and current production behavior.
2. Do not blindly deploy. Do not overwrite or delete the current working app before a verified replacement exists.
3. Preserve the existing Cloudflare Pages project, project name, production domain, and static-hosting model unless a documented technical reason requires a change. Do not create a new hosting project or change DNS/domain.
4. Preserve all existing app functionality and the Pipo character. Do not replace the mascot with an unrelated character.
5. Keep all artwork local and bundled (SVG/PNG/WebP). No hotlinked image URLs, emoji-only artwork, or remote image dependencies for essential game content.
6. Build and test locally/CI first. A successful Cloudflare deployment status alone is not proof that the page renders correctly.
7. Test responsive behavior at iPhone viewport sizes, including Safari/iOS. Verify the CSS and JS requests return 200 with correct MIME types; verify no console errors, blank page, missing assets, or service-worker stale-cache regressions.
8. Work on this branch first: `claude/mundo-magico-review`. Do not push directly to `main`. Submit a pull request only after tests pass. Do not publish production until the owner reviews/approves the result.
9. Do not add analytics, ads, accounts, tracking, or collect a child's personal data. Keep the app usable without login.
10. Document every architectural change and provide exact build/test/deploy commands.

## Architecture target

Modernize the frontend without changing the hosting infrastructure:

- React
- TypeScript as the primary application language
- Vite for development and production bundling
- Node.js LTS for local development, package scripts, and CI build tooling
- CSS Modules or a clear, maintainable design-token based CSS system; choose one and explain why
- Keep the output as static assets deployable to the existing Cloudflare Pages project
- No long-running Node server is required for this client-side learning app. Only introduce Cloudflare Functions/API routes if a real requirement is identified and justified.
- Keep JavaScript interoperability where useful, but avoid maintaining duplicate JS and TS implementations.
- Add strict TypeScript settings, ESLint, formatting, and reliable build scripts.
- Avoid unnecessary heavy UI libraries. Use accessible, performant components and small dependencies.
- Keep PWA/offline behavior only if it can be implemented and tested reliably; update cache versioning and asset precache list correctly.

Suggested structure (adapt after audit, avoid needless churn):

```
mundo-magico/
  index.html
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts
  src/
    app/
    components/
    games/
      alphabet/
      word-builder/
      hangman/
      memory/
      art-studio/
      quiz/
      listening/
      sentence-builder/
      story-adventure/
      verb-lab/
      vocabulary-sort/
      reading-detective/
    assets/
      illustrations/
      sounds/
    data/
    styles/
    types/
    main.tsx
  public/
    manifest.webmanifest
    icon.svg
    _headers
  tests/
```

## Existing six games — preserve and improve

1. **Abecedario mágico** — letter recognition, letter sounds, examples, progression.
2. **Palabras brillantes / Palabras mágicas** — arrange letters into words, with clear, beautiful illustrations.
3. **Ahorcado feliz** — child-friendly word guessing with hints; no harsh failure language.
4. **Parejas mágicas** — matching illustrated objects to written words. Every card must visibly show its artwork or word when revealed; matching and reset logic must be reliable.
5. **Estudio de arte** — drawing and coloring with touch-friendly controls.
6. **Reto del español / Quiz** — varied questions, instant explanations, progressive difficulty.

## Games 7–12 — original expansion

7. **Escucha y encuentra** — play a Spanish word or short phrase using browser speech synthesis; child taps the matching illustration. Include replay, slower playback, and a mute/voice fallback. Do not depend on a particular voice being installed.
8. **Construye la frase** — drag/tap word tiles into a correct sentence; support subject, verb, object, punctuation, and simple sentence patterns. Provide hints and gentle correction.
9. **La aventura de Pipo** — branching illustrated mini-stories where choices affect the next scene. Ask comprehension questions and teach vocabulary in context.
10. **Laboratorio de verbos** — interactive conjugation for common verbs (ser, estar, tener, hacer, ir, jugar, comer, vivir); choose person/tense appropriate to beginner levels; explain feedback.
11. **Clasifica y descubre** — sort illustrated vocabulary into categories (animals, food, colors, home, nature, school, actions); include timed and relaxed modes, but never punish a child for taking time.
12. **Detectives de lectura** — short age-appropriate Spanish passages, tap-to-reveal vocabulary, sequence events, choose answers, and answer who/what/where/why questions.

All 12 games must have real game loops, clear goals, feedback, replay/reset, accessible controls, and progress/stars that work consistently. Avoid superficial cards that merely open a static screen.

## Design direction

Aim for a premium, playful, child-friendly learning product:

- Keep Pipo's existing pink body and turquoise ears as the recognizable mascot.
- Bright, harmonious pastel palette with strong text contrast; use a coherent design system, not default browser styles.
- Rounded cards, expressive custom illustrations, soft depth, restrained motion, celebratory micro-interactions.
- Large touch targets (minimum 44×44 CSS px), comfortable spacing, responsive 2-column game cards on mobile where suitable.
- Clear typography, hierarchy, and consistent navigation.
- Respect `prefers-reduced-motion`; avoid flashing, excessive animation, or sound autoplay.
- Every icon/artwork used as a game clue must have an accessible text alternative.
- Ensure iPhone Safari viewport, safe-area insets, orientation, scrolling, modal behavior, and touch interactions are correct.

## Learning design

- Audience: a young beginner learning Spanish; use friendly, encouraging language.
- Spanish should be natural and consistent. Default voice/wording should be neutral Latin American Spanish.
- Progress from easy to harder tasks. Provide examples, hints, and supportive explanations.
- Do not use shame/punitive language, countdown pressure by default, or public leaderboards.
- Keep sessions short and fun. Give meaningful learning feedback, not just right/wrong.
- Store only local, non-sensitive progress (e.g. stars and unlocked levels) if needed. Provide a reset option.

## Quality gates — required before merge

- `npm ci` succeeds from a clean checkout.
- `npm run lint` succeeds.
- `npm run typecheck` succeeds.
- `npm test` succeeds.
- `npm run build` succeeds.
- Add unit tests for game logic (especially memory matching, word building, sentence validation, scoring, and progress).
- Add Playwright end-to-end smoke tests for all 18 games: open, play at least one interaction, see feedback, reset/return.
- Test mobile viewport(s), including approximately 390×844 and 430×932.
- Confirm all bundled images/assets resolve and are not zero-byte/blank.
- Confirm no uncaught browser console errors.
- Confirm Cloudflare Pages output directory and deployment settings match Vite's output (normally `dist`).
- Verify service worker update behavior if PWA is retained.
- Provide a manual iOS Safari test checklist. Do not claim real iPhone testing unless actually performed.

## Required deliverables

1. A concise audit report of the current code, architecture, bugs, risks, and deployment configuration.
2. A proposed migration plan that preserves hosting and domain.
3. The complete React + TypeScript implementation with all 18 games and 60 levels.
4. Local illustrations and any necessary sound assets, with licensing noted.
5. Tests, linting, type checks, and CI workflow.
6. Updated README with setup, development, testing, build, and deployment instructions.
7. A pull request from `claude/mundo-magico-review` to `main`, with screenshots or recordings of the real app at mobile and desktop sizes.
8. A clear list of what was actually tested and what remains unverified.


## Owner-approved v2.0 extension — games 13–18

This section is the authoritative extension to the original 12-game brief. The complete catalogue is **18 games / 60 levels**. Do not treat the original 12-game target as the final scope.

13. **Pipo: La aventura retro** — a polished side-scrolling platform adventure with 3 worlds and 9 levels. Keep Pipo recognizable and consistent with the canonical mascot. Include responsive controls, obstacles, collectibles, clear level progression, original background ambience and effects, and accessible touch controls.
14. **Tetris de palabras** — a falling-block-inspired vocabulary puzzle. Letters or word pieces descend into a playfield; the child arranges them to complete Spanish words. Include three difficulty levels, clear preview/feedback, pause/restart, keyboard and touch controls, and a relaxed mode that does not punish younger learners.
15. **Supermercado mágico 3D** — a friendly 3D-style supermarket exploration game. The child finds requested items such as milk, meat, vegetables, cheese, chocolate and ice cream, places them in a basket, interacts with the cashier, answers simple vocabulary/quantity prompts and completes checkout. Use locally bundled artwork, clear navigation, touch-friendly interaction and no real payments or personal data.
16. **La grúa de letras de Pipo** — a pink 3D-style mechanical claw machine with Pipo's face. Collect letters in the correct order to build Spanish words. Make the claw's movement and collision/selection feedback understandable and reliable on touch screens.
17. **Dardos mágicos 3D** — a dimensional/neon dart arena. Launch darts at letter choices in order to complete Spanish words. Include three difficulty levels, gentle corrective feedback, touch-friendly controls, original synthesized dart/impact sounds, and a full-viewport victory celebration.
18. **Space Invaders: Oraciones galácticas** — a child-friendly space-invaders-inspired game. Shoot/select alien ships carrying words in the correct order to build complete Spanish sentences. Include three difficulty levels, laser/impact sounds, a responsive playfield and a full-viewport victory celebration.

### Shared v2.0 quality requirements
- Preserve the canonical Pipo image and character design; do not redraw, replace or distort the mascot.
- Keep the established pink magical identity while maintaining readable contrast.
- All games need a real playable loop, understandable objective, meaningful feedback, replay/reset and working progress.
- Use local assets for essential artwork and sounds. No remote dependencies for core gameplay.
- Sound must not autoplay before a user gesture and must respect the global sound control.
- Victory effects must be rendered in a viewport-level fixed overlay, not clipped by a game card; decorative layers should not block interaction.
- Respect reduced-motion preferences and support iPhone Safari, Android and desktop layouts.
- Tests must cover all 18 games, not just the original 12. Report any browser/device checks that were not actually performed.

## Deployment safety

Do not deploy to production or alter Cloudflare production settings until the complete build and tests pass and the owner explicitly approves the PR. Keep the current production deployment available for rollback. Never state that the app is fixed merely because a deployment API reports success.

## First response expected from Claude

Start by auditing the repository and current app. Report:
- the actual current files and framework;
- why the previous memory-card artwork was not reliably visible;
- why the broken deployment rendered without styles / blank;
- the current Cloudflare Pages project configuration and asset manifest behavior;
- whether the proposed React + TypeScript + Vite migration can preserve the existing Pages project and domain.

Do not start a broad rewrite until this audit and migration plan are complete.


---

## Owner-approved scope extension — 1 January 2027

This addendum supersedes the earlier 12-game scope above. The current catalogue is being extended to **18 games**. Preserve all earlier working games and the canonical Pipo mascot.

### Game 16 — La grúa de letras de Pipo
A pink 3D-style mechanical claw machine with Pipo's face, animated colours, and letter collection to build Spanish words.

### Game 17 — Dardos mágicos 3D
A dimensional/neon dart arena. The player launches darts at letter choices in order to complete Spanish words. Include three difficulty levels, gentle corrective feedback, touch-friendly controls, original synthesized dart/impact sounds, and a full-viewport victory celebration.

### Game 18 — Space Invaders: Oraciones galácticas
A child-friendly space-invaders-inspired game. The player shoots alien ships carrying words in the correct order to build complete Spanish sentences. Include three difficulty levels, laser/impact sounds, a responsive playfield, and a full-viewport victory celebration.

### Celebration and audio requirements
- Fireworks and confetti must render in a fixed, viewport-level overlay, not be clipped by the game frame or card.
- Include layered bursts across the viewport, a large victory message, and responsive scaling.
- Use locally synthesized Web Audio effects; no remote audio dependencies and no autoplay before a user gesture.
- Respect reduced-motion settings. Sound remains subject to the app's global sound toggle.
- Validate that the overlay can extend beyond the game component bounds and does not block interaction because it is pointer-events:none.

### Safety and release gates
Continue working only on `claude/mundo-magico-review`. Do not merge, change `main`, deploy production, or bypass Semgrep Guardian. The two new games and their tests are not considered complete until lint, typecheck, unit tests, build, and Playwright E2E pass in GitHub Actions.
