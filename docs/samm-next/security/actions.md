---
sidebar_position: 8
release_version: "0.5.0"
release_module: "SAMM NEXT - Seguridad"
---

# Acciones y permisos de perfil

Este documento describe cómo administrar en SAMM NEXT el **catálogo de acciones** (los permisos de tipo "acción" de `gui_funcionalidad`: botones y comandos de cada formulario o pestaña) y cómo **asignar permisos a un perfil** desde la página **Permisos**. Reemplaza, para las acciones, el formulario legacy "Hijo Funcionalidad" y, para la asignación, la pestaña "Permisos" del formulario Perfil de legacy.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- TODO: agregar el ticket de la funcionalidad "Acciones y permisos de perfil" (`SO-____`) cuando exista en Jira.
- [Navegación y permisos](./navigation.md): cómo SAMM NEXT lee estos permisos para el menú y las pantallas.

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.5.0**
:::

| Aplicación    | Versión Mínima                          | Descripción                                                          |
| ------------- | --------------------------------------- | -------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.5.0                                | `/api/security/actions` y `/api/security/profiles/{id}/grants`       |
| SAMM NEXT WEB | >= 0.5.0                                | Páginas `/security/actions` y `/security/profiles/[id]/permissions`  |
| BASE DE DATOS | Release 0.5.0 de `IDAE.SAMM.DBObjects`  | Scripts DML 016 a 022 (ver [Diccionario de datos](./data-dictionary.md)) |

## Requisitos Previos

Antes de iniciar, asegúrese de tener:

- Haber aplicado el release **0.5.0** de `IDAE.SAMM.DBObjects` con `apply-release.ps1`.
- Iniciar sesión con el perfil **1** (superadministrador) o el perfil **2** (administrador). El release concede al perfil 2 las acciones del catálogo (`gui_funcionalidad`: `crear`, `editar`, `eliminar`) y ya tenía la de guardar permisos (`inc_menu`/`guardar`).
- Para solo consultar el catálogo basta tener acceso al formulario `gui_funcionalidad`.

:::important Importante
En la base de datos no se eliminan registros, se inactivan (ver la [regla transversal](../architecture.md)). Por eso el catálogo **desactiva** acciones y nunca las borra: otras tablas las referencian y los permisos de los perfiles se conservan.
:::

## Qué es una acción y cómo se identifica

Una acción es una fila de tipo 5 de `gui_funcionalidad` que cuelga de un formulario o una pestaña (también existen bajo botones de barra de herramientas). Cada perfil puede tener o no ese permiso.

La **llave efectiva** de un permiso es el **segmento** más el **comando** (`nombreComando`). El segmento sale del padre directo de la acción: el control del formulario (`gen_config` + `configurarCorreo`), `formulario/pestaña` si cuelga de una pestaña (`seg_perfil/inc_menu` + `guardar`) o el control del botón de barra si cuelga de uno (`pop_archivos`). El `nombreControl` propio de la acción es solo informativo y ya no entra en la llave. Es lo que las pantallas y la API consultan con `PermissionGate` y `RequirePermission`.

- El comando no distingue mayúsculas (`Eliminar` = `eliminar`). Si varias acciones activas comparten segmento y comando, el permiso se tiene si **cualquiera** está concedida.
- Un permiso solo cuenta si el perfil **alcanza** el segmento: tiene acceso al formulario y, si la acción cuelga de una pestaña, también esa pestaña. Las concesiones sobre acciones inalcanzables se conservan, pero no tienen efecto; el árbol de permisos las marca con una advertencia. El perfil 1 pasa todo.
- Las acciones cuyo padre no tiene control (aprox. 80) no tienen segmento y no se pueden conceder.
- El control propio es opcional al crear o editar una acción. Lo que debe ser único entre acciones **activas** es el comando bajo el mismo padre (si no, error 409).

## Administración del catálogo

Ruta: `/security/actions`.

### Paso 1: Consultar el árbol

El catálogo muestra el árbol **módulo › formulario › pestaña/botón › acción**. Cada acción muestra su control, su comando, un distintivo con el tipo y cuántos perfiles la tienen.

- **Buscar**: por nombre, control o comando (no distingue tildes ni mayúsculas).
- **Mostrar inactivas**: por defecto se ocultan las acciones inactivas y las que cuelgan de un padre inactivo.
- Al abrir una acción se ve la lista de perfiles que la tienen (solo lectura).

