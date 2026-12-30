# MeikeOS 🐧

<p align="center">
  <img src="assets/meikeos-logo.svg" alt="MeikeOS — Learn, Create, Explore" width="900">
</p>

A Debian-based learning desktop for children, built with care for Meike and designed to be useful to families and schools.

## Repository information

| Field | Details |
|---|---|
| Project | MeikeOS |
| Repository owner | [@psturm79](https://github.com/psturm79) |
| Visibility | Public |
| License | MIT |
| Primary architecture | x86-64 (Intel / AMD) |
| Lightweight architecture | x86-64 (Intel / AMD) |
| ARM targets | ARM64, Raspberry Pi 4 and Raspberry Pi 5 |

> **Development status: early preview.** GitHub Actions is configured to build two amd64 live/install media profiles. A successful CI build proves the image was assembled; it does not certify every PC or complete parental controls. ARM64 and Raspberry Pi targets are planned and are not currently buildable release images. Review the security notes before installing.

## Desktop previews

The latest successful CI run publishes the QEMU preview screenshots below directly in this README. They are generated automatically by the build workflow; they are boot-preview captures, not proof of complete hardware compatibility.

| KDE edition | Lightweight edition |
|---|---|
| ![MeikeOS KDE QEMU boot preview](docs/previews/MeikeOS-amd64-kde-boot.png) | ![MeikeOS Light QEMU boot preview](docs/previews/MeikeOS-amd64-light-boot.png) |

## Download the latest CI images

The latest successful amd64 build is [MeikeOS CI run #35](https://github.com/psturm79/MeikeOS-Public-repository/actions/runs/52646167587), completed on 30 December 2026:

- [Download KDE artifact (ZIP, about 4.17 GB)](https://github.com/psturm79/MeikeOS-Public-repository/actions/runs/52646167587/artifacts/18199062060)
- [Download Lightweight artifact (ZIP, about 2.79 GB)](https://github.com/psturm79/MeikeOS-Public-repository/actions/runs/52646167587/artifacts/18198995641)

Open an artifact link while signed in to GitHub; GitHub downloads a ZIP containing the ISO and its SHA-256 checksum. These artifacts are set to expire on 30 March 2027. The workflow also runs QEMU BIOS and UEFI smoke checks and captures graphical boot-preview screenshots; a successful smoke check does not by itself prove that the full desktop reached a usable state. These are development builds, not stable releases. Do not install on a computer containing important data without a verified backup.

## Hardware targets

| Profile | Hardware | Status |
|---|---|---|
| `amd64-kde` | Intel/AMD 64-bit PCs and laptops | CI build configured; hardware testing pending |
| `amd64-light` | Lower-memory Intel/AMD 64-bit PCs | CI build configured; hardware testing pending |
| `arm64-desktop` | Generic ARM64 UEFI computers | Planned; device-specific validation required |
| `rpi4` | Raspberry Pi 4 | Planned; dedicated image workflow required |
| `rpi5` | Raspberry Pi 5 | Planned; dedicated image workflow required |

There is no single image that supports every computer. Firmware, bootloaders, graphics, Wi-Fi and audio vary by device. A profile is not considered supported until it boots and passes hardware tests on named reference devices.

## Editions

- **KDE:** full-featured desktop for modern PCs.
- **Light:** XFCE desktop for lower-resource PCs.

Both are based on Debian 13 Trixie amd64 and include the Debian Installer live launcher. The installer flow and resulting installed system still require VM and physical hardware testing.

## Build locally

On a clean Debian 13 (Trixie) amd64 build host:

```bash
sudo apt update
sudo apt install -y live-build debootstrap squashfs-tools xorriso \
  isolinux syslinux-common grub-pc-bin grub-efi-amd64-bin \
  dosfstools mtools rsync

cd profiles/amd64-kde   # or profiles/amd64-light
sudo lb config
sudo lb build
```

The generated ISO is placed in the profile directory. Run this in a disposable build VM with sufficient disk space.

## Languages

Dutch, English and Spanish locale and keyboard choices are configured. This does not guarantee every installer screen and application is translated.

## Project structure

- `profiles/amd64-kde`: KDE Plasma x86-64.
- `profiles/amd64-light`: lightweight XFCE x86-64.
- `profiles/arm64-desktop`: planned generic ARM64 UEFI target.
- `profiles/rpi4`: planned Raspberry Pi 4 target.
- `profiles/rpi5`: planned Raspberry Pi 5 target.
- `docs/`: build matrix, security model and roadmap.

## Child safety — read before use

This is **not yet a finished child-safe operating system**. The current images are development previews. A complete parent administrator / standard child account setup, robust application restrictions, screen-time enforcement and tested web filtering are not implemented. DNS filtering, browser SafeSearch and ordinary desktop restrictions can be bypassed and do not replace adult supervision.

Do not use the preview as a child's unsupervised daily computer. Do not store sensitive child data in the system. Keep administrator credentials private, apply updates and test controls on actual hardware before use.

## Contributing

Issues and pull requests are welcome. Do not submit personal information about children, credentials, private browsing data or identifying screenshots.

## License

Original project configuration and code are MIT licensed. Third-party applications retain their own licenses; consult their respective projects and Debian package metadata.
