# Changelog

## 0.8.0 - 2026-12-22

### Features

- "Entradas y salidas por mes" card: Cuentas and excluded-categories filters, filters as chips, % ahorro / % gasto toggles and a totals row (`2e54ac48`, `bda08935`, `2a0155b9`)
- "Entradas y salidas por mes" card: "Resumen por tipo" switch; off shows up to 3 categories or groups as columns (money in and out can be mixed); a transaction in two columns counts once in Beneficio and the % columns, with a note (`9ee14ed0`, `353a4b06`)
- Categories: "Mover a grupo" picks categories on screen (check / close FABs, Escape cancels) and moves them into a group in one request; the group autocomplete offers "Crear «name»" (`95a85df2`, `3af3528f`, `29cc1cd7`, `d77511d9`, `59dbd494`)
- Categories list nested under group headers, with a FAB to switch between by group and by type, remembered per device (`5ece5f75`, `47f9a2f6`)
- Local search (Cmd/Ctrl+F) in products, sellers, categories, subscriptions, providers, accounts and currencies (`1f90a663`, `64ad0d7c`)
- Price history for products and sellers, shown as transaction cards (`2fe95c65`, `f178b90b`)

### Fixes

- "Entradas y salidas por mes" by-type mode shows only Entradas / Salidas (allocations are a group, not a type) (`856bbddc`, `5c123f22`)
- Categories: the type chip is green for money in and red for money out; moving into a new group sends its id; the new group belongs to the signed-in account; groups carrying kind or target are skipped and move errors are translated (`73e55eeb`, `a1150da7`, `2d685956`, `a6ee4d7c`)

### Tests

- Month flow query params and older-server fallback (`2d0e52cf`)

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
