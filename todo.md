## 📦 FEATURES

### 🏠 Home

- [ ] Guardar los filtros de las cards en config
- [ ] Calculadora en Android: sigue con el interruptor "Distinto cada mes" y un campo por mes; decidir si pasa al selector de mes de la web (ver `plans/PLAN-calculator-per-month.md`)
- [ ] Add calendar
- [ ] Modo offline
- [ ] Implementar card/dashboard para saber cuánto se ha gastado en un rango de fecha
- [ ] Si estas trabajando con un Form Dialog y de repente das click afuera, deberia salir un confirmation dialog de decirte q perderas los cambios

### 💳 Accounts

- [ ] No puedes editar el saldo inicial de una cuenta

### 💸 Transactions

- [ ] Transacción puede incluir foto
- [ ] Tabs y columns de Transactions deben ser sticky al hacer scroll
- [ ] Revisar que LastTransactions no sobreescriba si ya existe cache actualizado
- [ ] En rangos de fecha permitir seleccionar:
  - Mes (incluyendo mes actual)
  - Día (hoy)
  - Año (actual)
- [ ] Permitir type resume sin cuenta
- [ ] Importar desde un csv y exportar a un csv

### 🏷️ Categories

- [ ] Card de Transaction Category debe:
  - [ ] Mostrar cantidad de productos/transacciones
  - [ ] Al hacer click en el chip → abrir tabla filtrada por esa categoría
- [ ] Desde autocomplete de category poder agregar una nueva
- [ ] Tooltip en categoría de la descripción (o nueva columna)
- [ ] Revisar que al editar una transaction con init salga init en el select
- [ ] Mobile el listado de categories, mas simple y con checkboxes para las acciones multiples
- [ ] Al borrar una categoría con movimientos, preguntar a qué categoría (mismo tipo) moverlos, o dejarlos en la borrada. Si no, el histórico sigue saliendo con la categoría borrada (caso real: Diezmo borrado y recreado, sus 8 movimientos quedaron en el viejo). Android lo trae en 0.4.7

### 💱 Currency

- [ ] Desde autocomplete de monedas poder agregar una nueva
- [ ] Mobile el listado de monedas, mas simple y con checkboxes para las acciones multiples

### 🎛️ UI / UX Improvements

- [ ] Agregar sticky tabs y columns en Transactions
- [ ] Fix Responsive tabs scrollable
- [ ] Fixed Footer se mueve al expandir filtros
- [ ] Quitar el override `.tab { !pb-2 }` de `src/styles/dashboard.css` cuando `@sito/dashboard-app` arregle el padding inferior de las tabs (sito8943/-sito-dashboard-app#133)

## 🐞 BUGS

- [ ] Cuando el backend falla en un query de manera silenciosa se toma del cache en vez de notificar
- [ ] Al pasar del modo online al offline, se reordenan los elementos

### 🏠 Home

- [ ] Crear Home Card: el título no persiste al volver (aunque viene de la BD)
- [ ] Crear home card → al volver sale sin nombre aunque viene de la BD

### 🔍 Filtros

- [ ] Filtro por descripcion esta roto
- [ ] Guardar filtros de las cards en config
- [ ] Filtrar por Nombre y Tipo devuelve resultados incorrectos

### 💸 Transactions

- [ ] LastTransactions sobreescribe cache actualizado
- [ ] Después de insertar una transacción el autocomplete de cuenta se pierde
