---
sidebar_position: 10
release_version: "0.15.0"
release_module: "SAFE"
---

# Filtros y Valores en Moneda de los Catálogos de Preferencias

Este documento describe cómo filtrar los listados de catálogos de **Preferencias** y cómo se muestran y digitan los valores en dinero de esos catálogos. Los filtros encuentran registros por cualquiera de las columnas del listado, y los campos de dinero usan el mismo formato de moneda que el resto de la aplicación.

## Referencias

- [SO-2288: Corregir el formato de moneda y los filtros de los catálogos de Preferencias](https://softwaresamm.atlassian.net/browse/SO-2288)
- Guías relacionadas: [Catálogo de Tipos de Documento](./document-type-catalog.md), [Línea de Crédito según el Plazo del Crédito](./loan-credit-line-term.md)

## Información de Versiones

### Versión de Lanzamiento

:::info **FEB V.0.15.0**
:::

### Versiones Requeridas

| Aplicación | Versión Mínima | Descripción                |
| ---------- | -------------- | -------------------------- |
| SAFE       | >= v0.15.0     | Plataforma SAFE (frontend) |

## Requisitos Previos

Antes de usar la funcionalidad, asegúrese de tener:

- La aplicación actualizada a la versión mínima indicada en la tabla anterior
- Un usuario autorizado para ingresar a **Preferencias**

## Información del Servicio

No aplica para esta funcionalidad.

## Configuración

### Paso 1: Actualizar la aplicación

Esta funcionalidad no requiere configuración ni cambios en la base de datos ni en la API.

### Paso 2: Filtrar un listado de catálogo

1. Ingrese a **Preferencias** y abra el catálogo (por ejemplo, **Catálogos de Créditos > Línea de Crédito**).
2. Haga clic en **Filtrar**, escriba el texto a buscar y aplique el filtro.
3. El listado muestra los registros en los que **cada palabra** escrita aparece en alguna de las columnas visibles, sin importar mayúsculas ni tildes.

| Ejemplo (Línea de Crédito) | Resultado                                                         |
| -------------------------- | ----------------------------------------------------------------- |
| `9012cf`                   | La línea con ese código                                           |
| `anticipados`              | Las líneas cuyo tipo de tasa contiene "anticipados"               |
| `cuota 3 meses`            | Las líneas que contienen las tres palabras, en cualquier columna  |

:::tip Consejo
El filtro también busca en los nombres de catálogos relacionados (por ejemplo, el tipo de tasa de una línea de crédito), en los valores **Sí**/**No** y en los valores en moneda tal como se muestran (por ejemplo `65.000`).
:::

### Paso 3: Digitar valores en moneda

Los siguientes campos usan el formato de moneda de la aplicación (pesos colombianos, sin decimales):

| Catálogo            | Campos                                        |
| ------------------- | --------------------------------------------- |
| Otros descuentos    | **Valor**                                     |
| Descuento importado | **Valor**                                     |
| Línea de Crédito    | **Monto máximo a solicitar**, **Valor de las cesantías** |

- En el listado y en el detalle se muestran como `$ 65.000`.
- En el formulario se muestran con separador de miles; al editar el campo solo se aceptan dígitos.
- Tasas, plazos, porcentajes y días se mantienen como números sin formato de moneda.

## Video

- [Video: Formato de moneda y filtros de los catálogos de Preferencias](https://youtu.be/r_srRqZ0PgA)

## Casos Especiales

| Caso                                              | Resultado                                                          |
| ------------------------------------------------- | ------------------------------------------------------------------ |
| Se escribe en el filtro y se cierra sin aplicar   | Al reabrir, se muestra el filtro aplicado, no el texto sin aplicar |
| Campo de moneda sin valor en la base de datos     | El formulario lo muestra vacío (no en 0)                           |

## Resultado Esperado

Una vez actualizada la aplicación:

1. **Filtros funcionales**: todos los listados de Preferencias filtran por cualquier columna visible.
2. **Moneda consistente**: los valores en dinero de los catálogos se ven y se digitan igual que en el resto de SAFE.

## Resolución de Problemas

### El filtro no encuentra un registro

Verifique que todas las palabras escritas aparezcan en alguna columna visible del listado; una palabra que no esté en ninguna columna descarta el registro.

## Errores Conocidos

No aplica para esta funcionalidad.

## QA — Pruebas

### Escenario 1: Valor de Otros descuentos con formato de moneda

**Criterio de aceptación:** Como administrador de SAFE Debería ver y digitar el campo Valor de Otros descuentos con el mismo formato de moneda que el resto de la aplicación Para evitar errores al ingresar montos.

**Precondiciones:** Usuario autorizado para ingresar a **Preferencias** y registros en **Otros descuentos**.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Ingresar a **Preferencias > Otros Descuentos** | **El Valor se muestra en formato de moneda** en el listado |
| 2 | Abrir el detalle de un registro | El Valor se muestra en formato de moneda |
| 3 | Editar el registro | El Valor se muestra con separador de miles |
| 4 | Digitar en el Valor números junto con letras o signos | **Solo se aceptan los dígitos** |
| 5 | Salir del campo | El Valor queda con separador de miles |

### Escenario 2: Filtros de los listados de Preferencias

**Criterio de aceptación:** Como administrador de SAFE Debería obtener resultados filtrados al usar los filtros de los listados de Preferencias, como Líneas de crédito Para encontrar registros del catálogo.

**Precondiciones:** Registros en los catálogos de **Preferencias**, como **Otros Descuentos** y **Línea de Crédito**.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | En **Otros Descuentos**, filtrar por parte del nombre o por un valor tal como se muestra en el listado | Se muestran solo los registros que coinciden |
| 2 | En **Línea de Crédito**, filtrar por el código de una línea | **Se muestra solo la línea con ese código** |
| 3 | Filtrar por un tipo de tasa | Se muestran solo las líneas con ese tipo de tasa |
| 4 | Filtrar por varias palabras | Se muestran las líneas que contienen todas las palabras en alguna de sus columnas |
| 5 | Filtrar por el valor **Sí** o **No** de la columna Activa, junto con un código | Se muestran solo las líneas activas o inactivas, según corresponda |
| 6 | Escribir en el filtro, cerrarlo sin aplicar y volver a abrirlo | Se muestra el filtro aplicado, no el texto sin aplicar |
| 7 | Hacer clic en **Limpiar** | Se quita el filtro y se muestra el listado completo |

### Escenario 3: Campos de moneda de los demás catálogos

**Criterio de aceptación:** Como administrador de SAFE Debería ver los campos de moneda de los demás catálogos con el mismo formato Para tener una experiencia consistente.

**Precondiciones:** Usuario autorizado para ingresar a **Preferencias**.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Editar una **Línea de Crédito** sin valor en **Monto máximo a solicitar** | El campo se muestra vacío, no en 0 |
| 2 | Digitar el **Monto máximo a solicitar** y el **Valor de las cesantías** | **Quedan con separador de miles** |
| 3 | Revisar los campos de tasas, plazos, porcentajes y días | Se mantienen como números, sin formato de moneda |
| 4 | En **Descuento Importado**, digitar el **Valor** con letras o signos | Solo se aceptan los dígitos y queda con separador de miles |
