# Migrar a `@sito/app-core`

Estado: **hecho en wallet** (2026-12-18: dashboard-app 1.1.0 + app-core alpha.3, #142 imports, #143 bump; sesión en `user:session`, migración automática). Antes: **parcial**: la alternativa (feature usage) está hecha (2026-12-06, #112) y dashboard-app 0.5.0/0.5.1 publicados (sub-path `/table`, `@sito/ui` hasta 0.13); el resto espera a `@sito/dashboard-app` 1.0.0 (decidido el 2026-12-06 en la sesión
de habbit-tracker). **2026-12-18**: 1.0.0 se parte en 1.0.0 (quitar re-export de `@sito/dashboard`) + 1.1.0 (auth/sesión sobre app-core); ver `lib/PLAN-app-core.md` §8. Plan maestro: `lib/PLAN-app-core.md` (§3.3, §4, §6).

## Qué es

`@sito/app-core` (repo `lib/sito-app-core`, npm `0.1.0-alpha.2`) junta http/sesión, auth, tema, query, i18n y el
provider de feature usage. Wallet no tiene esa fontanería propia: la recibe de `@sito/dashboard-app` (hoy `0.4.3`).
Por eso wallet llega a app-core a través de dashboard-app, no con una migración directa como notes y habbit.

## Orden (no saltarse pasos)

1. ✅ `@sito/dashboard-app` **0.5.0** (publicado 2026-12-06): añade sub-path `@sito/dashboard-app/table`, `@sito/dashboard` pasa a peer opcional, alias no rompientes.
2. `@sito/dashboard-app` **1.0.0**: quita alias y el `export * from "@sito/dashboard"`; usa app-core por dentro (auth, theme, query); `@sito/app-core` como peer.
3. PR de wallet (este plan). Nunca publicar dashboard-app 1.0.0 antes de que la versión de app-core que usa esté en npm.

## Tareas (wallet, tras 1.0.0)

- [x] Subir `@sito/dashboard-app` a `1.0.0` exacto y añadir `@sito/app-core` exacto (la misma que pida dashboard-app).
- [x] Cambiar todo símbolo de tabla importado de `@sito/dashboard-app` a `@sito/dashboard` o `@sito/dashboard-app/table` (grep de imports).
- [x] Ajustar a los nombres que exporte 1.0.0 (`useAuth`, `ThemeProvider`…) según su guía de migración en el README.
- [x] `src/providers/FeatureUsage/FeatureUsageProvider.tsx` → `ConsentGatedUsageProvider` de `@sito/app-core/usage` (no `/react`: alpha.2 lo exporta ahí) con `allowed = analytics === true` desde `useConsent`; `PageUsageTracker` se queda en wallet como `children`.
- [x] Revisar que la sesión y el tema existentes sobreviven (claves de `localStorage` que use dashboard-app hoy).
- [x] `npm run build`, tests, prueba manual: badge de filtros, export/import, diálogos CRUD, sign-in/out.
- [x] Release según `sito-release`.

## Alternativa si dashboard-app se retrasa

Adelantar solo el provider de feature usage (import directo de `@sito/app-core/react`) en un PR pequeño; añade
`@sito/app-core` como dependencia sin tocar dashboard-app.
