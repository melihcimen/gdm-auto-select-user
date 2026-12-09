<p align="center"><img src="assets/logo.png" width="128" alt=""></p>

# GDM Auto Select User

If your computer has only one user, the GDM login screen still makes you click
your name before you can type your password or use your fingerprint. This has
been asked for since 2010
([Launchpad #637519](https://bugs.launchpad.net/bugs/637519)).

This is a GNOME Shell extension that runs on the login screen. When the user
list has exactly one user, it skips the list and starts the password and
fingerprint prompt for that user right away. With fingerprint login, you just
put your finger on the reader.

It is not auto-login: you still need your password or fingerprint.

## Install (Ubuntu / Debian)

```sh
git clone https://github.com/melihcimen/gdm-auto-select-user.git
cd gdm-auto-select-user
sudo ./install.sh
```

The script copies the extension to `/usr/share/gnome-shell/extensions/`,
turns it on for the login screen in `/etc/gdm3/greeter.dconf-defaults`, and
reloads the GDM settings. Your current session is not touched. You will see
the change the next time the login screen shows up.

Remove it with `sudo ./uninstall.sh`.

Login screen extensions cannot be installed from extensions.gnome.org, so this
is only on GitHub.

## Other distributions

Not tested. The general steps are:

1. Copy the `gdm-auto-select-user@melihcimen.github.io` folder to
   `/usr/share/gnome-shell/extensions/`.
2. Turn it on for the `gdm` user's dconf database, in the
   `org/gnome/shell` `enabled-extensions` key. Where that database lives
   depends on the distribution.

## Safety

- If the extension fails, the login screen works as normal.
- If there are two or more users, nothing changes.
- If the user list does not load within 3 seconds, the normal list is shown.
- It selects the user at most 3 times in 15 seconds. After that the normal
  list is shown, so it can never get stuck in a loop.
- If you need to reach the user list ("Not listed?"), press Cancel 3 times.

## Compatibility

Tested on GNOME Shell 50 / GDM 50 (Ubuntu). It uses internal parts of the
login dialog, so it may need changes for other GNOME versions.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).
