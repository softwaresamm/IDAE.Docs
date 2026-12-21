---
sidebar_position: 14
release_version: "2.3.10.2"
release_module: "App Técnicos"
---

# Reportes Adicionales para el Correo en App Técnicos

Este documento describe cómo habilitar en la **App Técnicos** la sección **Reportes para el correo**, que permite al técnico seleccionar, al reportar una orden de trabajo, los reportes adicionales que se adjuntan al correo junto con el PDF del reporte técnico principal. Así el destinatario recibe toda la documentación relevante del servicio sin limitarse al PDF del reporte.

La configuración de base de datos (procedimientos almacenados, categorización de reportes y regla de envío de correo) es la misma que usa el Utilitario de Reporte Técnico y se encuentra en la guía [Reportes Adicionales para el Correo](../util-reportetecnico/additional-report-attachments.md). Este documento cubre lo específico de la App.

## Referencias

- [SO-2308: Permitir al técnico seleccionar los reportes adicionales a adjuntar en el correo del reporte](https://softwaresamm.atlassian.net/browse/SO-2308)
- [SO-518: OTT - 3576 | Envío de varios formatos RM y RA](https://softwaresamm.atlassian.net/browse/SO-518)
- [SO-2119: Enviar reportes adicionales seleccionados dentro del JSON de reporte](https://softwaresamm.atlassian.net/browse/SO-2119)
- [SO-2121: Exponer listado de reportes disponibles independientemente de la herramienta configurada](https://softwaresamm.atlassian.net/browse/SO-2121)
- [SO-2122: Procesar reportes adicionales seleccionados en el servicio de reportar](https://softwaresamm.atlassian.net/browse/SO-2122)
- [SO-2152: OTT - 3576 | Envío de varios formatos RM y RA](https://softwaresamm.atlassian.net/browse/SO-2152)

## Información de Versiones

### Versión de Lanzamiento

:::info **v2.3.10.2**
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción                                          |
| ------------- | -------------- | ---------------------------------------------------- |
| APP           | >= 2.3.10.2    | Aplicación móvil                                     |
| SAMMAPI       | >= 1.2.38.0    | API principal (lista y adjunta los reportes)         |
| SAMMNEW       | >= 7.1.28.0    | Aplicación web (configuración de secciones)          |
| BASE DE DATOS | >= C2.1.25.0   | Base de datos                                        |
| SAMM LOGICA   | >= 5.6.31.0    | Lógica de negocio                                    |
| CAPADATOS     | >= 2.1.25.0    | Capa de acceso a datos                               |
| SAMCORE       | >= 2.0.33.0    | Core del sistema                                     |

:::note Nota
El componente `recursos` no aplica versión mínima para esta funcionalidad.
:::

## Requisitos Previos

Antes de iniciar la configuración, asegúrese de tener:

- La configuración de base de datos de la guía [Reportes Adicionales para el Correo](../util-reportetecnico/additional-report-attachments.md) aplicada (procedimientos `_obtenerFormatosCodigo`, `_obtenerReportesPorCodigoObjeto` y `_GetReportsByCodeObject`, y los reportes categorizados en `rep_reporte_categoria`).
- Acceso al módulo `Configuración - Aplicación - Parámetros Generales`, tab `OTS`.
- Permisos de administrador para modificar parámetros generales del sistema.
- El procedimiento `mob_bandejaServicios` actualizado con los scripts de SO-2149 y SO-2152, para que devuelva `additionalReportsCode`.

:::important Importante
Con una versión de SAMMAPI inferior a `1.2.33.1` la App no muestra la sección ni envía reportes adicionales, aunque el parámetro esté habilitado.
:::

:::important Importante
El envío simultáneo del reporte y varios formatos **solo es compatible** con la regla de envío de correo `9-appSamm` en estrategia `1`.
:::

## Información del Servicio

:::note Información
La App consulta el listado de reportes disponibles para la orden de trabajo en el servicio de categorías de reportes de SAMMAPI. El resultado es un árbol de categorías con sus reportes, que la App aplana en una sola lista de selección.
:::

### Parámetros del Servicio

| Parámetro | Valor                | Descripción                                                                                       |
| --------- | -------------------- | ------------------------------------------------------------------------------------------------- |
| codigo    | `doc_documento_ot`   | Valor de `additionalReportsCode` del servicio; si viene vacío, la App usa `doc_documento_ot`        |
| idObjeto  | `47`                 | Identificador de la orden de trabajo                                                              |

### Request

```bash title="Ejemplo de petición"
curl --location 'https://[HOST]/api/rep/obtenerReportesXCategorias?codigo=doc_documento_ot&idObjeto=47' \
--header 'Authorization: Bearer [TOKEN]'
```

### Response

```json title="Ejemplo de respuesta"
{
  "Data": {
    "Categorias": [
      {
        "Id": 1,
        "Categoria": "Formatos",
        "Reportes": [
          { "Id": 185, "Reporte": "RAR", "Orden": 1 },
          { "Id": 186, "Reporte": "RM", "Orden": 2 }
        ],
        "Hijos": []
      }
    ]
  },
  "Status": "OK",
  "StatusCode": 200,
  "Message": null
}
```

:::tip Consejo
Cada reporte seleccionado viaja por su `Id` en el campo `reporteCorreo` del reporte técnico (`POST /servicio/reporte`), por ejemplo `"reporteCorreo": [185, 186]`. Si el campo está vacío, el correo se envía solo con el PDF del reporte técnico.
:::

## Configuración

### Paso 1: Habilitar la sección en los parámetros

Diríjase a `Configuración - Aplicación - Parámetros Generales`, seleccione el tab `OTS` y habilite el parámetro **Reporte Correo**, tal como se describe en la guía [Reportes Adicionales para el Correo](../util-reportetecnico/additional-report-attachments.md). La App activa la sección cuando la configuración de secciones de reporte incluye `reporteCorreo`.

### Paso 2: Exponer `additionalReportsCode` en `mob_bandejaServicios`

Aplique los scripts de SO-2149 y SO-2152 para que `mob_bandejaServicios` devuelva la columna `additionalReportsCode` con el código que identifica el listado de reportes del objeto (por ejemplo `'doc_documento_ot'`).

:::note Código por defecto
Si `mob_bandejaServicios` no devuelve `additionalReportsCode` o lo devuelve vacío, la App consulta el listado con el código `doc_documento_ot`.
:::

### Paso 3: Categorizar los reportes

Verifique que los reportes a ofrecer (`rep_reporte` con `esFormato = 1` y `active = 1`) estén categorizados en `rep_reporte_categoria` con el mismo código, según el Paso 3 de la guía [Reportes Adicionales para el Correo](../util-reportetecnico/additional-report-attachments.md).

### Paso 4: Seleccionar los reportes al reportar

Abra una orden de trabajo y ubique la sección **Reportes para el correo**. Toque el campo, marque uno o varios reportes y confirme con **Listo**.

![Selección de reportes a adjuntar en el correo](./img/additional-reports-selection-modal.jpeg)

## Casos Especiales

:::note Comportamientos Predefinidos
La visibilidad de la sección y el contenido del correo dependen de la configuración, de la orden de trabajo y de la versión del servidor.
:::

| Caso                                          | Campo/Valor                          | Descripción                                                                                              |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Servicio sin orden de trabajo                 | `id_ot = 0`                          | La sección no se muestra                                                                                 |
| SAMMAPI inferior a 1.2.33.1                   | Versión del servidor                 | La sección no se muestra y no se envía `reporteCorreo`                                                   |
| Sección no habilitada en la configuración     | `reporteCorreo` ausente en secciones | La sección no se muestra y se envía `reporteCorreo` vacío                                                |
| `additionalReportsCode` vacío o ausente       | `mob_bandejaServicios`               | La App usa `doc_documento_ot` para listar los reportes                                                   |
| El técnico no selecciona ningún reporte       | `reporteCorreo: []`                  | El correo se envía solo con el PDF del reporte técnico                                                   |
| No hay reportes disponibles o falla la consulta | Listado vacío                      | La sección muestra "No hay reportes adicionales disponibles"                                             |
| El técnico cambia la selección                | Firma                                | La firma del reporte se invalida y debe capturarse de nuevo, igual que en las demás secciones           |

## Resultado Esperado

Una vez completada la configuración:

1. **Sección visible**: al reportar una orden de trabajo, la App muestra **Reportes para el correo** con el texto "Seleccionar..." mientras no hay reportes elegidos.
2. **Listado disponible**: al tocar el campo se listan los reportes categorizados para el código del servicio, con búsqueda.
3. **Selección conservada**: la selección se mantiene al cerrar y reabrir el borrador del reporte.
4. **Correo completo**: el destinatario recibe el PDF del reporte técnico y, adjuntos, los reportes seleccionados.

## Resolución de Problemas

### La sección Reportes para el correo no aparece

Verifique que:

- El parámetro **Reporte Correo** esté habilitado en el tab `OTS` y la App haya sincronizado la configuración.
- La orden de trabajo tenga un número asociado (no sea un servicio sin orden de trabajo).
- SAMMAPI esté en la versión `1.2.33.1` o superior.

### La sección dice "No hay reportes adicionales disponibles"

Confirme que:

- Los reportes estén activos, con `esFormato = 1`, y categorizados en `rep_reporte_categoria` con el código del servicio.
- Los procedimientos de la guía [Reportes Adicionales para el Correo](../util-reportetecnico/additional-report-attachments.md) estén creados en la base de datos correcta según la herramienta de reportes.
- El dispositivo tenga conexión al consultar el listado.

### El correo llega solo con el PDF del reporte

Revise que:

- La regla de envío de correo sea `9-appSamm` en estrategia `1`.
- El técnico haya seleccionado al menos un reporte antes de enviar.
- Cada reporte adicional se genere sin novedad y su nombre de PDF no entre en conflicto con el del reporte principal.
