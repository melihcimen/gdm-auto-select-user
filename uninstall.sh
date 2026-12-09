#!/bin/sh
set -e
UUID=gdm-auto-select-user@melihcimen.github.io
CONF=/etc/gdm3/greeter.dconf-defaults
if [ "$(id -u)" -ne 0 ]; then
    echo "Run with sudo: sudo ./uninstall.sh"
    exit 1
fi
rm -rf /usr/share/gnome-shell/extensions/$UUID
if [ -f "$CONF" ]; then
    # Remove the line and the section header added by install.sh.
    sed -i "/enabled-extensions=\['$UUID'\]/d" "$CONF"
    # Drop the [org/gnome/shell] header if nothing is left under it.
    awk '/^\[org\/gnome\/shell\]$/ {hold=1; blank=0; next}
hold && /^[[:space:]]*$/ {blank++; next}
hold && /^\[/ {for(i=0;i<blank;i++) print ""; hold=0}
hold {print "[org/gnome/shell]"; for(i=0;i<blank;i++) print ""; hold=0}
{print}' "$CONF" > "$CONF.tmp" && mv "$CONF.tmp" "$CONF"
    systemctl reload gdm3
fi
echo "Removed."
