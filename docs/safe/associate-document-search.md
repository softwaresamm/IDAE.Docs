---
sidebar_position: 5
release_version: "0.14.0"
release_module: "SAFE"
---

# Ajustar Búsqueda de Asociados por Número de Documento y Tipo de Documento como Lista

Este documento describe la mejora a la búsqueda de asociados en SAFE (`/associates/list`). El buscador rápido busca solo por número de documento, con coincidencia parcial, y muestra el placeholder **"Buscar por número de documento..."**. En el filtro avanzado, el campo **Tipo de documento** es una lista con las mismas opciones del formulario del asociado. Antes de esta mejora, el buscador rápido no indicaba claramente que la búsqueda era por documento y el tipo de documento se digitaba como texto libre, lo que podía generar errores de digitación al filtrar.

## Referencias

- [SO-2264: Ajustar formulario de líneas de crédito: mora opcional y mensaje de código duplicado](https://softwaresamm.atlassian.net/browse/SO-2264)
- [SO-2266: Impedir valores negativos en los campos numéricos de SAFE](https://softwaresamm.atlassian.net/browse/SO-2266)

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
- Acceso a la lista de asociados (`/associates/list`)

## Información del Servicio

No aplica para esta funcionalidad.

## Configuración

### Paso 1: Actualizar la aplicación

Esta funcionalidad no requiere configuración. El buscador por número de documento y la lista de **Tipo de documento** en el filtro avanzado están disponibles una vez que la aplicación está actualizada a la versión indicada.

:::tip Consejo
Después de actualizar, ingrese a la lista de asociados y confirme que el buscador rápido muestra el texto **"Buscar por número de documento..."**.
:::

## Video

- [Video: Búsqueda de asociados por número de documento y tipo de documento como lista](https://www.youtube.com/watch?v=4XDHa0DzET0)

## Casos Especiales

:::note Comportamientos Predefinidos
El buscador rápido y el filtro avanzado de la lista de asociados tienen un comportamiento definido.
:::

| Caso                       | Campo/Valor                          | Descripción                                                                                                   |
| -------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Coincidencia parcial       | Buscador rápido                      | Muestra los asociados cuyo número de documento contiene el valor ingresado, aunque no sea el número completo  |
| Búsqueda por nombre        | Buscador rápido                      | No muestra resultados por nombre o apellido; la búsqueda es únicamente por número de documento                |
| Búsqueda por empresa       | Buscador rápido                      | No muestra resultados por nombre de empresa                                                                    |
| Documento inexistente      | Buscador rápido                      | No muestra resultados y aplica el comportamiento establecido para búsquedas sin coincidencias                 |
| Opciones de tipo documento | Filtro avanzado, `Tipo de documento` | Todos, Cédula de Ciudadanía, Cédula de Extranjería, Tarjeta de Identidad y Pasaporte                          |
| Opción Todos               | `Tipo de documento = Todos`          | Muestra asociados de todos los tipos de documento, sin restringir por este criterio                           |

## Resultado Esperado

Una vez actualizada la aplicación:

1. **Búsqueda por documento**: Como usuario, debería encontrar asociados escribiendo todo o parte de su número de documento en el buscador, para ubicarlos rápido por su identificación.
2. **Placeholder claro**: Como usuario, debería ver un placeholder que indique que se busca por número de documento, para no esperar resultados por nombre.
3. **Tipo de documento como lista**: Como usuario, debería seleccionar el tipo de documento de una lista en el filtro avanzado, para filtrar sin errores de digitación.

## Resolución de Problemas

### El buscador no muestra el placeholder "Buscar por número de documento..."

Verifique que:

- La aplicación esté en la versión `v0.14.0` o superior
- Esté en la lista de asociados (`/associates/list`)
- El usuario haya cerrado e iniciado sesión después de la actualización

### La búsqueda no devuelve resultados

Confirme que:

- Esté buscando por número de documento y no por nombre, apellido o empresa
- El número de documento, o la parte ingresada, corresponda a un asociado registrado
- No tenga aplicado en el filtro avanzado un tipo de documento distinto al del asociado

### El tipo de documento aparece como campo de texto

Revise que:

- La aplicación esté en la versión `v0.14.0` o superior
- Esté usando el filtro avanzado de la lista de asociados

## Errores Conocidos

No aplica para esta funcionalidad.

## QA — Pruebas

### Escenario 1: Acceso a la plataforma y a la búsqueda de asociados

**Precondiciones:** Usuario autorizado.

| Paso | Acción                                                                                                                                           | Resultado esperado                                                                                     |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| 1    | Verificar el ingreso a la plataforma web con un usuario autorizado                                                                               | **La plataforma carga correctamente** y permite el acceso sin presentar errores                        |
| 2    | Verificar el ingreso al formulario de Asociados                                                                                                  | El formulario carga correctamente y permite visualizar los campos y las opciones disponibles            |
| 3    | Verificar que, al ingresar a la opción de búsqueda de asociados, se visualicen los campos y controles disponibles para consultar por número de documento | El sistema muestra correctamente los campos de búsqueda y permite consultar asociados mediante su número de documento |

### Escenario 2: Búsqueda por número de documento

**Criterio de aceptación:** Como usuario debería encontrar asociados escribiendo todo o parte de su número de documento en el buscador para ubicarlos rápido por su identificación.

**Precondiciones:** Asociados registrados.

| Paso | Acción                                                                                         | Resultado esperado                                                                                                                  |
| ---- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Ingresar en el buscador rápido el número de documento completo de un asociado registrado        | El sistema muestra el asociado cuyo número de documento coincide con el valor ingresado                                             |
| 2    | Ingresar en el buscador rápido una parte del número de documento de un asociado registrado      | **El sistema muestra los asociados cuyos números de documento contienen el valor ingresado**, aunque no coincida con el número completo |
| 3    | Ingresar el nombre o apellido de un asociado registrado en el buscador rápido                   | El sistema no muestra resultados asociados al nombre o apellido ingresado, ya que la búsqueda se realiza únicamente por número de documento |
| 4    | Ingresar el nombre de una empresa asociada a uno o varios registros en el buscador rápido       | El sistema no muestra resultados por nombre de empresa, debido a que el buscador rápido permite buscar únicamente por número de documento |
| 5    | Ingresar un número de documento que no se encuentre registrado en el sistema                    | El sistema no muestra resultados y presenta el comportamiento establecido para búsquedas sin coincidencias                         |

### Escenario 3: Placeholder del buscador rápido

**Criterio de aceptación:** Como usuario debería ver un placeholder que indique que se busca por número de documento para no esperar resultados por nombre.

**Precondiciones:** Acceso a la lista de asociados.

| Paso | Acción                                                                                              | Resultado esperado                                                              |
| ---- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1    | Ingresar a la lista de asociados (`/associates/list`) y verificar el texto informativo del buscador rápido | El buscador presenta el placeholder: **"Buscar por número de documento..."** |

### Escenario 4: Tipo de documento como lista en el filtro avanzado

**Criterio de aceptación:** Como usuario debería seleccionar el tipo de documento de una lista en el filtro avanzado para filtrar sin errores de digitación.

**Precondiciones:** Asociados registrados con diferentes tipos de documento.

| Paso | Acción                                                                                                   | Resultado esperado                                                                                              |
| ---- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1    | Ingresar al filtro avanzado de la lista de asociados y verificar el control correspondiente a "Tipo de documento" | El campo "Tipo de documento" se presenta como **una lista desplegable** y no como un campo de texto libre |
| 2    | Desplegar la lista del filtro avanzado correspondiente a "Tipo de documento"                             | El sistema presenta las opciones: Todos, Cédula de Ciudadanía, Cédula de Extranjería, Tarjeta de Identidad y Pasaporte |
| 3    | Seleccionar "Cédula de Ciudadanía" en el filtro avanzado y ejecutar la búsqueda                          | El sistema muestra únicamente los asociados cuyo tipo de documento corresponde a Cédula de Ciudadanía           |
| 4    | Seleccionar "Cédula de Extranjería" en el filtro avanzado y ejecutar la búsqueda                         | El sistema muestra únicamente los asociados cuyo tipo de documento corresponde a Cédula de Extranjería          |
| 5    | Seleccionar "Tarjeta de Identidad" en el filtro avanzado y ejecutar la búsqueda                          | El sistema muestra únicamente los asociados cuyo tipo de documento corresponde a Tarjeta de Identidad           |
| 6    | Seleccionar "Pasaporte" en el filtro avanzado y ejecutar la búsqueda                                     | El sistema muestra únicamente los asociados cuyo tipo de documento corresponde a Pasaporte                      |
| 7    | Seleccionar la opción "Todos" en el filtro avanzado y ejecutar la búsqueda                               | El sistema muestra asociados de todos los tipos de documento, sin aplicar restricciones por este criterio       |
