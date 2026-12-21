---
sidebar_position: 15
release_version: "2.3.11.0"
release_module: "App Técnicos"
---

# PDF de Equipo y Orden de Trabajo en App Técnicos

Este documento describe cómo configurar los formatos PDF que el técnico puede obtener desde la **información principal del servicio** en la App Técnicos: la hoja de vida del **equipo** y la **orden de trabajo (OT)**. El consultor decide qué formatos se ofrecen asociando reportes a dos códigos, con los formatos estándar como valor por defecto, y funciona tanto con el motor de reportes clásico como con Report Service.

## Referencias

- [SO-755: SOL-31298 | Visualización de la Hoja de vida en el app 2.0](https://softwaresamm.atlassian.net/browse/SO-755)
- [SO-2337: SOL-31298 | Permitir generar el PDF de reportes por equipo y OT con ambos motores](https://softwaresamm.atlassian.net/browse/SO-2337)
- [SO-2338: SOL-31298 | Configurar los reportes de equipo y OT por código en Report Service](https://softwaresamm.atlassian.net/browse/SO-2338)

## Información de Versiones

### Versión de Lanzamiento

:::info **2.3.11.0 (provisional)**
:::

### Versiones Requeridas

| Aplicación        | Versión Mínima        | Descripción                                                          |
| ----------------- | --------------------- | -------------------------------------------------------------------- |
| App Técnicos      | >= 2.3.11.0           | Muestra las opciones **Orden de trabajo** y **Equipo**               |
| SAMMAPI           | >= 1.2.40.0           | Genera el PDF por reporte y objeto en ambos motores de reportes      |
| BASE DE DATOS SN  | Script `SO_2337`      | `_obtenerFormatosCodigo` y `_obtenerReportesPorCodigoObjeto`         |
| BASE DE DATOS RS  | Script SO-2338        | `_GetReportsByCodeObject` (solo si se usa Report Service)            |

:::note Versiones provisionales
Las versiones del App y de SAMMAPI se confirman al liberar. La opción solo aparece si SAMMAPI es >= 1.2.33.1; con una versión anterior no se ofrece el PDF.
:::

## Requisitos Previos

Antes de iniciar la configuración, asegúrese de tener:

- Acceso a SQL Server Management Studio (SSMS) con permisos para crear procedimientos almacenados
- Identificado el motor de reportes del cliente: **reporte clásico** (`tipoReportServices` = 1) o **Report Service** (`tipoReportServices` = 2), que define en qué base se ejecuta cada script
- Los reportes que se ofrecerán creados en `rep_reporte` con `esFormato = 1` y `active = 1`
- Los servicios del técnico con equipo (`id_equipo`) y con orden de trabajo (`id_ot`) asociados

:::important Importante
Con **Report Service** (tipo 2) cada reporte debe tener `rep_reporte.tabla` poblada con la tabla del objeto (`equ_equipo` para equipos, `doc_documento` para OT). Sin ese valor el PDF no se puede generar.
:::

## Información del Servicio

:::note Información
El App lista los reportes con `rep/obtenerReportesXCategorias` (el mismo listado de los reportes adicionales del correo) y pide el PDF con `util/reporte/{idReporte}/objeto/{idObjeto}/pdf`. El PDF llega en base64 y el App lo abre o comparte como archivo.
:::

### Parámetros del Servicio

| Parámetro   | Valor                            | Descripción                                           |
| ----------- | -------------------------------- | ----------------------------------------------------- |
| `codigo`    | `app_hv_equipo` / `app_hv_ot`    | Código que identifica el listado de reportes         |
| `idObjeto`  | `id_equipo` / `id_ot`            | Identificador del equipo o de la OT del servicio     |
| `idReporte` | `rep_reporte.id`                 | Reporte elegido por el técnico                        |

### Request

```bash title="Listado de reportes de una OT"
curl --location '[URL_API]/api/rep/obtenerReportesXCategorias?codigo=app_hv_ot&idObjeto=7402' \
--header 'Authorization: Bearer [TOKEN]'
```

```bash title="PDF de un reporte para una OT"
curl --location '[URL_API]/api/util/reporte/1/objeto/7402/pdf' \
--header 'Authorization: Bearer [TOKEN]'
```

### Response

```json title="Ejemplo de respuesta del PDF"
{
  "nombre": "Orden de trabajo.pdf",
  "ubicacion": "",
  "base64": "JVBERi0xLjQK..."
}
```

## Configuración

### Paso 1: Aplicar los scripts de la base de datos

En la base **SN** ejecute los scripts de `capadatos/sps/SO_2337/` de SAMM API, en este orden:

1. `SO_2337_0_obtenerFormatosCodigo.sql`: los dos códigos nuevos devuelven un conjunto vacío de formatos, necesario para que el listado no falle con `Cannot find table 0`. Las ramas `doc_documento_%` y `equ_equipo` no cambian.
2. `SO_2337_1_obtenerReportesPorCodigoObjeto.sql`: para los dos códigos devuelve los reportes asignados en `rep_reporte_categoria`; si no hay asignados, los formatos estándar.

Si el cliente usa **Report Service** (tipo 2), ejecute además el procedimiento `_GetReportsByCodeObject` (SO-2338) en la base del **Report Service**, con la misma lógica.

:::warning Precaución
La columna de `dbo.typ_text` es `[text]` en la base SN y `[Value]` en la del Report Service. Ajuste el `JOIN` según la base antes de ejecutar; ver la [guía de reportes adicionales](../util-reportetecnico/additional-report-attachments.md).
:::

### Paso 2: Asociar los reportes a cada código

Inserte en `rep_reporte_categoria` los reportes que el técnico podrá obtener, usando como `reporte_categoria`:

| Código           | Objeto        | Qué ofrece                          |
| ---------------- | ------------- | ----------------------------------- |
| `app_hv_equipo`  | `id_equipo`   | Hoja de vida y formatos del equipo  |
| `app_hv_ot`      | `id_ot`       | Orden de trabajo y formatos de la OT|

Los reportes deben cumplir `esFormato = 1`, `active = 1` y el mismo `eid` de la sesión. Con **Report Service**, además deben estar asignados a una categoría del árbol (`rep_reporte_categoria.id_categoria`) y tener `rep_reporte.tabla`.

### Paso 3: Validar el listado y el PDF

1. Consulte `rep/obtenerReportesXCategorias?codigo=app_hv_ot&idObjeto=<id de la OT>`: debe devolver los reportes configurados.
2. Pida el PDF con `util/reporte/<idReporte>/objeto/<id de la OT>/pdf`: debe devolver `nombre` y `base64`.
3. Repita con `app_hv_equipo` y el `id_equipo`.

## Casos Especiales

:::note Comportamientos Predefinidos
Si el consultor no asocia reportes a un código, el listado usa los formatos estándar.
:::

| Caso                         | Campo/Valor                          | Descripción                                                                 |
| ---------------------------- | ------------------------------------ | --------------------------------------------------------------------------- |
| Sin reportes asignados (equipo) | `app_hv_equipo`                  | Se ofrece `equ/HojaVidaEquipo`                                             |
| Sin reportes asignados (OT)  | `app_hv_ot`                          | Se ofrece `formatos/pri_OT` y `formatos/Hvot`                              |
| Un solo reporte              | Un registro en el listado           | El App abre el PDF directamente, sin mostrar la lista                      |
| Servicio sin equipo o sin OT | `id_equipo` o `id_ot` vacío          | El App no muestra la opción correspondiente                                |
| Reporte sin campo `id`       | `rep_campoReporte` sin `campoReporte = 'id'` | En el motor clásico el reporte no se genera solo con el identificador del objeto |

## Resultado Esperado

Una vez completada la configuración:

1. **Menú del servicio**: al tocar la imagen del servicio, el técnico ve las opciones **Orden de trabajo** y **Equipo** solo si el servicio tiene OT o equipo asociado
2. **Selección del formato**: al tocar una opción, el App muestra la lista de formatos configurados, o abre el PDF directamente si hay uno solo
3. **PDF generado**: el App muestra un indicador de carga y abre o comparte el PDF
4. **Errores informados**: si no hay formatos o la descarga falla, el App muestra un mensaje claro

## Resolución de Problemas

### Las opciones Orden de trabajo o Equipo no aparecen

Verifique que:

- El servicio tenga `id_ot` y `id_equipo` en `mob_bandejaServicios` / `mob_informacion_basica`
- SAMMAPI sea >= 1.2.33.1

### El listado responde error 500 `Cannot find table 0`

Confirme que:

- `_obtenerFormatosCodigo` esté actualizado con el script `SO_2337_0` en la base SN

### El listado aparece vacío

Revise que:

- Existan registros en `rep_reporte_categoria` con `reporte_categoria` igual al código, o que los formatos estándar existan en `rep_reporte`
- Los reportes tengan `esFormato = 1`, `active = 1` y el `eid` de la sesión
- Con Report Service, `_GetReportsByCodeObject` esté actualizado en la base del Report Service

### El PDF no se genera

Confirme que:

- Con Report Service, `rep_reporte.tabla` esté poblada
- Con el motor clásico, el reporte tenga un campo `id` en `rep_campoReporte` y el sitio de reportes (`urlSAMMReportes`) responda
- El nombre del PDF no tenga conflictos; ver la [nomenclatura de PDF](../util-reportes/pdf-name.md)

## Errores Conocidos

No aplica para esta funcionalidad.
