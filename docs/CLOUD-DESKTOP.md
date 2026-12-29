# MeikeOS cloud desktop preview

This optional Codespaces environment provides an XFCE desktop over noVNC so contributors can preview a Linux desktop from a web browser, including on a tablet or phone.

## Start

1. Create a GitHub Codespace for the `main` branch.
2. Wait for the dev container to finish building.
3. In the integrated terminal, run:

   ```bash
   ./scripts/start-cloud-desktop.sh
   ```

4. Open the **Ports** tab, find port `6080`, and choose **Open in Browser**.
5. Keep port `6080` private. Do not change its visibility to public.

## What this is — and is not

This is a cloud-hosted XFCE preview environment themed for MeikeOS development. It is not booting the MeikeOS ISO, and it is not proof that the installer, kernel, bootloader, or hardware support works. The real ISO must be built and tested separately in a virtual machine.

Codespaces usage is subject to the monthly compute and storage quota on the account that owns the Codespace. Stop or delete the Codespace when finished to avoid unnecessary usage.
