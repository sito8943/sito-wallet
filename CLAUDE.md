# sito-wallet web (token-lean notes)

Consumes `@sito/dashboard-app` and `@sito/dashboard`.

## Hard rules (always)

- Style/arch docs below are source of truth; `../shared-docs/SUMMARY.md` (then full `../shared-docs/*` only if the summary points there or isn't enough) wins over older references. Don't import from internal `@sito/dashboard-app` paths.
- Never use `any`; types go in `types.ts`; use `useNotification()` for all user feedback.
- `.tsx`: never `t("key", { defaultValue })`; add the key to `src/lang/*/*.json` and call `t("key")`.
- Icons: FontAwesome only (one name per glyph, no aliases like `faAdd`/`faSearch`); no emojis/Unicode glyphs in JSX.
- Status classes: use `status-*`; never define global `.success`/`.error` (reserved by shared UI). Status text on surfaces: `text-text-success`/`text-text-error`.
- Early-return guard goes before JSX, with the state the component renders in (`if (isOnline) return null;` for an offline banner).
- Form dialogs: hook returns `useFormDialog` result spread flat; dialog takes one props object spread into `<FormDialog {...props}>`; parent passes `<Dialog {...hook} />`; props type extends `FormDialogPropsType`/`TriggerFormDialogPropsType`.
- Offline: IndexedDB clients only in `src/lib/api/offline/` (extend `IndexedDBClient`; stub offline-unavailable methods); seed with `.seed(items).catch(() => {})`; `OfflineManager` instantiated only in `SWManagerProvider.tsx`; never `useOfflineManager()` in SSR/Node.
- Sync: use `offlineSyncService`/`syncSocketService` from `lib`; flow `status -> session/start -> bulk/{entity} -> session/finish` (or `session/cancel`); socket events handled only in `OfflineSyncProvider`.
- Architecture (`../ARCHITECTURE_RULES.md`): Context+Provider (no prop-drilling), managers exposed via providers, one component/hook per file with sibling `constants.ts`/`utils.ts`/`types.ts`/`index.ts`, routes in a central `routes.ts` (no hardcoded paths), i18n for all user strings, exceptions documented in PR.

## On-demand docs (read before the matching work; paths relative to this repo)

- `../shared-docs/SUMMARY.md`: MUST read first before writing code or proposing a plan that touches dashboard/dashboard-app tables, forms, layout, theme or translations. Full `../shared-docs/*` (README, usage-guide, getting-started, table-guide, table-state, style-customization, translations-reference, `app/*`) only when the summary points there or isn't enough.
- `../ARCHITECTURE_RULES.md`: MUST read before adding a module/feature, moving files, or changing providers/routing.
- `AGENTS.md`: MUST read before UI/styling, icons, form dialogs, offline/IndexedDB or sync changes (full tables and examples).
- `STYLE_GUIDE.md`: MUST read before creating/changing CSS, tokens or component styles.

## Stack

- React 19, Vite, TypeScript, Tailwind 4, react-router-dom 7, TanStack Query 5 (persisted), react-hook-form, i18next, chart.js, Supabase, STOMP.
- `@sito/ui` 0.11, `@sito/dashboard` 0.4, `@sito/dashboard-app` 0.4, `@sito/feature-usage`.
- Vitest 4 + Testing Library, Playwright e2e, oxlint + Prettier, pnpm.

## Commands

- Dev: `pnpm dev`; build: `pnpm build 2>&1 | tail -40`
- Lint: `pnpm lint`; format check: `pnpm format:check`
- Test: `pnpm test --reporter=dot`; one: `pnpm exec vitest run --reporter=dot path/to/file.test.tsx`
- Coverage: `pnpm test:coverage`; e2e: `pnpm test:e2e` (`e2e/smoke.spec.ts`)
- Deploy: `pnpm deploy` (Firebase hosting)

## Structure

- `src/views`: pages; `src/layouts`: Auth/Standalone/View; `src/components`: shared UI (barrel `index.ts`).
- `src/hooks`: incl. `queries/`; `src/providers`: context providers; `src/lib`, `src/data/prefabs`.
- `src/lang`: i18n; `src/styles/variables.css`: theme tokens; `src/test`: test setup.
- `e2e/`: Playwright; `docs/`: backend/API contracts per feature; `plans/`, `todo.md`: planning.

## Conventions

- Styling: semantic Tailwind tokens from `src/styles/variables.css` (e.g. `bg-bg-warning text-warning`, `text-text-muted`, `bg-base`, `border-border`), never raw palette colors. See STYLE_GUIDE.md.
- Reuse `@sito/*` components/hooks before writing new ones.
- Add/update tests next to changed code (`__tests__`).

## Don't read

- `node_modules`, `dist`, `coverage`, `playwright-report`, `test-results`, `.pnpm-store`, `.firebase`, `.gstack`, `.claude/worktrees`, `pnpm-lock.yaml`, `.env*`, `public/` assets.
