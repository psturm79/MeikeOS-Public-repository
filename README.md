# MeikeOS & Mundo Mágico de Meike 🌸🐧

<p align="center">
  <img src="assets/meikeos-logo.svg" alt="MeikeOS — Learn, Create, Explore" width="760">
</p>

<p align="center">
  <strong>Learn · Create · Explore</strong><br>
  An open-source family learning project combining a Debian-based desktop and a playful Spanish-learning web experience.
</p>

<p align="center">
  <a href="https://meikeos.polsia.io/">MeikeOS website</a> ·
  <a href="https://mundo-magico-meike.pages.dev/">Mundo Mágico web app</a> ·
  <a href="https://github.com/psturm79/MeikeOS-Public-repository/actions">GitHub Actions</a> ·
  <a href="https://github.com/psturm79/MeikeOS-Public-repository/issues">Issues</a> ·
  <a href="https://github.com/psturm79/MeikeOS-Public-repository/pulls">Pull requests</a>
</p>

> **Development repository.** MeikeOS desktop images and Mundo Mágico are evolving projects. Features, hardware support, and release readiness must be judged by the current CI results and the specific status notes below—not by roadmap items or screenshots alone.

## What lives in this repository?

This repository contains two related but independently deployable projects:

| Project | Purpose | Location | Current direction |
|---|---|---|---|
| **MeikeOS** | Debian-based learning desktop for children and families | Repository root, `profiles/`, `scripts/`, `assets/`, `docs/` | AMD64 KDE Plasma and lightweight XFCE builds; ARM64/Raspberry Pi targets are planned |
| **Mundo Mágico de Meike** | Responsive Spanish-learning web app with 22 games, 76 levels, music, curated media and Pipo | `mundo-magico/` | v2.0 development scope: 18 games and 60 levels |

## MeikeOS — Debian-based learning desktop

MeikeOS is an open-source Debian-based desktop project created for learning, creativity and exploration. It aims to provide approachable desktop editions for different computer capabilities.

