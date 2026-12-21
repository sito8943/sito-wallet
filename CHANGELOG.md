# Changelog

## 0.7.2 - 2026-12-21

### Refactors

- Dashboard card config dialogs share one shell and field components (`CardConfigFormDialog`, select/toggle/account/categories fields); all 14 dialogs migrated, no visible change (`ac52f98c`, `90cde711`, `ec570187`)
- Debts and Transactions filters dialogs share `FiltersFormDialog` and filter field components, no visible change (`ebef9345`)
- `src/i18.ts` wraps `addResourceBundle` in a named `addBundle(lng, ns, bundle, { overwrite })` helper (`d82df948`)

### Docs

- `AGENTS.md` is now a short index; styling, icons, offline/sync and form-dialog rules moved to `docs/agents/*.md`; added the "search existing helpers before writing one" rule (`e595bc0f`)
- Code-health plan finished and moved to `plans/done/` (`f44c70fd`)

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
