# UI states plan — Sito Wallet (web)

Date: 2026-12-17

Status: **done** (2026-12-18): wallet PR #140 (PR1–PR7), @sito/dashboard-app 0.5.6 (`requestId` on errors, #138/#139), server X-Request-Id sito-wallet-java-server#63 (deployed 2026-12-18). Partial: no skeleton in WalletTable/PlanTargets; ~12 lists keep the old `Empty`; no all-done empty kind; form a11y, blur validation and keep-values-on-failed-save belong to dashboard-app forms; sync checks 3/10 not verifiable (no sync UI in `src`); `compact` money format not used yet.

Summary: Wallet web already has good error panels (`QueryError`, per-card retry), plural keys and a correct optimistic rollback for card reorder. The biggest gaps are loading (bare spinners / splash, no skeletons, no delay), empty states (plain text, no CTA, no query + clear) and `[]` fallbacks that make "loading" look like "empty". Scope read was targeted (grep + key files); anything not listed is "not verified".

## Top gaps

1. Loading is a bare spinner or caption: `Loading` in search (`components/Search/SearchResult.tsx:91`), text "loading" in PlanTargets (`PlanTargetsDialog.tsx:217`); no skeletons, no ~500 ms delay / 200 ms minimum.
2. Cold start shows a full splash screen (`layouts/View/View.tsx:94`, `showSplash = preloadLoading || shouldRedirect`) instead of the shell with a loading data box.
3. `?? []` before data arrives turns loading into "empty" (`CurrentBalanceCard.tsx:95`, `GoalsCard.tsx:53`, `BalanceHistoryCard.tsx:62`, `Goals/utils.ts:28`, `useTransactionSearch.ts:39`).
4. Empty states are plain text without one action button; no-results has no query + "clear" (`SearchResult.tsx:88`, `AccountsBalanceList.tsx:15`).
5. Errors lack an error ID + copy after a failed retry (`QueryError.tsx` delegates to `@sito/dashboard-app` `Error`; no `errorId` found in `src`).
6. A11y of form errors: `aria-invalid`/`aria-describedby` only in `McpAreaSelector.tsx:44`; no other form field found with it (not verified inside `@sito/dashboard-app` form inputs).
7. Big numbers are not compacted (`lib/utils/money.ts`, `Intl.NumberFormat` without `notation`); few `_one/_other` keys outside a handful (`lang/es/_entities.json:396`, `_pages.json:148,204`).

## Checklist

| #   | Check                                    | Status       | Evidence                                                                                                 | Fix                                                                                                |
| --- | ---------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1   | Shell kept while loading                 | Partial      | `View.tsx:94` splash on preload; cards use `isBusy`/`loadingOverlay` (`CurrentBalanceCard.tsx:135`)      | Splash only for auth/redirect; preload runs behind shell                                           |
| 2   | Delayed spinner (500/200 ms)             | Missing      | no delay found in `src`                                                                                  | `useDelayedFlag` in `@sito/ui` (see Reuse)                                                         |
| 3   | Long ops say what/progress               | Partial      | sync flows exist (`OfflineSyncProvider`, export via `useExportActionMutate`); progress text not verified | Verify export/sync dialogs show step + count                                                       |
| 4   | Content-shaped skeletons                 | Missing      | grep "Skeleton" = 0 in `src`                                                                             | Skeleton for table rows, cards, list                                                               |
| 5   | Optimistic cheap toggles; none for money | Partial      | rollback in `useDashboardReorder.tsx:67-100` (good, non-money); no optimistic on paid/done toggles found | Keep money non-optimistic; optional for subscription "paid" flags only if cheap                    |
| 6   | Refetch keeps old data                   | Partial      | `SitoWalletProvider.tsx:47-57` defaults; `isPlaceholderData` used only in `usePlanTargets.ts:176`        | `placeholderData: keepPreviousData` on list/filter hooks; fade via `data-fetching`                 |
| 7   | Empty states (3 kinds)                   | Partial      | `SearchResult.tsx:88` no-results has no query/clear; first-use cards use text only                       | Shared `EmptyState` with kind first-use / no-results / all-done                                    |
| 8   | null vs []                               | Partial      | `?? []` in places listed above; `Dashboard.tsx:135`                                                      | Pass `undefined` + explicit loading flag; `[]` only after success                                  |
| 9   | Plain errors + Retry + error ID          | Partial      | `QueryError.tsx`, `onRetry` in `Feedback.tsx:43`, `AiAgents.tsx:86`; no ID                               | Add id + copy after second failure                                                                 |
| 10  | Partial failures isolated                | Partial      | per-card `QueryError compact` pattern; sync partial count/warning marker not verified                    | Persistent sync warning marker + failed count                                                      |
| 11  | Submit button loading, no dupes          | Partial      | `UpdateDialog.tsx:39 isLoading`, `useConsentDecision.ts:79` guards; other dialogs not verified           | Audit all form dialogs for disabled-while-pending                                                  |
| 12  | Failed save keeps values                 | Not verified | react-hook-form used; no reset-on-error found                                                            | Verify; add error-at-top                                                                           |
| 13  | Validate on blur/submit                  | Not verified | no `mode:` on app forms (default `onSubmit`)                                                             | Confirm; `reValidateMode: onChange`                                                                |
| 14  | Not color only (aria)                    | Partial      | `role="alert"` at 5 places; `aria-invalid` 1 place                                                       | Icon + `aria-invalid` in shared field                                                              |
| 15  | Imperfect data                           | Partial      | `ProgressBar/utils.ts:3` NaN-safe; `isFiniteNumber` in `lib/utils/number.ts`                             | `Money` shows "Not set" for null; totals over known values                                         |
| 16  | Big numbers                              | Missing      | `lib/utils/money.ts:35` always full                                                                      | `compact` option when width tight, exact < 1000                                                    |
| 17  | Overflow                                 | Not verified | no `overflow-wrap`/`min-w-0` audit done                                                                  | Audit ItemCard, table cells, `EntityAvatar` names                                                  |
| 18  | Plurals                                  | Partial      | `_one/_other` in `lang/es/_entities.json:396`, `_pages.json:148,204,451`                                 | Grep for count-bearing strings without plural keys; add `_zero` where copy differs; check `en` too |

