---
sidebar_position: 8
release_version: "7.1.28.0"
release_module: "SAMM New"
---

# Estado y Clasificación del Tercero en Documentos

Este documento describe cómo se muestra el **estado** y la **clasificación** del tercero junto al campo **Cliente** en los formularios de documentos de SAMM New. Antes de esta mejora, el formulario solo mostraba el estado cuando el tercero no estaba activo y la clasificación registrada en el tercero no se mostraba en ningún momento. Ahora el usuario ve ambos datos, cuando están diligenciados, al crear o editar el documento.

## Referencias

- [SO-2259: SOL-29333 | Visualización del estado y clasificación del tercero](https://softwaresamm.atlassian.net/browse/SO-2259)

## Información de Versiones

### Versión de Lanzamiento

:::info **SN 7.1.28.0**
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción            |
| ------------- | -------------- | ---------------------- |
| SAMMNEW       | >= 7.1.28.0    | Aplicación web         |
| SAMMAPI       | >= 1.2.38.0    | API principal          |
| SAMM LOGICA   | >= 5.6.31.0    | Lógica de negocio      |
| CAPADATOS     | >= 2.1.25.0    | Capa de acceso a datos |
| SAMCORE       | >= 2.0.33.0    | Core del sistema       |
| BASE DE DATOS | >= C2.1.25.0   | Base de datos          |

:::note Nota
No hay cambios en base de datos, SAMM API ni SAMM LOGICA: la clasificación ya existe en el tercero (`ter_tercero.clasificacion`) y se lee con las librerías actuales.
:::

:::note Nota
El componente `recursos` no aplica versión mínima para esta funcionalidad.
:::

## Requisitos Previos

Antes de usar la funcionalidad, asegúrese de tener:

- SAMM New actualizado a la versión mínima indicada
- El tercero con la **Clasificación** diligenciada en el formulario de terceros (campo opcional)
- Permiso para crear o editar documentos de los tipos listados en [Formularios Afectados](#formularios-afectados)

## Información del Servicio

No aplica para esta funcionalidad.

## Configuración

No requiere configuración: el comportamiento aplica a todos los clientes de forma automática. Solo se debe registrar la clasificación en el tercero.

### Paso 1: Registrar la clasificación del tercero

En el formulario del tercero, diligencie el campo **Clasificación**. Si se deja vacío, el documento no muestra clasificación para ese tercero.

### Paso 2: Seleccionar el cliente en el documento

Al crear o editar un documento, seleccione el tercero en el campo **Cliente**. Debajo del campo aparece el mensaje en rojo con el estado y la clasificación, en este formato:

```text title="Formato del mensaje"
Estado: <estado del tercero> - Clasificacion: <clasificación del tercero>
```

### Formularios Afectados

El mensaje aparece en los formularios de documento de:

- Solicitud
- Orden de trabajo
- Cotización
- Requisición
- Entrada
- Salida
- Alquiler

:::note Nota
En Entrada, Salida y Alquiler el mensaje se agregó como un campo nuevo debajo de **Cliente**. En Requisición ya existía el espacio, pero no se llenaba.
:::

## Casos Especiales

:::note Comportamientos Predefinidos
Cada parte del mensaje se muestra solo si tiene valor. Si ninguna tiene valor, el mensaje se oculta.
:::

| Estado del tercero | Clasificación | Mensaje mostrado                              |
| ------------------ | ------------- | --------------------------------------------- |
| Con estado         | Diligenciada  | `Estado: <estado> - Clasificacion: <valor>`   |
| Con estado         | Vacía         | `Estado: <estado>`                            |
| Sin estado         | Diligenciada  | `Clasificacion: <valor>`                      |
| Sin estado         | Vacía         | No se muestra el mensaje                      |

:::tip Consejo
Un tercero activo también muestra su estado (`Estado: Activo`). Antes de esta mejora solo se mostraban los estados distintos de activo.
:::

## Resultado Esperado

Una vez instalada la versión:

1. **Estado y clasificación**: al seleccionar un cliente con ambos datos, el documento muestra `Estado: ... - Clasificacion: ...`.
2. **Solo estado**: si el tercero no tiene clasificación, solo se muestra el estado.
3. **Edición**: al abrir un documento existente, el mensaje se muestra de inmediato con los datos actuales del tercero.

### Solicitud nueva con tercero sin clasificación

![Solicitud nueva con el mensaje "Estado: Activo" debajo del cliente](./img/third-party-status-label-new-request.png)

### Orden de trabajo nueva con estado y clasificación

![Orden de trabajo nueva con el mensaje "Estado: Inactivo - Clasificacion: Ingeniero" debajo del cliente](./img/third-party-status-classification-label-new-work-order.png)

### Solicitud en modo edición

![Solicitud en modo edición con el mensaje "Estado: Inactivo - Clasificacion: Ingeniero" debajo del cliente](./img/third-party-status-classification-label-edit-request.png)

## Resolución de Problemas

### No aparece la clasificación

Verifique que:

- El tercero tenga el campo **Clasificación** diligenciado en el formulario de terceros
- El cliente seleccionado en el documento sea el tercero que se editó
- La aplicación esté en la versión mínima indicada

### No aparece ningún mensaje

Confirme que:

- Se haya seleccionado un cliente en el documento
- El tercero tenga estado o clasificación diligenciados; si ambos están vacíos el mensaje se oculta

## Errores Conocidos

No aplica para esta funcionalidad.

## QA — Pruebas

### Escenario 1: Mensaje según el estado y la clasificación del tercero

**Precondiciones:** Usuario con permiso para crear documentos y terceros con distintas combinaciones de estado y clasificación.

| Paso | Acción                                                                                   | Resultado esperado                                                                    |
| ---- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 1    | Crear una solicitud nueva y seleccionar como cliente un tercero activo sin clasificación | Debajo de **Cliente** se muestra en rojo **`Estado: Activo`**                         |
| 2    | Diligenciar el campo **Clasificación** del tercero en el formulario de terceros          | La clasificación se guarda correctamente en el tercero                                |
| 3    | Crear una orden de trabajo nueva y seleccionar un tercero con estado y clasificación     | Se muestra **`Estado: <estado> - Clasificacion: <valor>`** debajo de **Cliente**      |
| 4    | Seleccionar un tercero sin estado y con clasificación                                    | Solo se muestra `Clasificacion: <valor>`                                              |
| 5    | Seleccionar un tercero sin estado y sin clasificación                                    | **No se muestra el mensaje**                                                          |

### Escenario 2: Mensaje en modo edición

**Precondiciones:** Documento existente cuyo cliente tiene estado y clasificación diligenciados.

| Paso | Acción                                                       | Resultado esperado                                                               |
| ---- | ------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| 1    | Abrir en modo edición una solicitud existente                | El mensaje se muestra de inmediato con el estado y la clasificación del tercero  |
| 2    | Cambiar la clasificación en el tercero y volver a abrir el documento | **El mensaje muestra la clasificación actual** del tercero                |
| 3    | Cambiar el cliente del documento por otro tercero            | El mensaje se actualiza con el estado y la clasificación del nuevo tercero       |

### Escenario 3: Formularios afectados

**Precondiciones:** Tercero con estado y clasificación diligenciados.

| Paso | Acción                                                         | Resultado esperado                                                                  |
| ---- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1    | Crear una cotización y seleccionar el tercero como cliente     | Se muestra el mensaje con estado y clasificación debajo de **Cliente**              |
| 2    | Crear una requisición y seleccionar el tercero como cliente    | Se muestra el mensaje en el espacio existente debajo de **Cliente**                 |
| 3    | Crear una entrada y seleccionar el tercero como cliente        | Se muestra el mensaje en el campo nuevo debajo de **Cliente**                       |
| 4    | Crear una salida y seleccionar el tercero como cliente         | Se muestra el mensaje en el campo nuevo debajo de **Cliente**                       |
| 5    | Crear un alquiler y seleccionar el tercero como cliente        | **Se muestra el mensaje** en el campo nuevo debajo de **Cliente**, sin errores      |
