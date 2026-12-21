import { isMac } from "@sito/dashboard-app";

/** Cmd+F on macOS, Ctrl+F elsewhere (no Shift: that one is the global search). */
export const isFindHotkey = (event: KeyboardEvent, mac = isMac()) => {
  const primary = mac ? event.metaKey : event.ctrlKey;
  return primary && !event.shiftKey && event.key.toLowerCase() === "f";
};

/**
 * Opens the global search. The dashboard-app Navbar (modal) and the Home
 * `SearchWrapper` (inline) only listen for Cmd/Ctrl+Shift+F and expose no API
 * to open them, so we replay that combination.
 * TODO(2026-12-21): use an `openSearch` API once @sito/dashboard-app exposes one.
 */
export const openGlobalSearch = (mac = isMac()) => {
  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "f",
      shiftKey: true,
      metaKey: mac,
      ctrlKey: !mac,
      bubbles: true,
      cancelable: true,
    }),
  );
};