### Paso 2: Crear una acción

1. Use **Nueva acción** o **Agregar acción** en la fila de un formulario o pestaña.
2. Complete los campos:

| Campo       | Regla                                                                 |
| ----------- | --------------------------------------------------------------------- |
| Formulario o pestaña | Padre de la acción. Solo se puede crear bajo un formulario (tipo 3) o una pestaña (tipo 1) activos. |
| Nombre      | Obligatorio, máximo 300 caracteres.                                   |
| Control     | Obligatorio, máximo 100 caracteres.                                   |
| Comando     | Obligatorio, máximo 100 caracteres, **sin espacios**.                 |
| Descripción | Opcional, máximo 8000 caracteres.                                     |
| Orden       | Entero mayor o igual a 0.                                             |

3. Guarde. El par (**control**, **comando**) debe ser único entre las acciones **activas**; si ya existe, la pantalla informa "Ya existe una acción activa con ese control y comando".

La acción nueva hereda `esMvc` y la aplicación del padre.

:::tip Consejo
Para que una acción nueva funcione, el control suele ser el `nombreControl` del formulario padre y el comando el nombre del botón o permiso que valida el código (`PermissionGate`/`RequirePermission`). Después de crearla, asígnela a los perfiles desde la página Permisos: **la acción nueva no la tiene ningún perfil** (salvo el superadministrador).
:::

### Paso 3: Editar una acción

Se pueden cambiar nombre, control, comando, descripción y orden. El **padre y el tipo no cambian**. Si la acción está activa, se vuelve a validar que el par (control, comando) no esté repetido. Los cambios llegan a los perfiles afectados de inmediato en la API (la caché de esos perfiles se limpia) y hasta en 5 minutos en la Web.

### Paso 4: Desactivar y reactivar (en lugar de eliminar)

- **Desactivar** pide confirmación y muestra los perfiles que hoy tienen la acción. La acción deja de contar como permiso, pero las asignaciones **se conservan**.
- **Reactivar** restaura las asignaciones. Si mientras tanto otra acción activa tomó el mismo control y comando, no se puede reactivar (conflicto).
- Ambas operaciones son idempotentes. En legacy una acción inactiva no se podía reactivar desde la interfaz.

## Asignar permisos a un perfil

Ruta: `/security/profiles/[id]/permissions` (enlace **Permisos** en la fila de cada perfil de la grilla de perfiles).

### Paso 1: Elegir qué mostrar

El árbol incluye **todos los tipos** de elementos (menús, formularios, pestañas, botones, acciones). Hay dos filtros:

- **Tipo**: por defecto todos. Al filtrar solo se pueden editar los elementos de ese tipo; sus ancestros se muestran como contexto, sin casilla editable.
- **Aplicación**: SAMM (WebForms, valor por defecto) o Portal (MVC). Cambiar de aplicación exige guardar o descartar antes.

### Paso 2: Marcar y guardar

1. Marque o desmarque los elementos. **Marcar un padre no marca a sus hijos**; use el botón **Marcar hijos** de la fila si los quiere incluir.
2. Si marca un hijo cuyo padre no tiene permiso, aparece la advertencia "Tiene permiso, pero su padre no: no se mostrará en el menú".
3. La barra inferior muestra cuántos permisos se agregan y cuántos se quitan. Use **Guardar cambios de permisos** o **Descartar**.

El guardado solo toca lo que cambió, en una transacción. Los permisos del perfil sobre elementos que el filtro no muestra se conservan. Un guardado sin cambios no modifica nada.

:::note Propagación
La API limpia la caché del perfil de inmediato; la Web puede tardar hasta 5 minutos. Legacy exigía volver a iniciar sesión.
:::

## Casos Especiales

:::note Reglas de seguridad
Los siguientes perfiles y usuarios tienen restricciones al editar permisos.
:::

