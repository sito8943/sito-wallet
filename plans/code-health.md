# Code health plan — Sito Wallet (web)

Date: 2026-12-21

Status: **in progress** (steps 1, 2, 5 done in 0.7.1; 3, 4, 6, 7 remain)

Summary: Wallet has strong tooling (oxlint `--max-warnings 0`, format/lint/test/e2e CI on current actions, pinned pnpm/Node, 156 test files, 0 TODOs). Its risks are size-driven: jscpd finds 146 clones (3.72%) concentrated in card config dialogs and list hooks, several `.catch(() => {})` hide failed background calls, and `AGENTS.md` is 251 lines. Loading/empty items (`?? []`, 170 sites) already live in `plans/ui-states.md` and are not repeated. Wallet has no uncommitted changes.

## Top gaps

1. Copy-pasted dialogs: 14 `ConfigFormDialog.tsx` files under `src/views/Home/components/Cards/*/` produce 29 jscpd clone entries (up to 71 lines, e.g. `CategoryAverage/ConfigFormDialog.tsx`, `CategoryShares/ConfigFormDialog.tsx`); `DebtsFiltersDialog.tsx` ≈ `TransactionsFiltersDialog.tsx` (45-53 lines); 17 clones in `src/hooks/queries/` (list/infinite pairs); `views/Home/sections/Dashboard.tsx` has a 169-line clone (pair not inspected). Past the "3 times" rule: one shared form-dialog shell.
2. Background failures hidden: `DeviceRegistrationProvider.tsx:41` and `NotificationsProvider.tsx:50,64` use `.catch(() => {})`; `FeatureFlagsProvider.tsx:70` `.catch(() => [])` turns a failed user-config load into "no configs" (flags silently fall back to defaults); `Cards/utils.ts:26` logs and returns the fallback config.
3. Env drift: `src/config.ts` reads `VITE_AUTH_URL`, `VITE_SERVER_PROBE_INTERVAL`, `VITE_SERVER_STATUS_PATH` that `_env.example` lacks (some have code defaults; `authUrl` falls back to `VITE_API_URL`, `config.ts:98`). The example file is named `_env.example`.
4. Agent docs: `AGENTS.md` is 251 lines (styling, icons, offline, dialogs) while `CLAUDE.md` is 45; long facts go stale; no "search before writing a helper" line.
5. Own helpers next to lib ones: `useCopyToClipboard` (`src/hooks/useCopyToClipboard/`) vs `@sito/ui` `useCopyText` (0.17.0 exports it; behaviour not compared); `formatDate` (`src/lib/utils/date.ts:29`), `capitalize` (`MonthSummary/utils.ts:185`) (not compared with lib).
6. CI uses `actions/upload-artifact@v4` (`ci.yml:122`, Node 20 action warning); no TODO rule, no jscpd step.

## Checklist

| #   | Check                     | Status  | Evidence                                                                                                                                                                                                                                                                       | Fix                                                                                             |
| --- | ------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| 1   | TODO/FIXME without ticket | OK      | 0 in `src`                                                                                                                                                                                                                                                                     | Done: `no-warning-comments` added (e859159f)                                                    |
| 2   | Wrong abstraction         | Partial | `useSubscriptionsRenewalsForecast.tsx:13` options `{enabled, keepPrevious}` (fine); `addResourceBundle(lng, ns, bundle, true, false)` / `(…, true, true)` at `src/i18.ts:80,96,97` positional booleans (third-party API, wrap once); `Logo`/`ProgressBar` `variant` props only | Wrap `addResourceBundle` in a named helper                                                      |
| 3   | Duplicated helpers        | Partial | gaps 1 and 5; jscpd 146 clones                                                                                                                                                                                                                                                 | Shared config-dialog shell; compare helpers with `@sito/*`                                      |
| 4   | Silent fake success       | Partial | gap 2; 6 `console.error/warn` non-test; `QueryPersistence/utils.ts:22-59`, `SearchWrapper.tsx:64` storage fallbacks are fine; no mock data outside tests                                                                                                                       | Log or surface the background failures (logging done f05fd82f; `.catch` sites no longer silent) |
| 5   | Lint guard                | Partial | oxlint correctness+suspicious = error, `maxWarnings: 0`, `no-console`; no TODO rule; no jscpd                                                                                                                                                                                  | Add rule; non-blocking jscpd in CI (TODO rule done e859159f; jscpd step open)                   |
| 6   | One-command setup         | OK      | README `pnpm install/dev/build/lint/test/format…` exist; `_env.example` has 30 vars, misses 3 (gap 3); `.nvmrc`, `engines`, `packageManager`                                                                                                                                   | Add vars, rename to `.env.example` (done e859159f)                                              |
| 7   | CI                        | OK      | `ci.yml`: frozen install, format:check, lint, test; separate e2e job with build + Playwright; `checkout@v7`, `setup-node@v6`, `pnpm/action-setup@v6`; `upload-artifact@v4`                                                                                                     | Bump `upload-artifact` (upload-artifact@v7, e859159f)                                           |
| 8   | Agent docs                | Partial | `CLAUDE.md` 45 lines OK; `AGENTS.md` 251 lines                                                                                                                                                                                                                                 | Split `AGENTS.md` into `docs/` pages loaded on demand; add the line                             |

## Steps

1. **S** — Env + CI: add the 3 vars to the example (rename to `.env.example`), bump `upload-artifact`, add `no-warning-comments`. Files: `_env.example`, `.github/workflows/ci.yml`, `.oxlintrc.json`. **Done** (`e859159f`). **Done** (`e859159f`).
2. **S** — Surface/log background failures (`DeviceRegistrationProvider`, `NotificationsProvider`, `FeatureFlagsProvider:70`) and test the fallback. Files: those 3 providers. **Done** (`f05fd82f`).
3. **M** — Shared `CardConfigFormDialog` shell, migrate the 14 card dialogs one batch at a time (move first, no visual change). Files: `src/views/Home/components/Cards/*/ConfigFormDialog.tsx`.
4. **M** — Shared filters dialog for Debts/Transactions (and any third user) after step 3.
5. **S** — Compare `useCopyToClipboard`/`formatDate`/`capitalize` with `@sito/ui`/`@sito/app-core`; replace only exact matches. **Done**: no exact match, nothing replaced (`@sito/ui` `useCopyText(text)` returns a status and shows no notification; `formatDate`/`capitalize` are not exported by `@sito/ui` 0.17.0 or `@sito/app-core` 0.1.0-alpha.3).
6. **S** — Trim `AGENTS.md` (move sections to `docs/`), add "search before writing a helper".
7. **S** — Wrap `addResourceBundle` booleans in `src/i18.ts`.
