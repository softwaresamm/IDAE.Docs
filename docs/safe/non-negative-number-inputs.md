---
sidebar_position: 6
release_version: "0.14.0"
release_module: "SAFE"
---

# Impedir Valores Negativos en los Campos Numéricos de SAFE

Este documento describe el ajuste global a los campos numéricos de SAFE. Los campos numéricos tienen como valor mínimo `0`: se bloquean las teclas `-`, `+`, `e` y `E`, y se rechaza pegar texto que contenga esos caracteres. El ajuste aplica a catálogos, asociados, novedades de RR. HH. y filtros de préstamos. Antes de esta mejora, los campos numéricos de la aplicación permitían escribir valores negativos.

## Referencias

- [SO-2264: Ajustar formulario de líneas de crédito: mora opcional y mensaje de código duplicado](https://softwaresamm.atlassian.net/browse/SO-2264)
- [SO-2265: Ajustar búsqueda de asociados por número de documento y tipo de documento como lista](https://softwaresamm.atlassian.net/browse/SO-2265)

## Información de Versiones

### Versión de Lanzamiento

:::info **FEB V.0.14.0**
:::

### Versiones Requeridas

| Aplicación | Versión Mínima | Descripción     |
| ---------- | -------------- | --------------- |
| SAFE       | >= v0.14.0     | Plataforma SAFE |

## Requisitos Previos

Antes de usar la funcionalidad, asegúrese de tener:

- La aplicación actualizada a la versión mínima indicada en la tabla anterior
- Un usuario autorizado para ingresar a la plataforma

## Información del Servicio

No aplica para esta funcionalidad.

## Configuración

### Paso 1: Actualizar la aplicación

Esta funcionalidad no requiere configuración. La restricción de valores negativos aplica a todos los campos numéricos una vez que la aplicación está actualizada a la versión indicada.

:::tip Consejo
Después de actualizar, ingrese a un formulario con campos numéricos (por ejemplo, un catálogo o un asociado) e intente escribir el signo `-`: el campo no debe aceptarlo.
:::

## Video

- [Video: Impedir valores negativos en los campos numéricos de SAFE](https://www.youtube.com/watch?v=0wBWS5MkwnA)

## Casos Especiales

:::note Comportamientos Predefinidos
El ajuste se aplica en el componente base de los campos numéricos, por lo que afecta a todos los formularios que los usan.
:::

| Caso                         | Campo/Valor                         | Descripción                                                                                           |
| ---------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Teclas bloqueadas            | `-`, `+`, `e`, `E`                  | El campo no permite escribir estos caracteres                                                         |
| Pegar texto                  | Texto con `-`, `+`, `e` o `E`       | El campo rechaza el texto pegado                                                                      |
| Flechas del campo            | Valor mínimo `0`                    | Con las flechas no se puede bajar el valor por debajo de `0`                                          |
| Decimales y positivos        | Números positivos y decimales       | Se pueden seguir escribiendo donde el campo lo permita                                                |
| Campos que requieren negativos | `allowNegative`                   | Un campo que necesite valores negativos puede habilitarlos explícitamente desde el desarrollo         |
| Alcance                      | Campos numéricos                    | Aplica a catálogos, asociados, novedades de RR. HH. y filtros de préstamos                            |

## Resultado Esperado

Una vez actualizada la aplicación:

1. **Sin signo negativo**: Como usuario, no debería poder escribir ni pegar un signo negativo en un campo numérico, para evitar registrar valores inválidos.
2. **Mínimo en cero con las flechas**: Como usuario, no debería poder bajar un campo numérico por debajo de `0` con las flechas, para mantener valores válidos.
3. **Captura normal**: Como usuario, debería poder seguir escribiendo números positivos y decimales donde aplique, para que el cambio no afecte la captura normal.

## Resolución de Problemas

### El campo numérico sigue aceptando el signo negativo

Verifique que:

- La aplicación esté en la versión `v0.14.0` o superior
- El usuario haya cerrado e iniciado sesión después de la actualización
- El campo no tenga habilitado `allowNegative`

### No se pueden escribir decimales

Confirme que:

- El campo admita decimales según su configuración
- Esté usando el separador decimal que acepta el campo

## Errores Conocidos

No aplica para esta funcionalidad.

## QA — Pruebas

### Escenario 1: Acceso a la plataforma y al formulario

**Precondiciones:** Usuario autorizado.

| Paso | Acción                                                                                    | Resultado esperado                                                                           |
| ---- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 1    | Verificar el ingreso a la plataforma web con un usuario autorizado                        | **La plataforma carga correctamente** y permite el acceso sin presentar errores              |
| 2    | Verificar el ingreso al formulario donde se encuentran configurados los campos numéricos  | El formulario carga correctamente y permite visualizar los campos y las opciones disponibles |

### Escenario 2: Valores negativos en campos numéricos

**Criterio de aceptación:** Como usuario no debería poder escribir ni pegar un signo negativo en un campo numérico para evitar registrar valores inválidos.

**Precondiciones:** Formulario con campos numéricos.

| Paso | Acción                                                                                         | Resultado esperado                                                                                                                                                  |
| ---- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Ingresar valores negativos o valores menores que cero en los campos numéricos del formulario   | El sistema valida los valores ingresados y muestra un mensaje indicando que el valor debe ser mayor que cero. **No permite guardar la información** mientras existan valores que incumplan esta condición |

### Escenario 3: Captura de valores válidos

**Criterio de aceptación:** Como usuario debería poder seguir escribiendo números positivos y decimales donde aplique para que el cambio no afecte la captura normal.

**Precondiciones:** Formulario con campos numéricos.

| Paso | Acción                                                                          | Resultado esperado                                                                                                                       |
| ---- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Ingresar el valor cero (0) en los campos numéricos                              | El sistema valida el valor ingresado y muestra el mensaje correspondiente, indicando que debe ser mayor que cero                          |
| 2    | Ingresar valores numéricos mayores que cero en los campos correspondientes      | **El sistema acepta los valores ingresados** y permite continuar con el proceso, siempre que se cumplan las demás validaciones del formulario |
| 3    | Dejar sin diligenciar los campos numéricos e intentar guardar la información    | El sistema aplica las validaciones de obligatoriedad configuradas para cada campo y muestra los mensajes correspondientes cuando se requiere información |
