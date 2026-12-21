# Changelog

## 0.7.1 - 2026-12-21

### Fixes

- Background failures (device registration, notification socket, feature flags and user configs loading) are now logged instead of swallowed; the fallback behaviour is unchanged (`f05fd82f`)

### Chores

- The env example is now `.env.example` and lists `VITE_AUTH_URL`, `VITE_SERVER_PROBE_INTERVAL` and `VITE_SERVER_STATUS_PATH`; CI uses `actions/upload-artifact@v7`; oxlint rejects TODO/FIXME comments (`e859159f`, `d9e55962`)
- Code-health plan updated: steps 1, 2 and 5 done (`764b7734`)

## 0.7.0 - 2026-12-21

### Features

- Closing a form dialog with unsaved changes (click outside, Escape or Cancel) asks before discarding them; a clean form closes at once (`a817c06f`)
- Home cards keep their in-card filters (month navigator, period chips, by-group switch) after a reload; editing the card config resets them (`3bc79ece`)

### Fixes

- The "products without price" warning no longer shows while adding a product; it shows after trying to save (`cdcf5fa5`)
