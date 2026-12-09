# PLAN: wallet CSS vs @sito/ui / @sito/dashboard / @sito/dashboard-app

Rule: lib props, variants and `--sito-ui-*` tokens first; override lib classes only for documented workarounds; no `!` fights.
Categories: (a) redundant, (b) inconsistent, (c) needed workaround, (d) lib change needed.
Lib sources checked: ui 0.14.0 (wallet uses 0.13.0), dashboard 0.4.11 (wallet 0.4.10), dashboard-app 0.5.2 (wallet 0.5.1). Not verified in a browser; reasoned from the cascade.
Context: `@sito/dashboard` Button renders `button <variant> <color>` plus `sito-ui-button*`; IconButton renders `icon-button` plus `sito-ui-icon-button*` (no `.button`).

| # | Cat | Where | Finding | Action / proposed lib change |
|---|-----|-------|---------|------------------------------|
| 1 | a | src/styles/dashboard.css `.button` | Re-declared flex, gap, radius, px/py, text-sm, text-text and a 300ms transition. Lib already sets all of it (`--sito-ui-radius-pill` = 0.5rem since ui 0.13) and the unlayered rule also ignored `size="sm/lg"` padding and the press-scale transition. `text-text` caused the text-button colour bug. | Done: rule reduced to `font-medium`. |
| 2 | d | same rule, font weight | Lib hardcodes semibold for buttons. | ui Button: `--sito-ui-button-font-weight` (default semibold). Then drop the last `.button` rule. |
| 3 | c/d | dashboard.css `.button.text.primary/.error` | Lib text+primary uses `--color-primary` (too dark on dark surfaces); wallet wants `--color-text-primary`. | ui: per-colour text-variant token (e.g. `--sito-ui-color-primary-text-on-surface`), or map `--sito-ui-color-primary-default` per theme. |
| 4 | b/d | dashboard.css `.button.submit/outlined.{primary,secondary,tertiary,quaternary}` | Wallet fills with `--color-bg-primary`, hover `--color-primary`; lib maps default to `--color-primary` and hover to `--color-hover-primary`. tertiary/quaternary are not lib colours. | Keep. Proposed: dashboard sitoUi mapping uses `--color-bg-*` for default and `--color-*` for hover (or app-level `--sito-ui-color-*` override); lib colours `tertiary`/`quaternary`. |
| 5 | c | dashboard.css `.dark .chip-main.*`, `.dark .button.submit.*`, `.dark .stroke-base` | Lib uses `--color-base-light` as foreground on brand fills (dashboard-app theme.css chip rules, dashboard `.button.submit.primary text-base-light`). | Keep. dashboard / dashboard-app: use `--color-on-brand` for brand foregrounds (dashboard-app 0.5.2 theme.css still uses base-light for chips). |
| 6 | c | dashboard.css `.dialog ... z-50` | Dropdowns under sticky `.dialog-actions` (z-40). | Keep. dashboard: dropdown z-index above dialog actions. |
| 7 | c | dashboard.css `.autocomplete-suggestions-container` background | Lib list has no fill in some builds. dashboard-app theme.css 0.5.2 now sets it (`--color-base-light`). | Remove after upgrading to dashboard-app >= 0.5.2. |
| 8 | d | dashboard.css `.text-input*`, `.select-input*`, labels (`!text-text`, `peer-focus:!left-2`, border, radius, pl-3) | Fights with lib input classes. | dashboard TextInput/Select: vars for border colour/width, radius, inline padding, label offset and text colour. |
| 9 | d | dashboard.css `.page-fab { !hidden }`, `.table-selection-bar` sticky, `.page-header max-sm:hidden` | Hiding or repositioning lib parts. | dashboard-app Page: props `hideFab`, `hideHeaderOnMobile`; `Table` selection bar offset var. |
| 10 | a | QuickActions/styles.css `.quick-actions-toggle` | `!h-12 !w-12 !min-w-0 !rounded-full !p-0 !shadow-*`. IconButton already has round radius, zero padding and size from `--sito-ui-icon-button-container-size`. | Done: size via the token (two-class selector), shadow without `!`. |
| 11 | a/b | QuickActions/styles.css `.quick-actions-button`, `.home-prediction-actions button` | `!h-10 !w-10 !min-w-0 !rounded-full !p-0 !bg-* hover:!bg-* !shadow-*`. | Done: lib defaults for size/radius/padding; background via two-class selector, hover via `--sito-ui-button-light`. |
| 12 | a | Transactions/components/styles.css `.transaction-account-shower-filter-button` | Dead rule (no usage). | Done: deleted. |
| 13 | a | AccountSlider/styles.css `.account-slider-filter` | `!h-10 !w-10 !min-w-10` equals IconButton md. | Done: removed, kept `ml-auto`. |
| 14 | d | Home/components/Cards/styles.css (`!p-0`, `!w-full`, `!w-[unset]`, `sm:!w-5/6`, dialog `!w-11/12 !max-w-[1100px]`), PlanTargets/styles.css (`sm:!h-... sm:!w-[36rem]` on `.dialog.sito-ui-dialog`) | Dialog/card sizing fights `.sito-ui-dialog` width/height. | ui Dialog: `size` prop (`sm/md/lg/full`) or `--sito-ui-dialog-width/-max-width/-height`. Then use the var instead of `!`. |
| 15 | d | Cards/*/styles.css `!h-auto overflow-hidden` (BalanceHistory, SavingsProjection, CategoryAverage, MonthSummary, CardRewards), Transactions/styles.css:56, Transactions/components/styles.css `.weekly-card` | Dashboard Card fixed height. | dashboard-app/ui Card: `height="auto"` prop or `--card-height` var. |
| 16 | b | Card/styles.css, TransactionCategories styles (`!border-bg-error`, `!text-text-error`, `!text-text-success`) | `!` used to beat app classes in the same sheet, not lib. | Candidate: raise specificity or order instead of `!`; left as is (needs visual check). |
| 17 | c | `.table-*`, `.filter-*`, `.chip-main py-1`, `.empty-container`, `.dropdown-main`, `.action-dropdown-item` in dashboard.css | Small geometry tweaks on dashboard classes. | Keep; candidates for dashboard CSS vars (`--table-header-radius`, `--chip-padding-block`). |
| 18 | c | sticky header bg (lib #103), highlighted option dark (#104), PWA/prod component backgrounds | Documented workarounds. | Kept untouched. |
| 19 | c | index.css `.tooltip-container > .tooltip-text { display:none !important }` | Legacy dashboard inline tooltip duplicates react-tooltip. | Keep; dashboard: drop the legacy tooltip wrapper. |

Next steps: release lib changes in 2, 3, 4, 8, 9, 14, 15; then bump wallet and delete the matching overrides. Check #7 after the dashboard-app bump.
