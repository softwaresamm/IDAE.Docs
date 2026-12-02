---
sidebar_position: 1
release_version: "7.1.26.1"
release_module: "Samm New"
---

# Motivo de Programación y su Obligatoriedad

Este documento describe cómo funciona el campo **Motivo de programación** en las programaciones de Samm New y cómo configurar para cuáles de los seis tipos de programación el sistema exige su registro. El campo se muestra siempre al crear o editar una programación, ofrece solo los motivos que pertenecen al tipo de programación que se está trabajando, y su obligatoriedad se controla desde Parámetros Generales. Esto permite estandarizar la trazabilidad de los cambios realizados sobre las programaciones.

## Referencias

- [SO-730: SOL-33106 - Parametrización de Obligatoriedad en motivos de cancelación](https://softwaresamm.atlassian.net/browse/SO-730)
- [SO-2218: Mostrar motivos de cancelación de forma parametrizable al crear una nueva programación](https://softwaresamm.atlassian.net/browse/SO-2218)

## Información de Versiones

### Versión de Lanzamiento

:::info **SN V7.1.26.1**
:::

:::note Historial
La parametrización de obligatoriedad del motivo se liberó en la versión `v7.1.14.2` ([SO-730](https://softwaresamm.atlassian.net/browse/SO-730)). Los ajustes de [SO-2218](https://softwaresamm.atlassian.net/browse/SO-2218) (campo siempre visible, filtro por tipo, obligatoriedad opcional por defecto y motivos del panel de cancelación) se liberan en `SN V7.1.26.1`.
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción            |
| ------------- | -------------- | ---------------------- |
| SAMMAPI       | >= 1.2.36.0    | API principal          |
| SAMMNEW       | >= 7.1.26.1    | Aplicación web         |
| SAMM LOGICA   | >= 5.6.28.0    | Lógica de negocio      |
| SAMM CORE     | >= 2.0.31.0    | Core del sistema       |
| CAPA DE DATOS | >= 2.1.23.0    | Capa de acceso a datos |
| BASE DE DATOS | >= C2.1.23.0   | Base de datos          |

:::note Nota
El componente `recursos` no aplica versión mínima para esta funcionalidad.
:::

## Requisitos Previos

Antes de iniciar la configuración, asegúrese de tener:

- Acceso al módulo `Configuración` → `Aplicación` → `Parámetros Generales` en Samm New
- Permisos de administración sobre los Parámetros Generales del sistema
- Acceso al maestro de motivos (`Motivo de programación`), donde se marca a qué tipos de programación pertenece cada motivo

:::important Importante
Verifique que todos los componentes cumplan con las versiones mínimas indicadas en la tabla anterior antes de habilitar esta configuración, ya que versiones inferiores pueden no mostrar la sección correspondiente.
:::

## Información del Servicio

No aplica para esta funcionalidad.

## Configuración

### Paso 1: Asociar los motivos a los tipos de programación

Las opciones que ve el usuario en el campo dependen del tipo de programación. Cada motivo del maestro se marca con los tipos en los que puede usarse.

1. Abra el maestro de **Motivo de programación**.
2. Cree o edite el motivo.
3. Marque los tipos de programación en los que debe aparecer: `Disponible`, `No disponible`, `OT asignada`, `Aplazamiento`, `Cancelada` o `Reportado`.
4. Guarde los cambios.

:::tip Consejo
Un mismo motivo puede pertenecer a varios tipos. Por ejemplo, un motivo marcado para `OT asignada` aparecerá al editar una programación de tipo OT asignada, pero no al crear una no disponibilidad.
:::

### Paso 2: Activar o desactivar la obligatoriedad del motivo por tipo de programación

Este paso permite definir en cuáles de los seis tipos de programación el sistema exigirá el registro de un motivo al guardar.

1. Ingrese a `Configuración` → `Aplicación` → `Parámetros Generales`.
2. Diríjase al tab **OTS**.
3. Ubique la sección **"Motivo cancelación obligatorio en"**.
4. Encontrará los siguientes seis tipos de programación disponibles para marcar:
   - `Disponible`
   - `No disponible`
   - `OT asignada`
   - `Aplazamiento`
   - `Cancelada`
   - `Reportado`
5. Marque los checkboxes de los tipos de programación en los que desea que el sistema exija el motivo.
6. Guarde los cambios realizados en Parámetros Generales.

:::tip Consejo
Puede combinar varios tipos de programación como obligatorios simultáneamente. Por ejemplo, active la obligatoriedad tanto para `Cancelada` como para `Aplazamiento` si su proceso requiere trazabilidad en ambos escenarios.
:::

Video de apoyo: [https://youtu.be/3GmSxcKGoAM](https://youtu.be/3GmSxcKGoAM)

## Casos Especiales

:::note Comportamientos Predefinidos
Estos comportamientos se aplican sin configuración adicional.
:::

| Caso | Comportamiento |
| ---- | -------------- |
| Parámetro sin configurar | Si no existe la fila de configuración del parámetro, el motivo es **opcional** en todos los tipos. Esto aplica también al panel de cancelar programación. |
| Tipo obligatorio sin motivos asociados | Si un tipo está marcado como obligatorio pero ningún motivo del maestro pertenece a ese tipo, el campo queda sin opciones y no se podrá guardar. Asocie al menos un motivo en el Paso 1. |
| Panel "Cancelar programación" | Lista los motivos marcados para el tipo `Cancelada` (no los del tipo actual de la programación) y su obligatoriedad se evalúa con ese tipo. Si ningún motivo está marcado como `Cancelada`, el panel no se muestra. |
| Edición sin reagendar | El motivo elegido se guarda en la misma programación, que conserva su tipo. Si no se elige un motivo, se mantiene el que ya tenía. |
| Reagendar a una fecha posterior | La programación original pasa a `Aplazamiento` o `Cancelada` con el motivo elegido y se crea una nueva con el mismo motivo. |
| Cambio solo de motivo o comentario | Se actualizan las mismas programaciones (el día, o todos los días si se marcó "otros días") sin desactivarlas ni recrearlas. No se envía correo de programación y el cambio queda en el histórico de la programación. |
| Cambio de fecha, duración, técnico o actividades | Se mantiene el comportamiento anterior: las programaciones se desactivan y se crean nuevas, que conservan el motivo elegido. |
| Drag & Drop en tipo obligatorio | Al mover una programación cuyo tipo exige motivo, se abre el pop-up de edición con la nueva fecha y hora cargadas y el campo de motivo obligatorio. |
| Drag & Drop en tipo no obligatorio | La programación se actualiza directamente, sin mostrar el pop-up de edición. |
| Drag & Drop en tipo obligatorio sin motivos | El sistema bloquea la edición e indica que no existen motivos disponibles para continuar. |

## Resultado Esperado

Una vez completada la configuración:

1. **Campo siempre visible**: El campo **Motivo de programación** aparece al editar una programación y en el asistente **Crear Programación para Varios Días**, sin necesidad de cambiar la fecha.
2. **Opciones según el tipo**: Al editar, solo se listan los motivos del tipo de la programación. En el asistente, la lista cambia al seleccionar `Disponibilidad`, `No disponibilidad` u `OT`.
3. **Obligatoriedad activa**: Para los tipos marcados en "Motivo cancelación obligatorio en", el sistema exige el motivo antes de guardar, haya o no reagendamiento.
4. **Obligatoriedad inactiva**: Para los tipos no marcados, o si el parámetro no está configurado, el campo se sigue mostrando pero es opcional: puede quedar en **Seleccione** y la programación se guarda sin motivo.
5. **Valor cargado al editar**: Al abrir una programación que ya tiene motivo, el campo se muestra con ese valor seleccionado.
6. **Persistencia de la configuración**: Los cambios realizados en Parámetros Generales se mantienen activos para todos los usuarios hasta que sean modificados nuevamente.
7. **Indicador de obligatoriedad**: El campo se resalta con el indicador (*) únicamente cuando el tipo de la programación está configurado como obligatorio.

### Criterios de Aceptación

1. Como cliente con el parámetro habilitado, debería ver el campo de motivos de cancelación al realizar una nueva programación, para poder registrar la justificación correspondiente según mis reglas de negocio.
2. Como usuario del sistema, debería visualizar la lista de motivos de cancelación con la misma interfaz y comportamiento que en la opción actual de aplazar, para mantener una experiencia de uso consistente y familiar.
3. Como administrador de la plataforma, debería poder activar o desactivar la configuración de motivos de cancelación para el flujo de programación, para adaptar el comportamiento del sistema a las preferencias de cada cliente.
4. Como cliente con el parámetro deshabilitado, debería poder completar una programación sin que el sistema muestre o exija los motivos de cancelación, para mantener un flujo operativo ágil y sin fricciones.

:::note Nota
Con el parámetro deshabilitado el campo de motivo **se sigue mostrando**, pero no es obligatorio: puede quedar en **Seleccione** y la programación se guarda normalmente.
:::

### Vista de Configuración

![Configuración de motivos de cancelación obligatorios](./img/motivos-cancelacion.png)

## Resolución de Problemas

### El campo motivo no se solicita como obligatorio a pesar de haber marcado el tipo de programación

Verifique que:

- Los cambios hayan sido guardados correctamente en Parámetros Generales
- El checkbox correspondiente al tipo de programación esté efectivamente marcado
- La sesión del usuario haya sido refrescada tras el cambio (cerrar e iniciar sesión nuevamente)

### El campo motivo no muestra opciones

Confirme que:

- Al menos un motivo del maestro esté marcado para el tipo de programación que se está creando o editando
- En el asistente de varios días, el tipo seleccionado (`Disponibilidad`, `No disponibilidad` u `OT`) sea el esperado

### El panel "Cancelar programación" no aparece

Confirme que:

- Al menos un motivo del maestro esté marcado para el tipo `Cancelada`

### Al guardar aparece el mensaje "Motivo de reagendamiento no válido"

Confirme que:

- Se haya seleccionado un motivo en el campo **Motivo de programación**, ya que el tipo de la programación está configurado como obligatorio
- Existan motivos asociados a ese tipo en el maestro (Paso 1)

### No se visualiza la sección "Motivo cancelación obligatorio en"

Confirme que:

- Todos los componentes cumplan con las versiones mínimas requeridas (`sammnew`, `samm_logica`, `sammapi`, `samm core`, `capa de datos`, `base de datos`)
- El usuario cuenta con permisos de administración sobre Parámetros Generales

## Errores Conocidos

No aplica para esta funcionalidad.

## QA — Pruebas

### Escenario 1: Configurar la obligatoriedad en Parámetros Generales (CA3)

**Precondiciones:** Usuario con permisos de administración sobre Parámetros Generales.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Ingresar a `Configuración` → `Aplicación` → `Parámetros Generales` | El formulario carga correctamente sin presentar novedades |
| 2 | Ingresar al tab **OTS** | El tab se visualiza mostrando todas las configuraciones disponibles |
| 3 | Ubicar la sección **"Motivo cancelación obligatorio en"** | La sección muestra los seis tipos de programación |
| 4 | Marcar uno o varios tipos y guardar | **La configuración se almacena correctamente** |
| 5 | Recargar la página y consultar nuevamente la configuración | Los tipos marcados conservan la obligatoriedad definida |
| 6 | Desmarcar uno o todos los tipos y guardar | **Se elimina la obligatoriedad** de los tipos desmarcados |

### Escenario 2: Nueva programación con el parámetro habilitado (CA1)

**Precondiciones:** Parámetro habilitado y motivos asociados al tipo de programación en el maestro.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Iniciar la creación de una nueva programación | **Se muestra el campo de motivos de cancelación** |
| 2 | Desplegar el listado de motivos | Se muestran solo los motivos configurados para el cliente y el tipo seleccionado |
| 3 | Seleccionar un motivo | La opción elegida se refleja correctamente |
| 4 | Guardar la programación | **La programación se guarda y registra el motivo seleccionado** |
| 5 | Repetir sin seleccionar motivo | El sistema permite o restringe continuar según la obligatoriedad configurada para el tipo; no asume obligatoriedad si no está configurada |

### Escenario 3: Misma interfaz que la opción de aplazar (CA2)

**Precondiciones:** Parámetro habilitado y motivos configurados.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Abrir el listado de motivos en una nueva programación | El listado se muestra |
| 2 | Comparar con el listado de motivos de la opción **Aplazar** | **Mantiene la misma presentación, estructura y elementos visuales** |
| 3 | Seleccionar motivos en ambos listados | El comportamiento de selección es el mismo |
| 4 | Aplazar una programación existente | El proceso de aplazar mantiene su funcionamiento sin afectaciones |

### Escenario 4: Nueva programación con el parámetro deshabilitado (CA4)

**Precondiciones:** Parámetro deshabilitado para el cliente.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Iniciar la creación de una nueva programación | El campo de motivo se muestra con el valor **Seleccione** y no es obligatorio |
| 2 | Completar la programación sin registrar motivo | **La programación se guarda correctamente**, sin validaciones relacionadas con el motivo |
| 3 | Revisar el resto de campos del formulario | El flujo habitual opera sin cambios ni interrupciones |

### Escenario 5: Edición de una programación con tipo obligatorio

**Precondiciones:** Tipo de programación marcado como obligatorio y con motivos asociados.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Editar una programación de ese tipo | El campo de motivo se muestra **resaltado con el indicador (*)** y con los motivos del tipo |
| 2 | Intentar guardar sin seleccionar motivo | El sistema impide continuar y muestra **"Motivo de reagendamiento no válido"** |
| 3 | Seleccionar un motivo válido y guardar | La programación se actualiza correctamente |
| 4 | Modificar solo la fecha o solo la hora desde el formulario | Se aplica la validación de obligatoriedad según el tipo |

### Escenario 6: Edición de una programación con tipo no obligatorio

**Precondiciones:** Tipo de programación no marcado como obligatorio.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Editar una programación de ese tipo | El campo de motivo se muestra **sin resaltado ni indicador (*)** |
| 2 | Guardar sin seleccionar motivo | La programación se actualiza sin solicitar el motivo |

### Escenario 7: Drag & Drop

**Precondiciones:** Programaciones de tipos obligatorios y no obligatorios en el calendario.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Mover una programación de tipo obligatorio | Se abre el pop-up de edición con la nueva fecha y hora cargadas y el motivo obligatorio |
| 2 | Mover una programación de tipo no obligatorio | La programación se actualiza directamente sin pop-up |
| 3 | Mover una programación de tipo obligatorio sin motivos asociados | **El sistema bloquea la edición** indicando que no hay motivos disponibles |

### Escenario 8: Tipo obligatorio sin motivos asociados

**Precondiciones:** Tipo marcado como obligatorio sin motivos asociados en el maestro.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Editar una programación de ese tipo | El campo se muestra como obligatorio y el listado aparece vacío |
| 2 | Intentar guardar | **El sistema impide guardar la edición** |

### Escenario 9: Cambios de configuración y parametrización por cliente (CA3)

**Precondiciones:** Dos clientes, uno con el parámetro habilitado y otro deshabilitado.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Cambiar un tipo de obligatorio a no obligatorio | El cambio se refleja inmediatamente en el formulario de Programación |
| 2 | Cambiar un tipo de no obligatorio a obligatorio | Las ediciones posteriores de ese tipo solicitan el motivo |
| 3 | Crear programaciones en ambos clientes | **El listado se comporta según la configuración de cada cliente**, sin afectar al otro |
| 4 | Crear varias programaciones seguidas | Se conserva el comportamiento configurado en cada una |

### Escenario 10: Validaciones técnicas y regresión

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Verificar en base de datos la configuración guardada | La configuración queda registrada correctamente |
| 2 | Consultar la auditoría tras modificar la configuración | Se registran usuario, fecha y hora de la modificación |
| 3 | Medir el tiempo al guardar la configuración y editar una programación | El proceso responde dentro de los tiempos establecidos |
| 4 | Ejecutar el flujo completo de edición y Drag & Drop con tipos obligatorios y no obligatorios | **Todas las validaciones funcionan** sin afectar configuraciones ni el proceso de programación existentes |
