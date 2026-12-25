# Tramos de interés en cuentas de ahorro

Estado (2026-12-25): **backend y web hechos**, sin desplegar. Backend en la rama
`feature/savings-rate-periods` (contrato en su
`docs/savings-rate-periods-frontend.md`), web en `feature/savings-rate-bands`.
Falta probarlo en local y Android.
Toca backend (`servers/wallet`), web y Android (`mobile/SitoWallet`), en ese orden.

## Por qué

Hoy una cuenta tiene una sola tasa (`interestRate` + `aer`). Revolut Instant
Access (plan Standard) paga dos según el saldo, y cambian con la fecha:

| Desde      | Hasta 3000 € | Resto      |
| ---------- | ------------ | ---------- |
| antes      | 1,15 % TAE   | 1,15 % TAE |
| 2026-12-24 | 2,75 % TAE   | 1,15 % TAE |
| 2027-01-25 | 2,75 % TAE   | 1,00 % TAE |

Con una sola tasa hay que escribir una media a mano y rehacerla cada vez que
cambia el saldo o la fecha. La proyección a varios años sale mal aunque la
media de hoy sea correcta.

## Modelo

`interestRate` y `aer` no cambian: son la **tasa base**, válida hasta el primer
periodo. Se añade un campo opcional con los periodos:

```json
"interestRatePeriods": [
  {
    "from": "2026-12-26",
    "bands": [
      { "upTo": 3000, "rate": 2.72, "aer": 2.75 },
      { "upTo": null, "rate": 1.1434, "aer": 1.15 }
    ]
  },
  {
    "from": "2027-01-25",
    "bands": [
      { "upTo": 3000, "rate": 2.72, "aer": 2.75 },
      { "upTo": null, "rate": 0.995, "aer": 1 }
    ]
  }
]
```

- Tasas marginales, como el IRPF: cada tramo solo se aplica a su parte del saldo.
- `rate` es el TIN y manda en el cálculo; `aer` es opcional y solo informa.
- Un periodo vale desde `from` (incluido) hasta el siguiente.
- Sin periodos, todo funciona como hoy.

Validación (400 si falla): `from` obligatorio, sin repetir y ascendente; de 1 a
5 tramos por periodo y hasta 20 periodos; `upTo` positivo y ascendente; solo el
último tramo lleva `upTo: null`, y es obligatorio; tasas entre 0 y 100.

### Compatibilidad

- Al guardar: campo ausente o `null` = conservar lo que hay; `[]` = borrar. Así
  un cliente antiguo que edita la cuenta no borra los tramos (misma regla que
  `rewardsExcludedCategories`).
- Un cliente antiguo proyecta con la tasa base: se queda corto, pero no rompe.
- Cambiar la cuenta a un tipo que no es ahorro borra los periodos.

## Backend

1. Migración `V50`: columna `interest_rate_periods` TEXT NULL (JSON dentro) en `account`. Se
   lee y escribe siempre entera y nunca se consulta por dentro, así que no
   hace falta tabla aparte.
2. `SavingsInterestConfig`: periodos + `bandsOn(day)`; validación ahí.
3. `SavingsProjectionEngine.dailyInterest(balance, day)`: sumar
   `parte del tramo × tasa / 100 / días del año`. Con redondeo `DAILY` se
   redondea la suma, no cada tramo. Es el único punto donde se usa la tasa:
   devengo previo y simulación ya pasan el día.
4. Comprobación de TAE: cada tramo en uso se comprueba por separado y se enseña
   la mayor desviación. Comparar las medias daría avisos falsos (con 3500 €,
   2,51 % real frente a 2,52 % de media), porque el interés se reinvierte al
   tipo del último tramo. `effectiveAnnualRate` usa el saldo y los tramos de hoy.
5. `AccountDTO`, `CreateAccountRequest`, `UpdateAccountRequest`,
   `normalizeSavingsInterest`, import/export, `SyncChangeItems` (el campo viaja
   aunque sea nulo) y `SetupMcpTools` (copia los campos uno a uno: hay que
   añadirlo).
6. `AccountSavingsProjectionDTO`: `interestRate` y `aer` devuelven la media de
   hoy; la tarjeta de la web la enseña sin peticiones nuevas.

## Web

1. Tipos en `lib/entities/account`, `normalizeInterestConfig` y formularios.
2. Diálogo Intereses: debajo de TIN/TAE, sección "Tramos por saldo y fecha" con un
   bloque por fecha y filas "Hasta / TIN / TAE". La última fila es "Resto".
   Botones "Añadir tramo" y "Añadir cambio de fecha" (copia el periodo anterior).
   En móvil, filas apiladas.
3. Resumen del campo en el formulario de cuenta: TIN de los tramos de hoy y
   fecha del próximo cambio.
4. Preset Revolut: sigue sin poner tasas, porque dependen del plan y de la fecha.

## Android

1. Copiar el motor: `SavingsInterestConfig.kt`, `SavingsProjectionEngine.kt`.
2. Columna nueva en `AccountEntity` (Room 21 → 22, con migración).
3. Sync: `SyncDtos`, `SyncPush`, `SyncChanges`, `DiffInterest`. Si el servidor
   no manda el campo, ni se compara ni se baja.
4. `InterestDraft` y pantalla de intereses.
5. `REVOLUT_INSTANT_ACCESS` sigue con capitalización `NONE`: pasar a `DAILY`,
   como la web. No depende de los tramos, puede ir antes.

## Tests

- Los mismos casos en Java y Kotlin: 2999, 3000, 3001 y 5000 €; el día antes y
  el día del cambio; saldo que cruza 3000 € por un depósito; redondeo diario.
- 1000 € al 2,72 % con capitalización diaria = 27,57 € al año (ejemplo de
  Revolut).
- Sin periodos, los resultados de hoy no cambian.
- Un cliente que no manda el campo no borra los tramos.

## Orden

1. Backend, compatible con los clientes actuales; desplegar.
2. Web.
3. Android.

## Fuera de alcance

Desde el 2027-01-25 los 3000 € son para **todas** las cuentas Instant Access
juntas. Aquí los tramos son por cuenta: con varias cuentas hay que repartir el
límite a mano.

## Decidido (2026-12-25)

- Solo hay una cuenta Instant Access: el límite compartido no afecta.
- El primer periodo empieza el **2026-12-26** (el correo dice que la tasa
  aparece el 24/12 y se calcula "a los dos días"). Comprobarlo con el interés
  que abone Revolut.
