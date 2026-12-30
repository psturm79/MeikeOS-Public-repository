FROM mcr.microsoft.com/devcontainers/base:debian

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get install -y --no-install-recommends \
    qemu-system-x86 qemu-utils unzip ca-certificates \
    novnc websockify x11vnc xvfb xfce4-terminal \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /workspaces
