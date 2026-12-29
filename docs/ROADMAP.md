# Roadmap

## Phase 0 — Public engineering scaffold
- [x] Debian Live Build project structure.
- [x] Hardware target matrix and compatibility caveats.
- [x] Security limitations documented.

## Phase 1 — amd64 development images
- [x] KDE and XFCE profile definitions.
- [x] CI validation and matrix builds configured.
- [x] First successful CI ISO build (KDE and XFCE artifacts generated in CI run #28).
- [ ] Boot-test UEFI and legacy BIOS in QEMU (ISO El Torito catalog check added to CI run #29; virtual boot still pending).
- [ ] Install-test on at least two Intel/AMD reference machines.
- [ ] Validate firmware, Wi-Fi, graphics, audio and installer.

## Phase 2 — Family-ready experience
- [ ] Parent administrator setup during installation.
- [ ] Standard child account by default, without sudo privileges.
- [ ] MeikeOS welcome/dashboard application.
- [ ] Visual identity, artwork, translations and accessibility review.
- [ ] Implement and test documented parental-control options.

## Phase 3 — Additional hardware
- [ ] Lightweight amd64 hardware matrix.
- [ ] Generic ARM64 UEFI reference device.
- [ ] Raspberry Pi 4 dedicated image workflow and tests.
- [ ] Raspberry Pi 5 dedicated image workflow and tests.

## Phase 4 — Public release
- [ ] License and third-party notices audit.
- [ ] Security review and vulnerability reporting process.
- [ ] Reproducible builds and signed checksums.
- [ ] Release notes, upgrade path and recovery documentation.
