---
sidebar_position: 2
release_version: "0.15.0"
release_module: "SAFE"
---

# Pagar Cuotas de Créditos desde los Movimientos del Asociado

Este documento describe cómo pagar una o varias cuotas de uno o varios créditos de un asociado al registrar sus movimientos. En la misma operación en que se registran los otros descuentos (aportes, ahorros, auxilios…), se pueden seleccionar cuotas pendientes de los créditos del asociado. El pago se aplica al crédito y cada movimiento generado queda enlazado a la cuota que pagó, de modo que es posible trazar qué movimiento pagó cada cuota.

## Referencias

- [SO-2279: Permitir pagar cuotas de créditos del asociado al registrar movimientos](https://softwaresamm.atlassian.net/browse/SO-2279)
- [SO-2287: Unificar la creación de movimientos desde el listado con la del asociado](https://softwaresamm.atlassian.net/browse/SO-2287)

## Información de Versiones

### Versión de Lanzamiento

:::info **FEB V.0.15.0**
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción                                                     |
| ------------- | -------------- | --------------------------------------------------------------- |
| SAFE          | >= v0.15.0     | Plataforma SAFE (frontend y API)                                |
| BASE DE DATOS | SO-2279        | Objetos de `mov.movement` actualizados (columnas, tipo, SP y vistas) |

## Requisitos Previos

Antes de usar la funcionalidad, asegúrese de tener:

- La aplicación y la base de datos actualizadas a las versiones indicadas en la tabla anterior
- Un usuario autorizado para ingresar a la plataforma
- Un asociado con al menos un crédito en estado **EN PROCESO** con cuotas pendientes

:::important Importante
Solo se listan y se pagan los créditos en estado **EN PROCESO**. Un crédito recién creado queda en estado **REGISTRADA** y no aparece para pago: primero debe cambiarse su estado a **EN PROCESO** desde **Cartera y Créditos > Créditos**, con la acción de cambiar estado.
:::

## Información del Servicio

No aplica para esta funcionalidad.

## Configuración

### Paso 1: Actualizar la base de datos

La tabla de movimientos (`mov.movement`) incorpora las columnas `id_loan` e `id_loanInstallment` para enlazar cada movimiento con el crédito y la cuota que pagó. Ejecute, en este orden, los scripts del repositorio `IDAE.SAFE.DBObjects`:

```sql title="Orden de ejecución de los objetos de mov.movement"
-- 1. Columnas, llaves foráneas e índice
--    Tables/mov.movement/DDL/Alter.sql
-- 2. Eliminar los procedimientos que dependen del tipo tabla
DROP PROCEDURE IF EXISTS [mov].[movement_ins_bulk];
DROP PROCEDURE IF EXISTS [mov].[movement_upd_bulk];
-- 3. Recrear el tipo tabla, los procedimientos y las vistas
--    Types/mov.movement/mov.movement_typ.sql
--    StoredProcedures/mov.movement/mov.movement_ins_bulk.sql
--    StoredProcedures/mov.movement/mov.movement_upd_bulk.sql
--    Views/mov.movement/mov.movement_view.sql
--    Views/mov.movement/mov.movement_view_base.sql
```

:::note Información
El detalle de las columnas y relaciones está en el diccionario de datos: [mov.movement](./database/mov/movement.md) y [cre.loanInstallment](./database/cre/loan-installment.md).
:::

### Paso 2: Pasar el crédito a EN PROCESO

1. Ingrese a **Cartera y Créditos > Créditos** y ubique el crédito del asociado.
2. Use la acción de cambiar estado y seleccione **EN PROCESO**.

### Paso 3: Registrar el pago de las cuotas

1. Ingrese a **Cartera y Créditos > Movimientos** y haga clic en **Nuevo movimiento** (o hágalo desde los movimientos del asociado, que lo trae ya seleccionado).
2. En **Asociado**, busque y seleccione el asociado por documento o nombre (al menos 3 caracteres). Al seleccionarlo se muestran sus otros descuentos y las cuotas de sus créditos **EN PROCESO**. Si cambia de asociado, el formulario se reinicia con los datos del nuevo asociado.
3. Seleccione la **Fecha** del movimiento.
4. Si aplica, seleccione los **Otros descuentos** a registrar, como hasta ahora.
5. En la sección **Créditos**, seleccione las cuotas a pagar de cada crédito. Las cuotas se pagan **completas y en orden**:
   - al marcar una cuota se marcan también todas las anteriores;
   - al desmarcar una cuota se desmarcan también todas las siguientes.
6. Si el pago se toma de los ahorros del asociado, active **Pagar con ahorros** en el crédito. La sección muestra los **ahorros disponibles para pagar cuotas** y avisa si no alcanzan.
7. Presione **Crear**. Los otros descuentos y los pagos de cuotas se guardan en una sola transacción: se guarda todo o nada. Al crear o cancelar, la aplicación regresa a los movimientos del asociado seleccionado.

:::tip Consejo
Se puede registrar solo el pago de cuotas, sin seleccionar otros descuentos.
:::

## Video

- [Video: Pagar cuotas de créditos desde los movimientos del asociado](https://youtu.be/ROxZ445bNus)
- [Video: Crear el movimiento desde el listado seleccionando el asociado](https://youtu.be/KBodAPo7MPo)

## Casos Especiales

:::note Comportamientos Predefinidos
Por cada cuota pagada se generan movimientos separados de capital e interés, con la misma convención de signos que el aplicativo anterior y los datos migrados.
:::

| Caso                           | Tipo de operación         | Tipo de movimiento | Descripción                                                                                                   |
| ------------------------------ | ------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------- |
| Capital de la cuota            | Cuota Capital (45)        | DEBITO             | Disminuye el saldo de capital del crédito. En cartera, CREDITO aumenta la deuda (otorgamiento) y DEBITO la disminuye |
| Interés de la cuota            | Cuota Interes (46)        | CREDITO            | Acumula el interés pagado del crédito                                                                         |
| Pago con ahorros               | TRASLADO A PRESTAMO (16)  | DEBITO             | Un movimiento por cuota por el total (capital + interés); disminuye los ahorros del asociado                   |
| Cuota con capital o interés en 0 | —                       | —                  | No se genera el movimiento de valor 0                                                                         |
| Movimiento que pagó una cuota  | —                         | —                  | No se puede editar ni eliminar desde Movimientos ni desde la API                                              |

:::important Identificación de catálogos
Las operaciones (45, 46, 16), los tipos de movimiento (1 DEBITO, 2 CREDITO), el estado de movimiento (2 CAUSADO) y los estados de crédito (4 EN PROCESO, 9999 FINALIZADA) se identifican **por su id** en la API. Renombrarlos desde **Preferencias** no afecta el pago de cuotas. Desactivarlos o eliminarlos sí lo afecta, porque los movimientos se seguirían generando con esos ids.
:::

:::note Campo "afecta a" del tipo de operación
El tipo de operación tiene el campo `id_affects`, que indica qué saldo afecta: 1 AHORROS, 2 APORTES, 3 CAPITAL CARTERA, 4 INTERES CARTERA, etc. Este campo **no se muestra en Preferencias > Tipo de Operación**. El pago de cuotas no lo usa; lo usaba el aplicativo anterior para actualizar saldos y será relevante cuando se implemente el recálculo de saldos.
:::

## Resultado Esperado

Una vez registrado el pago:

1. **Movimientos enlazados**: por cada cuota se crean los movimientos de capital e interés (y de traslado de ahorros si aplica), con el crédito y la cuota que pagaron y el código del crédito como referencia.
2. **Cuotas pagadas**: las cuotas seleccionadas quedan en estado **PAGADA**.
3. **Crédito actualizado**: disminuye el saldo de capital, aumenta el interés pagado, disminuyen las cuotas pendientes, se registra la fecha del último pago y la próxima cuota pasa a ser la siguiente pendiente.
4. **Crédito finalizado**: si no quedan cuotas pendientes, el crédito pasa a estado **FINALIZADA**.
5. **Ahorros descontados**: si se pagó con ahorros, se descuenta el total trasladado de los ahorros del asociado.
6. **Movimientos de solo lectura**: en el listado de movimientos, los que pagaron una cuota no muestran las acciones de editar y eliminar, y su detalle indica el pago de crédito.

## Resolución de Problemas

### El crédito no aparece en la sección Créditos

Verifique que:

- El crédito esté en estado **EN PROCESO** (un crédito **REGISTRADA** o **APROBADA** no se lista)
- El crédito tenga cuotas en estado **PENDIENTE**
- El crédito pertenezca al asociado del movimiento

### No se puede activar "Pagar con ahorros" o el pago es rechazado por ahorros insuficientes

Revise que:

- El asociado tenga ahorros disponibles mayores a $0 (se muestran en la sección **Créditos**)
- El total de las cuotas a pagar con ahorros no supere los ahorros disponibles

:::warning Saldo de ahorros
El pago con ahorros valida contra el saldo de ahorros guardado en el asociado (`aso.associate.totalSavings`), que proviene de la migración. La aplicación **aún no actualiza ese saldo** al registrar movimientos de ahorro, por lo que un asociado creado desde la web tiene ahorros en $0 aunque tenga movimientos de ahorro registrados.
:::

### No se puede editar o eliminar un movimiento

Confirme si el movimiento pagó una cuota de crédito (su detalle muestra **Pago de crédito**). Estos movimientos son de solo lectura para no descuadrar el estado del crédito; aún no existe una reversión del pago.

### Error al pagar: la cuota ya no está pendiente

Confirme que otra persona no haya pagado la misma cuota mientras se diligenciaba el formulario. Recargue la página para ver las cuotas pendientes actualizadas.

## Errores Conocidos

No aplica para esta funcionalidad.

## QA — Pruebas

### Escenario 1: Créditos EN PROCESO y selección de cuotas en orden

**Criterio de aceptación:** Como auxiliar de cartera Debería ver, al crear un movimiento, los créditos EN PROCESO del asociado con sus cuotas pendientes, y que al seleccionar una cuota queden seleccionadas también las anteriores Para registrar pagos de cuotas completas y en orden.

**Precondiciones:** Asociado con créditos en estado **EN PROCESO** y cuotas pendientes.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Abrir **Nuevo movimiento** y seleccionar el asociado | La sección **Créditos** lista solo los créditos **EN PROCESO** con sus cuotas pendientes y los ahorros disponibles |
| 2 | Marcar la cuota N° 4 de un crédito | Quedan marcadas también las cuotas N° 1 a N° 3 |
| 3 | Desmarcar la cuota N° 2 | Se desmarcan también las cuotas siguientes |

### Escenario 2: Actualización del crédito

**Criterio de aceptación:** Como auxiliar de cartera Debería ver, al confirmar el pago, las cuotas en estado PAGADA y el crédito con el saldo de capital, el interés pagado, las cuotas pendientes y las fechas de pago actualizados, y FINALIZADA cuando no queden cuotas Para mantener la cartera del asociado al día.

**Precondiciones:** Pago de cuotas registrado con **Crear**.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Revisar la pestaña **Cuotas** del crédito en **Cartera y Créditos > Créditos** | Las cuotas pagadas quedan en estado **PAGADA** |
| 2 | Revisar el **Detalle** del crédito | Se actualizan el saldo de capital, los intereses pagados, las cuotas pendientes, la próxima cuota y el último pago |
| 3 | Pagar la última cuota pendiente de un crédito | **El crédito pasa a FINALIZADA** con saldo $ 0 y deja de listarse en **Nuevo movimiento** |

### Escenario 3: Movimientos enlazados a la cuota

**Criterio de aceptación:** Como auxiliar de cartera Debería encontrar, por cada cuota pagada, un movimiento de capital y uno de interés enlazados al crédito y a la cuota Para trazar qué movimiento pagó cada cuota.

**Precondiciones:** Pago de cuotas registrado.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Revisar **Movimientos** del asociado | Por cada cuota hay un movimiento **Cuota Capital (DEBITO)** y uno **Cuota Interes (CREDITO)**, con el número de cuota y el crédito en el concepto y el código del crédito como referencia |
| 2 | Revisar la cuota con interés $ 0 | Solo se genera el movimiento de capital |
| 3 | Abrir **Ver detalles** de un movimiento de cuota | Se muestra el bloque **Pago de crédito** con el crédito que pagó |

### Escenario 4: Pago con ahorros

**Criterio de aceptación:** Como auxiliar de cartera Debería poder pagar las cuotas con los ahorros del asociado, y recibir un rechazo cuando los ahorros no alcancen Para usar los ahorros como fuente de pago sin dejarlos en negativo.

**Precondiciones:** Asociado con ahorros disponibles mayores a $ 0.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Marcar cuotas por un total mayor a los ahorros disponibles y activar **Pagar con ahorros** | Se muestra el aviso: *Los ahorros no alcanzan para el traslado* |
| 2 | Presionar **Crear** | **El pago se rechaza** con el mensaje de validación: *Los ahorros del asociado ($ 345.253) no alcanzan para el traslado de $ 350.508* |
| 3 | Dejar cuotas por un total menor a los ahorros, con **Pagar con ahorros** activo, y presionar **Crear** | Se registra un **TRASLADO A PRESTAMO (DEBITO)** por cuota, además de los de capital e interés |
| 4 | Abrir de nuevo **Nuevo movimiento** con el asociado | Los ahorros disponibles se descuentan con el total trasladado |

### Escenario 5: Movimientos de solo lectura

**Criterio de aceptación:** Como auxiliar de cartera Debería ver que los movimientos que pagaron una cuota no se pueden editar ni eliminar Para evitar descuadres entre los movimientos y el estado del crédito.

**Precondiciones:** Pago de cuotas registrado.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Revisar las acciones del listado de **Movimientos** | **Los movimientos que pagaron una cuota solo tienen Ver detalles**; los demás muestran editar y eliminar |
| 2 | Abrir el detalle de un movimiento de cuota | Se indica: *Este movimiento pagó una cuota y no se puede editar ni eliminar* |

### Escenario 6: Seleccionar el asociado al crear un movimiento desde el listado general

**Criterio de aceptación:** Como usuario de SAFE Debería seleccionar el asociado al crear un movimiento desde el listado general Para registrar sus movimientos sin ir primero al asociado.

**Precondiciones:** Usuario autorizado y asociados registrados.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | En **Cartera y Créditos > Movimientos**, hacer clic en **Nuevo movimiento** | **Se abre el formulario de nuevo movimiento con el campo Asociado** para seleccionarlo primero |
| 2 | Escribir 2 caracteres en **Asociado** | No se sugieren asociados |
| 3 | Escribir el documento o el nombre del asociado (ej. `1026250515`) y seleccionarlo | **El asociado queda seleccionado** sin haber ingresado primero desde el asociado |

### Escenario 7: Otros descuentos y cuotas de créditos del asociado seleccionado

**Criterio de aceptación:** Como usuario de SAFE Debería ver, al seleccionar el asociado, sus otros descuentos y las cuotas de sus créditos en proceso, igual que al ingresar desde el asociado Para tener un único flujo de registro.

**Precondiciones:** Asociado con otros descuentos configurados y un crédito en estado **EN PROCESO**.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Seleccionar el asociado en **Nuevo movimiento** desde el listado general | Se muestran sus **Otros descuentos** y, en **Créditos**, solo sus créditos **EN PROCESO** con las cuotas pendientes |
| 2 | Ingresar a los movimientos del mismo asociado y hacer clic en **Nuevo movimiento** | **Se muestra el mismo formulario con los mismos descuentos y créditos**, con el asociado ya seleccionado |

### Escenario 8: Cambiar el asociado seleccionado

**Criterio de aceptación:** Como usuario de SAFE Debería poder cambiar el asociado seleccionado y ver actualizados sus descuentos y créditos Para corregir una selección equivocada.

**Precondiciones:** Dos asociados con descuentos o créditos diferentes.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Con un asociado seleccionado, marcar un descuento y una cuota | Quedan marcados |
| 2 | Quitar el asociado y seleccionar otro | **El formulario se reinicia**: no queda nada marcado y se muestran los descuentos, créditos y ahorros disponibles del nuevo asociado |
| 3 | Hacer clic en **Cancelar** | Se regresa a los movimientos del asociado seleccionado, sin registrar movimientos |
