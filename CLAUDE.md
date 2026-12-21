# sito-wallet web (token-lean notes)

Before changing code: load skill `sito-web` (releases: `sito-release`). This file only holds what is specific to this repo; it wins over the skill.
Consumes `@sito/dashboard-app` and `@sito/dashboard`.

## Hard rules (always)

- Offline: IndexedDB clients only in `src/lib/api/offline/` (extend `IndexedDBClient`; stub offline-unavailable methods); seed with `.seed(items).catch(() => {})`; `OfflineManager` instantiated only in `SWManagerProvider.tsx`; never `useOfflineManager()` in SSR/Node.
- Sync: use `offlineSyncService`/`syncSocketService` from `lib`; flow `status -> session/start -> bulk/{entity} -> session/finish` (or `session/cancel`); socket events handled only in `OfflineSyncProvider`.

## On-demand docs (read before the matching work; paths relative to this repo)

- `../shared-docs/SUMMARY.md`: MUST read first before writing code or proposing a plan that touches dashboard/dashboard-app tables, forms, layout, theme or translations. Full `../shared-docs/*` (README, usage-guide, getting-started, table-guide, table-state, style-customization, translations-reference, `app/*`) only when the summary points there or isn't enough.
- `../ARCHITECTURE_RULES.md`: MUST read before adding a module/feature, moving files, or changing providers/routing.
- `AGENTS.md` (short index) → `docs/agents/{styling,icons,offline,form-dialogs}.md`: MUST read the matching page before UI/styling, icons, form dialogs, offline/IndexedDB or sync changes (full tables and examples).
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

- Styling: tokens in `src/styles/variables.css`; some inline utilities allowed. See STYLE_GUIDE.md.

## Don't read

- `node_modules`, `dist`, `coverage`, `playwright-report`, `test-results`, `.pnpm-store`, `.firebase`, `.gstack`, `.claude/worktrees`, `pnpm-lock.yaml`, `.env*`, `public/` assets.
