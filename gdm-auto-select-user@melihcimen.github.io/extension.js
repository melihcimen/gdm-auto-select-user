import GLib from 'gi://GLib';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {LoginDialog} from 'resource:///org/gnome/shell/gdm/loginDialog.js';

// If the login screen has exactly one user, never show the user list:
// go straight to fingerprint/password for that user.
// Safety: at most MAX_TRIES automatic selections within WINDOW_MS, so a
// failing verification can never loop; after that the normal list is shown.
const MAX_TRIES = 3;
const WINDOW_MS = 15000;
// If users have not loaded after this long, show the list normally.
const LOAD_TIMEOUT_S = 3;

export default class GdmAutoUserExtension extends Extension {
    enable() {
        const self = this;
        this._tries = [];
        this._proto = LoginDialog.prototype;
        this._origShow = this._proto._showUserList;
        const orig = this._origShow;

        this._proto._showUserList = function (...args) {
            if (self._trySkip(this))
                return undefined;
            const r = orig.apply(this, args);
            self._waitForUsers(this);
            return r;
        };

        // The dialog may already be showing the list when we get enabled.
        const dialog = Main.screenShield?._dialog;
        if (dialog instanceof LoginDialog && dialog._userSelectionBox?.visible &&
            !dialog._authPrompt?.visible) {
            if (!this._trySkip(dialog))
                this._waitForUsers(dialog);
        }
    }

    _onlyItem(dialog) {
        const list = dialog._userList;
        if (!list || dialog._disableUserList || list.numItems() !== 1)
            return null;
        return list._items.values().next().value ?? null;
    }

    _allowed() {
        const now = GLib.get_monotonic_time() / 1000;
        this._tries = this._tries.filter(t => now - t < WINDOW_MS);
        if (this._tries.length >= MAX_TRIES)
            return false;
        this._tries.push(now);
        return true;
    }

    // Select the only user without showing or fading the list.
    _trySkip(dialog) {
        const item = this._onlyItem(dialog);
        if (!item || !this._allowed())
            return false;

        this._clearWait();
        dialog._userSelectionBox.opacity = 255;
        dialog._setUserListExpanded(false);
        dialog._notListedButton?.hide();
        dialog._user = item.user;
        dialog._updateCancelButton();
        dialog._beginVerificationForItem(item);
        return true;
    }

    // Users not loaded yet: keep the list invisible until we know.
    _waitForUsers(dialog) {
        const list = dialog._userList;
        if (!list || dialog._disableUserList || list.numItems() > 1)
            return;
        this._clearWait();
        dialog._userSelectionBox.opacity = 0;
        this._waitDialog = dialog;

        const settle = () => {
            const showing = dialog._userSelectionBox.visible &&
                !dialog._authPrompt.visible;
            if (showing && list.numItems() === 1) {
                if (this._trySkip(dialog))
                    return;
            }
            if (list.numItems() !== 0 || !showing) {
                this._clearWait();
                dialog._userSelectionBox.opacity = 255;
            }
        };
        this._addedList = list;
        this._addedId = list.connect('item-added', () => {
            GLib.idle_add(GLib.PRIORITY_DEFAULT, () => {
                settle();
                return GLib.SOURCE_REMOVE;
            });
        });
        this._timeoutId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, LOAD_TIMEOUT_S, () => {
            this._timeoutId = 0;
            this._clearWait();
            dialog._userSelectionBox.opacity = 255;
            return GLib.SOURCE_REMOVE;
        });
    }

    _clearWait() {
        if (this._addedId)
            this._addedList?.disconnect(this._addedId);
        if (this._timeoutId)
            GLib.source_remove(this._timeoutId);
        this._addedId = this._timeoutId = 0;
        this._addedList = null;
        this._waitDialog = null;
    }

    disable() {
        if (this._waitDialog?._userSelectionBox)
            this._waitDialog._userSelectionBox.opacity = 255;
        this._clearWait();
        if (this._origShow)
            this._proto._showUserList = this._origShow;
        this._origShow = null;
    }
}
