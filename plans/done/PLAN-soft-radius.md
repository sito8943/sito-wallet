# Radios: fuera píldoras, cuadrado con radio suave

Estado: **hecho** (2026-12-06, wallet #114; las píldoras de las librerías se quitaron en @sito/ui 0.13.0, @sito/dashboard 0.4.9 y @sito/dashboard-app 0.5.0). Desviaciones: cabecera de tabla `rounded-xl` y botones `rounded-lg` en dashboard.css; `ReceiptScanFab` es un FAB redondo, se queda `rounded-full`.

## Decisión (2026-12-06)

Misma regla que notes y habbit-tracker (en `sito-skills/sito-web/SKILL.md` §4):

- Escala por defecto de Tailwind, sin sobrescribir `--radius-*`. Se elige por lo que es el elemento:
  `rounded` (4px) código inline e iconos diminutos; `rounded-md` kbd y contadores; `rounded-lg` controles
  (inputs, selects, chips, tabs, items de nav/menú, botones pequeños); `rounded-xl` cards, tiles, popovers,
  paneles internos; `rounded-2xl` paneles de página, barras flotantes, banners, diálogos;
  `rounded-xs`/`rounded-sm` barras finas (progreso, gráficas).
- **Sin píldoras**: nada alargado lleva `rounded-full`/`rounded-3xl`/`rounded-4xl`; cuadrado con radio suave.
- `rounded-full` solo para círculos de verdad (ancho = alto): avatares, FAB redondo, checks, swatches, puntos.
- `@sito/ui` Button usa `--sito-ui-radius-pill` (1.5rem): fijarlo a `var(--radius-lg)` en el tema.
- `@sito/dashboard-app` puede traer sus propias píldoras: revisar sus tokens/clases y sobrescribir en el tema.

## Tareas

- [x] Tema: `--sito-ui-radius-pill: var(--radius-lg);`.
- [x] `styles/dashboard.css:6,85,93` `rounded-4xl` → `rounded-2xl` (o `rounded-xl` si es card).
- [x] Auth/OAuthConsent `rounded-3xl` → `rounded-2xl`.
- [x] Revisar uno a uno los `rounded-full` alargados (candidatos del 2026-12-06): `CountBadgeIcon`,
      `ProgressBar` (→ `rounded-xs`), `McpAccessBadge`, `EntityAvatar:39`, `Home/sections:49`,
      `Home/components/Cards:254`, `CategoryAverage:36`, `Debts/components:28`, `Currencies` (tsx:280 y
      components:12), `GoalCard:44,60,72`, `Subscriptions/components:24`, `Feedback:52`,
      `TransactionCardAvatar:10`, `ReceiptScanFab.tsx:41` (FAB extendido → `rounded-2xl`),
      `SubscriptionProviders.tsx:336`, `Users/components:48`, `Notifications:12,53`,
      `TransactionCategories` (tsx:295, components:12,16). Si es círculo de verdad, se queda.
- [x] Utilidades inline en TSX: pasarlas a clase semántica al tocarlas.
- [x] Render claro + oscuro antes/después; lint, build, PR.
