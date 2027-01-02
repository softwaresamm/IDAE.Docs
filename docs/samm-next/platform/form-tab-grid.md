---
sidebar_position: 10
release_version: "0.40.0"
release_module: "SAMM NEXT - Plataforma"
---

# Pestañas de grilla hija (cómo configurar una pestaña sin código)

Muchas pestañas del detalle de un registro solo listan los registros hijos del registro abierto (por ejemplo, las **sucursales** de un **tercero**). SAMM NEXT las muestra con una grilla genérica: la lista es la misma grilla del formulario hijo, filtrada por el registro seleccionado, con búsqueda, orden y paginación. Una pestaña nueva de este tipo se configura en la base de datos, sin escribir código.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- [Motor de formularios](./form-engine.md) (definición, pestañas y registro de contenido)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.40.0**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                 |
| ------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.40.0      | `GET /api/forms/{control}/rows/{id}/tabs/{tab}/grid` y `.../rows`; `POST .../tabs/{tab}/rows`; pestaña `kind = "grid"` en la definición |
| SAMM NEXT WEB | >= 0.40.0      | Grilla de la pestaña (`TabGrid`) con búsqueda, orden, enlace al hijo y botón «Nuevo»                                         |
| BASE DE DATOS | >= 0.40.0      | `gui_funcionalidad.tabControlHijoNext` y `tabColumnaPadreNext`; `DML/107` configura `inc_sucursalesTercero`; `DML/108` (0.41.0) las otras 10 pestañas |

## Requisitos Previos

- Tener acceso al formulario padre y la concesión sobre la pestaña (el perfil 1 ve todo).
- Para ver el botón **Nuevo**: la acción `crear` del formulario **hijo**.

## Qué ve el usuario

1. Abra un registro (por ejemplo un tercero) y entre a la pestaña de la grilla (por ejemplo **Sucursales**).
2. Se listan solo los registros activos de su empresa que pertenecen al registro abierto, con las mismas columnas de la grilla del formulario hijo. Puede buscar, ordenar y paginar.
3. Si su perfil puede abrir el formulario hijo, al pulsar una fila se abre ese registro; si no, la fila no tiene enlace.
4. **Nuevo** abre el formulario de alta del hijo con el registro padre ya asignado y bloqueado: no se puede cambiar y el servidor lo ignora si el cliente intenta enviarlo.

La pestaña es de solo lectura: editar o desactivar los hijos se hace desde el propio formulario hijo.

## Cómo configurar una pestaña nueva

1. Cree (o use) la fila de **pestaña** (tipo 1) de `gui_funcionalidad` bajo el formulario padre.
2. En esa fila configure las dos columnas:
   - `tabControlHijoNext`: `nombreControl` del formulario hijo (debe estar activo en `gui_grilla`).
   - `tabColumnaPadreNext`: columna de la tabla hija que guarda el id del registro padre (llave foránea a la tabla del formulario padre).
3. Escriba la semilla siguiendo `DML/108_tab_grilla_seed_wave_a.sql` (una tabla de valores formulario, pestaña, hijo, columna; busca las filas activas por control, nunca por id): solo llena los valores vacíos y lanza un error si el control hijo no está en `gui_grilla`, si la columna no existe o si no es llave foránea a la tabla del padre.
4. Conceda la pestaña a los perfiles que deban verla. No se crean acciones nuevas: las acciones son las del formulario hijo.

Una pestaña con contenido a medida registrado en el Web (`features/forms/tabs/registry.tsx`) tiene prioridad sobre la grilla genérica.

## Pestañas configuradas

| Formulario padre | Pestaña | Formulario hijo | Columna del padre en el hijo | Release |
| --- | --- | --- | --- | --- |
| ter_tercero | inc_sucursalesTercero | ter_sucursal | id_tercero | 0.40.0 |
| ter_tercero | inc_equiposTercero | equ_equipo | id_tercero | 0.41.0 |
| cat_atributo | inc_opciones | equ_opcionAtributo | id_atributo | 0.41.0 |
| cat_seccionAtributo | inc_atributos | cat_atributo | id_seccionAtributo | 0.41.0 |
| cat_catalogo_equipo | inc_versiones | cat_versionEquipo | id_catalogo.equipo | 0.41.0 |
| doc_tipoDocumento | inc_estadoTipoDocumento | doc_estadoTipoDocumento | id_tipoDocumento | 0.41.0 |
| doc_tipoDocumento | inc_prioridadTipoDocumento | doc_prioridadDocumento | id_tipoDocumento | 0.41.0 |
| doc_tipoDocumento | inc_subTipoDocumento | doc_subtipoDocumento | id_tipoDocumento | 0.41.0 |
| doc_evaluacion | inc_preguntas | doc_pregunta | id_evaluacion | 0.41.0 |
| gas_gasto | inc_detalleGasto | gas_detalleGasto | id_gasto | 0.41.0 |
| rep_reporte | inc_indicador | rep_indicador | id_reporte | 0.41.0 |

Diferencias con la versión anterior: las grillas genéricas no reproducen los botones, ventanas ni columnas adicionales de las pestañas anteriores, y solo muestran los registros activos de la empresa de trabajo (la versión anterior mostraba también inactivos y registros de subempresas). Las pestañas con campos de edición y las de contenido a medida se configuran más adelante.

## Permisos

| Acción                | Permiso                                                                                         |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| Ver las filas         | Acceso al formulario padre + concesión de la pestaña. El registro padre debe existir, estar activo y ser de la empresa de trabajo (si no, 404). |
| Abrir un registro hijo | Las reglas del formulario hijo; sin acceso, la fila no tiene enlace.                             |
| Nuevo                 | `crear` en el formulario hijo, además de ver la pestaña.                                          |

## Servicios

- `GET /api/forms/{control}/rows/{id}/tabs/{tab}/grid`: columnas del hijo y campo que se bloquea en «Nuevo».
- `GET /api/forms/{control}/rows/{id}/tabs/{tab}/rows`: página de filas (`page`, `pageSize`, `sort`, `direction`, `search`). El servidor impone el filtro por el registro padre; el cliente nunca envía una columna ni un valor.
- `POST /api/forms/{control}/rows/{id}/tabs/{tab}/rows`: crea el hijo con la columna padre fijada por el servidor.
- Herramienta MCP `security_list_form_tab_rows`: lectura de las filas con las mismas validaciones.

## Lo que no incluye todavía

- Editar o desactivar hijos desde la pestaña, ver inactivos, hijos en árbol.
- Pestañas a medida (`inc_resumen*`, etc.) y pestañas de grilla con campos de edición.