| Caso                          | Comportamiento                                                                                                      |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Perfil **1** (superadministrador) | Solo lectura con el aviso "tiene todos los permisos". Tiene todos los permisos sin necesitar filas; la API rechaza el `PUT` (403). |
| **Perfil propio**             | Se edita como cualquier otro si se tiene `inc_menu`/`guardar`. Riesgo: quien se quite ese permiso a su propio perfil deja de poder editar hasta que otro usuario lo restaure. |
| Sin permiso de guardar        | Sin la acción `inc_menu`/`guardar` el árbol se ve pero no se puede guardar (en legacy esta acción nunca se aplicaba). |
| Acción desactivada            | Su asignación no cuenta mientras esté inactiva; se restaura al reactivarla.                                         |
| Padre inactivo                | No afecta el permiso (igual que legacy); solo oculta la acción en el catálogo salvo "Mostrar inactivas".            |
| Acciones sin control          | Aparecen marcadas "Sin control" y no se evalúan como permiso.                                                       |
| Duplicados existentes         | Los pares (control, comando) ya duplicados se aceptan; solo se valida al crear, editar o reactivar.                 |
| Acciones de archivos          | Las acciones bajo el botón `pop_archivos` ahora tienen control `pop_archivos.<tabla>` (por ejemplo `pop_archivos.doc_documento_ot`) para no chocar con `crear`/`eliminar` del formulario. |

## Cambios frente a legacy

| Legacy                                                                                  | SAMM NEXT                                                                                         |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Formulario "Hijo Funcionalidad" edita cualquier campo de cualquier fila                  | El catálogo se limita a acciones (tipo 5); menús, formularios y botones siguen en legacy          |
| Sin validaciones de duplicados, padre o forma del comando                                | Valida padre (formulario/pestaña), longitudes, comando sin espacios y unicidad (control, comando) |
| Las acciones inactivas no se podían reactivar                                            | Desactivar y reactivar, con vista de los perfiles afectados                                       |
| Guardar permisos reescribía todo el conjunto del perfil                                  | Solo cambia lo modificado; no duplica ni inserta filas innecesarias                               |
| La acción "Guardar Permisos" nunca se validaba                                           | Se exige `inc_menu`/`guardar`                                                                     |
| Legacy no impedía editar el perfil propio ni el perfil 1 (sus permisos no tenían efecto) | Los permisos son la única autoridad: el perfil propio se edita como cualquier otro, y solo el perfil 1 es de solo lectura |
| Cambios requerían nuevo inicio de sesión                                                 | Caché de la API limpia de inmediato; Web hasta 5 minutos                                           |
| Imprimir, exportar, duplicar, importar; pestañas Formulario, Bloque Home y Estados       | Fuera de alcance por ahora                                                                        |

## Resultado Esperado

1. **Catálogo consultable**: `/security/actions` muestra el árbol con búsqueda, filtro de inactivas y marca de "Sin control".
2. **Gestión sin borrado**: crear, editar, desactivar y reactivar acciones conservando las asignaciones de los perfiles.
3. **Permisos por perfil**: guardar desde `/security/profiles/[id]/permissions` deja el mismo conjunto de permisos que habría dejado legacy, y un guardado sin cambios no modifica nada.
4. **Perfiles protegidos**: el perfil 1 y el perfil propio no se pueden modificar.

## Resolución de Problemas

### No aparece la página del catálogo o responde 403

Verifique que:

- El perfil del usuario tiene el formulario `gui_funcionalidad` (lectura) y las acciones `crear`, `editar` o `eliminar` según lo que intente hacer.
- Se aplicó el release 0.5.0 (siembra las acciones y la concesión al perfil 2).
- Si cambió permisos hace poco, espere hasta 5 minutos o cierre sesión.

### No puedo guardar permisos de un perfil

Confirme que:

- No es el perfil 1 (el aviso aparece en la parte superior). El perfil propio sí se puede editar.
- Su perfil tiene la acción `inc_menu`/`guardar`.
- No hay filtros que oculten los elementos que intenta cambiar (solo se editan los visibles y del tipo filtrado).

### "Ya existe una acción activa con ese control y comando"

Revise que:

- No haya otra acción activa con el mismo control y comando (use "Mostrar inactivas" para ver también las desactivadas).
- Al reactivar, la acción inactiva no choque con una activa creada después.

### Una acción nueva no tiene efecto

Verifique que:

- El control y el comando coinciden exactamente con los que valida el código.
- La acción está asignada al perfil en la página Permisos y no está marcada como **Sin control**.
- Pasaron hasta 5 minutos de caché en la Web.

### Un permiso asignado "desapareció"

Revise que:

- La acción no fue desactivada (reactívela para restaurar las asignaciones).
- El padre tiene permiso en el menú: un hijo con permiso bajo un padre sin permiso no se muestra.
