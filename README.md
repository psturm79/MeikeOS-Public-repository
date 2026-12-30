# MeikeOS 🐧

<p align="center">
  <img src="assets/meikeos-logo.svg" alt="MeikeOS — Learn, Create, Explore" width="900">
</p>

<p align="center">
  <strong>Learn. Create. Explore.</strong><br>
  A Debian-based learning desktop designed to help children explore technology safely and creatively.
</p>

<p align="center">
  <a href="https://meikeos.polsia.io/">Official MeikeOS website</a> ·
  <a href="https://github.com/psturm79/MeikeOS-Public-repository/actions">Builds & downloads</a> ·
  <a href="https://github.com/psturm79/MeikeOS-Public-repository/issues">Report an issue</a>
</p>

## Project overview

MeikeOS is an open-source Debian-based learning desktop project built with care for Meike and intended to be useful to families and schools.

| Field | Details |
|---|---|
| Project | MeikeOS |
| Website | [meikeos.polsia.io](https://meikeos.polsia.io/) |
| Repository | [psturm79/MeikeOS-Public-repository](https://github.com/psturm79/MeikeOS-Public-repository) |
| Visibility | Public |
| License | MIT |
| Base system | Debian 13 Trixie |
| Current architecture | AMD64 (Intel / AMD x86-64) |
| Desktop editions | KDE Plasma and XFCE |
| Languages / locale choices | English, Dutch and Spanish |
| Planned targets | Generic ARM64, Raspberry Pi 4 and Raspberry Pi 5 |

> **Development status: early preview.** Both AMD64 profiles build in GitHub Actions and pass the configured QEMU BIOS and UEFI launch smoke checks. These checks do not certify compatibility with every physical computer or prove that all desktop features work correctly. ARM64 and Raspberry Pi targets are planned, not released.

## Desktop previews

The CI workflow is being updated to boot the Debian Live environment into the graphical session before taking these screenshots. The previous captures showed the boot menu, not the desktop, and are not presented as desktop screenshots. New images will appear here only after the workflow verifies desktop UI text with OCR.

| MeikeOS KDE | MeikeOS Light (XFCE) |
|---|---|
| ![MeikeOS KDE QEMU boot preview](docs/previews/MeikeOS-amd64-kde-desktop.png) | ![MeikeOS Light QEMU boot preview](docs/previews/MeikeOS-amd64-light-desktop.png) |

## Download the latest AMD64 builds

Latest successful ISO build: [MeikeOS CI run #41](https://github.com/psturm79/MeikeOS-Public-repository/actions/runs/52652027771), completed on 30 December 2026. A new CI run is testing the corrected desktop-capture process.

- **KDE:** [Download build artifact ZIP — approximately 4.17 GB](https://github.com/psturm79/MeikeOS-Public-repository/actions/runs/52652027771/artifacts/18200504763)
- **Light (XFCE):** [Download build artifact ZIP — approximately 2.79 GB](https://github.com/psturm79/MeikeOS-Public-repository/actions/runs/52652027771/artifacts/18201131131)

Each ZIP contains the ISO image and its SHA-256 checksum. GitHub may require you to sign in to download workflow artifacts. These artifacts are scheduled to expire on 30 March 2027.

Separate QEMU preview-image artifacts are also published by the workflow:
- [KDE desktop preview PNG](https://github.com/psturm79/MeikeOS-Public-repository/actions/runs/52652027771/artifacts/18200453304)
- [Light desktop preview PNG](https://github.com/psturm79/MeikeOS-Public-repository/actions/runs/52652027771/artifacts/18201195890)

After extracting an ISO ZIP, verify the image using the supplied checksum file, for example:

```bash
sha256sum -c MeikeOS-amd64-kde-amd64.iso.sha256
```

These are development builds, not stable releases. Back up important data before testing and use a disposable computer or virtual machine where possible.

## Editions

- **MeikeOS KDE:** KDE Plasma desktop for modern AMD64 PCs and laptops.
- **MeikeOS Light:** lightweight XFCE desktop intended for lower-resource AMD64 computers.

Both profiles are based on Debian 13 Trixie amd64 and include the Debian Installer live launcher. The installer flow and resulting installed system still require further virtual-machine and physical-hardware testing.

## Hardware targets

| Profile | Hardware | Status |
|---|---|---|
| `amd64-kde` | Intel / AMD 64-bit PCs and laptops | CI build configured; physical hardware testing pending |
| `amd64-light` | Lower-resource Intel / AMD 64-bit PCs | CI build configured; physical hardware testing pending |
| `arm64-desktop` | Generic ARM64 UEFI computers | Planned; device-specific validation required |
| `rpi4` | Raspberry Pi 4 | Planned; dedicated image workflow required |
| `rpi5` | Raspberry Pi 5 | Planned; dedicated image workflow required |

There is no single image that supports every computer. Firmware, bootloaders, graphics, Wi-Fi and audio vary by device. A profile is not considered hardware-supported until it boots and passes tests on named reference devices.

## Build and CI

GitHub Actions validates the profile configuration, builds the two AMD64 live images, checks ISO boot metadata, runs QEMU BIOS and UEFI launch smoke tests, captures graphical boot previews and uploads the resulting artifacts.

- [Latest successful CI run #41](https://github.com/psturm79/MeikeOS-Public-repository/actions/runs/52652027771)
- [All GitHub Actions runs](https://github.com/psturm79/MeikeOS-Public-repository/actions)

To build locally on a clean Debian 13 (Trixie) AMD64 build host:

```bash
sudo apt update
sudo apt install -y live-build debootstrap squashfs-tools xorriso \
  isolinux syslinux-common grub-pc-bin grub-efi-amd64-bin \
  dosfstools mtools rsync

cd profiles/amd64-kde   # or profiles/amd64-light
sudo lb config
sudo lb build
```

The generated ISO is placed in the profile directory. Use a disposable build VM with sufficient disk space.

## Languages

Dutch, English and Spanish locale and keyboard choices are configured. This does not guarantee that every installer screen and application is translated.

## Project structure

- `profiles/amd64-kde`: KDE Plasma AMD64 profile.
- `profiles/amd64-light`: lightweight XFCE AMD64 profile.
- `profiles/arm64-desktop`: planned generic ARM64 UEFI target.
- `profiles/rpi4`: planned Raspberry Pi 4 target.
- `profiles/rpi5`: planned Raspberry Pi 5 target.
- `assets/`: project logo and icon.
- `docs/`: build matrix, security model, roadmap and generated desktop previews.

## Child safety — read before use

MeikeOS is **not yet a finished child-safe operating system**. The current images are development previews. A complete parent administrator / standard child account setup, robust application restrictions, screen-time enforcement and tested web filtering are not implemented. DNS filtering, browser SafeSearch and ordinary desktop restrictions can be bypassed and do not replace adult supervision.

Do not use the preview as a child's unsupervised daily computer. Do not store sensitive child data in the system. Keep administrator credentials private, apply updates and test controls on actual hardware before use.

## Documentation and community

- [Official website](https://meikeos.polsia.io/)
- [Project roadmap](docs/ROADMAP.md)
- [Security notes](docs/SECURITY.md)
- [Build matrix](docs/BUILD-MATRIX.md)
- [GitHub issues](https://github.com/psturm79/MeikeOS-Public-repository/issues)
- [Contributing](https://github.com/psturm79/MeikeOS-Public-repository)

Issues and pull requests are welcome. Do not submit personal information about children, credentials, private browsing data or identifying screenshots.

## License

Original project configuration and code are MIT licensed. Third-party applications retain their own licenses; consult their respective projects and Debian package metadata.