| Detail | Current project information |
|---|---|
| Base system | Debian 13 (Trixie) |
| AMD64 editions | KDE Plasma and lightweight XFCE |
| Language choices | English, Dutch and Spanish locale/keyboard options |
| Planned hardware | Generic ARM64, Raspberry Pi 4 and Raspberry Pi 5 |
| License | MIT for original project code/configuration; third-party software retains its own licenses |
| Website | [meikeos.polsia.io](https://meikeos.polsia.io/) |

**Hardware status:** AMD64 build profiles and automated virtual-machine smoke checks are present. Passing a QEMU boot check does not establish compatibility with every physical computer. ARM64 and Raspberry Pi targets remain planned until dedicated images and device testing are available.

### Build artifacts

Use [GitHub Actions](https://github.com/psturm79/MeikeOS-Public-repository/actions) to find the latest successful workflow run and its downloadable artifacts. Workflow artifacts may require GitHub sign-in and expire according to GitHub's retention policy. Always verify an ISO against its accompanying SHA-256 checksum before use.

These are development builds unless a release is explicitly published under [GitHub Releases](https://github.com/psturm79/MeikeOS-Public-repository/releases). Back up important data and test in a disposable virtual machine or computer.

### Build locally

On a clean Debian 13 AMD64 build host, install the required tools:

```bash
sudo apt update
sudo apt install -y live-build debootstrap squashfs-tools xorriso \
  isolinux syslinux-common grub-pc-bin grub-efi-amd64-bin \
  dosfstools mtools rsync
```

Then enter the profile you want to build:

```bash
cd profiles/amd64-kde   # or profiles/amd64-light
sudo lb config
sudo lb build
```

The generated ISO is placed in the profile directory. Follow the profile-specific documentation and workflow for the authoritative build procedure.

## Mundo Mágico de Meike — Spanish learning through play

<https://mundo-magico-meike.pages.dev/>

Mundo Mágico is a child-friendly Spanish-learning web app built around the Pipo mascot, a pink magical visual identity, short activities and encouraging feedback. The app is designed for touch as well as desktop use.

### v2.0 catalogue — 18 games, 60 levels

| Games | Activity |
|---|---|
| 1–12 | Original educational catalogue: alphabet, vocabulary, spelling, memory, drawing, quiz, listening, sentence building, stories, verbs, sorting and reading |
| 13 | **Pipo: La aventura retro** — platform adventure with 3 worlds and 9 levels |
| 14 | **Tetris de palabras** — word-building puzzle inspired by falling-block games |
| 15 | **Supermercado mágico 3D** — find products, learn food vocabulary and complete a checkout |
| 16 | **La grúa de letras de Pipo** — collect letters with a pink mechanical claw to form words |
| 17 | **Dardos mágicos 3D** — hit letter targets in the correct order to complete words |
| 18 | **Space Invaders: Oraciones galácticas** — select word-carrying invaders in order to build sentences |

The current PR scope documents 60 levels in total. Game implementation and tests are still subject to the live branch and CI status; a catalogue entry is not, by itself, proof that a game is finished or validated.

### Product and accessibility principles

- Preserve the established Pipo mascot and recognizable pink/turquoise identity.
- Use natural, encouraging Latin American Spanish.
- Make the experience responsive for phones, tablets and desktop browsers.
- Provide touch-friendly controls, clear instructions, hints and supportive feedback.
- Respect `prefers-reduced-motion`; avoid autoplay and respect the global sound control.
- Keep essential artwork and sounds local to the app where practical.
- Keep child progress local and non-sensitive. Do not add advertising, behavioral tracking, public leaderboards or child accounts without an explicit, reviewed requirement.
- Do not claim physical iPhone/iPad validation unless it has actually been performed.

### Development

The web app is in `mundo-magico/`. Its current stack and scripts are defined by that directory's `package.json` and TypeScript/Vite configuration. From the app directory:

```bash
cd mundo-magico
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

Run the commands supported by the current package scripts; if a script is absent or named differently, inspect `package.json` rather than assuming. Playwright browser tests and any additional CI checks are documented in the app and workflow files.

The app is hosted as a static site on Cloudflare Pages. The existing project and domain should be preserved. A successful deployment status alone is not proof that the app renders correctly: check the page, assets, browser console and responsive layouts.

## Repository layout

- `profiles/` — MeikeOS build profiles.
- `scripts/` — build and maintenance scripts.
- `assets/` — MeikeOS branding and shared repository assets.
- `docs/` — operating-system build, security, roadmap and preview documentation.
- `mundo-magico/` — Spanish-learning web app, tests and handoff documentation.
- `.github/workflows/` — automated build, validation and security workflows.

## Child safety and limitations

Neither project should be described as a fully certified child-safe environment. MeikeOS development images are not yet a finished supervised operating system; application restrictions, screen-time controls and robust web filtering require implementation and real-device validation. Ordinary DNS filtering and browser settings can be bypassed and do not replace adult supervision.

Mundo Mágico is a learning app, not a child-monitoring or account platform. Keep personal information out of issues, logs, screenshots and test fixtures. Do not commit credentials, API tokens, private browsing data or identifying information about a child.

## Contributing and project workflow

1. Read the relevant project documentation before making changes.
2. Keep changes scoped to the project being modified.
3. Run the relevant lint, type-check, unit, build and end-to-end checks.
4. Describe exactly what was tested and what remains unverified.
5. Never commit secrets or personal data.

For the active Mundo Mágico v2.0 work, use the review branch `claude/mundo-magico-review`. Do not modify `main`, merge the pull request, change production hosting, or bypass security checks without the repository owner's explicit authorization.

- [Open issues](https://github.com/psturm79/MeikeOS-Public-repository/issues)
- [Open pull requests](https://github.com/psturm79/MeikeOS-Public-repository/pulls)
- [Actions and CI](https://github.com/psturm79/MeikeOS-Public-repository/actions)
- [Releases](https://github.com/psturm79/MeikeOS-Public-repository/releases)

## License

The repository's original project code and configuration are MIT licensed. Third-party applications, libraries, fonts, artwork and other bundled materials may have separate terms; consult their respective license notices. See [LICENSE](LICENSE).


## Nuevo estudio creativo

- **Estudio musical de Pipo:** seis instrumentos interactivos —piano, sintetizador, batería electrónica/secuenciador, guitarra, bajo y violín— generados con Web Audio.
- **Galaxia de Pintura:** ocho estudios creativos interactivos —lienzo libre, aerosol, acuarela, neón, pixel art, mandalas simétricos, plantillas para colorear y escultor de formas— con paleta amplia, control de tamaño, sellos, deshacer y exportación PNG.
