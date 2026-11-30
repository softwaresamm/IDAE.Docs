---
sidebar_position: 4
release_version: "0.14.0"
release_module: "SAFE"
---

# Ajustar Formulario de Líneas de Crédito: Interés de Mora Opcional y Mensaje de Código Duplicado

Este documento describe la mejora al formulario **Línea de Crédito** en Preferencias (`/settings`) de SAFE. Ahora el campo **Interés de mora** es opcional y tiene el valor predeterminado `0`. Además, si el usuario intenta crear una línea de crédito con un código que ya existe, el sistema muestra un mensaje claro y no deja continuar. Antes de esta mejora, el campo **Interés de mora** era obligatorio, por lo que se debía escribir un valor aunque no aplicara, y al repetir el código de una línea de crédito el sistema no mostraba un mensaje que lo indicara.

## Referencias

- [SO-2264: Ajustar formulario de líneas de crédito: mora opcional y mensaje de código duplicado](https://softwaresamm.atlassian.net/browse/SO-2264)
- [SO-2265: Ajustar búsqueda de asociados por número de documento y tipo de documento como lista](https://softwaresamm.atlassian.net/browse/SO-2265)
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
- Acceso al formulario de Preferencias (`/settings`), sección **Catálogos de Créditos**

## Información del Servicio

No aplica para esta funcionalidad.

## Configuración

### Paso 1: Actualizar la aplicación

Esta funcionalidad no requiere configuración. Los cambios en el formulario **Línea de Crédito** están disponibles una vez que la aplicación está actualizada a la versión indicada.

:::tip Consejo
Después de actualizar, ingrese a Preferencias > **Catálogos de Créditos** > **Línea de Crédito** y confirme que el campo **Interés de mora** se muestra con el valor `0` y no está marcado como obligatorio.
:::

## Video

- [Video: Interés de mora opcional y mensaje de código duplicado en Línea de Crédito](https://www.youtube.com/watch?v=tD43Hq0vAwk)

## Casos Especiales

:::note Comportamientos Predefinidos
El campo **Interés de mora** y el código de la línea de crédito tienen un comportamiento definido en el formulario **Línea de Crédito**.
:::

| Caso                          | Campo/Valor                         | Descripción                                                                                                                         |
| ----------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Interés de mora vacío         | `Interés de mora` sin diligenciar   | El sistema permite guardar la línea de crédito y almacena el valor `0`, sin mensajes de validación                                  |
| Valor predeterminado          | `Interés de mora = 0`               | Al crear una línea de crédito, el campo se presenta con el valor `0` y se puede editar cuando aplique                               |
| Código duplicado              | Código de línea de crédito existente | El sistema impide crear el registro y muestra: "Ya existe una línea de crédito con este código. El código de la línea de crédito es único." |
| Sin errores técnicos          | Código de línea de crédito existente | El mensaje es claro para el usuario y no expone información técnica de la llave única de la base de datos                           |
| Otros catálogos               | Registro duplicado en otro catálogo | Se mantiene el mensaje genérico de registro duplicado; el mensaje específico aplica solo a **Línea de Crédito**                     |

## Resultado Esperado

Una vez actualizada la aplicación:

1. **Interés de mora opcional**: Como administrador, debería poder guardar una línea de crédito sin diligenciar **Interés de mora**, para no inventar un valor cuando no aplica.
2. **Mensaje claro de código duplicado**: Como administrador, debería ver un mensaje claro indicando que el código es único al crear una línea con un código existente, para corregirlo sin ver errores técnicos.
3. **Interés de mora editable**: Como administrador, debería seguir viendo **Interés de mora** editable con valor por defecto `0`, para registrarlo cuando aplique.

## Resolución de Problemas

### El campo Interés de mora sigue apareciendo como obligatorio

Verifique que:

- La aplicación esté en la versión `v0.14.0` o superior
- El usuario haya cerrado e iniciado sesión después de la actualización

### No aparece el mensaje de código duplicado

Confirme que:

- El código ingresado corresponda a una línea de crédito ya registrada
- Esté creando el registro en el formulario **Línea de Crédito** y no en otro catálogo, donde se muestra el mensaje genérico de registro duplicado

### La línea de crédito no conserva el valor de Interés de mora

Revise que:

- El registro se haya guardado correctamente, sin mensajes de error
- Al consultar nuevamente, esté revisando la misma línea de crédito

## Errores Conocidos

No aplica para esta funcionalidad.

## QA — Pruebas

### Escenario 1: Acceso a la plataforma y al formulario Línea de Crédito

**Precondiciones:** Usuario autorizado.

| Paso | Acción                                                                                                     | Resultado esperado                                                                             |
| ---- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 1    | Validar el acceso a la plataforma con un usuario autorizado                                                | **La plataforma carga correctamente**, sin presentar errores de autenticación ni de navegación |
| 2    | Validar el ingreso al formulario de Preferencias                                                           | El formulario carga correctamente y permite visualizar las opciones configuradas               |
| 3    | Validar que se encuentre disponible la sección Catálogos de Créditos dentro del formulario de Preferencias | La sección Catálogos de Créditos se visualiza correctamente y permite identificar sus opciones |
| 4    | Validar la navegación al formulario Línea de Crédito al seleccionar la opción correspondiente              | El sistema redirige correctamente al formulario Línea de Crédito                               |
| 5    | Validar que el formulario Línea de Crédito muestre la información de los registros existentes              | Se visualizan correctamente los registros y sus respectivos datos                              |

### Escenario 2: Guardar una línea de crédito sin Interés de mora

**Criterio de aceptación:** Como administrador debería poder guardar una línea de crédito sin diligenciar "Interés de mora" para no inventar un valor cuando no aplica.

**Precondiciones:** Acceso al formulario Línea de Crédito.

| Paso | Acción                                                                                                                                                  | Resultado esperado                                                                                                                   |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | Ingresar a Preferencias, acceder a Línea de Crédito, diligenciar los campos obligatorios y dejar vacío el campo Interés de mora. Guardar el registro      | **El sistema permite guardar la línea de crédito correctamente**. El campo Interés de mora se almacena con valor 0, sin generar mensajes de validación |
| 2    | Ingresar al formulario de creación de una línea de crédito y verificar que el campo Interés de mora no tenga una validación de obligatoriedad            | El campo Interés de mora no se encuentra marcado como obligatorio y permite guardar el registro sin ingresar un valor                |
| 3    | Diligenciar los campos obligatorios de una línea de crédito, mantener el valor 0 en Interés de mora y guardar el registro                                | El sistema permite guardar la línea de crédito correctamente y conserva el valor 0 en el campo Interés de mora                       |
| 4    | Consultar una línea de crédito registrada sin diligenciar el interés de mora                                                                            | El sistema muestra correctamente la línea de crédito y presenta el valor 0 en el campo Interés de mora                               |

### Escenario 3: Interés de mora editable con valor por defecto 0

**Criterio de aceptación:** Como administrador debería seguir viendo "Interés de mora" editable con valor por defecto 0 para registrarlo cuando aplique.

**Precondiciones:** Acceso al formulario Línea de Crédito.

| Paso | Acción                                                                                                                            | Resultado esperado                                                                            |
| ---- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 1    | Verificar que el formulario de creación o edición de una línea de crédito muestre el campo Interés de mora                         | El campo Interés de mora se visualiza correctamente y presenta el valor predeterminado 0      |
| 2    | Ingresar al formulario de creación de una línea de crédito y verificar el valor inicial presentado en el campo Interés de mora      | **El campo Interés de mora se presenta con el valor predeterminado 0**                        |
| 3    | Ingresar al formulario de creación o edición de una línea de crédito, modificar el valor de Interés de mora e intentar guardar el registro | El sistema permite editar el campo y guarda correctamente el valor ingresado          |
| 4    | Modificar el interés de mora de una línea de crédito, guardar los cambios y consultar nuevamente el registro                       | El sistema conserva el valor actualizado y lo muestra correctamente al consultar la línea de crédito |

### Escenario 4: Mensaje de código duplicado

**Criterio de aceptación:** Como administrador debería ver un mensaje claro indicando que el código es único al crear una línea con un código existente para corregirlo sin ver errores técnicos.

**Precondiciones:** Al menos una línea de crédito registrada.

| Paso | Acción                                                                                                                                                  | Resultado esperado                                                                                                                                                     |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Intentar crear una línea de crédito utilizando un código que ya se encuentre registrado, diligenciar los demás campos y guardar la información            | El sistema impide crear el registro duplicado y muestra un mensaje indicando que el código o la línea de crédito ya existe                                             |
| 2    | Crear una línea de crédito utilizando un código que ya se encuentre registrado e intentar guardar la información                                         | El sistema impide crear el registro duplicado y muestra el mensaje: **"Ya existe una línea de crédito con este código. El código de la línea de crédito es único."**   |
| 3    | Intentar registrar una línea de crédito con un código existente y verificar el mensaje presentado por el sistema                                         | El sistema muestra un mensaje claro y comprensible sobre la duplicidad del código, **sin exponer información técnica** de la llave única de la base de datos           |
| 4    | Crear una línea de crédito utilizando un código que no se encuentre registrado y diligenciar los demás campos requeridos                                 | El sistema permite guardar la línea de crédito correctamente, sin presentar mensajes de duplicidad                                                                    |
| 5    | Ingresar a un catálogo diferente de Línea de Crédito e intentar registrar un elemento utilizando un código o dato que genere duplicidad                   | El sistema mantiene el comportamiento esperado para los demás catálogos y muestra un mensaje genérico de registro duplicado, sin presentar el mensaje específico de Línea de Crédito |
