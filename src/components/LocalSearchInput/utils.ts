import { isMac } from "@sito/dashboard-app";

/** Hotkey hint shown in the field: the platform's Find shortcut. */
export const getFindHotkeyLabel = (mac = isMac()) => (mac ? "⌘F" : "Ctrl+F");
