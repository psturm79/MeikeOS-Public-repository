# MeikeOS cloud desktop preview

This optional Codespaces environment provides an XFCE desktop over noVNC so contributors can preview a Linux desktop from a web browser, including on a tablet or phone.

## Start

1. Open the repository in Safari: https://github.com/psturm79/MeikeOS-Public-repository
2. Select **Code** → **Codespaces** → **Create codespace on main**.
3. Wait for the dev container to finish building.
4. In the integrated terminal, run:

   ```bash
   bash scripts/start-cloud-desktop.sh
   ```

5. Open the **Ports** tab, find port `6080`, and choose **Open in Browser**.
6. Keep port `6080` private. Do not change its visibility to public.

## What this is — and is not

This is a cloud-hosted XFCE preview environment for MeikeOS development. It is not booting the MeikeOS ISO, and it is not proof that the installer, kernel, bootloader, or hardware support works. The real ISO must be built and tested separately in a virtual machine.

Codespaces usage is subject to the monthly compute and storage quota on the account that owns the Codespace. Stop or delete the Codespace when finished to avoid unnecessary usage.
