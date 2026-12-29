---
sidebar_position: 7
release_version: "0.29.0"
release_module: "SAMM NEXT - Plataforma"
---

# Sucursales: jerarquía y pestaña «Sucursal»

El formulario **Sucursal** (`ter_sucursal`) sigue mostrando una grilla plana con todas las sucursales de la empresa y una columna **Sucursal padre**. El árbol de sucursales se ve dentro del detalle de una sucursal, en la pestaña **Sucursal**: lista, como árbol, todas las sucursales que cuelgan de la seleccionada.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.29.0**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                           |
| ------------- | -------------- | ----------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.29.0      | `GET /api/forms/ter_sucursal/rows/{id}/subtree`: descendientes de una sucursal                         |
| SAMM NEXT WEB | >= 0.29.0      | Contenido de la pestaña «Sucursal» (`inc_sucursalSucursales`) como árbol de solo lectura               |
| BASE DE DATOS | >= 0.29.0      | `DML/091` rotula la columna `id_sucursal` como «Sucursal padre»                                        |

## Requisitos Previos

- Haber iniciado sesión en SAMM NEXT y tener el formulario Sucursal en el menú (ver [Grilla de formularios](./data-table.md)).
- Conocer los niveles de permiso del [detalle de un registro](./edit-tab.md).

## Qué muestra la pestaña

1. Abra una sucursal desde la grilla y entre a la pestaña **Sucursal**.
2. Se listan **solo las descendientes** (hijas, nietas, etc.), nunca la sucursal seleccionada, ya visible en la pantalla.
3. Cada fila indica su nivel y todas empiezan desplegadas; se pueden contraer y expandir. Al pulsar el encabezado de una columna se reordenan las hermanas.
4. La columna **Sucursal padre** muestra la ruta del padre (por ejemplo `Sucursal padre 1`).
5. La pestaña es de solo lectura. Las acciones del formulario (crear, editar, exportar…) son las de la barra de herramientas de la página, con los mismos permisos que en la grilla.

## Permisos

| Qué | Qué se necesita |
| --- | --- |
| Ver la grilla | Permiso del formulario Sucursal |
| Ver la pestaña «Sucursal» | Permiso de la pestaña (control `inc_sucursalSucursales`) además del formulario. Sin él, la API responde «sin acceso» (403) |
| Acciones | Las del formulario Sucursal, igual que en la grilla |

El perfil 1 siempre tiene acceso.

## Reglas

- Solo cuentan las sucursales activas de la empresa de trabajo. Una sucursal hija inactiva oculta también a sus descendientes.
- Se recorren hasta 32 niveles y se protege contra ciclos.
- La API devuelve como máximo 500 filas; si hay más, la pantalla lo avisa.
- La jerarquía es por tercero: una sucursal solo cuelga de otra del mismo tercero.
- El código jerárquico (`codigorecursiva`) no se muestra.
- La grilla principal **no** pasa a árbol: sigue plana.

## Configuración

Aplicar la versión 0.29.0 de la base de datos (`DML/091`). Es idempotente: ejecutarla de nuevo no cambia nada. No crea tablas ni permisos; la pestaña y sus permisos ya existen desde legacy.

## Resolución de problemas

| Síntoma | Causa probable | Qué hacer |
| ------- | -------------- | --------- |
| No aparece la pestaña «Sucursal» | El perfil no tiene el permiso de la pestaña | Concederla en la pantalla de permisos |
| La pestaña dice que no hay subniveles | La sucursal no tiene hijas activas | Revisar las sucursales hijas en la grilla (columna «Sucursal padre») |
| La columna se llama «Sucursal» en vez de «Sucursal padre» | No se aplicó `DML/091` | Aplicar la versión 0.29.0 de la base de datos |
