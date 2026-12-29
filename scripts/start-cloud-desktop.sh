#!/usr/bin/env bash
set -euo pipefail

DISPLAY_NUMBER="${DISPLAY_NUMBER:-:0}"
export DISPLAY="$DISPLAY_NUMBER"

if pgrep -x Xvfb >/dev/null; then
  echo "Xvfb is already running."
else
  Xvfb "$DISPLAY_NUMBER" -screen 0 1440x900x24 -ac +extension GLX +render -noreset >/tmp/meikeos-xvfb.log 2>&1 &
  sleep 2
fi

if pgrep -f "xfce4-session" >/dev/null; then
  echo "XFCE session is already running."
else
  dbus-launch --exit-with-session startxfce4 >/tmp/meikeos-xfce.log 2>&1 &
  sleep 4
fi

if pgrep -f "x11vnc.*5900" >/dev/null; then
  echo "VNC server is already running."
else
  x11vnc -display "$DISPLAY_NUMBER" -forever -shared -nopw -localhost -rfbport 5900 >/tmp/meikeos-vnc.log 2>&1 &
fi

if pgrep -f "websockify.*6080" >/dev/null; then
  echo "noVNC web server is already running."
else
  websockify --web=/usr/share/novnc 6080 localhost:5900 >/tmp/meikeos-novnc.log 2>&1 &
fi

echo
echo "MeikeOS cloud desktop is starting."
echo "Open the forwarded port 6080 in the Codespaces PORTS tab, then choose Open in Browser."
echo "Keep port 6080 PRIVATE. Stop the Codespace when you finish."