## Work items

### PR 1 — Delayed, content-shaped loading (M)

- Files: `src/components/Skeleton/*` (new, or from `@sito/ui`), `Search/SearchResult.tsx`, `Home/components/Cards/*`, `WalletTable`.
- Acceptance: spinner/skeleton appears only after 500 ms, stays >= 200 ms; skeleton has the same height/columns as real rows (no layout shift); static labels not skeletoned.
- Test: Vitest with fake timers (499 ms nothing, 500 ms shown, 100 ms fast resolve never shown).

### PR 2 — null vs [] (S)

- Files: files listed in gap 3. Pass `undefined` while loading; each card branches Loading / Error / Empty / Data.
- Acceptance: on failed query no card shows its empty text.
- Test: render card with `isError` and no data, assert error panel, not empty copy.

### PR 3 — Shell-first startup (M)

- Files: `layouts/View/View.tsx`, `hooks/useAppPreload`, `SplashScreen`.
- Acceptance: nav/title visible while preload runs; splash only for session/redirect.
- Test: existing `layouts/__tests__` extended.

### PR 4 — Empty states (M)

- Files: new `components/EmptyState` (or shared lib), `SearchResult.tsx`, `AccountsBalanceList.tsx`, list views; strings in `lang/{en,es}`.
- Acceptance: first-use = headline + sentence + one button; no-results shows query + "Clear"; all-done copy where it applies (goals reached, no pending renewals).
- Test: component tests per kind.

### PR 5 — Error ID + a11y (M)

- Files: `QueryError`, shared field wrapper. Error ID shown after retry fails, with copy (`hooks/useCopyToClipboard` exists). `aria-invalid`, `aria-describedby`, icon next to message.
- Test: RTL `getByRole("alert")`, `toHaveAttribute("aria-invalid")`.

### PR 6 — Refetch keeps data, numbers, plurals (S/M)

- `keepPreviousData` in list hooks; compact number option in `money.ts`; plural audit of `lang/{en,es}`.
- Test: unit tests on `formatAmount` (999 vs 12 345 compact), i18n plural keys for 0/1/n.

### PR 7 — Audit-only items (S)

- Verify checks 3, 10, 11, 12, 13, 17 and fix what fails (sync warning marker, dupes, overflow `min-w-0`).

## Reuse first (shared libs)

- `lib/ui` (`@sito/ui`): `useDelayedLoading`, `Skeleton`, `EmptyState` (3 kinds) — one implementation for all web apps.
- `@sito/dashboard-app`: `Error` gets error ID + copy; table loading becomes skeleton rows; form fields get `aria-invalid/describedby` + icon. Wallet should only wire these. Not verified in lib source; check before building locally.
- Money rule: never add optimistic updates to payments, transfers, deletes.
