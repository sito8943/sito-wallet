# Metas del plan (ingreso mensual), y favicon

Estado: **favicon hecho** (2026-12-06, #111; el logo ocupa 160 de 192 px porque al ancho de Notas se veía pequeño). Metas: backend hecho (java-server #53, `servers/wallet/docs/income-targets-frontend.md`); web pendiente.
Plan de la app Android: `mobile/SitoWallet/docs/PLAN-metas-gasto-ingreso-e-icono.md`.

Orden: backend (entidad y endpoints) → Android y web. Ningún cliente se
implementa sin el contrato publicado en `servers/wallet/docs/*-frontend.md`.

## Qué pide (decidido el 2026-11-29)

Metas para las cinco filas del plan del mes: Ingresos, Diezmo, Inversión,
Ahorro y Gastos, mensuales y anuales, para comparar lo planificado con lo real.

**Ella solo escribe la meta de ingreso de cada mes** (en CUP). Las demás se
calculan con el `budgetPercent` de las categorías, que ya está en el backend:

| Fila                      | Meta                                                | "Bien" es      |
| ------------------------- | --------------------------------------------------- | -------------- |
| Ingresos                  | la que escribe ella                                 | llegar         |
| Diezmo, Inversión, Ahorro | ingreso meta × % del grupo de asignación            | llegar         |
| Gastos                    | ingreso meta × suma de los % de los grupos de gasto | **no** pasarse |

- Ella escribe la meta cada mes. Un mes sin meta no hereda la del anterior:
  sale "Sin meta" y no cuenta en la anual.
- Meta anual = suma de las metas de cada mes del año; el real anual es el
  acumulado de enero al mes actual.
- Las metas derivadas no se guardan: si cambia un %, cambian solas.
- Los movimientos en otra moneda se convierten a CUP igual que en el resumen.

No son las metas de ahorro que ya existen (`goals`).

## Backend

`income_target`, una fila por usuaria y mes:

| Campo                                   | Tipo     | Notas                         |
| --------------------------------------- | -------- | ----------------------------- |
| `id`                                    | bigint   |                               |
| `userId`                                | bigint   | dueña                         |
| `year`                                  | int      |                               |
| `month`                                 | int 1–12 |                               |
| `amount`                                | decimal  | meta de ingreso del mes       |
| `currencyId`                            | bigint   | CUP para ella                 |
| `createdAt` / `updatedAt` / `deletedAt` |          | borrado lógico, como el resto |

- Única por (`userId`, `year`, `month`) entre las vivas.
- CRUD por entidad (`GET/POST/PATCH/DELETE /income-targets`, `GET` filtrable
  por `year`), como el resto. Contrato en `servers/wallet/docs/*-frontend.md`.
- El avance lo calcula cada cliente con su resumen (Android, sin red). Un
  `GET …/progress` en el backend es opcional y no hace falta para empezar.

## Web (`apps/wallet`)

1. Entidad + cliente (`IncomeTargetClient`, `Tables.IncomeTargets`), como el resto.
2. Como la predicción (`TypeResume`): un icon button en Home cuyo icono y
   color dicen el peor estado (verde; ámbar si Gastos pasa el 80 % de su meta;
   rojo si pasa el 100 %). Al pulsarlo, un diálogo con selector Mes / Año, la
   meta de ingreso del mes editable y las cinco filas (real, meta, %, estado).
3. Sin notificaciones por ahora.

## App Android

Mismo contrato. Detalle en el plan de Android. La app RN no la tiene: es una
divergencia pedida, igual que Goals.

## Preguntas abiertas

1. Umbral de aviso de Gastos fijo en 80 %; configurable más adelante si lo pide.

## Favicon, como el de Sito Notas

Sito Notas (`apps/notes/public/favicon.svg`): **fondo claro `#fbfbfb` y logo
en el color primario `#041e42`**, con el logo a ~117 px de alto en un lienzo de
192 (≈61 %). El de Wallet hoy está al revés (fondo `#041e42`, logo `#fbfbfb`) y
el logo ocupa ≈83 %.

### Cambios

1. `public/favicon.svg`: `rect` a `#fbfbfb`, `path` a `#041e42`, y `scale` y
   `translate` recalculados para que el logo tenga la misma altura y el mismo
   margen que el de Sito Notas, centrado.
2. Regenerar desde ese SVG `favicon.ico` (48×48), `apple-touch-icon.png`,
   `pwa-192x192.png`, `pwa-512x512.png` y `maskable-icon-512x512.png` (en el
   maskable, el logo dentro de la zona segura del 80 %).
3. Manifest PWA: `background_color` claro como Sito Notas; `theme-color` sigue
   en `#041e42`.
4. Borrar `public/vite.svg` si nada lo usa.
5. Comprobar en pestaña clara y oscura del navegador, y al instalar como PWA.
