---
sidebar_position: 8
release_version: "0.15.0"
release_module: "SAFE"
---

# Contraer y Expandir el Menú Lateral

Este documento describe cómo contraer el menú lateral de SAFE a solo íconos y expandirlo de nuevo. Contraer el menú da más espacio a las tablas y formularios amplios; la preferencia se recuerda al navegar y al recargar la página.

## Referencias

- [SO-2285: Permitir expandir y contraer el menú lateral de la aplicación](https://softwaresamm.atlassian.net/browse/SO-2285)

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
- Una pantalla de escritorio (1024 px de ancho o más)

## Información del Servicio

No aplica para esta funcionalidad.

## Configuración

### Paso 1: Actualizar la aplicación

Esta funcionalidad no requiere configuración ni cambios en la base de datos ni en la API.

### Paso 2: Contraer o expandir el menú

1. Haga clic en el botón ubicado junto al nombre **SAFE**, en la parte superior del menú lateral (**Contraer menú lateral**).
2. El menú queda solo con íconos. Para volver a verlo completo, haga clic en el mismo botón (**Expandir menú lateral**).

### Paso 3: Navegar con el menú contraído

| Opción del menú                                      | Comportamiento contraído                                         |
| ---------------------------------------------------- | ---------------------------------------------------------------- |
| Opciones directas (Dashboard, Preferencias, Cerrar sesión, …) | Al pasar el cursor se muestra su nombre                 |
| Secciones con varias opciones (**Asociados**, **Novedades**, **Cartera y Créditos**) | Al hacer clic se abre un menú flotante a la derecha con sus opciones; se cierra al navegar |

## Video

- [Video: Contraer y expandir el menú lateral de SAFE](https://www.youtube.com/watch?v=9RfP5h7zH3k)

## Casos Especiales

| Caso                                  | Resultado                                                                 |
| ------------------------------------- | ------------------------------------------------------------------------- |
| Pantalla móvil (menos de 1024 px)     | El menú se abre desde el botón de menú del encabezado y siempre se ve expandido; no aparece el botón para contraer |
| Recarga de la página o cambio de pantalla | Se conserva el estado expandido o contraído                          |
| Otro navegador o equipo               | La preferencia se guarda por navegador: inicia expandido                  |

## Resultado Esperado

Una vez actualizada la aplicación:

1. **Más espacio**: con el menú contraído, las pantallas ganan ancho.
2. **Navegación sin expandir**: los nombres aparecen al pasar el cursor y las secciones abren su menú flotante.
3. **Preferencia recordada**: el menú queda como lo dejó el usuario.

## Resolución de Problemas

### El menú vuelve a aparecer expandido

Verifique que el navegador permita guardar datos del sitio (no esté en modo privado ni con el almacenamiento bloqueado). Sin almacenamiento el botón funciona, pero la preferencia no se conserva al recargar.

## Errores Conocidos

No aplica para esta funcionalidad.

## QA — Pruebas

### Escenario 1: Contraer y expandir el menú lateral

**Criterio de aceptación:** Como usuario de SAFE Debería contraer el menú lateral a solo íconos y expandirlo de nuevo con un botón Para aprovechar el espacio de la pantalla.

**Precondiciones:** Usuario autorizado y pantalla de escritorio (1024 px de ancho o más).

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Ingresar a **Asociados > Listado** con el menú expandido | Se muestra el menú lateral completo, con los nombres de las opciones |
| 2 | Hacer clic en el botón ubicado junto al nombre **SAFE** (**Contraer menú lateral**) | **El menú queda solo con íconos** y la tabla de asociados gana ancho |
| 3 | Hacer clic de nuevo en el mismo botón (**Expandir menú lateral**) | **El menú vuelve a mostrarse completo**, con todos los nombres |

### Escenario 2: Navegar con el menú contraído

**Criterio de aceptación:** Como usuario de SAFE Debería identificar cada opción del menú contraído con su nombre al pasar el cursor Para navegar sin expandirlo.

**Precondiciones:** Menú lateral contraído.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Pasar el cursor por cada ícono del menú (Dashboard, Asociados, Novedades, Cartera y Créditos, Importación y conciliación, Aplicación, Preferencias) | **Se muestra el nombre de cada opción** junto al ícono |
| 2 | Hacer clic en el ícono de **Cartera y Créditos** | Se abre un menú flotante a la derecha con las opciones **Movimientos** y **Créditos** |
| 3 | Hacer clic en **Créditos** | **Se abre el listado de créditos sin expandir el menú** y el menú flotante se cierra |

### Escenario 3: Conservar el estado del menú al navegar y al recargar

**Criterio de aceptación:** Como usuario de SAFE Debería conservar el estado expandido o contraído al navegar entre pantallas y al recargar Para no tener que ajustarlo cada vez.

**Precondiciones:** Usuario autorizado y pantalla de escritorio (1024 px de ancho o más).

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Con el menú contraído, navegar a **Preferencias** y luego a **Dashboard** | El menú se mantiene contraído en cada pantalla |
| 2 | Recargar la página (F5) | **El menú sigue contraído** después de recargar |
| 3 | Expandir el menú y navegar a **Preferencias** | El menú se mantiene expandido |
| 4 | Recargar la página (F5) | **El menú sigue expandido** después de recargar |
