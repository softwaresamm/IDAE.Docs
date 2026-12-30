---
sidebar_position: 10
release_version: "Por definir"
release_module: "SAMM New"
---

# Filtro de Coordinador en el Bloque Home "Visitas"

Este documento describe el filtro **Coordinador** del Bloque Home (BH) **"Visitas"** en SAMM New, que permite consultar las visitas programadas de los contratos asignados a un coordinador específico, tal como ya ocurría en SAMM Web.

:::info Antes de esta versión
El bloque "Visitas" de SAMM New solo permitía filtrar por tipo de contrato, tercero y rango de fechas. No era posible limitar la consulta a los contratos de un coordinador.
:::

## Referencias

- [SO-2340 / SOL-23782: Migrar la funcionalidad de coordinador al bloque Home de Visitas](https://softwaresamm.atlassian.net/browse/SO-2340)
- [SO-2358 / SOL-23782: Agregar consulta de contratos por coordinador en SamCore](https://softwaresamm.atlassian.net/browse/SO-2358)

## Información de Versiones

:::info
Las versiones mínimas se confirman al liberar el cambio.
:::

| Componente | Versión mínima |
| ---------- | -------------- |
| Samm New   | Por definir    |
| SamCore    | Por definir    |
| SAMMAPI    | Por definir    |

## Requisitos Previos

- El bloque **"Visitas"** debe estar asignado al perfil del usuario en la configuración de Bloques Home.
- Los coordinadores deben estar registrados como usuarios **habilitados** con un cargo marcado como **coordinador**.
- Los contratos deben tener asignado el coordinador en el tab **Configuración** del contrato.

## Información del Servicio

No aplica para esta funcionalidad.

## Configuración

### Paso 1 — Asignar el coordinador al contrato

En el contrato, tab **Configuración**, selecciona el campo **Coordinador**. Este valor es el que usa el bloque para relacionar el contrato con el coordinador.

### Paso 2 — Filtrar en el bloque "Visitas"

1. En el home, ubica el bloque **Visitas**.
2. En el campo **Coordinador**, usa la lupa y selecciona el coordinador. El listado solo muestra usuarios habilitados con cargo de coordinador.
3. Presiona **Aceptar**.

![Bloque Home Visitas con filtro de Coordinador](./img/BH-visitas-coordinador.png)

El filtro se combina con los demás criterios del bloque (tipo de contrato, tercero y rango de fechas **Desde** / **A**). Al aplicarlo se actualizan el título del bloque, los contadores de los tabs **Visitas Vencidas** y **Próximas Visitas** y el listado de visitas.

## Casos Especiales

- **Coordinador sin contratos:** el bloque no muestra visitas (cero resultados).
- **Sin coordinador seleccionado:** el bloque muestra las visitas de todos los contratos, igual que antes.
- El filtro se aplica a las visitas **sin OT asignada**, que es lo que muestra el bloque.

## Resultado Esperado

- El bloque "Visitas" muestra el campo **Coordinador** con búsqueda.
- Al seleccionar un coordinador, solo se listan visitas de los contratos en los que ese usuario es el coordinador.
- Los contadores y el título del bloque reflejan únicamente las visitas filtradas.

## Resolución de Problemas

| Síntoma | Posible causa | Acción sugerida |
| --- | --- | --- |
| El campo Coordinador no aparece en el bloque | Samm New no está en la versión que incluye el filtro | Verificar la versión instalada de Samm New |
| El coordinador no aparece en la búsqueda | El usuario está deshabilitado o su cargo no está marcado como coordinador | Revisar el usuario y su cargo en la configuración de seguridad |
| El bloque no muestra visitas al filtrar | El coordinador no está asignado a ningún contrato, o sus visitas ya tienen OT o están fuera del rango de fechas | Revisar el campo Coordinador en el tab Configuración del contrato y el rango Desde / A |

## Errores Conocidos

No aplica para esta funcionalidad.

## QA — Pruebas

| # | Escenario | Pasos | Resultado esperado |
| --- | --- | --- | --- |
| 1 | Campo visible | 1. Ingresar al home con un perfil que tenga el bloque Visitas. | Se muestra el campo **Coordinador** con lupa. |
| 2 | Opciones del filtro | 1. Abrir la búsqueda de Coordinador. | Solo se listan usuarios habilitados con cargo de coordinador. |
| 3 | Coordinador con contratos | 1. Seleccionar un coordinador con contratos. 2. Presionar Aceptar. | Se listan solo visitas de sus contratos; título y contadores se actualizan. |
| 4 | Coordinador sin contratos | 1. Seleccionar un coordinador sin contratos. 2. Presionar Aceptar. | El bloque no muestra visitas. |
| 5 | Sin filtro | 1. Dejar el campo vacío. 2. Presionar Aceptar. | Se muestran las visitas de todos los contratos. |
| 6 | Combinación de filtros | 1. Seleccionar coordinador y un rango Desde / A. | Solo visitas de sus contratos dentro del rango. |
