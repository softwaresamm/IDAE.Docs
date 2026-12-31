---
sidebar_position: 9
release_version: "0.39.0"
release_module: "SAMM NEXT - Plataforma"
---

# Empresas (crear, editar, desactivar con traslado y reactivar)

Este documento describe la pantalla **Configuración › Seguridad › Empresas** de SAMM NEXT: cómo se crea una empresa nueva, qué datos básicos recibe, qué se puede editar, cómo se desactiva una empresa trasladando su información a otra y cómo se reactiva. Reemplaza el formulario `gen_empresa` de legacy, en el que crear una empresa copiaba los datos de la empresa padre y el código se tecleaba por jerarquía.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- [SO-2356: Editar, desactivar y reactivar (motor genérico y familias)](https://softwaresamm.atlassian.net/browse/SO-2356) (los scripts de base de datos de este release llevan esta referencia)
- Depende de [Contexto de empresa](./company-context.md), del [Formulario genérico de alta y edición](./edit-form.md) y de la [Tabla de datos](./data-table.md) (vista en árbol)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.39.0**
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción                                                                                                                                                      |
| ------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.39.0      | Alta con datos básicos, desactivación con traslado (`/api/companies/{id}/deactivation`, `deactivate`, `reactivate`), logo por empresa y herramientas MCP de empresas |
| SAMM NEXT WEB | >= 0.39.0      | Vista en árbol, formulario de nombre, diálogo de desactivación con destino y vista previa, reactivar y logo en el encabezado                                      |
| BASE DE DATOS | >= 0.39.0      | `gen_empresa.esBase`, `ins_gen_empresa_datosBase`, normalización de `uid` (`DML/104`), empresa base inicial (`DML/105`) y metadatos del formulario (`DML/106`)     |

## Requisitos Previos

Antes de usar la pantalla, asegúrese de tener:

- El release `0.39.0` de `IDAE.SAMM.DBObjects` aplicado (los scripts son idempotentes: una segunda ejecución no cambia nada).
- Una **empresa base** activa. El release marca como base la empresa inicial (la raíz de código `01`) solo si la base de datos todavía no tenía ninguna.
- Para crear: la acción `crear` del formulario Empresas y acceso a la pestaña «Info Básica». Para editar: `editar` más la pestaña. Para desactivar y reactivar: `eliminar`. Hoy solo el perfil 1 tiene `crear` y `eliminar`.
- La carpeta del logo configurada en la API si se quiere usar el logo por empresa (ver [Despliegue con Docker](../deploy-docker.md) y [Despliegue en IIS](../deploy-iis.md)).

:::important Importante
La pantalla lista **todas las empresas de la instalación**, no solo la empresa de trabajo. Quien tenga permiso sobre este formulario ve y administra el conjunto completo.
:::

## Cómo funciona

### Lista en árbol

Las empresas se muestran como árbol por `gen_empresa.id_empresa`. Las empresas nuevas son siempre raíz; el árbol se conserva para las jerarquías que ya existían en bases migradas (por ejemplo una empresa con sus hijas). Solo se listan las empresas activas; el interruptor «Ver inactivos» (permiso `eliminar`) muestra las desactivadas, con el botón **Reactivar**.

### Crear una empresa

El usuario escribe únicamente el **nombre** (obligatorio, hasta 300 caracteres, único entre las empresas activas). El resto lo resuelve el servidor:

1. **Siempre es una empresa raíz**: no se elige padre y no existe «nueva empresa hija».
2. **Código generado**: el código de la empresa es `<licencia>_<id>` (por ejemplo `ABC123_7`). Es el identificador que queda en el campo `eid` de todos sus datos, lo genera el servidor, no se teclea y no se puede cambiar. Es único por construcción porque lleva el id de la empresa.
3. **`uid` de la empresa**: igual al código. Al migrar, el release normaliza las empresas que tenían un `uid` sin guion bajo (`01`, `T01`, `T02`) para que una base de legacy y una de NEXT se comporten igual. La lectura de la llave de licencia ignora el sufijo `_<número>`, así que crear empresas no rompe el ingreso.
4. **Límite de licencia**: la licencia (`maximoSucursales`) fija cuántas empresas activas puede haber. Se compara contra el **total** de empresas activas, sin importar la forma del árbol, y **no cuenta la empresa base**. Si el límite se alcanzó, el alta responde `400` con el motivo `licenseLimit`. El límite se revisa de nuevo dentro de la transacción de creación, así que dos altas simultáneas no lo exceden. Un límite de `0` se toma literalmente: no cabe ninguna empresa.
5. **Datos básicos**: la empresa recibe una copia de los datos básicos de la empresa base (ver la sección siguiente), en la **misma transacción** que el alta. Si algo falla, no queda ni la empresa ni datos a medias.
6. **Sin traslado**: crear una empresa **no copia ni mueve** datos de la empresa padre ni de la empresa en la que trabaja el usuario.
7. **El creador no se asigna a la nueva empresa**: se asigna desde la pestaña «Empresas» del usuario (ver [Contexto de empresa](./company-context.md)).

Si no existe una empresa base activa, el alta responde `409` con el motivo `noBaseCompany`.

### Empresa base

La **empresa base** (`gen_empresa.esBase = 1`) guarda la configuración básica de la que se siembra toda empresa nueva. Reglas:

- Hay **a lo sumo una** empresa base activa (índice único filtrado).
- No cuenta contra el límite de la licencia.
- **No se puede desactivar** (`409`, motivo `baseCompany`) ni cambiar su código.
- **Solo el perfil 1 edita** la empresa base (`403` para los demás).
- La fuente de la siembra es siempre la empresa base, nunca la empresa en la que trabaja quien crea (que puede tener configuración personalizada).
- En bases con datos de legacy, la empresa inicial opera a la vez como base. Pasar la marca a una empresa dedicada es un cambio de datos, no de código.

### Datos básicos que recibe una empresa nueva

Se copian **una sola vez**, al crear, desde la empresa base. Cada fila copiada recibe un id nuevo y las referencias entre tablas se reescriben a los ids nuevos; la actividad (`active`) de cada fila se conserva. Los cambios posteriores en la empresa base **no se propagan** a las empresas existentes.

| Área                  | Qué se siembra                                                                                                                                       |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Documentos            | Tipos y subtipos de documento, estados y sus relaciones con subtipos y perfiles, motivos de estado, prioridades y estrategias, tipos de pendiente, flujos, condiciones, preguntas y evaluaciones, formas de pago, incoterms, medios de solicitud y subtipos de lectura |
| Catálogos             | Tipos y subtipos de catálogo, atributos, secciones, usos, tipos de reemplazo, dimensiones y sistemas                                                   |
| Equipos               | Tipos y opciones de atributo, estados de equipo y de préstamo, tipos de falla y de trazabilidad                                                       |
| General               | Configuración (`gen_config`), monedas, impuestos, unidades, tipos de servicio, tipos de archivo, familias y **días festivos**                         |
| Órdenes de trabajo    | Canales de atención, departamentos de solicitud, motivos de cancelación y tipos de programación                                                       |
| Reportes              | Reportes, campos, opciones, orígenes de datos, tipos de campo, categorías e indicadores                                                               |
| Otros maestros        | Roles de proyecto, cargos de contacto, estados, naturalezas y sectores de terceros, tarifas y períodos de alquiler, tipos de contrato, estados, métodos y motivos de evento |
| Seguridad             | Cargos, grupos, **permisos por perfil** (`seg_perfil_funcionalidad`) y **bloques de inicio por perfil** (`seg_perfil_bloqueHome`)                      |

Los permisos se copian para que cada perfil conserve el mismo menú en toda empresa nueva. El consecutivo de numeración de cada subtipo de documento (`doc_subtipoDocumento.consecutivo`) **empieza en 0**.

**Lo que NO se siembra** (la empresa nueva empieza vacía en estos puntos):

- Datos de operación y transaccionales: documentos y sus detalles, terceros, sucursales, contactos, equipos y su historia, programaciones, reportes técnicos, contratos, movimientos de alquiler, gastos, archivos, firmas y ubicaciones.
- Datos propios del cliente que se configuran por empresa: zonas, marcas, **plantillas de pruebas de check-list**, tarifas y listas de precios, centros de costo, bodegas, valores por defecto de proyectos y la configuración de integración, correo y licencia.
- Seguridad y sesión: usuarios, asignaciones de usuarios a empresas, sesiones y tokens.
- La configuración del motor de formularios (`gui_*`) es global y no se siembra.

### Editar una empresa

Solo se edita el **nombre**. El código, el `uid` y el padre quedan bloqueados (enviar un valor distinto responde `400`). Si dos personas editan a la vez, la segunda recibe `409` con el motivo `stale` y debe recargar. Una empresa inactiva no se edita (`409`). La edición de la empresa base queda reservada al perfil 1.

### Desactivar una empresa con traslado

«Eliminar» una empresa es **desactivarla trasladando todos sus datos a otra empresa activa** que elige el usuario. No se usa la desactivación genérica de los demás formularios: para `gen_empresa` esa ruta responde `409` con el motivo `useCompanyTransfer`.

El diálogo de desactivación pide el **destino** y muestra una **vista previa** antes de confirmar:

- Las **razones que bloquean** la desactivación.
- Las empresas activas que pueden recibir los datos.
- Cuántas filas se moverán por tabla.
- Los **conflictos de llave única** que impedirían el traslado.
- Cuántas sesiones abiertas se cerrarán y cuántas asignaciones de usuarios hay.

Razones que **bloquean**:

| Motivo (`reason`)  | Cuándo                                                                                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `baseCompany`      | Es la empresa base                                                                                                      |
| `workingCompany`   | Es la empresa en la que trabaja quien desactiva: primero debe cambiar de empresa                                        |
| `children`         | Tiene empresas hijas activas (jerarquías heredadas de legacy): primero se desactivan o trasladan las hijas              |
| `uniqueConflicts`  | Alguna llave única por empresa se repetiría en el destino (por ejemplo un serial de equipo o un código de inventario)   |
| (destino inválido) | El destino es la misma empresa o una empresa inactiva: `400`                                                           |

Las llaves únicas se evalúan por empresa: si trasladar dejaría dos registros iguales en el destino, el traslado se **bloquea** y los conflictos se listan en la vista previa (no se deja que la base de datos falle a mitad de camino). Se revisan los grupos de `_columnas.claveUnicaNext` y cuatro llaves que viven en reglas propias: código de zona, código de inventario, serial de equipo y código de sucursal.

Al confirmar, en **una sola transacción** (si algo falla, se revierte todo):

1. Se bloquea la empresa y se vuelven a verificar todas las reglas, con el mismo token de versión leído en la vista previa (`409 stale` si cambió).
2. Todas las filas de las tablas de la empresa pasan al código del destino. El destino queda con ambos catálogos.
3. Las filas de configuración (`gen_config`) de la empresa que se cierra se desactivan; los permisos y bloques de inicio de esa empresa no se mueven (el destino tiene los suyos).
4. Los usuarios y sus asignaciones pasan al destino; el usuario que desactiva conserva su acceso, ahora en el destino.
5. Las sesiones abiertas en la empresa se cierran.
6. Se mueven también los presupuestos (`gen_presupuestoEmpresa`) y la empresa queda inactiva.

Tablas que el traslado no mueve: configuración (`gen_config`), permisos y bloques de inicio por perfil, sesiones, tokens y las tablas auxiliares (`*_aux`). Las tablas marcadas como no multiempresa en `_tablas` que llevan `eid` tampoco se mueven (igual que en legacy).

### Reactivar una empresa

La reactivación (permiso `eliminar`) vuelve a activar la empresa y sus filas de `gen_config`, y revisa de nuevo el **límite de licencia** (`409` con motivo `licenseLimit` si se alcanzó). Los **datos trasladados no regresan**: la empresa reactivada queda sin los movimientos que se llevó el destino.

### Logo por empresa

Cada empresa puede tener su propio logo, que se muestra **solo en el encabezado de la aplicación mientras se trabaja** (no en el ingreso ni en los reportes; estos vendrán después).

- Se carga desde la pestaña «Info Básica» de la empresa, con el permiso `editar` y la pestaña. Aplica a cualquier empresa, incluida la base.
- Acepta cualquier imagen que el servidor pueda leer, de **hasta 2 MB**. El sistema la redimensiona para que quepa en **320 × 80** (nunca la agranda) y la guarda como PNG. Un archivo que no es imagen responde `400`; uno mayor de 2 MB, también.
- El logo se guarda como **archivo** en la carpeta configurada en la API (`Branding__LogoPath`), con un archivo por empresa (`company-<id>.png`).
- La Web nunca lee esa carpeta: el encabezado pide el logo de la empresa de trabajo a la API (`GET /api/companies/current/logo`), que exige sesión (no es público) y lo entrega con caché. Si la empresa no tiene logo, se muestra la marca de SAMM.
- La vista previa del logo actual en el formulario existe solo para la empresa en la que trabaja el usuario.

## Servicios

| Método y ruta                                       | Descripción                                                                                                                               |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/forms/gen_empresa/rows`                   | Lista de empresas (árbol, activas; `state=inactive` con `eliminar`)                                                                       |
| `POST /api/forms/gen_empresa/rows`                  | Crea una empresa raíz: `{ values: { empresa } }`. `201` con el id; `400` por límite de licencia o nombre repetido; `409` sin empresa base |
| `PUT /api/forms/gen_empresa/rows/{id}`              | Edita el nombre: `{ version, values: { empresa } }`                                                                                       |
| `GET /api/companies/{id}/deactivation?targetId=`    | Vista previa de la desactivación: bloqueos, destinos, conteos por tabla, conflictos, sesiones y asignaciones                              |
| `POST /api/companies/{id}/deactivate`               | `{ targetId, version }`: desactiva y traslada en una transacción                                                                          |
| `POST /api/companies/{id}/reactivate`               | Reactiva la empresa (revisa el límite de licencia)                                                                                        |
| `PUT /api/companies/{id}/logo`                      | Carga el logo (multipart, campo `file`, hasta 2 MB)                                                                                       |
| `GET /api/companies/current/logo`                   | Logo de la empresa de trabajo (con caché y `ETag`); `404` si no tiene                                                                     |

Las rutas genéricas de desactivar y reactivar del motor de formularios **no sirven** para `gen_empresa` (`409`, motivo `useCompanyTransfer`).

### Herramientas MCP

Las herramientas genéricas de crear y editar un registro del motor de formularios (`security_create_form_row`, `security_update_form_row`) sirven también a las empresas. Para desactivar y reactivar hay herramientas propias, con el mismo manejador y permiso que los servicios REST:

| Herramienta                               | Tipo      | Descripción                                                                                                                              |
| ----------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `security_preview_company_deactivation`   | Lectura   | Vista previa: bloqueos, destinos, filas por tabla y conflictos de llave única                                                            |
| `security_deactivate_company`              | Escritura | Desactiva y traslada. Por defecto solo **vista previa** (`dryRun = true`); aplicar exige `dryRun = false` y `confirm = true`             |
| `security_reactivate_company`              | Escritura | Reactiva la empresa. Por defecto solo vista previa; aplicar exige `dryRun = false` y `confirm = true`                                    |

:::note Estado
Las tres herramientas se describen según el plan de la funcionalidad y se implementan en paralelo a esta documentación; confirme sus nombres y parámetros finales con el catálogo MCP del release.
:::

## Casos Especiales

:::note Comportamientos Predefinidos
Resumen de los casos que cambian el resultado de las operaciones.
:::

| Caso                                              | Resultado                                                                                                 |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Crear con la licencia en su límite                | `400`, motivo `licenseLimit`; no se crea nada                                                              |
| Crear sin empresa base activa                     | `409`, motivo `noBaseCompany`                                                                              |
| Falla la siembra de datos básicos                 | Se revierte toda la creación; no queda la empresa                                                          |
| Editar la empresa base sin ser perfil 1           | `403`                                                                                                      |
| Desactivar la empresa en la que trabaja el usuario | `409`, motivo `workingCompany`                                                                             |
| Desactivar la empresa base                        | `409`, motivo `baseCompany`                                                                                |
| Desactivar con llaves únicas que chocarían        | `409`, motivo `uniqueConflicts`; la vista previa lista tabla, columnas y cantidad                          |
| Reactivar con la licencia en su límite            | `409`, motivo `licenseLimit`                                                                               |
| Empresas heredadas de legacy con hijas (`T01`, `T02`) | Siguen visibles en el árbol; una empresa con hijas activas no se desactiva hasta resolver las hijas       |

## Cambios frente a legacy

| Legacy                                                                                          | SAMM NEXT                                                                                                      |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| La empresa nueva era hija del nodo elegido; sin nodo, nacía una raíz con código inconsistente    | Toda empresa nueva es raíz; no hay padre al crear                                                               |
| Código = código del padre + secuencia (cuenta de hijas + 1; podía repetirse)                    | Código `<licencia>_<id>`, generado por el servidor, único y no editable                                         |
| Al crear, se movían a la empresa nueva los datos de la empresa padre                            | Crear **no traslada** datos; la empresa recibe datos básicos copiados de la empresa base                        |
| Editar permitía cambiar nombre y código                                                         | Solo el nombre                                                                                                  |
| Límite de licencia por botón deshabilitado (contaba hojas del árbol cargado)                    | Límite validado en el servidor, sobre el total de empresas activas, sin contar la base                          |
| Eliminar sin destino traslada a `''`; sin transacción, un fallo dejaba el traslado a medias     | Destino obligatorio, vista previa, bloqueos y una sola transacción con reversión completa                       |
| Sin revisión de llaves únicas al trasladar                                                      | Los conflictos bloquean el traslado y se listan                                                                 |
| La empresa del usuario podía eliminarse                                                         | No se puede desactivar la empresa de trabajo ni la base                                                         |
| Logos globales de la instalación (encabezado en PNG de 160 × 40 y de reporte en JPG de 400 × 200)| Un logo por empresa, solo en el encabezado, redimensionado por el sistema (reportes después)                    |
| Pestaña de presupuestos (`gen_presupuestoEmpresa`)                                              | Fuera de alcance: nadie la lee; al desactivar, los presupuestos viajan al destino como en legacy                |
| Duplicar empresa                                                                                | Fuera de alcance                                                                                                |

## Resultado Esperado

1. **Empresa nueva operativa**: tras crearla, aparece como raíz con código `<licencia>_<id>` y con los datos básicos (tipos de documento, estados, catálogos, permisos por perfil) listos; los perfiles mantienen su menú.
2. **Sin datos ajenos**: la empresa nueva no trae documentos, terceros, equipos ni usuarios de otra empresa.
3. **Desactivación segura**: al desactivar con destino, todos los datos pasan al destino, las sesiones de la empresa se cierran y, si algo falla, no cambia nada.
4. **Logo propio**: al cargar un logo, el encabezado de quienes trabajan en esa empresa lo muestra; sin logo se ve la marca de SAMM.

## Resolución de Problemas

### No puedo crear una empresa (`licenseLimit`)

Verifique que:

- El número de empresas activas (sin contar la base) es menor que `maximoSucursales` de la licencia.
- No hay empresas inactivas que deban quedar así: reactivar también respeta el límite.

### La creación responde `noBaseCompany`

Confirme que:

- Existe exactamente una empresa activa con `gen_empresa.esBase = 1`. Si falta, el `DML/105` solo la marca cuando no hay ninguna; revise que la empresa inicial exista y esté activa.

### No puedo desactivar una empresa

Revise que:

- No sea la empresa base ni la empresa en la que usted trabaja (cambie de empresa primero).
- No tenga empresas hijas activas.
- La vista previa no liste conflictos de llave única: renombre o desactive los registros repetidos y vuelva a intentar.
- Eligió como destino otra empresa **activa**.

### El logo no aparece

Verifique que:

- La carpeta `Branding__LogoPath` existe, es escribible por la API y es un volumen persistente (ver el despliegue). Si se pierde en un redespliegue, los logos desaparecen.
- La empresa en la que trabaja tiene logo cargado; la Web siempre pasa por la API, nunca lee la carpeta.
- El archivo es una imagen válida de hasta 2 MB.

### Tras crear empresas el ingreso falla por licencia

Confirme que:

- La base de datos tiene el `DML/104` aplicado (el `uid` de las empresas termina en `_<número>`) y la API es `>= 0.39.0`, que ignora ese sufijo al leer la llave de licencia.

## Errores Conocidos

- No hay pruebas e2e con accesibilidad (axe) de esta pantalla todavía.
- El empate contra una base de legacy (crear, renombrar y desactivar con traslado) está pendiente de verificar.
