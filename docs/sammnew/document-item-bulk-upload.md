---
sidebar_position: 8
release_version: "7.1.26.2"
release_module: "SAMM New"
---

# Carga Masiva de Ítems de Documento

Este documento describe cómo funciona la **importación masiva de ítems desde un archivo de Excel** en un documento (`doc_itemdocumento`) y cómo se manejan los errores por fila. Si una fila no cumple los campos obligatorios, el sistema la omite, la registra en el log y continúa con las demás filas en lugar de detener la carga.

## Referencias

- [SO-2294 / SOL-34285: Error de cargue de elementos](https://softwaresamm.atlassian.net/browse/SO-2294)

## Información de Versiones

### Versión de Lanzamiento

:::info **SN 7.1.26.2**
:::

:::note Versión provisional
La versión de lanzamiento es provisional y debe confirmarse al liberar la corrección.
:::

### Versiones Requeridas

| Aplicación | Versión Mínima | Descripción    |
| ---------- | -------------- | -------------- |
| SAMMNEW    | >= 7.1.26.2    | Aplicación web |

## Requisitos Previos

Antes de iniciar la carga, asegúrese de tener:

- Un archivo de Excel con una fila de encabezados y una fila por cada ítem a cargar.
- Acceso a la pantalla de carga de ítems del documento (`formNuevo.aspx?nc=doc_itemdocumento&t=item&d=<id del documento>`).

:::important Importante
Para cada fila, los campos **id_catalogo** y **cantidadPlaneado** son obligatorios, siempre que estén asignados en la grilla de columnas. `cantidadPlaneado` debe ser un valor numérico.
:::

## Configuración

### Paso 1: Cargar el archivo

1. Descargue la plantilla desde el enlace de plantilla, si la necesita.
2. Seleccione el archivo y pulse aceptar. El sistema muestra la grilla de columnas de `doc_itemdocumento`.

### Paso 2: Asignar las columnas

Para cada campo de la grilla, seleccione la columna del archivo que contiene su valor. Asigne como mínimo `id_catalogo` y `cantidadPlaneado`.

:::tip Consejo
Si no asigna `valorUnitarioPlaneado`, el sistema toma el precio de venta del catálogo y calcula `totalPlaneado` como valor unitario por cantidad.
:::

### Paso 3: Ejecutar la carga

Pulse el botón de actualizar. El sistema procesa el archivo fila por fila y al finalizar muestra el resultado y el enlace **Ver log**.

## Casos Especiales

:::note Validación por fila
Las filas inválidas no detienen la carga: se omiten y se registran en el log.
:::

| Caso                                    | Resultado                                                                        |
| --------------------------------------- | -------------------------------------------------------------------------------- |
| `id_catalogo` vacío                     | Fila omitida. Log: `Falta el campo obligatorio id_catalogo`                      |
| `cantidadPlaneado` vacía                | Fila omitida. Log: `Falta el campo obligatorio cantidadPlaneado`                 |
| `cantidadPlaneado` no numérica          | Fila omitida. Log: `El campo cantidadPlaneado no es numerico`                    |
| `valorUnitarioPlaneado` no numérico     | Fila omitida. Log: `El campo valorUnitarioPlaneado no es numerico`               |
| Error inesperado al procesar la fila    | Fila omitida. Log: `Error inesperado: <mensaje>`                                 |
| Fila válida                             | Se inserta el ítem y su total se suma al subtotal del documento                  |

El subtotal del documento se actualiza **una sola vez al final**, sumando el total de los ítems insertados al subtotal que el documento ya tenía.

## Resultado Esperado

Una vez completada la carga:

1. **Filas válidas insertadas**: cada fila correcta queda como ítem del documento.
2. **Filas inválidas omitidas**: no se genera la pantalla de error del servidor; la carga continúa con las demás filas.
3. **Resumen y log**: se muestra el número de registros insertados y no encontrados. El enlace **Ver log** lista cada fila omitida con el formato `[n]: motivo`.
4. **Subtotal actualizado**: el subtotal del documento incluye el total de los ítems insertados.

## Resolución de Problemas

### Una fila no se cargó

Verifique que:

- El log (`Ver log`) indica el motivo de la fila omitida.
- `id_catalogo` y `cantidadPlaneado` tienen valor en esa fila del archivo.
- `cantidadPlaneado` es numérica, sin texto ni símbolos.

### El subtotal no coincide con el esperado

Confirme que:

- Las filas omitidas no cuentan en el subtotal.
- El subtotal anterior del documento se conserva y la carga le suma los ítems nuevos.
