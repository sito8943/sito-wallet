# Convenciones de Tailwind

Estado: **hecho** (2026-12-18, #144: modificadores BEM, clases semánticas, `.mobile-fab`; nombres de elemento siguen planos `bloque-elemento`, sin barrido a `__`). Antes: **en curso**: plugin de Prettier hecho (2026-12-06, #113); variantes y revisión BEM pendientes, se hacen al tocar cada componente (decidido el 2026-12-02 en la sesión de habbit-tracker).

Reglas nuevas en `../ARCHITECTURE_RULES.md` §5 (clases semánticas con `@apply`, tokens, Tailwind v4,
`prettier-plugin-tailwindcss`). Léelas antes de empezar.

## Decisión (2026-12-02): clases semánticas

- Tailwind se usa a través de **clases semánticas** con `@apply` en un `styles.css` junto al
  componente (`className="habit-card"`), no con listas de utilidades en el JSX.
- Nombres tipo BEM con el prefijo del componente: `habit-card`, `habit-card__title`,
  `habit-card--done`. Cada `styles.css` empieza con `@reference` al CSS del tema.
- Utilidades sueltas en el JSX: pasarlas a clases semánticas al tocar el componente.
  Nada de migraciones de golpe.

## Auditoría (2026-12-02)

Tailwind 4, versión indicada en CLAUDE.md, tokens en `@theme`. Sin plugin de Prettier ni `clsx`.
`@apply`: 927 usos; valores arbitrarios en CSS: 30.

## Tareas

- [x] Añadir `prettier-plugin-tailwindcss` (último en `plugins`, con `tailwindStylesheet`
      apuntando al CSS con `@import "tailwindcss"`), formatear (también ordena `@apply`) y comprobar lint + build.
- [x] Variantes con clases modificadoras (`--done`) y `clsx`, o con `data-*`/`aria-*` en el CSS.
- [x] Revisar que los nombres de clase sigan el formato BEM con prefijo del componente.
