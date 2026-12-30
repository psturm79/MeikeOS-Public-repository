#!/usr/bin/env bash
set -Eeuo pipefail

REPO="psturm79/MeikeOS-Public-repository"
RUN_ID="52640715585"
ARTIFACT="MeikeOS-amd64-light-amd64"
WORKDIR="${HOME}/meikeos-cloud"
ISO="${WORKDIR}/MeikeOS-amd64-light-amd64.iso"
mkdir -p "$WORKDIR"

echo "Checking GitHub CLI authentication..."
if ! command -v gh >/dev/null 2>&1; then
  echo "GitHub CLI is not installed in this Codespace."
  exit 1
fi
if ! gh auth status >/dev/null 2>&1; then
  echo "GitHub CLI is not authenticated. Run: gh auth login"
  exit 1
fi

if [ ! -s "$ISO" ]; then
  echo "Downloading the verified MeikeOS XFCE ISO artifact (about 2.8 GB)..."
  TMP="$WORKDIR/artifact"
  rm -rf "$TMP"
  mkdir -p "$TMP"
  gh run download "$RUN_ID" --repo "$REPO" --name "$ARTIFACT" --dir "$TMP"
  FOUND="$(find "$TMP" -type f -name '*.iso' -print -quit)"
  if [ -z "$FOUND" ]; then
    echo "The workflow artifact did not contain an ISO."
    exit 1
  fi
  cp "$FOUND" "$ISO"
fi

if ! pgrep -f 'qemu-system-x86_64.*meikeos-cloud/MeikeOS-amd64-light-amd64.iso' >/dev/null 2>&1; then
  echo "Launching MeikeOS XFCE Live in QEMU..."
  qemu-system-x86_64 \
    -machine accel=tcg -m 4096 -smp 2 \
    -cdrom "$ISO" -boot d \
    -display none -serial none -monitor none \
    -vnc 127.0.0.1:0 -no-reboot \
    -daemonize -pidfile "$WORKDIR/qemu.pid"
fi

if ! pgrep -f 'websockify.*6080' >/dev/null 2>&1; then
  echo "Starting noVNC web gateway..."
  websockify --web=/usr/share/novnc 6080 127.0.0.1:5900 >"$WORKDIR/novnc.log" 2>&1 &
fi

echo
echo "MeikeOS Live is launching."
echo "Open the forwarded Codespaces port 6080 in your browser."
echo "Port 6080 should remain PRIVATE. Stop the Codespace when finished."
