# Styling (sito-wallet/web)

## Use semantic color tokens — never raw Tailwind palette colors

The project defines all status/brand colors in `src/styles/variables.css` under `@theme`.
Always use the semantic token classes, **not** raw Tailwind palette utilities.

| Situation                 | ✅ Correct                   | ❌ Wrong                        |
| ------------------------- | ---------------------------- | ------------------------------- |
| Warning background + text | `bg-bg-warning text-warning` | `bg-yellow-400 text-yellow-900` |
| Error background + text   | `bg-bg-error text-error`     | `bg-red-500 text-white`         |
| Success background + text | `bg-bg-success text-success` | `bg-green-500 text-white`       |
| Info background + text    | `bg-bg-info text-info`       | `bg-blue-500 text-white`        |
| Brand primary bg          | `bg-bg-primary`              | `bg-blue-900`                   |
| Hover state               | `hover:bg-hover-primary`     | `hover:bg-blue-700`             |
| Muted text                | `text-text-muted`            | `text-gray-500`                 |
| Base background           | `bg-base`                    | `bg-gray-100`                   |
| Border                    | `border-border`              | `border-gray-300`               |

**Full token reference:** `src/styles/variables.css`

Available status classes (from `src/index.css`):

- `.status-success` → `bg-bg-success text-success`
- `.status-error` → `bg-bg-error text-error`
- `.inverted-success` → `text-text-success`
- `.inverted-error` → `text-text-error`

Status color as text on page surfaces: use `text-text-success` / `text-text-error`
(not `text-bg-*`, which are fill colors and fail contrast on dark surfaces).

Use the `status-*` prefix for filled semantic states. Generic classes such as
`.success` and `.error` are reserved by shared UI packages and must not be
defined globally in the consumer app.

There is **no `.warning` semantic class** yet — use `bg-bg-warning text-warning` inline or add it to `src/styles/components.css`.

---

## New component with custom styles: co-locate a styles.css

```
src/components/MyComponent/
├─ MyComponent.tsx
├─ index.ts
└─ styles.css          ← import tokens + define root class
```

```css
/* styles.css */
@reference "../../styles/variables.css"; /* adjust depth */

.my-component {
  @apply flex items-center gap-2 rounded-2xl bg-base p-3;
}

.my-component.warning {
  @apply bg-bg-warning text-warning;
}
```

Import `styles.css` in the component file, not in `index.css`.
