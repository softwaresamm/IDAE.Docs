---
sidebar_position: 3
release_version: "0.14.0"
release_module: "SAFE"
---

# Creación de Créditos y Cambio de Estado

Este documento describe cómo crear un crédito desde SAFE web, cómo se proyectan sus cuotas y cómo se cambia su estado. Antes de este cambio SAFE solo mostraba los créditos migrados del sistema anterior (`app_febancol`). Ahora el analista registra el crédito, revisa la proyección de capital, interés y saldo de cada cuota, y lo guarda en estado **REGISTRADA** con su plan de pagos. El cálculo es el mismo del sistema anterior (VB6).

Con el valor del crédito nuevo el analista también puede **recoger** (cancelar) créditos vigentes del mismo asociado y **pagar a proveedores**; lo que sobra es el valor que recibe el asociado.

## Referencias

- [SO-2267: Crear créditos con proyección de cuotas y cambiar su estado en SAFE web](https://softwaresamm.atlassian.net/browse/SO-2267)
- [SO-2323: Permitir recoger créditos vigentes y pagar proveedores con el valor de un nuevo crédito](https://softwaresamm.atlassian.net/browse/SO-2323)

## Información de Versiones

### Versión de Lanzamiento

:::info **FEB V.0.14.0**
:::

### Versiones Requeridas

| Aplicación       | Versión Mínima | Descripción                                                                                                   |
| ---------------- | -------------- | ------------------------------------------------------------------------------------------------------------- |
| SAFE FrontendWeb | >= 0.14.0      | Pantalla **Nuevo crédito** y acción **Cambiar estado** en la lista de créditos                                |
| SAFE Backend     | >= 0.14.0      | Endpoints de proyección, creación y cambio de estado del crédito                                              |
| SAFE DB Objects  | >= 0.14.0      | Columna `cre.loan.id_paymentType`, tabla `cre.loanParameter`, SP `cre.loanParameter_next_code` y migración 33 |

:::note Recoger créditos y pagar proveedores (SO-2323)
Esta parte requiere los tres repositorios con el cambio de SO-2323: los objetos de `IDAE.SAFE.DBObjects` (tablas `cre.loanPayoff` y `cre.loanSupplierPayment`, que deben aplicarse **antes** de desplegar el Backend), `IDAE.SAFE.Backend` e `IDAE.SAFE.FrontendWeb`. La versión de lanzamiento se confirma al liberar el cambio.
:::

## Requisitos Previos

Antes de crear créditos, asegúrese de tener:

- La base `pro_safe` actualizada con `UTIL.DBUpgrader`, incluidos los objetos de `cre.loan` (columna `id_paymentType`) y de `cre.loanParameter`.
- Los parámetros de crédito cargados en `cre.loanParameter`, ya sea con la migración `Migration/33_loanParameter.sql` (desde `PARAMETRO` del sistema anterior) o con `DML/08_loanParameter.sql`.
- Las líneas de crédito configuradas en **Configuración → Catálogos de Créditos → Línea de Crédito**, con su forma de pago, tasa, plazo máximo y marcadas como **Activa**.
- Un usuario de SAFE con acceso al módulo de **Créditos**.
- Para que los créditos migrados del sistema anterior conserven el detalle de lo que recogieron y de los proveedores que pagaron, las migraciones `Migration/35_loanPayoff.sql` y `Migration/36_loanSupplierPayment.sql` (SO-2323), que se ejecutan después de `30_loan.sql`.

:::important Importante
Si `cre.loanParameter` no tiene un registro activo para la empresa, SAFE no puede proyectar ni crear créditos y muestra el error _The loan parameters are not configured for this company_.
:::

## Información del Servicio

:::note Información
La pantalla **Nuevo crédito** usa dos endpoints. `simulate` proyecta las cuotas sin guardar nada y `create` guarda el crédito y sus cuotas en una sola transacción. Ambos reciben el mismo cuerpo. El frontend los consume a través de `/api/loans/simulate` y `/api/loans`.
:::

### Parámetros del Servicio

| Parámetro            | Valor  | Descripción                                                                              |
| -------------------- | ------ | ---------------------------------------------------------------------------------------- |
| `idAssociate`        | Cuerpo | Asociado titular del crédito                                                             |
| `idCreditLine`       | Cuerpo | Línea de crédito                                                                         |
| `idPaymentType`      | Cuerpo | Forma de pago: `1` cuota fija mensual, `2` pago con primas, `4` mensual y primas (mixto) |
| `idLoanPurpose`      | Cuerpo | Destino del crédito (opcional)                                                           |
| `requestedAmount`    | Cuerpo | Monto total del crédito; en el mixto incluye la parte en primas                          |
| `requestedTerm`      | Cuerpo | Plazo en meses                                                                           |
| `requestDate`        | Cuerpo | Fecha de la solicitud (`yyyy-MM-dd`)                                                     |
| `firstDueDate`       | Cuerpo | Fecha de la primera cuota (opcional; sin ella se calcula con el día de pago)             |
| `bonusPaymentAmount` | Cuerpo | Valor pagado con primas; solo para el mixto                                              |
| `isPayrollDeduction` | Cuerpo | Descontar por nómina                                                                     |
| `paidOffLoanIds`     | Cuerpo | Ids de los créditos del asociado que el nuevo crédito recoge (opcional)                  |
| `supplierPayments`   | Cuerpo | Pagos a proveedores, cada uno con `supplierName` y `amount` (opcional)                   |

### Request

```bash title="Proyectar las cuotas de un crédito mensual"
curl --location 'https://[servidor]/safe/api/loan/simulate' \
--header 'Authorization: Bearer [TOKEN]' \
--header 'Content-Type: application/json' \
--data '{
  "idAssociate": 7,
  "idCreditLine": 3,
  "idPaymentType": 1,
  "requestedAmount": 10000000,
  "requestedTerm": 12,
  "requestDate": "2026-11-17",
  "isPayrollDeduction": true
}'
```

### Response

```json title="Proyección (resumida)"
{
  "status": 200,
  "data": {
    "rate": 0.01916667,
    "installmentAmount": 940764,
    "advanceInterest": 0,
    "totalInterest": 1273410,
    "pendingInstallments": 12,
    "firstDueDate": "2026-12-15T00:00:00",
    "endDate": "2027-11-15T00:00:00",
    "installments": [
      {
        "number": 1,
        "dueDate": "2026-12-15T00:00:00",
        "capitalAmount": 761875,
        "interestAmount": 178889,
        "capitalBalance": 9238125,
        "accumulatedInterest": 178889,
        "periodDays": 28,
        "idInstallmentState": 1
      }
    ]
  }
}
```

:::tip Campos importantes

- `rate` es la tasa mensual en fracción: la tasa anual de la línea dividida entre 1.200.
- `installmentAmount` es la cuota mensual. En el pago con primas es el valor de la primera prima (capital + interés).
- `advanceInterest` es el interés anticipado de la cuota 0 (primas y mixto).
- `refinancedAmount`, `supplierPaymentAmount` y `totalReceived` desglosan el valor del crédito: capital recogido, pagos a proveedores y valor que recibe el asociado.
  :::

Los otros endpoints son:

| Método | Ruta                               | Uso                                                            |
| ------ | ---------------------------------- | -------------------------------------------------------------- |
| `POST` | `/safe/api/loan/create`            | Crea el crédito con sus cuotas. Responde `201` con el crédito. |
| `PUT`  | `/safe/api/loan/{id}/state`        | Cambia el estado. Cuerpo: `idLoanState` y `rejectionReason`.   |
| `GET`  | `/safe/api/loan-parameter/current` | Devuelve los parámetros de crédito activos de la empresa.      |
| `GET`  | `/safe/api/loan-payoff/all/id-loan/{idLoan}` | Lista los créditos que recoge el crédito `idLoan`.   |
| `GET`  | `/safe/api/loan-supplier-payment/all/id-loan/{idLoan}` | Lista los pagos a proveedores del crédito `idLoan`. |

## Configuración

### Paso 1: Cargar los parámetros de crédito

`cre.loanParameter` guarda el día de pago de las cuotas y el consecutivo del código de crédito. La migración toma `DiaPago`, `PeriodoActual` y `CreditoActual` de la tabla `PARAMETRO` del sistema anterior.

```sql title="Verificar los parámetros de crédito"
SELECT [dueDay], [currentPeriod], [currentLoanNumber]
FROM [cre].[loanParameter]
WHERE [isActive] = 1;
```

:::tip Consejo
Si no se ejecuta la migración, `DML/08_loanParameter.sql` crea un registro con día de pago 30 y sin consecutivo. Ajuste `dueDay` al día de pago real del fondo.
:::

### Paso 2: Registrar el crédito

En **Créditos**, haga clic en **Nuevo crédito** y diligencie el formulario:

| Campo                    | Obligatorio   | Observación                                                                                      |
| ------------------------ | ------------- | ------------------------------------------------------------------------------------------------ |
| Asociado                 | Sí            | Búsqueda por documento o nombre (mínimo 3 caracteres)                                            |
| Forma de pago            | Sí            | Cuota fija mensual, pago con primas o mensual y primas. **Cuotas fijas** aún no está disponible. |
| Monto                    | Sí            | En el mixto es el monto total                                                                    |
| Plazo (meses)            | Sí            |                                                                                                  |
| Línea de crédito         | Sí            | Filtrada por forma de pago y plazo (ver Paso 3)                                                  |
| Destino                  | No            |                                                                                                  |
| Valor a pagar con primas | Solo en mixto | Por defecto el 20 % del monto total; nunca más del 20 %                                          |
| Fecha de solicitud       | Sí            | Por defecto, hoy                                                                                 |
| Fecha primera cuota      | No            | Si se deja vacía, es el día de pago del mes de la solicitud o del siguiente si ya pasó           |
| Descontar por nómina     | —             | Marcado por defecto                                                                              |

:::tip Consejo
También puede abrir el formulario con el asociado ya seleccionado: `/loans/new?associateId={id}`.
:::

### Paso 3: Elegir la línea de crédito

La lista de líneas depende de lo que ya se diligenció, igual que el área depende de la empresa:

1. **Forma de pago**: aparecen las líneas configuradas con esa forma de pago. En el mixto aparecen además las líneas de cuota mensual, como en el sistema anterior.
2. **Plazo**: solo aparecen las líneas cuyo **plazo máximo** es igual o mayor al plazo escrito. El plazo mínimo de la línea no se tiene en cuenta.
3. **Disponibilidad**: solo aparecen las líneas marcadas como disponibles.

Las líneas se ordenan por el plazo máximo más cercano al plazo escrito y, entre ellas, por la menor tasa. Si después cambia la forma de pago o el plazo y la línea elegida ya no aplica, la línea se borra y debe escoger otra.

### Paso 4: Proyectar las cuotas

Haga clic en **Proyectar cuotas**. SAFE valida la solicitud y muestra el resumen (tasa, valor de la cuota, número de cuotas, intereses anticipados, total de intereses, primera y última cuota) y el plan de cuotas. Esta acción **no guarda nada**.

El cálculo usa tasas nominales y meses de 30 días (año de 360), como el sistema anterior:

| Forma de pago      | Cálculo                                                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cuota fija mensual | Cuota fija (sistema francés) redondeada hacia arriba al peso. El primer mes cobra interés por los días entre la solicitud y la primera cuota (máximo 30); los siguientes, 30 días. La última cuota ajusta el capital para dejar el saldo en 0. |
| Pago con primas    | Primas en junio y diciembre, en el día de pago. Número de primas = plazo ÷ 6, con capital en partes iguales. El interés es anticipado: la cuota 0 lleva el interés hasta la primera prima y cada prima lleva el del semestre siguiente.        |
| Mensual y primas   | El valor en primas se calcula como pago con primas y el resto como cuota fija mensual, con la misma tasa y plazo. Queda **un solo crédito** con un plan ordenado por fecha y un saldo total.                                                   |

:::note Información
El seguro de vida no se calcula y el tipo de tasa (anticipada o vencida) de la línea no se usa por ahora.
:::

### Paso 5: Recoger créditos y pagar proveedores (opcional)

Debajo de **Descontar por nómina**, el formulario muestra dos secciones. Ambas son opcionales y se diligencian antes de proyectar.

![Formulario Nuevo crédito con las secciones Créditos a recoger y Pagos a proveedores](./img/loan-payoff-form.png)

#### Créditos a recoger

Lista los créditos **EN PROCESO** del asociado, con su saldo de capital y sus cuotas pendientes. Marque los que el crédito nuevo debe cancelar. Si el asociado no tiene créditos en proceso, la sección lo indica.

#### Pagos a proveedores

Haga clic en **Agregar proveedor** y escriba el nombre del proveedor (máximo 500 caracteres) y el valor a pagar. Puede agregar varios renglones y quitarlos con el icono de papelera. Los proveedores son texto libre, como en el sistema anterior: no hay catálogo ni facturas.

![Pago a proveedor con el resumen del valor a recibir](./img/loan-supplier-payment.png)

#### Valor a recibir el asociado

Al elegir créditos o proveedores aparece un resumen:

| Concepto                    | Cálculo                                                          |
| --------------------------- | ---------------------------------------------------------------- |
| Créditos recogidos          | Suma del saldo de capital de los créditos marcados               |
| Pagos a proveedores         | Suma de los valores de los renglones de proveedores              |
| Valor a recibir el asociado | Monto − créditos recogidos − pagos a proveedores                 |

![Resumen con créditos recogidos y valor a recibir el asociado](./img/loan-payoff-summary.png)

:::important Importante
Solo se descuenta el **capital** de los créditos recogidos. No se restan los intereses causados, el interés anticipado, el seguro, el amparo ni otros descuentos. Si el valor a recibir queda negativo, el resumen se marca en rojo con el mensaje _Lo recogido y lo pagado a proveedores supera el monto del crédito_ y los botones **Proyectar cuotas** y **Crear crédito** se deshabilitan hasta corregirlo.
:::

![Valor a recibir negativo: los botones quedan deshabilitados](./img/loan-payoff-negative-remainder.png)

Si cambia de asociado, la selección de créditos a recoger se borra. La proyección de cuotas (Paso 4) muestra el mismo desglose.

### Paso 6: Crear el crédito

El botón **Crear crédito** se habilita solo cuando la proyección corresponde a los datos actuales del formulario; si cambia cualquier dato, debe proyectar de nuevo. Al crear:

- El crédito queda en estado **REGISTRADA**, con código **AAMM-NNNN**.
  - AAMM son el año y el mes actuales.
  - NNNN es un consecutivo que se reinicia cada mes, continuando desde el código más alto ya existente de ese mes.
- El monto y el plazo aprobados son iguales a los solicitados.
- Se guardan todas las cuotas en estado **PENDIENTE**, salvo la cuota 0 (primas y mixto), que queda **PAGADA** como en el sistema anterior.
- Si algo falla, no se guarda ni el crédito ni sus cuotas.
- Si eligió créditos a recoger o proveedores, se guardan en `cre.loanPayoff` y `cre.loanSupplierPayment`, y el crédito registra el capital recogido, los pagos a proveedores y el valor a recibir. El saldo de capital de cada crédito recogido lo toma el servidor, nunca el formulario.
- El servidor rechaza la solicitud si un crédito recogido está repetido, es de otro asociado, no está EN PROCESO o no tiene saldo; si un proveedor no tiene nombre o su valor no es mayor a 0; o si lo recogido más lo pagado a proveedores supera el monto.

### Paso 7: Cambiar el estado de un crédito

En la lista de créditos, en **Acciones**, haga clic en **Cambiar estado** y seleccione el nuevo estado.

:::important Importante
Por ahora se permite pasar de cualquier estado a cualquier otro, y lo puede hacer cualquier usuario con acceso al módulo. El flujo de estados con reglas se definirá en otro requerimiento. Cambiar el estado no modifica montos, saldos ni cuotas, salvo al pasar a **EN PROCESO** (ver más abajo).
:::

#### Pasar a EN PROCESO

Al pasar el crédito a **EN PROCESO** SAFE aplica, en una sola transacción, lo registrado en el Paso 5:

1. **Créditos recogidos**: por cada uno, con su saldo de capital vigente en ese momento, genera un movimiento de **Cancelación de Saldo de PTMO** (débito, ligado al crédito recogido), marca sus cuotas pendientes como **PAGADA**, deja su saldo y sus cuotas pendientes en 0 y lo pasa a **FINALIZADA**, con su historial de estados.
2. **Proveedores**: genera un movimiento **Pag. Prov.** (crédito) por cada renglón.
3. **Otorgamiento**: genera el movimiento **Otorgamiento de Crédito** (crédito) por el monto del crédito. Se genera una sola vez, también cuando el crédito no recoge ni paga nada.

Cada renglón guarda su fecha de aplicación (`appliedDate`), así que volver a pasar el crédito a EN PROCESO no duplica movimientos ni cancelaciones.

:::warning Atención
Como se usa el saldo de capital vigente al pasar a EN PROCESO, puede ser menor al mostrado al crear el crédito si el asociado pagó cuotas entremedio. Si con ese saldo lo recogido más los proveedores supera el monto, el cambio de estado se rechaza con un conflicto y no se aplica nada.
:::

## Video

- [Video: Crear créditos con proyección de cuotas y cambiar su estado en SAFE web](https://www.youtube.com/watch?v=qyW9MC4U44I)

## Casos Especiales

:::note Comportamientos Predefinidos
Algunas formas de pago y estados tienen reglas propias.
:::

| Caso                        | Campo/Valor                    | Descripción                                                                                          |
| --------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Pago con primas o mixto     | `requestedTerm`                | El plazo debe ser múltiplo de 6 para que el número de primas sea exacto y no queden saldos negativos |
| Mixto                       | `bonusPaymentAmount`           | Mayor a 0 y máximo el 20 % del monto total                                                           |
| Cuotas fijas (plazo fijo)   | `idPaymentType = 3`            | No disponible para crear créditos                                                                    |
| Rechazar un crédito         | `idLoanState = 99` (RECHAZADA) | Exige el motivo del rechazo y lo guarda en el crédito                                                |
| Aprobar un crédito          | `idLoanState = 3` (APROBADA)   | Guarda la fecha de aprobación con la fecha actual                                                    |
| Vencimiento en meses cortos | `dueDate`                      | Si el día de pago no existe en el mes (p. ej. 30 de febrero), la cuota vence el último día del mes   |
| Recoger un crédito          | `paidOffLoanIds`               | Solo créditos EN PROCESO del mismo asociado, con saldo, sin repetir; se cancela el capital al pasar a EN PROCESO |
| Pago a proveedor            | `supplierPayments`             | Nombre obligatorio (máximo 500 caracteres) y valor mayor a 0                                          |
| Valor a recibir negativo    | `totalReceived < 0`            | Se bloquea: lo recogido más lo pagado a proveedores no puede superar el monto del crédito             |
| Repetir EN PROCESO          | `appliedDate`                  | No duplica movimientos ni cancelaciones ya aplicados                                                  |
| Créditos migrados           | `SOL_RECOGIDA`, `SOL_PROVEEDOR` | Se migra el capital recogido (`TRecogido`) y los pagos a proveedores. Si el crédito está EN PROCESO o FINALIZADA, `appliedDate` es su fecha de aprobación para no repetir lo que el sistema anterior ya aplicó. Se omiten los renglones cuyo crédito no existe en SAFE |
| Pagos migrados con valor negativo | `amount < 0`             | El sistema anterior tiene 293; se migran tal cual para que la suma por crédito coincida con el total migrado |

## Resultado Esperado

Una vez creado el crédito:

1. **Crédito registrado**: aparece en la lista de créditos en estado **REGISTRADA**, con su código AAMM-NNNN y su forma de pago.
2. **Plan de cuotas**: la pestaña **Cuotas** del detalle muestra las cuotas proyectadas, con saldo final en 0 (ver [Cuotas de los Créditos](./loan-installments.md)).
3. **Cambio de estado**: la acción **Cambiar estado** actualiza el estado en la lista; al rechazar, el detalle muestra el motivo.
4. **Créditos recogidos y proveedores**: al pasar el crédito a EN PROCESO, los créditos recogidos quedan FINALIZADA con saldo 0 y sus cuotas PAGADA, y aparecen los movimientos de cancelación, de pago a proveedor y de otorgamiento.

### Movimientos generados

En **Movimientos**, filtrando por el asociado, aparecen los movimientos de la aprobación: el otorgamiento, el pago a proveedor y una cancelación de saldo por cada crédito recogido.

![Movimientos de otorgamiento, pago a proveedor y cancelación de saldo del crédito](./img/loan-payoff-movements.png)

Para el detalle de las tablas consulte el diccionario de datos: [`cre.loan`](./database/cre/loan.md), [`cre.loanParameter`](./database/cre/loan-parameter.md), [`cre.loanPayoff`](./database/cre/loan-payoff.md) y [`cre.loanSupplierPayment`](./database/cre/loan-supplier-payment.md).

## Resolución de Problemas

### No aparece ninguna línea de crédito

Verifique que:

- Exista al menos una línea disponible con la forma de pago elegida (o de cuota mensual, si el crédito es mixto).
- El plazo escrito no supere el plazo máximo de las líneas.
- Las líneas tengan marcado **Activa** en **Configuración → Catálogos de Créditos → Línea de Crédito**.

### El botón Crear crédito está deshabilitado

Confirme que:

- Proyectó las cuotas con el botón **Proyectar cuotas**.
- No cambió ningún dato del formulario después de proyectar; si lo hizo, vuelva a proyectar.

### Aparece "The loan parameters are not configured for this company"

Revise que:

- `cre.loanParameter` tenga un registro activo para la empresa (Paso 1).
- Se haya ejecutado `Migration/33_loanParameter.sql` o `DML/08_loanParameter.sql`.

### El plazo es rechazado en un crédito con primas o mixto

Verifique que:

- El plazo sea múltiplo de 6 (6, 12, 18, 24…).
- El plazo no supere el plazo máximo de la línea elegida.

### No aparece el crédito que quiero recoger

Verifique que:

- El crédito esté en estado **EN PROCESO** y sea del asociado seleccionado.
- El crédito tenga saldo de capital y cuotas pendientes.

### El valor a recibir sale negativo o el cambio a EN PROCESO se rechaza

Revise que:

- Lo recogido más lo pagado a proveedores no supere el monto del crédito.
- El saldo de capital de los créditos recogidos no haya cambiado desde que se creó el crédito; al pasar a EN PROCESO se usa el saldo vigente.

## Errores Conocidos

No aplica para esta funcionalidad.

## QA — Pruebas

### Escenario 1: Acceso a la plataforma y al formulario Nuevo crédito

**Precondiciones:** Usuario autorizado con acceso al módulo de Créditos.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Validar el acceso a la plataforma con un usuario autorizado | **La plataforma carga correctamente**, sin presentar errores de autenticación ni de navegación |
| 2 | Verificar el ingreso al formulario de administración de créditos | El formulario de Créditos carga correctamente y permite consultar las opciones disponibles |
| 3 | Verificar que se carguen los créditos que se encuentran creados en la plataforma | La grilla muestra correctamente los créditos registrados, con su información correspondiente |
| 4 | Seleccionar el botón **Nuevo crédito** y verificar la carga del formulario | El formulario de creación de créditos se muestra correctamente con los campos y opciones configurados |

### Escenario 2: Proyección de cuotas

**Criterio de aceptación:** Como analista de crédito, debería poder proyectar las cuotas de un crédito mensual, con primas o mixto antes de guardarlo, para revisar capital, interés y saldo de cada cuota. El saldo final debe quedar en 0.

**Precondiciones:** Formulario Nuevo crédito abierto y líneas de crédito configuradas.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Seleccionar el botón Asociados y realizar búsquedas utilizando el número de cédula o el nombre del asociado | El sistema permite buscar por ambos criterios y muestra los resultados que coinciden con la información ingresada |
| 2 | En el campo Forma de pago, seleccionar la opción Mensual y primas y posteriormente seleccionar otras formas de pago | Al seleccionar Mensual y primas, se visualiza el campo Valor monto primas. Al seleccionar otra forma de pago, el campo desaparece |
| 3 | Seleccionar la forma de pago Mensual y primas, diligenciar el valor del campo Valor monto primas y cambiar a otra forma de pago | El campo Valor monto primas desaparece al cambiar la forma de pago y no se presenta información residual que afecte el registro |
| 4 | Diligenciar los valores requeridos para la creación del crédito | Una vez completados los campos necesarios, se habilita el botón **Proyección de cuotas** |
| 5 | Intentar generar la proyección de cuotas sin diligenciar los campos necesarios para el cálculo | El sistema no permite generar la proyección y señala la información pendiente de diligenciar |
| 6 | Seleccionar el botón Proyección de cuotas y verificar el cálculo de acuerdo con la tasa de interés y el monto del crédito | **El sistema genera correctamente la proyección de cuotas**, teniendo en cuenta la tasa de interés y el monto ingresado |
| 7 | Verificar la información presentada en la tabla después de generar la proyección | La tabla muestra correctamente el número de cuotas, las fechas de pago, el capital, los intereses, el seguro, el total de la cuota, el saldo de capital y el estado |

### Escenario 3: Creación del crédito a partir de la proyección

**Criterio de aceptación:** Como analista de crédito, debería poder crear el crédito solo a partir de una proyección vigente, para que quede en estado REGISTRADA con su código AAMM-NNNN y todas sus cuotas.

**Precondiciones:** Proyección de cuotas generada.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Generar la proyección de cuotas y verificar el estado del botón Crear crédito | Una vez generada correctamente la proyección, se habilita el botón **Crear crédito** |
| 2 | Seleccionar el botón Crear crédito y confirmar la operación | **El sistema crea correctamente el crédito** y muestra un mensaje de confirmación con el código del crédito generado y su respectiva proyección de cuotas |
| 3 | Consultar la grilla de créditos después de crear un nuevo registro | El crédito creado aparece correctamente en la grilla, con la información correspondiente |
| 4 | Seleccionar un crédito registrado y consultar su información detallada | El sistema muestra correctamente la información adicional del crédito y la proyección de cuotas asociada |
| 5 | Crear un crédito con su respectiva proyección, salir del formulario y consultar nuevamente el registro | La información del crédito y la proyección de cuotas se conservan y se visualizan correctamente |
| 6 | Consultar el detalle de un crédito creado y comparar los valores de las cuotas con la proyección generada durante su creación | Los valores de capital, intereses, seguro, total de la cuota, saldo de capital y fechas de pago **corresponden a la proyección registrada** |

### Escenario 4: Cambio de estado del crédito

**Criterio de aceptación:** Como analista de crédito, debería poder cambiar el estado de un crédito desde la lista de créditos, para reflejar su avance. Rechazar exige un motivo y aprobar guarda la fecha de aprobación.

**Precondiciones:** Créditos registrados en la grilla.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Seleccionar un registro de la grilla y verificar que se permita realizar el cambio de estado del crédito | El sistema permite seleccionar el crédito y acceder a la opción para modificar su estado |
| 2 | Realizar el cambio de estado de un crédito seleccionado y confirmar la operación | **El sistema actualiza correctamente el estado del crédito** y refleja el cambio en la información del registro |

### Escenario 5: Recoger créditos y pagar proveedores

**Criterio de aceptación:** Como analista de crédito, debería poder seleccionar créditos EN PROCESO del asociado y agregar pagos a proveedores al solicitar un crédito, viendo el valor neto a recibir, y ver que al pasar el crédito a EN PROCESO los recogidos quedan FINALIZADOS con saldo cero y se generan los movimientos, sin duplicarse si se repite el cambio.

**Precondiciones:** Asociado con al menos un crédito EN PROCESO y una línea de crédito disponible.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | En **Nuevo crédito** seleccionar un asociado con créditos EN PROCESO | La sección **Créditos a recoger** lista esos créditos con su saldo de capital |
| 2 | Marcar un crédito a recoger y agregar un proveedor con nombre y valor | El resumen muestra créditos recogidos, pagos a proveedores y **Valor a recibir el asociado** = monto − recogido − proveedores |
| 3 | Subir el valor del proveedor hasta que lo recogido más lo pagado supere el monto | El valor a recibir se marca en rojo con el mensaje de error y los botones **Proyectar cuotas** y **Crear crédito** quedan deshabilitados |
| 4 | Corregir el valor, proyectar las cuotas y crear el crédito | La proyección muestra el desglose y el crédito queda **REGISTRADA** |
| 5 | Cambiar el estado del crédito a **EN PROCESO** | **El crédito recogido queda FINALIZADA con saldo 0** y sus cuotas PAGADA |
| 6 | Consultar **Movimientos** del asociado | Aparecen el otorgamiento, el pago a proveedor y la cancelación de saldo por cada crédito recogido |
| 7 | Cambiar el crédito a otro estado y de nuevo a **EN PROCESO** | No se generan movimientos ni cancelaciones adicionales |
