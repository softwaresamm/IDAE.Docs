---
sidebar_position: 3
release_version: "0.14.0"
release_module: "SAFE"
---

# Creación de Créditos y Cambio de Estado

Este documento describe cómo crear un crédito desde SAFE web, cómo se proyectan sus cuotas y cómo se cambia su estado. Antes de este cambio SAFE solo mostraba los créditos migrados del sistema anterior (`app_febancol`). Ahora el analista registra el crédito, revisa la proyección de capital, interés y saldo de cada cuota, y lo guarda en estado **REGISTRADA** con su plan de pagos. El cálculo es el mismo del sistema anterior (VB6).

## Referencias

- [SO-2267: Crear créditos con proyección de cuotas y cambiar su estado en SAFE web](https://softwaresamm.atlassian.net/browse/SO-2267)
- [SO-2342: Visualizar apalancamiento y registrar descuentos de nómina al crear un crédito](https://softwaresamm.atlassian.net/browse/SO-2342)

## Información de Versiones

### Versión de Lanzamiento

:::info **FEB V.0.14.0**
:::

:::note Apalancamiento y descuentos de nómina (SO-2342)
El apalancamiento y los descuentos de nómina se agregan después de la versión 0.14.0. Su versión de lanzamiento aún no está definida: actualice esta sección con la versión del release que los incluya.
:::

### Versiones Requeridas

| Aplicación       | Versión Mínima | Descripción                                                                                                   |
| ---------------- | -------------- | ------------------------------------------------------------------------------------------------------------- |
| SAFE FrontendWeb | >= 0.14.0      | Pantalla **Nuevo crédito** y acción **Cambiar estado** en la lista de créditos                                |
| SAFE Backend     | >= 0.14.0      | Endpoints de proyección, creación y cambio de estado del crédito                                              |
| SAFE DB Objects  | >= 0.14.0      | Columna `cre.loan.id_paymentType`, tabla `cre.loanParameter`, SP `cre.loanParameter_next_code` y migración 33 |
| SAFE DB Objects  | SO-2342        | Columna `cre.loan.payrollDiscounts` (tabla, tipo, SP y vistas) y migraciones 37 y 38 (ver el Paso 5)          |

## Requisitos Previos

Antes de crear créditos, asegúrese de tener:

- La base `pro_safe` actualizada con `UTIL.DBUpgrader`, incluidos los objetos de `cre.loan` (columna `id_paymentType`) y de `cre.loanParameter`.
- Los parámetros de crédito cargados en `cre.loanParameter`, ya sea con la migración `Migration/33_loanParameter.sql` (desde `PARAMETRO` del sistema anterior) o con `DML/08_loanParameter.sql`.
- Las líneas de crédito configuradas en **Configuración → Catálogos de Créditos → Línea de Crédito**, con su forma de pago, tasa, plazo máximo y marcadas como **Activa**.
- Un usuario de SAFE con acceso al módulo de **Créditos**.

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
| `payrollDiscounts`   | Cuerpo | Descuentos mensuales de nómina fuera de SAFE, tomados del desprendible (opcional, ≥ 0)   |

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
- `leverage` trae el apalancamiento del asociado y el porcentaje de descuentos de nómina (ver el Paso 5). Las razones son fracciones: `1` equivale a 100 %.
  :::

Los otros endpoints son:

| Método | Ruta                               | Uso                                                            |
| ------ | ---------------------------------- | -------------------------------------------------------------- |
| `POST` | `/safe/api/loan/create`            | Crea el crédito con sus cuotas. Responde `201` con el crédito. |
| `PUT`  | `/safe/api/loan/{id}/state`        | Cambia el estado. Cuerpo: `idLoanState` y `rejectionReason`.   |
| `GET`  | `/safe/api/loan-parameter/current` | Devuelve los parámetros de crédito activos de la empresa.      |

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
| Descuentos de nómina     | No            | Valor mensual de los descuentos del desprendible, fuera de SAFE. Solo informativo (ver Paso 5)   |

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

### Paso 5: Revisar el apalancamiento y los descuentos de nómina

Al proyectar las cuotas, sobre el resumen aparece un bloque con el apalancamiento del asociado. Es **solo informativo**: ninguna alerta impide crear el crédito. Junto a cada concepto hay un ícono ⓘ que muestra su explicación al pasar el mouse o al enfocarlo con el teclado.

| Concepto                          | Cómo se calcula                                                                                                                   |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Ahorros y aportes                 | Suma de los movimientos activos en estado CAUSADO, según lo que afecta cada tipo de operación (1 ahorros, 2 aportes). Los créditos suman y los débitos restan. |
| Cartera vigente                   | Suma del saldo de capital de los créditos del asociado en estado EN PROCESO.                                                      |
| Apalancamiento actual             | Cartera vigente ÷ (ahorros + aportes). 100 % significa que el asociado debe lo mismo que tiene ahorrado.                          |
| Apalancamiento con este crédito   | (Cartera vigente + monto del crédito − créditos que se recogen) ÷ (ahorros + aportes).                                            |
| Apalancamiento permitido          | Tope del tipo de contrato del asociado (`aso.contractType.maxLoanPercentage`, en porcentaje).                                     |
| Cupo disponible                   | (Permitido − actual) × aportes, nunca negativo. Si es menor o igual al monto pedido se muestra una alerta informativa.            |
| Descuentos sobre el sueldo neto   | Descuentos de nómina digitados ÷ sueldo neto del asociado (`aso.associate.netSalary`).                                            |

El campo **Descuentos de nómina (desprendible)** registra lo que el asociado tiene descontado en nómina por conceptos ajenos a SAFE. Se guarda en el crédito (`cre.loan.payrollDiscounts`). Por política interna, un asociado con descuentos por encima del **50 %** del sueldo neto es un riesgo: en ese caso SAFE muestra una alerta, pero no restringe la creación.

Al crear el crédito SAFE también guarda el apalancamiento actual, los ahorros, los aportes y la cartera del asociado en `cre.loan` (`leverage`, `totalSavings`, `totalContributions` y `totalObligations`).

:::important Importante
Los saldos de ahorros y aportes se toman de los movimientos, no de las columnas `totalSavings` y `totalContributions` del asociado. Para que ambos coincidan, la migración `Migration/37_associateBalanceAdjustment.sql` inserta un movimiento de ajuste por cada asociado descuadrado: operación 25 (Ajuste Contable) para ahorros y operación 41 (Ajuste Contable de Aportes) para aportes. Los ajustes quedan con usuario `migration` y concepto _Ajuste de conciliacion de ahorros_ o _de aportes_.
:::

:::warning Atención
Haga un respaldo de la base antes de ejecutar la migración 37: inserta miles de movimientos de ajuste (unos 2.700 en la base de pruebas). La migración 38 convierte `aso.contractType.maxLoanPercentage` de razón heredada (1 = 100 %) a porcentaje (100 = 100 %); ejecútela después de la 05.
:::

```sql title="Verificar los movimientos de ajuste de la conciliación"
SELECT [id_operationType], [id_movementType], COUNT(*) AS [total]
FROM [mov].[movement]
WHERE [user] = N'migration' AND [concept] LIKE N'Ajuste de conciliacion%'
GROUP BY [id_operationType], [id_movementType];
```

### Paso 6: Crear el crédito

El botón **Crear crédito** se habilita solo cuando la proyección corresponde a los datos actuales del formulario; si cambia cualquier dato, debe proyectar de nuevo. Al crear:

- El crédito queda en estado **REGISTRADA**, con código **AAMM-NNNN**.
  - AAMM son el año y el mes actuales.
  - NNNN es un consecutivo que se reinicia cada mes, continuando desde el código más alto ya existente de ese mes.
- El monto y el plazo aprobados son iguales a los solicitados.
- Se guardan todas las cuotas en estado **PENDIENTE**, salvo la cuota 0 (primas y mixto), que queda **PAGADA** como en el sistema anterior.
- Si algo falla, no se guarda ni el crédito ni sus cuotas.

### Paso 7: Cambiar el estado de un crédito

En la lista de créditos, en **Acciones**, haga clic en **Cambiar estado** y seleccione el nuevo estado.

:::important Importante
Por ahora se permite pasar de cualquier estado a cualquier otro, y lo puede hacer cualquier usuario con acceso al módulo. El flujo de estados con reglas se definirá en otro requerimiento. Cambiar el estado no modifica montos, saldos ni cuotas, y no genera movimientos ni descuentos.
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
| Asociado sin ahorros ni aportes | `leverage.base = 0`        | El apalancamiento actual y el proyectado se muestran como "—" (no hay base para dividir), el cupo disponible es 0 y aparece la alerta de apalancamiento |
| Tipo de contrato sin tope   | `maxLoanPercentage` vacío      | El apalancamiento permitido y el cupo se muestran como "—" y no se evalúa la alerta de apalancamiento |
| Asociado sin sueldo neto    | `netSalary` vacío o 0          | El porcentaje de descuentos se muestra como "—" y no se evalúa la alerta del 50 %                    |

## Resultado Esperado

Una vez creado el crédito:

1. **Crédito registrado**: aparece en la lista de créditos en estado **REGISTRADA**, con su código AAMM-NNNN y su forma de pago.
2. **Plan de cuotas**: la pestaña **Cuotas** del detalle muestra las cuotas proyectadas, con saldo final en 0 (ver [Cuotas de los Créditos](./loan-installments.md)).
3. **Cambio de estado**: la acción **Cambiar estado** actualiza el estado en la lista; al rechazar, el detalle muestra el motivo.

4. **Apalancamiento y descuentos**: al proyectar las cuotas se muestra el apalancamiento actual, el proyectado, el permitido, el cupo disponible y el porcentaje de descuentos de nómina sobre el sueldo neto, con alertas informativas que no impiden crear el crédito.

Para el detalle de las tablas consulte el diccionario de datos: [`cre.loan`](./database/cre/loan.md), [`cre.loanParameter`](./database/cre/loan-parameter.md) y [`aso.contractType`](./database/aso/contract-type.md).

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

### El apalancamiento aparece como "—" o el permitido es muy alto o muy bajo

Verifique que:

- El asociado tenga ahorros y aportes registrados como movimientos; sin base no se puede calcular el apalancamiento (ver el Paso 5).
- Se hayan ejecutado las migraciones 37 y 38 de DBObjects y los movimientos del asociado coincidan con sus saldos.
- El tipo de contrato del asociado tenga un valor en `maxLoanPercentage` expresado en porcentaje (100 equivale a 100 %). Un valor heredado de 1 sin convertir se lee como 1 %.

### El plazo es rechazado en un crédito con primas o mixto

Verifique que:

- El plazo sea múltiplo de 6 (6, 12, 18, 24…).
- El plazo no supere el plazo máximo de la línea elegida.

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

### Escenario 5: Apalancamiento y descuentos de nómina

**Criterio de aceptación:** Como analista de crédito, debería ver el apalancamiento del asociado y registrar sus descuentos de nómina, para evaluar el riesgo sin que el sistema impida crear el crédito.

**Precondiciones:** Formulario Nuevo crédito abierto, un asociado con ahorros, aportes y sueldo neto, y su tipo de contrato con un tope en `maxLoanPercentage`.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Seleccionar el asociado, diligenciar el crédito, escribir los descuentos de nómina del desprendible y proyectar las cuotas | Aparece el bloque con ahorros, aportes, cartera vigente, apalancamiento actual, con este crédito, permitido, cupo disponible y porcentaje de descuentos |
| 2 | Pasar el mouse sobre el ícono ⓘ de **Apalancamiento actual** | Se muestra una explicación de cómo se calcula |
| 3 | Escribir descuentos mayores al 50 % del sueldo neto y proyectar de nuevo | Aparece la alerta de descuentos de nómina; los botones **Proyectar cuotas** y **Crear crédito** siguen habilitados |
| 4 | Escribir un monto mayor al cupo disponible y proyectar | Aparece la alerta de apalancamiento y el crédito se puede crear |
| 5 | Crear el crédito y consultar `cre.loan` | `payrollDiscounts`, `leverage`, `totalSavings`, `totalContributions` y `totalObligations` quedan guardados con los valores de la proyección |
| 6 | Seleccionar un asociado sin ahorros ni aportes y proyectar | El apalancamiento actual y el proyectado muestran "—", y el ícono ⓘ explica que no hay base para calcularlos |
