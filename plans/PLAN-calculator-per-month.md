# Calculadora de predicción: importe distinto cada mes

Estado: **web hecho** (rama `feat/calculator-per-month`), con un diseño
distinto al de Android. Android 0.5.1 (`mobile/SitoWallet`,
`feature/summary/PredictionCalculator.kt` + `ui/PredictionCalculatorScreen.kt`)
usa un interruptor "Distinto cada mes" con un campo por mes; **pendiente
decidir si Android pasa al selector de mes de la web**.
Solo cliente: no hay backend ni contrato (el borrador vive en el dispositivo).

## Qué pide (2026-12-10)

La proyección era una recta: cada línea "Cada mes" sumaba el mismo importe
todos los meses. Ahora se puede decir "desde marzo entran tanto", para
ingresos y para gastos.

## Reglas (web)

- La sección "Cada mes" tiene un selector de mes (el `MonthNavigator` de las
  tarjetas) que recorre solo el periodo elegido: con 6 meses, del mes 1 al 6
  (el mes 0, "Ahora", no lleva líneas mensuales, como antes). Un icono de info
  explica: "Los importes que cambies valen desde este mes en adelante."
- El campo importe de cada línea mensual muestra y edita el importe del mes
  seleccionado.
- Importe del mes `i`: el último valor tecleado en un mes `≤ i` (un `0` cuenta
  0); si no hay ninguno, el importe base (`amount`, el del mes 1).
  - Editar en el mes 1 cambia el base.
  - Editar en el mes `k > 1` guarda `byMonth[k]`; vale desde `k` hasta el
    siguiente mes con valor propio.
  - Vaciar el campo de un mes hace que ese mes herede el anterior; el
    placeholder muestra lo que hereda.
- Cambiar "Meses a proyectar" no borra lo tecleado en meses fuera del rango;
  solo deja de contar.
- Las puntuales no cambian.

## Modelo

`CalculatorLineType` gana un campo opcional; los borradores de antes siguen
siendo válidos:

```ts
/** Monthly lines only: amount typed from a projected month (2+) onward. */
byMonth?: Record<number, number | string>
```

Helpers en `utils.ts`: `typedAmountAt`, `amountFor` (proyección),
`inputAmountAt` (valor del campo) y `amountPatchAt` (edición).

## Tests

`__tests__/utils.test.ts`: base 800, 1000 desde el mes 3, 500 desde el 5 →
800, 800, 1000, 1000, 500, 500; mes vaciado hereda; un "0" cuenta 0; editar el
mes 1 cambia el base; gastos igual; `byMonth` sobrevive al borrador.
