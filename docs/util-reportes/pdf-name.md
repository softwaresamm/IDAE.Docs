---
sidebar_position: 5
release_version: "7.1.28.0"
release_module: "Utilitario de Reportes"
slug: /util-reportes/PDF-name
---

# Nombre del PDF

Este documento describe cómo configurar el nuevo procedimiento para el control del nombre del archivo PDF generado, permitiendo que el nombre del adjunto sea tomado directamente desde el stored procedure correspondiente.

Además, cada reporte que se adjunta al correo del reporte técnico (el principal de la regla de correo y los [reportes adicionales](../util-reportetecnico/additional-report-attachments.md) que selecciona el técnico) puede tener su propio nombre: los procedimientos de nombre reciben el reporte que se está nombrando y SAMMAPI aplica el resultado a cada adjunto.

## Referencias

- [SO-375: Nombre del adjunto sea tomado del SP](https://softwaresamm.atlassian.net/jira/software/c/projects/SCRUM/boards/173?issueParent=16415&selectedIssue=SO-375#)
- [SO-430: Al momento de descargar el formato de impresion del utilitario de reportes, quede con el nombre del archivo ](https://softwaresamm.atlassian.net/browse/SO-430)
- [SO-2308: Permitir al técnico seleccionar los reportes adicionales a adjuntar en el correo del reporte](https://softwaresamm.atlassian.net/browse/SO-2308)
- [SO-2310: Permitir configurar el nombre de cada reporte adjunto al correo del reporte técnico](https://softwaresamm.atlassian.net/browse/SO-2310)
- [SO-2311: Permitir que los procedimientos de nombre reciban el reporte para nombrar cada adjunto](https://softwaresamm.atlassian.net/browse/SO-2311)

## Información de Versiones

### Versión de Lanzamiento

:::info **SN 7.1.28.0**
:::

### Versiones Requeridas

| Aplicación      | Versión Mínima | Descripción                                  |
| --------------- | -------------- | -------------------------------------------- |
| SAMMNEW         | >= 7.1.28.0    | Aplicación web principal                     |
| SAMMAPI         | >= 1.2.38.0    | Resuelve el nombre de cada adjunto           |
| SAMM LOGICA     | >= 5.6.31.0    | Lógica de negocio                            |
| CAPADATOS       | >= 2.1.25.0    | Capa de acceso a datos                       |
| SAMCORE         | >= 2.0.33.0    | Core del sistema                             |
| BASE DE DATOS   | >= C2.1.25.0   | Scripts de `capadatos/sps/SO_2310`           |

## Requisitos Previos

Antes de iniciar la configuración, asegúrese de tener:

- La columna `tabla` en la tabla `rep_reporte` correctamente especificada con el origen correspondiente
- La versión mínima de Report Services instalada y operativa
- Acceso a los procedimientos almacenados del módulo de reportes
- Para el nombre por reporte adjunto: los scripts de `capadatos/sps/SO_2310` aplicados en la base de datos SN

:::important Importante
Esta funcionalidad requiere la versión mínima especificada de Report Services. Verifique su versión actual antes de continuar.
:::

## Información del Servicio

:::note Información
El nombre del archivo lo resuelve SAMMAPI al generar cada adjunto del correo del reporte técnico, con ReportViewer o con Reporting Services (clave `tipoReportServices` del `Web.config` de SAMMAPI). No hay un parámetro de servicio que lo controle: SAMMAPI ejecuta el procedimiento `_GetReportName` en la base de datos SN, que decide el nombre según la tabla del reporte.
:::

### Parámetros del procedimiento `_GetReportName`

| Parámetro   | Ejemplo         | Descripción                                                                                              |
| ----------- | --------------- | -------------------------------------------------------------------------------------------------------- |
| `@Code`     | `doc_documento` | Tabla del reporte (`rep_reporte.tabla`). Define qué procedimiento por tipo de documento se ejecuta       |
| `@Id`       | `100542`        | Identificador de la orden de trabajo (documento) sobre la que se genera el reporte                       |
| `@IdUser`   | `1`             | Usuario que reporta                                                                                      |
| `@Eid`      | `01`            | Empresa                                                                                                  |
| `@IdReport` | `185`           | Reporte (`rep_reporte.id`) que se está nombrando. Opcional: permite un nombre distinto para cada reporte |

:::tip Consejo
El procedimiento devuelve una fila con la columna `Value`. Si devuelve vacío, el adjunto conserva el nombre que generó el motor de reportes.
:::

## Configuración

### Paso 1: Identificar los procedimientos de control de nombre

El control del nombre del PDF interviene a través de 4 procedimientos principales:

- `*_GetDefaultReportName`
- `*_GetDocumentReportName`
- `*_GetReportName`
- `*_GetTechicalReportReportName`

Estos procedimientos consideran los procedimientos originales que controlaban el nombre, como `_nombreArchivoExportar` y `_nombreReporteTecnico`.

:::tip Consejo
De ser necesario, el nombre del documento puede controlarse directamente mediante cualquiera de los procedimientos mencionados, sin necesidad de modificar los originales.
:::

### Paso 2: Configurar la columna `tabla` en `rep_reporte`

Para que el procedimiento pueda determinar el nombre correcto del archivo, es necesario especificar el origen en la columna `tabla` de la tabla `rep_reporte`. ejemplo como tabla se puede dejar 'doc_documento' 

```sql title="Verificar configuración de la columna tabla"
-- Consultar el registro del reporte a configurar
SELECT *
FROM rep_reporte
WHERE -- condición del reporte específico
```

:::note Nota
El valor de la columna `tabla` determina qué procedimiento de nombre se ejecutará. Asegúrese de que el valor sea consistente con el origen del reporte.
:::

### Paso 3: Seleccionar y ajustar el procedimiento correspondiente

Según el tipo de reporte, identifique cuál de los 4 procedimientos aplica y realice los ajustes necesarios en su lógica de retorno de nombre.

```sql title="Estructura base del procedimiento de nombre"
-- Ejemplo de estructura esperada en el procedimiento
-- El procedimiento debe retornar el nombre deseado del archivo
SELECT @nombreArchivo = [lógica de nombre personalizado]
```

:::important Importante
Si se modifica directamente uno de los procedimientos `*_Get...ReportName`, los cambios afectarán a todos los reportes que lo utilicen. Evalúe el impacto antes de realizar modificaciones.
:::

### Paso 4: Recibir el reporte en los procedimientos de nombre

Aplique los scripts de `capadatos/sps/SO_2310`. `_GetReportName` ahora recibe `@IdReport` (opcional) y se lo envía al procedimiento por tipo de documento **solo si este lo declara**, de modo que los procedimientos del cliente que aún no se actualizan siguen funcionando igual.

| `@Code` (`rep_reporte.tabla`)                           | Procedimiento ejecutado        |
| ------------------------------------------------------- | ------------------------------ |
| `ort_reporteTecnico`                                    | `_GetTechicalReportReportName` |
| `doc_documento` o `doc_documento_x_y` (dos guiones bajos) | `_GetDocumentReportName`       |
| Cualquier otro valor                                    | `_GetDefaultReportName`        |

Los tres procedimientos aceptan `@IdReport INT = NULL`. Además, `_GetDocumentReportName` le envía el reporte a `_nombreArchivoExportar` como `@p_id_rep_reporte` cuando ese procedimiento del cliente lo declara.

```sql title="Declaración opcional en el procedimiento del cliente"
CREATE OR ALTER PROCEDURE [dbo].[_nombreArchivoExportar]
    @p_id INT,
    @p_id_rep_reporte INT = NULL -- rep_reporte.id del reporte que se está nombrando; NULL si no se envía
AS
```

:::note Nota
Los procedimientos personalizados de cada cliente se mantienen en la carpeta del cliente (por ejemplo `clientes/Roca_SAC`) y se les agrega el parámetro nuevo sin cambiar su lógica.
:::

### Paso 5: Definir el nombre de cada reporte

Con el reporte disponible en el procedimiento, el consultor puede condicionar el nombre con `CASE` o `IF` según `@p_id_rep_reporte` (o `@IdReport`). Los reportes que no se condicionan conservan la lógica anterior, incluido el reporte principal de la regla de correo.

```sql title="Ejemplo Roca: fecha y nombre para los reportes RAR (185) y RM (186)"
-- Al inicio de _nombreArchivoExportar, después de BEGIN
IF @p_id_rep_reporte IN (185, 186)
BEGIN
    SELECT TOP 1
        CONVERT(VARCHAR(10), ort_programacion.desde_fh, 102) + ' ' + rep_reporte.reporte AS nombrePDF
    FROM ort_programacion
    INNER JOIN rep_reporte
        ON rep_reporte.id = @p_id_rep_reporte
    WHERE ort_programacion.[id_documento.ot] = @p_id
        AND ort_programacion.id_tipoProgramacion = 6
    ORDER BY ort_programacion.id_reporteTecnico DESC;

    RETURN;
END
```

Con este ejemplo, los adjuntos adicionales llegan como `2026.12.02 RAR.pdf` y `2026.12.02 RM.pdf`.

:::tip Consejo
Los identificadores `185` y `186` son propios de cada cliente. Consulte el `id` de cada formato en `rep_reporte` antes de condicionar el nombre.
:::

## Casos Especiales

:::note Comportamientos Predefinidos
SAMMAPI aplica estas reglas a cada adjunto del correo del reporte técnico, tanto al principal como a los adicionales.
:::

| Caso                                              | Campo/Valor                         | Descripción                                                                                                   |
| ------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Reporte sin tabla                                 | `rep_reporte.tabla` vacío           | No hay nombre configurado: el adjunto conserva el nombre que generó el motor de reportes                      |
| El procedimiento devuelve vacío o falla           | `Value` vacío o error               | El adjunto conserva el nombre del motor de reportes y el correo se envía igual                                |
| Procedimiento del cliente sin `@IdReport`         | Parámetro no declarado              | Se ejecuta como antes, sin recibir el reporte: todos los reportes de la misma orden resuelven el mismo nombre |
| Dos adjuntos con el mismo nombre                  | Mismo nombre en el mismo correo     | El segundo y los siguientes se envían como `nombre (2).pdf`, `nombre (3).pdf`                                 |
| Caracteres no permitidos en el nombre             | `\ / : * ? " < > \|`                | Se eliminan del nombre y se conserva la extensión `.pdf`                                                      |
| Descarga directa desde el utilitario de reportes  | Report Services                     | El nombre de la descarga no cambia: no usa `@IdReport`                                                        |

## Resultado Esperado

Una vez completada la configuración:

1. **Nombre personalizado**: El archivo PDF generado tomará el nombre definido en el procedimiento almacenado correspondiente.
2. **Nombre por reporte adjunto**: Cada adjunto del correo del reporte técnico, principal y adicionales, llega con el nombre que devuelve el procedimiento para su reporte, por ejemplo `2026.12.02 RAR.pdf`, sin sufijos técnicos.
3. **Nombres sin pérdida**: Si dos adjuntos resuelven el mismo nombre, ambos llegan, diferenciados con un consecutivo.
4. **Retrocompatibilidad**: Los procedimientos originales `_nombreArchivoExportar` y `_nombreReporteTecnico` continúan siendo considerados en la lógica de control, y los reportes sin nombre configurado conservan el nombre que tenían.

![Correo del reporte técnico con los adjuntos nombrados según el procedimiento y diferenciados con consecutivo](./img/attachment-report-name-email.png)

## Resolución de Problemas

### El PDF se genera con un nombre incorrecto o genérico

Verifique que:

- La columna `tabla` en `rep_reporte` tiene el valor correcto para el reporte en cuestión
- El procedimiento `*_GetReportName` (o el correspondiente) está correctamente implementado y retorna el nombre esperado
- La versión de REPORT SERVICES instalada es `>= 0.3.1`
- Las versiones de SAMMNEW y SAMM LOGICA cumplen con los mínimos requeridos

### El procedimiento no es invocado

Confirme que:

- El nombre del procedimiento sigue la convención `*_GetDefaultReportName`, `*_GetDocumentReportName`, `*_GetReportName` o `*_GetTechicalReportReportName`
- El valor de `rep_reporte.tabla` es `ort_reporteTecnico`, `doc_documento` o `doc_documento_x_y`; cualquier otro valor ejecuta `*_GetDefaultReportName`

### Los adjuntos del correo llegan con el mismo nombre o con el nombre anterior

Revise que:

- SAMMAPI esté en una versión que incluya el nombre por reporte adjunto (SO-2310)
- `_GetReportName` declare el parámetro `@IdReport`, con la consulta `SELECT name FROM sys.parameters WHERE object_id = OBJECT_ID('_GetReportName')`
- El procedimiento por tipo de documento (y `_nombreArchivoExportar`, si lo usa) declare el parámetro nuevo
- El identificador del reporte en la condición del procedimiento sea el `id` de `rep_reporte` del formato que se adjunta
- El reporte tenga la columna `tabla` informada en `rep_reporte`

## QA — Pruebas

### Escenario 1: Procedimientos de nombre con el reporte disponible

**Precondiciones:** Scripts de `capadatos/sps/SO_2310` aplicados en la base de datos SN.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Consultar los parámetros de `_GetReportName` y `_GetDocumentReportName` en `sys.parameters` | Ambos procedimientos declaran el parámetro `@IdReport` |
| 2 | Agregar `@p_id_rep_reporte INT = NULL` a `_nombreArchivoExportar`, según el Paso 4 | El procedimiento se actualiza sin cambiar su lógica y declara `@p_id` y `@p_id_rep_reporte` |

### Escenario 2: Nombre configurado para el reporte adjunto

**Precondiciones:** Regla de correo `9-appSamm` en estrategia `1`, reporte de la regla con `tabla` informada en `rep_reporte` y OT con programación.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Consultar en `rep_reporte` el `id` y la `tabla` del formato que se adjunta al correo | Se identifica el `id` del formato y su `tabla` es `doc_documento` |
| 2 | Condicionar el nombre en `_nombreArchivoExportar` con el `id` del formato, según el Paso 5 | El procedimiento se actualiza correctamente |
| 3 | Ejecutar `_GetReportName` con `@Code = 'doc_documento'`, el `id` de la OT y `@IdReport` del formato | **Devuelve el nombre configurado**, por ejemplo `2026.12.12 Informe de Cliente` |
| 4 | Ejecutar `_GetReportName` con el `id` de un reporte no condicionado | Devuelve el nombre de la lógica anterior |
| 5 | Reportar la OT desde la App y revisar el correo recibido | **El adjunto llega con el nombre configurado**, sin sufijos técnicos |

### Escenario 3: Nombres repetidos en el mismo correo

**Precondiciones:** Correo del reporte técnico con varios adjuntos que resuelven el mismo nombre.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Reportar la OT con adjuntos que resuelven el mismo nombre | **Llegan todos los adjuntos**, diferenciados como `nombre.pdf` y `nombre (2).pdf` |

---

**Versión del Documento:** 1.1
**Última Actualización:** Diciembre 2026
**Mantenedor:** Equipo de Desarrollo IDAE
