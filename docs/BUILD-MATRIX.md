# Build matrix

| Profile | Architecture | Intended devices | Status |
|---|---|---|---|
| amd64-kde | amd64 | Intel/AMD 64-bit PCs and laptops | Prototype; untested |
| amd64-light | amd64 | Lower-memory Intel/AMD 64-bit PCs | Experimental; untested |
| arm64-desktop | arm64 | ARM64 UEFI computers | Planned |
| rpi4 | arm64 | Raspberry Pi 4 | Planned |
| rpi5 | arm64 | Raspberry Pi 5 | Planned |

A target is supported only after the image boots, installs, detects core hardware, provides working networking/audio/graphics and passes update/recovery tests on named reference hardware. Architecture labels alone are not compatibility guarantees.
