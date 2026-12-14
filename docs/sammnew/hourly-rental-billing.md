---
sidebar_position: 7
release_version: "7.1.28.0"
release_module: "SAMM New"
---

# Liquidación de alquileres por horas

Este documento describe cómo configurar y usar la liquidación de alquileres de equipos con tarifa por horas. La liquidación cobra solo las horas de cada despacho, en lugar del día completo hasta las 23:59. Así un mismo equipo puede despacharse varias veces en un día y cada ciclo se cobra por separado.

Hay dos periodos de alquiler por horas:

- **Hora-horómetro**: cobra las horas trabajadas según el horómetro del equipo (lectura de devolución − lectura de despacho).
- **Hora**: cobra las horas transcurridas entre el despacho y la devolución, se haya usado o no el equipo.

Además, cuando la devolución se ejecuta al cerrar el documento de entrada (devolución diferida), el sistema conserva el horómetro digitado en la devolución y permite confirmarlo o corregirlo al cerrar.

---

## Referencias

- [SO-2298: Mostrar horas a cobrar y confirmar horómetro al cerrar devoluciones de alquiler](https://softwaresamm.atlassian.net/browse/SO-2298)

## Información de Versiones

### Versión de Lanzamiento

:::info **v7.1.28.0**
:::

### Versiones Requeridas

| Aplicación  | Versión Mínima | Descripción                                                                                               |
| ----------- | -------------- | --------------------------------------------------------------------------------------------------------- |
| SAMMNEW     | >= 7.1.28.0    | Aplicación web (liquidación, cambio de estado, catálogo de tarifas)                                       |
| SAMM LOGICA | >= 5.6.31.0    | Lógica de negocio                                                                                         |
| CAPADATOS   | >= 2.1.25.0    | Capa de datos                                                                                             |
| BD          | >= C2.1.25.0   | Base de datos (incluye `SO_2297_1.sql` a `SO_2297_4.sql`: columna `horometro`, SP y periodos de alquiler) |
| SAMCORE     | >= 2.0.33.0    | Cálculo de la liquidación y de la devolución (`samcore.dll`)                                              |
| SAMMAPI     | >= 1.2.38.0    | API de SAMM                                                                                               |

## Requisitos Previos

Antes de iniciar la configuración, asegúrese de tener:

- Acceso a **Configuración** (parámetros generales), **Maestros** (subtipos de documento) y al catálogo de modelos y tarifas.
- Ejecutados en la base de datos los scripts del ticket SO-2297:
  - `SO_2297_1.sql`: agrega la columna `horometro` a `alq_detallealquiler_itemdocumento`.
  - `SO_2297_2.sql` y `SO_2297_3.sql`: procedimientos para guardar y consultar el horómetro de la devolución.
  - `SO_2297_4.sql`: renombra el periodo `Hora` a `Hora-horómetro` y crea el periodo `Hora` (horas transcurridas).
- Un modelo de equipo que maneje horómetro, si va a usar el periodo **Hora-horómetro**.

:::important Importante
Las tarifas que antes tenían el periodo **Hora** quedan como **Hora-horómetro**. Conservan el cobro por horómetro, así que no hay que reconfigurarlas. El nuevo periodo **Hora** solo aplica a las tarifas que se configuren con él.
:::

## Configuración

### Paso 1: Habilitar el horómetro en el modelo del equipo

En el catálogo de modelos de equipo, pestaña **Info Básica**, marque **Horometro = Sí**. Este parámetro indica que los equipos del modelo registran lecturas de horómetro. Con él, el despacho y la devolución piden la lectura y el periodo **Hora-horómetro** tiene datos para cobrar.

![Modelo de equipo con horómetro habilitado](./img/hourly-rental-model-hour-meter.png)

:::note
El periodo **Hora** no necesita horómetro: cobra por las fechas y horas de despacho y devolución.
:::

### Paso 2: Crear la tarifa con el periodo de alquiler

Cree una tarifa en el catálogo **Otros** con **Subtipo Catalogo = Tarifa de Alquiler** y elija el **Periodo alquiler**:

| Periodo        | Cómo se cobra                                                                                         |
| -------------- | ----------------------------------------------------------------------------------------------------- |
| Hora-horómetro | (horómetro de devolución − horómetro de despacho) × valor de la tarifa                                |
| Hora           | Horas transcurridas entre despacho y devolución × valor de la tarifa. Una hora iniciada se cobra completa: 2 h 10 min se cobran como 3 h |
| Dia            | Días calendario incluidos entre el corte inicial y el corte final                                     |
| Mes Dias       | Valor mensual / 30 × días                                                                             |
| Semana         | Valor semanal / 7 × días                                                                              |
| Mes Contable   | Mes calendario                                                                                        |
| Unidad         | Por unidad                                                                                            |

![Periodo de alquiler de la tarifa](./img/hourly-rental-rate-period.png)

### Paso 3: Relacionar la tarifa con el modelo

En la pestaña **Tarifas** del modelo de equipo, agregue la tarifa con **Tipo Tarifa = ElementoAlquilado**.

![Tarifa relacionada al modelo de equipo](./img/hourly-rental-model-rate.png)

#### Horas incluidas y horas adicionales

Al asignar las tarifas al equipo dentro del alquiler (pestaña **Configuracion** del alquiler), el campo **Horas Incluidas** define un mínimo de horas. Aplica igual para **Hora-horómetro** y para **Hora**:

| Horas Incluidas | Horas del ciclo            | Cobro                                                                                                     |
| --------------- | -------------------------- | --------------------------------------------------------------------------------------------------------- |
| 0               | Cualquiera                 | Horas × valor de la tarifa                                                                                |
| N > 0           | Menos o igual a N          | N × valor de la tarifa (mínimo de horas)                                                                  |
| N > 0           | Más de N                   | N × valor de la tarifa + horas por encima de N × valor de la tarifa **HoraAdicional** del equipo (si no tiene tarifa HoraAdicional, todas las horas se cobran a la tarifa base) |

Las horas de **Stand By** que se digiten en la liquidación se descuentan antes de calcular.

### Paso 4: Configurar el subtipo del alquiler

En **Maestros → Subtipos de documento**, edite el subtipo de tipo **Alquiler** (por ejemplo `ALQ`).

![Subtipo de documento de alquiler](./img/hourly-rental-rental-subtype.png)

| Parámetro                      | Descripción                                                                                                                                                                                        |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cargar Ítems a un alquiler tipo | Tipo de documento de alquiler al que pertenece el subtipo.                                                                                                                                         |
| Programar Planeadas            | Indica si se pueden agregar actividades en una programación de la OT. No afecta la liquidación.                                                                                                    |
| Bloquea Despacho               | Con **Sí**, los equipos y repuestos que se agregan al alquiler quedan con el despacho bloqueado. La pantalla de despacho los rechaza con el mensaje *"El elemento … tiene bloqueado el despacho"*. |
| **Ejecuta Devolución**         | **Sí**: la devolución mueve el equipo y registra la traza al guardarla. **No**: la devolución es **diferida**, es decir, el movimiento se ejecuta al cambiar el documento de entrada a un estado que afecta inventario (ver Paso 7). |
| Valor por defecto es urgente   | Valor por defecto del campo *es urgente* en los ítems del documento.                                                                                                                               |
| Ver centro de costo en items   | Muestra la columna centro de costo en los ítems del documento.                                                                                                                                     |
| Ver cantidad auxiliar          | Muestra la columna *cantidad auxiliar* en los ítems del documento. Es un multiplicador genérico del ítem; la liquidación por horas **no** la usa para guardar el horómetro.                        |
| Ver incoterm en items          | Muestra la columna Incoterm en los ítems del documento.                                                                                                                                            |
| Mostrar documento en pendiente | Muestra los documentos del subtipo en la bandeja de pendientes.                                                                                                                                   |

### Paso 5: Configurar el subtipo de entrada (devolución)

Edite el subtipo de tipo **Entrada** que se usa en la devolución (por ejemplo `RE`). Los parámetros comunes se comportan como en el Paso 4. El parámetro propio de este subtipo es **Tipo Cobro**:

![Subtipo de documento de entrada con Tipo Cobro](./img/hourly-rental-entry-subtype.png)

| Valor de Tipo Cobro | Descripción                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| Fecha Devolución    | La liquidación cobra hasta la fecha de devolución.                                                            |
| Día Anterior        | La liquidación cobra hasta el día anterior a la devolución: el día en que se devuelve no se cobra (tarifas por días). |

:::tip Tarifas por hora
Para **Hora-horómetro** y **Hora**, la liquidación siempre usa la **hora exacta** de la devolución, sin importar el **Tipo Cobro**. Si no lo hiciera, con *Día Anterior* quedaría fuera la lectura de la devolución y el cobro saldría en $0.
:::

### Paso 6: Revisar los parámetros generales de alquiler

En **Configuración → Parámetros generales**, pestaña **Alquiler**:

![Parámetros generales de alquiler](./img/hourly-rental-general-parameters.png)

| Parámetro                  | Descripción                                                                                                                                                                                                             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mostrar equipos alquilados | Con **Sí**, permite agregar a un alquiler equipos que aún están alquilados (no devueltos) en otro alquiler.                                                                                                             |
| Efectuar Alquiler          | Valor por defecto de las casillas *Efectuar alquiler* y *Ejecutar movimiento* en la devolución de equipos con creación de OT.                                                                                           |
| **Detalle Liquidación**    | Con **Sí**, la preliquidación crea un ítem por cada ciclo cobrado, con el texto del rango (por ejemplo *"entre 06/01/2026 08:00 y 06/01/2026 18:00 = 10 h"*), y registra el detalle de la liquidación. Para tarifas por hora se crea además un ítem de horas adicionales cuando aplica. |
| Bodega Perdidos            | Bodega o bodegas donde se ubican los elementos perdidos. La liquidación de repuestos las excluye del saldo.                                                                                                            |

### Paso 7: Matriz de estados del documento de entrada (devolución diferida)

Si el subtipo de alquiler tiene **Ejecuta Devolución = No**:

- El documento de entrada nace en el estado inicial de la matriz de estados: **Nueva** si es un estado de origen activo; si no, el primer estado de origen configurado.
- La devolución se ejecuta cuando el documento llega a un estado que **afecta inventario** distinto de **CAN**, por ejemplo **Cerrado**. Configure en la matriz la transición desde el estado inicial hasta ese estado.

## Operación

### Despacho

En la pestaña **Despachos** del alquiler, digite la fecha y hora del despacho. Para equipos con horómetro, digite también la lectura.

![Despacho de equipos con horómetro](./img/hourly-rental-dispatch.png)

### Devolución

En la pestaña **Devolucion**, digite la fecha y hora de devolución y, en **Horo.Devolución**, la lectura del horómetro.

![Devolución con horómetro](./img/hourly-rental-return.png)

En una devolución diferida, la lectura queda guardada hasta el cierre del documento de entrada. Al cambiar el estado del documento a **Cerrado**, la ventana de cambio de estado muestra:

- La fecha de cierre.
- Una grilla con los equipos que manejan horómetro, precargada con la lectura de la devolución.

Puede confirmar o corregir la lectura antes de aceptar. La traza del equipo queda con la lectura confirmada y la fecha de cierre, una sola vez por equipo.

### Liquidación

En la pestaña **Liquidacion**, la columna **Horometro** muestra, para las tarifas por hora, el rango cobrado y las horas a cobrar (solo lectura):

| Periodo        | Ejemplo de la columna Horometro                    |
| -------------- | -------------------------------------------------- |
| Hora-horómetro | `14 → 17 = 3 h` (lecturas de horómetro)            |
| Hora           | `06/01/2026 08:00 → 06/01/2026 18:00 = 10 h`       |

![Liquidación con tarifas por hora](./img/hourly-rental-liquidation.png)

Al liquidar una tarifa por hora, la **fecha de última liquidación** del equipo queda en la hora exacta de la devolución. Las tarifas por día, semana y mes siguen cerrando a las 23:59 del corte.

Video del procedimiento: [https://www.youtube.com/watch?v=SGjsgGF8nQo](https://www.youtube.com/watch?v=SGjsgGF8nQo)

## Casos Especiales

:::note Comportamientos predefinidos
Casos que la liquidación por horas resuelve de forma particular.
:::

| Caso                                      | Comportamiento                                                                                                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Varios despachos del mismo equipo en un día | Cada ciclo (por ejemplo 08:00–10:00 y 10:01–14:00) se liquida por separado. El segundo no vuelve a cobrar las horas del primero.                      |
| Hora-horómetro con eventos de horómetro    | Si el equipo tiene eventos con lectura de horómetro dentro del ciclo, se cobran los eventos. Sin eventos, se cobra la diferencia entre la lectura máxima y la mínima del ciclo. |
| Equipo aún no devuelto                    | Se liquida hasta el corte final (23:59 del día de corte), como antes.                                                                                  |
| Despacho a la misma hora de la devolución | La validación de despachos solapados incluye el minuto de la devolución: despache al menos un minuto después (por ejemplo devolución 10:00, despacho 10:01). |

## Resultado Esperado

Una vez completada la configuración:

1. **Cobro por horómetro**: un equipo con tarifa **Hora-horómetro** despachado con horómetro 6 y devuelto con 13 se liquida por 7 h × tarifa.
2. **Cobro por tiempo**: un equipo con tarifa **Hora** despachado a las 08:00 y devuelto a las 18:00 se liquida por 10 h × tarifa, sin importar el horómetro.
3. **Horas visibles**: la grilla de liquidación muestra el rango y las horas a cobrar antes de liquidar.
4. **Devolución diferida**: el horómetro digitado en la devolución se conserva y se confirma al cerrar el documento de entrada.

### Historial de horómetro del equipo

En la hoja de vida del equipo, pestaña **Horometros**, cada despacho y devolución deja su lectura con el documento de origen:

![Historial de lecturas de horómetro del equipo](./img/hourly-rental-hour-meter-history.png)

## Resolución de Problemas

### La liquidación por hora sale en $0

Verifique que:

- La tarifa tenga el periodo correcto: **Hora-horómetro** necesita lecturas de horómetro en despacho y devolución; **Hora** solo fechas.
- El modelo del equipo tenga **Horometro = Sí** cuando usa **Hora-horómetro**.
- La lectura de devolución sea mayor que la de despacho.
- Las horas de **Stand By** no igualen o superen las horas del ciclo.

### No aparece el periodo "Hora" o sigue diciendo "Hora" en lugar de "Hora-horómetro"

Confirme que:

- Se ejecutó `SO_2297_4.sql` en la base de datos.
- La versión de SAMMNEW es la requerida.

### En la devolución diferida el equipo queda con horómetro 0

Revise que:

- Se ejecutaron `SO_2297_1.sql`, `SO_2297_2.sql` y `SO_2297_3.sql`.
- La lectura se digitó en **Horo.Devolución** al registrar la devolución, o se corrigió en la grilla al cerrar el documento.

### Al cerrar el documento de entrada no se mueve el equipo

Verifique que:

- El estado final al que llega el documento **afecta inventario** y no es **CAN**.
- La matriz de estados del subtipo de entrada tiene la transición hasta ese estado.

### El equipo devuelto vuelve a aparecer en la liquidación

Confirme que:

- La tarifa del equipo es por hora y la devolución ya se liquidó. Tras liquidar, la fecha de última liquidación queda igual a la de devolución y el equipo deja de aparecer.

## Diccionario de datos

- [alq_detallealquiler_itemdocumento](./database/alquileres/alq_detallealquiler_itemdocumento.md): columna `horometro` (lectura de horómetro de la devolución).
- [alq_periodoalquiler](./database/alquileres/alq_periodoalquiler.md): periodos de alquiler disponibles.
