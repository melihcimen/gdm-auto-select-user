#!/bin/sh
# Installs the extension for the GDM login screen (Ubuntu / Debian).
set -e
UUID=gdm-auto-select-user@melihcimen.github.io
EXT_DIR=/usr/share/gnome-shell/extensions/$UUID
CONF=/etc/gdm3/greeter.dconf-defaults

if [ "$(id -u)" -ne 0 ]; then
    echo "Run with sudo: sudo ./install.sh"
    exit 1
fi
if [ ! -f "$CONF" ]; then
    echo "$CONF not found. This script only supports Ubuntu and Debian."
    echo "See the README for other distributions."
    exit 1
fi
if grep -q '^\[org/gnome/shell\]' "$CONF" && ! grep -q "$UUID" "$CONF"; then
    echo "$CONF already has an [org/gnome/shell] section."
    echo "Add '$UUID' to enabled-extensions there by hand, then run:"
    echo "  sudo systemctl reload gdm3"
    exit 1
fi

mkdir -p "$EXT_DIR"
cp "$(dirname "$0")/$UUID/extension.js" "$(dirname "$0")/$UUID/metadata.json" "$EXT_DIR/"
chmod -R a+rX "$EXT_DIR"

if ! grep -q "$UUID" "$CONF"; then
    cp "$CONF" "$CONF.bak-gdm-auto-select-user"
    printf "\n[org/gnome/shell]\nenabled-extensions=['%s']\n" "$UUID" >> "$CONF"
fi
systemctl reload gdm3
echo "Done. The change shows the next time the login screen appears."
