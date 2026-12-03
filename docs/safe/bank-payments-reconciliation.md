---
sidebar_position: 6
release_version: "0.15.0"
release_module: "SAFE"
---

# Conciliar Pagos del Banco al Cargar Movimientos

Este documento describe cómo cargar en SAFE el archivo con los pagos reportados por el banco (cédula, valor y fecha). El sistema compara el valor de cada fila con lo que el asociado debe pagar y, si coincide, genera automáticamente los movimientos que lo componen: otros descuentos, capital e interés de la cuota. Antes de esta mejora, la carga insertaba las filas del archivo tal cual, sin validar el valor contra lo que debía pagar cada asociado.

## Referencias

- [SO-2301: Conciliar pagos del banco al cargar movimientos y exponer permisos del reporteador](https://softwaresamm.atlassian.net/browse/SO-2301)
- [SO-2302: Generar informe de pagos para el banco y autenticar el reporteador con SAFE](https://softwaresamm.atlassian.net/browse/SO-2302)

El informe que se envía al banco se describe en [Informe de Pagos para el Banco](../util-reportes/bank-payments-report.md).

## Información de Versiones

### Versión de Lanzamiento

:::info **FEB V.0.15.0 (provisional)**
La versión definitiva se confirma al liberar el cambio.
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima         | Descripción                                                        |
| ------------- | ---------------------- | ------------------------------------------------------------------ |
| SAFE          | >= v0.15.0             | Plataforma SAFE (frontend y backend)                               |
| BASE DE DATOS | Scripts de SO-2301     | Procedimientos `mov.expectedPayment_sel` y `rep.getReportServicePermissions` |

## Requisitos Previos

Antes de usar la funcionalidad, asegúrese de tener:

- La aplicación actualizada a la versión mínima indicada
- Los procedimientos almacenados de SO-2301 creados en la base de datos de SAFE
- Un usuario autorizado para ingresar a la plataforma
- Los otros descuentos de los asociados configurados, cada uno con **tipo de operación** y **tipo de movimiento**

:::important Importante
Si un descuento no tiene tipo de movimiento configurado, la fila del asociado que lo incluya se rechaza. El sistema no asume débito ni crédito.
:::

## Información del Servicio

:::note Información
La carga usa el servicio de importación de hojas de cálculo de SAFE. Además, SAFE expone el servicio de permisos que consume el Utilitario de Reportes.
:::

### Permisos del Utilitario de Reportes

| Parámetro | Valor                            | Descripción                                   |
| --------- | -------------------------------- | --------------------------------------------- |
| Método    | `GET`                            | Consulta de permisos del usuario autenticado  |
| Ruta      | `/safe/api/report/permissions`   | Se consume desde el Utilitario de Reportes    |
| Seguridad | `Authorization: Bearer [TOKEN]`  | Token del usuario                             |

```bash title="Ejemplo de petición"
curl --location 'https://[HOST]/safe/api/report/permissions' \
--header 'Authorization: Bearer [TOKEN]'
```

```json title="Ejemplo de respuesta"
[
  { "id": 1, "nombreControl": "rep_categoria", "nombreComando": "ver" },
  { "id": 2, "nombreControl": "rep_categoria", "nombreComando": "crear" }
]
```

:::tip Consejo
La respuesta es la lista directa, sin el contenedor `data` que usan los demás servicios de SAFE. Es el formato que espera el Utilitario de Reportes.
:::

## Configuración

### Paso 1: Descargar la plantilla

1. Ingrese a **Movimientos** (`/movements/list`) y seleccione **Cargar movimientos**.
2. En la pantalla **Cargar pagos del banco**, seleccione **Descargar plantilla**.

El archivo trae dos hojas:

| Hoja            | Uso                                                                             |
| --------------- | ------------------------------------------------------------------------------- |
| `Movimientos`   | Hoja que se carga. Columnas: `Cédula`, `Valor` y `Fecha`.                       |
| `Instrucciones` | Describe el formato de cada columna. El sistema la ignora al cargar el archivo. |

La columna `Fecha` debe estar en formato `dd/mm/aaaa` (por ejemplo, `30/11/2026`).

:::warning Advertencia
No cambie los encabezados ni agregue columnas a la hoja `Movimientos`. Si lo hace, el sistema rechaza el archivo completo.
:::

### Paso 2: Diligenciar el archivo

Una fila por asociado, con su cédula, el valor que pagó según el banco y la fecha del pago.

| Cédula     | Valor  | Fecha      |
| ---------- | ------ | ---------- |
| 1026250515 | 485411 | 30/11/2026 |

### Paso 3: Cargar el archivo

Seleccione el archivo en la pantalla **Cargar pagos del banco**. Al terminar, el sistema muestra cuántas filas se procesaron y cuáles tuvieron error, con su detalle.

### Cómo se calcula el valor esperado

Para cada asociado, el valor esperado es la suma de:

- **Otros descuentos configurados**: el valor propio del asociado y, si no tiene, el del catálogo. Solo cuentan los mayores a cero.
- **Primera cuota pendiente de cada crédito en proceso**: capital más interés.

```text title="Ejemplo del asociado con cédula 1026250515"
Corserpack         10.200
Auxilio Postumo     1.656
AMI                43.774
Capital cuota 1   428.981
Interés cuota 1       800
------------------------
Total esperado    485.411
```

### Qué genera cada fila aceptada

Si el valor de la fila es igual al esperado, el sistema crea en una sola transacción:

- Un movimiento por cada descuento, en estado **Causado** y con el nombre del descuento como concepto.
- Los movimientos de capital e interés de la cuota, que queda pagada.
- La actualización del crédito (saldo y próxima cuota).

## Casos Especiales

:::note Reglas de rechazo
Cada fila se procesa de forma independiente: una fila con error no impide que se procesen las demás.
:::

| Caso                                        | Resultado                                                             |
| ------------------------------------------- | --------------------------------------------------------------------- |
| Valor distinto al esperado                  | La fila se rechaza e indica el valor esperado y el recibido           |
| Cédula repetida en el archivo               | Se procesa la primera fila. Las siguientes con la misma cédula se rechazan |
| Cédula que no existe                        | La fila se rechaza                                                    |
| Asociado sin descuentos ni cuotas pendientes| La fila se rechaza                                                    |
| Descuento sin tipo de operación o movimiento| La fila se rechaza e indica el descuento que falta configurar         |
| Fecha o valor inválido                      | La fila se rechaza e indica la columna                                |

:::warning Cargar dos veces el mismo archivo
El sistema no bloquea la carga repetida de un archivo. Al volver a cargarlo, el valor esperado ya cambió, porque la cuota pagada deja de ser la primera pendiente, y la fila normalmente se rechaza por valor distinto. Sin embargo, si el asociado ya no tiene cuotas pendientes y solo le quedan descuentos, el valor puede coincidir otra vez y los descuentos se generan de nuevo. Verifique en **Movimientos** antes de repetir una carga.
:::

### Permisos del Utilitario de Reportes en SAFE

SAFE no tiene tablas de funcionalidades. Los permisos de configuración del Utilitario de Reportes los entrega el procedimiento `rep.getReportServicePermissions`, que habilita todos los controles solo a los usuarios incluidos en su lista `@reportAdmins`.

```sql title="Habilitar al usuario 2 (editar y ejecutar el procedimiento)"
INSERT INTO @reportAdmins (idUser) VALUES (1), (2);
```

## Resultado Esperado

Una vez completada la carga:

1. **Movimientos generados**: cada fila aceptada crea los movimientos de descuentos, capital e interés, y paga la cuota.
2. **Filas rechazadas con detalle**: la tabla de errores muestra fila, columna, valor y el motivo en español.
3. **Resto del archivo procesado**: las filas con error no afectan a las demás.

## Resolución de Problemas

### El archivo se rechaza completo

Verifique que:

- El archivo tiene la hoja `Movimientos`
- Los encabezados son exactamente `Cédula`, `Valor` y `Fecha`
- La hoja tiene al menos una fila de datos
- No hay columnas adicionales con contenido

El mensaje indica la hoja y la celda con el problema.

### Todas las filas con descuentos fallan

Confirme que:

- Cada descuento del asociado tiene **tipo de operación** y **tipo de movimiento**
- El tipo de movimiento está configurado en el descuento del asociado o, en su defecto, en el catálogo de otros descuentos

### El valor esperado no coincide con el del banco

Revise que:

- El asociado no tenga cuotas pagadas por otro medio
- Los valores de los descuentos del asociado sean los vigentes
- El crédito esté en estado **En proceso**

:::note Pagos que el cálculo no incluye
El valor esperado no considera abonos con ahorros ni cuotas posteriores a la primera pendiente.
:::

## Diccionario de Datos

Las tablas relacionadas están en el [diccionario de datos de SAFE](./database/index.md).
