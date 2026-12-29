# MeikeOS 🐧

A Debian-based learning desktop for children, built with care for Meike and designed to be useful to families and schools.

> **Status: early prototype.** This repository contains build profiles and engineering scaffolding. It is not yet a tested, installable release. Parental controls and device compatibility must be validated before public release.

## Hardware targets

| Profile | Hardware | Status |
|---|---|---|
| `amd64-kde` | Intel/AMD 64-bit PCs and laptops | Initial prototype; untested |
| `amd64-light` | Lower-memory Intel/AMD 64-bit PCs | Experimental; untested |
| `arm64-desktop` | ARM64 UEFI computers | Planned; device-specific validation required |
| `rpi4` | Raspberry Pi 4 | Planned; dedicated image workflow required |
| `rpi5` | Raspberry Pi 5 | Planned; dedicated image workflow required |

There is no single image that supports every computer. Firmware, bootloaders, graphics, Wi-Fi and audio vary by device. A profile is not considered supported until it boots and passes hardware tests on named reference devices.

## Languages

Dutch, English and Spanish are project goals. Locale configuration does not guarantee every installer screen or application is translated.

## Design principles

- Friendly, accessible and calm desktop experience.
- Separate parent administrator and standard child account.
- Privacy-first defaults; no advertising or unnecessary tracking.
- Curated educational and creative applications.
- Reproducible builds and transparent compatibility claims.
- Clear documentation of safety limitations.

## Build the amd64 KDE prototype

On a clean Debian 12 (Bookworm) amd64 build host:

```bash
sudo apt update
sudo apt install -y live-build debootstrap squashfs-tools xorriso \
  isolinux syslinux-common grub-pc-bin grub-efi-amd64-bin
cd profiles/amd64-kde
sudo lb config
sudo lb build
```

The ISO output has not yet been built or boot-tested by this project. Build artifacts should be retained by CI/release workflows, not committed to Git.

## Project structure

- `profiles/amd64-kde`: KDE Plasma x86-64 prototype.
- `profiles/amd64-light`: lightweight XFCE x86-64 prototype.
- `profiles/arm64-desktop`: planned generic ARM64 UEFI target.
- `profiles/rpi4`, `profiles/rpi5`: planned board-specific targets.
- `docs/`: build matrix, security model and roadmap.

## Child safety

This prototype is **not a complete parental-control solution**. DNS filtering, browser SafeSearch and ordinary desktop restrictions can be bypassed and do not replace adult supervision. Do not store sensitive child data in the system. Keep administrator credentials private, apply updates and test controls on actual hardware before use.

## Contributing

Issues and pull requests are welcome. Do not submit personal information about children, credentials, private browsing data or identifying screenshots.

## License

Original project configuration and code are MIT licensed. Third-party applications retain their own licenses; consult their respective projects and Debian package metadata.
