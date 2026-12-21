# AGENTS.md — sito-wallet/web

Project-specific rules for AI agents. These override or extend the guidelines in `../shared-docs/dashboard.md` and `../shared-docs/dashboard-app.md`. Long topics live in `docs/agents/*.md`: read the page that matches your change before editing.

## Always

- Follow `../ARCHITECTURE_RULES.md` and read `../shared-docs/*` (source of truth for architecture, conventions and workflows; if it conflicts with older references such as `dashboard.md`/`dashboard-app.md`, the files that exist now win) before writing code or a plan.
- Search existing components/hooks/utils and @sito/\* libs before writing a new helper.
- Never import from internal `@sito/dashboard-app` paths; never add `any`; put types in `types.ts` files.
- Use `useNotification()` for all user-facing feedback.
- In `.tsx` files never use `t("key", { defaultValue: "..." })`: add/update the key in `src/lang/*/*.json` and call `t("key")`.
- A component that renders only in one state returns early before the JSX (e.g. an offline banner: `if (isOnline) return null;`, never the inverted `if (!isOnline) return null;`).

## Index (read on demand)

| Page                                                         | Read before                                                                                    |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| [`docs/agents/styling.md`](docs/agents/styling.md)           | adding or changing colors, status classes, or a component `styles.css` (semantic tokens)       |
| [`docs/agents/icons.md`](docs/agents/icons.md)               | using or adding any icon (FontAwesome only, glyph/situation table, canonical names)            |
| [`docs/agents/offline.md`](docs/agents/offline.md)           | touching IndexedDB clients, `OfflineManager`, or the `/sync` + `/ws` sync flow                 |
| [`docs/agents/form-dialogs.md`](docs/agents/form-dialogs.md) | creating or changing a form dialog (`useFormDialog` + `FormDialog`, card config/filter shells) |
