---
sidebar_position: 4
release_version: "0.7.0"
release_module: "SAMM NEXT - Plataforma"
---

# Formulario de alta genérico (campos y validaciones desde la base de datos)

Este documento describe cómo SAMM NEXT crea registros con un **único formulario dinámico** en lugar de un `formsV/<tabla>.ascx` por tabla (legacy). La definición de cada campo (etiqueta, ayuda, tipo, obligatoriedad, longitud, expresión regular, combo de llave foránea y orden) sale de la tabla de metadatos `_columnas`, y la escritura usa los procedimientos `ins_<tabla>` existentes. Esta primera entrega cubre el **alta**; editar, duplicar y desactivar son las siguientes entregas del mismo plan.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- [SO-2344: Formulario de alta genérico](https://softwaresamm.atlassian.net/browse/SO-2344)
- Depende de [Contexto de empresa](./company-context.md) (empresa de trabajo) y extiende el [Motor de formularios](./form-engine.md)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.7.0**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.7.0       | `GET /api/forms/{control}/fields`, `GET /api/forms/{control}/fields/{campo}/options`, `POST /api/forms/{control}/rows` y sus herramientas MCP |
| SAMM NEXT WEB | >= 0.7.0       | Formulario dinámico en la pestaña de edición de `/forms/{control}/new`, con interruptor para booleanos, combo de búsqueda y guardia de salida |
| BASE DE DATOS | >= 0.7.0       | Columnas de formulario en `_columnas`, semillas de los cuatro primeros formularios y procedimientos `lkp_` de búsqueda                        |

:::info **v0.8.0 - Oleada 1 (catálogos simples)**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                            |
| ------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.8.0       | Tipos de campo `multiline` (texto largo) y `email` (correo con validación de formato) en la definición y en el alta     |
| SAMM NEXT WEB | >= 0.8.0       | Área de texto para `multiline` y entrada de correo para `email`, con su validación en el formulario                     |
| BASE DE DATOS | >= 0.8.0       | Semillas de 21 formularios de catálogo simples (ver «Formularios habilitados en la oleada 1»)                            |

:::info **v0.9.0 - Oleada 2a (catálogos con llaves foráneas)**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.9.0       | Llave foránea obligatoria sin valor por defecto (400 si va vacía), clave única compuesta definida en metadatos (400 si el par ya existe) y combos de hasta 200 opciones |
| SAMM NEXT WEB | >= 0.9.0       | Aviso «Hay más resultados. Escribe para refinar tu búsqueda.» cuando el combo llega al límite de 200 opciones                                 |
| BASE DE DATOS | >= 0.9.0       | Columna `_columnas.claveUnicaNext`, 10 procedimientos `lkp_*` y semillas de 9 formularios (el noveno, `doc_tipoDocumento_tipoPendiente`, con su fila de formulario y clave única) |

:::info **v0.10.0 - Oleada 2b (estado y contacto, columnas con punto)**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.10.0      | Una columna cuyo nombre lleva punto (`id_catalogo.equipo`) se llama con alias (`id_catalogo_equipo`); una columna `NOT NULL` que no es campo se escribe apagada/vacía, nunca `NULL` |
| SAMM NEXT WEB | >= 0.10.0      | Sin cambios de pantalla: el campo llega con su alias                                                                                          |
| BASE DE DATOS | >= 0.10.0      | 4 procedimientos `lkp_*` (`lkp_doc_estadoTipoDocumento`, `lkp_seg_usuario`, `lkp_ter_cargoContacto`, `lkp_cat_catalogo_equipo`) y semillas de 2 formularios (`doc_motivoestado`, `ter_contacto`) |

:::info **v0.11.0 - Atributos (`cat_atributo`) y campos condicionales**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.11.0      | Condiciones por campo (`visibleIf` y `requiredIf`), evaluadas de nuevo en el servidor; los combos devuelven propiedades extra por opción (`properties`); un número opcional vacío toma el valor numérico por defecto de la columna |
| SAMM NEXT WEB | >= 0.11.0      | Los campos se ocultan, reaparecen y pasan a obligatorios en vivo según las condiciones; un campo oculto no se valida ni se envía               |
| BASE DE DATOS | >= 0.11.0      | Columnas `_columnas.visibleSiNext` y `requeridoSiNext`, procedimientos `lkp_cat_seccionAtributo`, `lkp_equ_tipoAtributo` y `lkp_gen_unidad`, y semilla del formulario `cat_atributo` |

:::info **v0.12.0 - Sistemas (`cat_sistema`), primer formulario con árbol**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.12.0      | Detección automática de un campo árbol (llave foránea a su propia tabla), publicado como `tree: true`; el padre vacío se guarda como `0` (raíz) |
| SAMM NEXT WEB | >= 0.12.0      | Combo de árbol: opciones con la ruta completa (recortada por el medio si es larga), primera opción «(Raíz / sin padre)» y búsqueda sobre toda la ruta |
| BASE DE DATOS | >= 0.12.0      | `lkp_cat_sistema` (plantilla de `lkp_` de árbol) y semilla del formulario `cat_sistema`                                                       |

:::info **v0.13.0 - Motivos de cancelación (`ort_motivoCancelacion`), primer campo de asociación**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.13.0      | Tipo de campo `association` (lista de ids que se guarda en una tabla intermedia en la misma transacción que el registro); cada id se revalida con el `lkp_` del campo |
| SAMM NEXT WEB | >= 0.13.0      | Grupo de casillas para el tipo `association`, con todas las opciones marcadas al abrir el formulario y botones «Marcar todas» / «Quitar todas» |
| BASE DE DATOS | >= 0.13.0      | Columna `_columnas.asociacionNext`, `lkp_ort_tipoProgramacion` y semilla del formulario `ort_motivoCancelacion`                               |

:::info **v0.14.0 - Perfiles (`seg_perfil`), primera tabla que no es multiempresa**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.14.0      | Una tabla con `_tablas.esMultiempresa = 0` escribe su fila siempre con `eid = '01'`; grupos de interruptores excluyentes (`exclusiveGroup`, `400` si dos están activos) |
| SAMM NEXT WEB | >= 0.14.0      | Un interruptor de un grupo excluyente avisa en vivo cuando otro del grupo está activo; al guardar un perfil se abre su pestaña Permisos         |
| BASE DE DATOS | >= 0.14.0      | Columna `_columnas.excluyenteNext` y semilla del formulario `seg_perfil`                                                                      |

:::info **v0.15.0 - Terceros (`ter_tercero`), primer gancho de creación**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.15.0      | Ganchos de creación (`IFormCreateHook`) en la misma transacción que el alta; condiciones sobre varios campos (`campos`); grupo excluyente con líder; elección explícita Sí/No (`explicitChoice`); vacío guardado como `NULL` |
| SAMM NEXT WEB | >= 0.15.0      | Elección Sí / No obligatoria y sin valor inicial; condiciones sobre varios campos; el líder del grupo (prospecto) deja los demás tipos en «No» |
| BASE DE DATOS | >= 0.15.0      | Columna `_columnas.eleccionExplicitaNext`, cuatro `lkp_*` (`lkp_gen_zona`, `lkp_ter_estadoTercero`, `lkp_ter_naturalezaTercero`, `lkp_doc_formaPago`) y semilla del formulario `ter_tercero` |

:::info **v0.17.0 - Familias (`gen_familia`), tercer formulario con árbol**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.17.0      | Sin cambio de motor: el campo árbol de `gen_familia` se detecta solo (llave foránea a su propia tabla); descripciones MCP actualizadas      |
| SAMM NEXT WEB | >= 0.17.0      | Sin cambio: el combo de árbol existente sirve a la nueva pantalla                                                                            |
| BASE DE DATOS | >= 0.17.0      | `lkp_gen_familia` (copia de la plantilla de árbol) y semilla del formulario `gen_familia`                                                    |

:::info **v0.18.0 - Zonas (`gen_zona`), segundo árbol con gancho de creación**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.18.0      | `IFormCreateHook.PrepareAsync` (reglas y valores derivados que necesitan la base de datos, antes del insert) y `GenZonaCreateHook` (código compuesto, `nivel`, código activo único); descripciones MCP actualizadas |
| SAMM NEXT WEB | >= 0.18.0      | Prefijo de solo lectura con el código del padre junto al campo del código (`code-prefix.ts`); mensaje propio cuando el servidor rechaza el código |
| BASE DE DATOS | >= 0.18.0      | `lkp_gen_zona_arbol` (plantilla de árbol más la propiedad `codigo`; el `lkp_gen_zona` plano no cambia) y semilla del formulario `gen_zona`  |

:::info **v0.21.0 - Elementos de catálogo (`cat_catalogo_repuesto`), primer formulario maestro / hijo**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.21.0      | Formularios maestro / hijo (una tabla con punto, `cat_catalogo.repuesto`, cuyo `ins_` también escribe el maestro `cat_catalogo`): campos del maestro, procedimiento `ins_cat_catalogo_repuesto` y alta de ambas filas en UNA transacción; filtro fijo de un combo (`@p_filtro`); número opcional vacío que guarda su `defectoNext` (0); `CatalogoCreateHook` (código de inventario único) |
| SAMM NEXT WEB | >= 0.21.0      | Sin cambio de pantalla: el combo del subtipo recibe del servidor solo los subtipos del tipo; el 400 por código de inventario repetido nombra el elemento existente |
| BASE DE DATOS | >= 0.21.0      | Columna `_columnas.filtroLookupNext`, `lkp_cat_subtipoCatalogo`, `lkp_gen_impuesto`, `lkp_cat_marca`, `lkp_gen_tipoServicio` y semilla del formulario `cat_catalogo_repuesto` |

:::info **v0.23.0 - Elementos de catálogo: equipo, producto y otro**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.23.0      | Una columna entera con lookup es llave foránea sea cual sea su `tipoVisual`; el resto del motor maestro / hijo es el del 0.21.0              |
| SAMM NEXT WEB | >= 0.23.0      | Sin cambios de pantalla (las condiciones por id del subtipo ya las evaluaba el formulario)                                                   |
| BASE DE DATOS | >= 0.23.0      | `lkp_alq_periodoAlquiler` y semillas de `cat_catalogo_equipo`, `cat_catalogo_producto` y `cat_catalogo_otro`                                  |

:::info **v0.24.0 - Elementos de catálogo: actividad y tempario**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.24.0      | Valor fijo de un parámetro que no es campo (fila de `_columnas` con `formNext = 0` y `defectoNext`); `TemparioCreateHook` (período mayor que 0 al proyectar)  |
| SAMM NEXT WEB | >= 0.24.0      | Mensaje propio de la regla del período en los dos campos del tempario                                                                         |
| BASE DE DATOS | >= 0.24.0      | `lkp_cat_modoAjusteTempario` y semillas de `cat_catalogo_actividad` y `cat_catalogo_tempario`                                                 |

:::info **v0.25.0 - Documentos: solicitud y OT**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.25.0      | `DocumentoCreateHook` (número, estado inicial, historial, trazabilidad, fecha límite) y un gancho por tipo; SQL previo de un gancho; 403 desde un gancho; combos dependientes (`dependsOn` y `parent`); filtro de opciones asíncrono; el número en la respuesta del alta |
| SAMM NEXT WEB | >= 0.25.0      | El aviso después de guardar dice el número del documento («Documento creado: SOL-16.»)                                                       |
| BASE DE DATOS | >= 0.25.0      | `_columnas.dependeDeNext`, `doc_subtipoDocumento_bloquearNumeracion`, nueve `lkp_*` y semillas de `doc_documento_solicitud` y `doc_documento_ot` |

:::info **v0.26.0 - Documentos: traslado, alquiler, requisición, orden de compra, entrada, salida, cotización y gasto**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.26.0      | Un gancho por tipo sobre `DocumentoCreateHook` (`DocumentoTypeHooks.cs`) con las reglas propias de cada tipo; el filtro de subtipos por perfil se registra por cada control |
| SAMM NEXT WEB | >= 0.26.0      | Sin cambios: los ocho formularios salen del motor genérico                                                                                    |
| BASE DE DATOS | >= 0.26.0      | `lkp_gen_bodega`, `lkp_ter_tercero_proveedor`, `lkp_ter_tercero_transportador`, semillas y etiquetas de los ocho tipos, la acción `crear` del gasto (perfiles 1 y 2) y el informe `scripts/doc-estados-report.sql` ampliado a los tipos 1 a 11 |

:::info **v0.27.0 - Equipos**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.27.0      | `EquipoCreateHook`: el equipo, su primer ciclo de horómetro y la traza inicial en una sola transacción; serial único entre activos; fechas; nombre generado |
| SAMM NEXT WEB | >= 0.27.0      | Sugerencias desde la sucursal, el equipo padre y el modelo; la sucursal única se elige sola; el combo muestra una opción que eligió el formulario |
| BASE DE DATOS | >= 0.27.0      | `lkp_cat_catalogo_equipo_modelo`, `lkp_cat_versionEquipo`, `lkp_equ_estadoEquipo`, `lkp_doc_centroCosto`, propiedades de sugerencia en `lkp_ter_sucursal_cliente` y `lkp_equ_equipo_sucursal`, semilla y etiquetas de `equ_equipo` |

:::info **v0.30.0 - Editar, desactivar y reactivar (motor)**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.30.0      | `GET /api/forms/{control}/rows/{id}/values`, `PUT /api/forms/{control}/rows/{id}` (UPDATE generado desde los metadatos, un token de versión bajo bloqueo), vista previa, desactivación y reactivación, `GET rows?state=inactive`, `IFormEditHook` e `IFormDeactivateHook` y cuatro herramientas MCP |
| SAMM NEXT WEB | >= 0.30.0      | El formulario de alta pasa a ser de alta y edición (valores iniciales, versión, campos bloqueados, opción inactiva marcada, mensaje 409), diálogo de eliminación con vista previa e interruptor «Ver inactivos» con **Reactivar** |
| BASE DE DATOS | >= 0.30.0      | `_columnas.editableNext`, `_columnas.relacionPadreNext`, `gui_grilla.edicionNext` y sus semillas de prueba (`cat_marca` y `gen_familia` habilitados)  |

:::info **v0.31.0 - Sucursales**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.31.0      | `SucursalCreateHook` y el generador `BranchCode` (también usado por la sucursal predeterminada de un cliente): código jerárquico bajo bloqueo; código libre único |
| SAMM NEXT WEB | >= 0.31.0      | Padre en árbol que depende del tercero; sugerencias desde el tercero; mensaje del código repetido |
| BASE DE DATOS | >= 0.31.0      | `lkp_ter_sucursal_padre`, `lkp_seg_usuario_cargo`, propiedades de sugerencia en `lkp_ter_tercero`, semilla y etiquetas de `ter_sucursal` |

Detalle en [Sucursales (crear una sucursal)](./sucursales-crear.md).

:::info **v0.33.0 - Editar y desactivar: catálogos simples, árboles y elementos de catálogo**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.33.0      | `GenZonaEditHook` (re-codifica la zona y toda su rama), `TemparioEditHook` (regla del periodo del alta) y el punto `IFormEditHook.PresentValuesAsync` (lo que el formulario muestra puede diferir de lo guardado) |
| SAMM NEXT WEB | >= 0.30.0      | Sin cambios: la zona se edita con el mismo prefijo de código que el alta                                                                      |
| BASE DE DATOS | >= 0.33.0      | `DML/096`: `gui_grilla.edicionNext = 1` en 42 formularios y 63 relaciones de uso / hijos en `_columnas.relacionPadreNext`                       |

:::info **v0.34.0 - Editar y desactivar: terceros, perfiles y usuarios**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.34.0      | `TerceroEditHook` (sucursal por defecto al volverse cliente), `PerfilEditHook` / `PerfilDeactivateHook`, `UsuarioEditHook` / `UsuarioDeactivateHook`; el motor admite `IFormEditHook.HiddenFields` / `ForbiddenAsync` y un `403` en la vista previa de desactivación; el usuario ya se edita por el motor genérico (su alta sigue siendo propia) |
| SAMM NEXT WEB | >= 0.34.0      | El diálogo de eliminar lee las reglas de usuarios y perfiles con su propio texto y avisa que se cerrarán las sesiones del usuario            |
| BASE DE DATOS | >= 0.34.0      | `DML/097`: `edicionNext = 1` en `ter_tercero`, `seg_perfil` y `seg_usuario`; `editableNext = 0` en `seg_usuario.id_perfil`; 11 relaciones de uso / hijos |

:::info **v0.38.0 - Eliminar (desactivar) en maestros y catálogos sin formulario de edición**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.38.0      | El motor sirve la desactivación y la reactivación con `gui_grilla.desactivarNext = 1` **o** `edicionNext = 1`; la edición sigue gobernada solo por `edicionNext`. Un formulario sin campos de alta tiene un esquema propio de desactivación (`GetDeactivationSchemaAsync`). La definición añade `form.deactivateEnabled`; «Ver inactivos» y las herramientas MCP lo respetan |
| SAMM NEXT WEB | >= 0.38.0      | El botón Eliminar de la fila o del detalle y el interruptor «Ver inactivos» se ofrecen con `deactivateEnabled`; la pestaña de edición muestra el formulario solo con `editEnabled` |
| BASE DE DATOS | >= 0.38.0      | `Alter_desactivar.sql` (`gui_grilla.desactivarNext`); `DML/103`: `desactivarNext = 1` en 12 formularios y 2 relaciones de uso de un reporte    |

:::info **v0.39.0 - Empresas (`gen_empresa`): gancho de creación con siembra y desactivación dedicada**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.39.0      | `GenEmpresaCreateHook`: crea la empresa raíz con código y `uid` `<licencia>_<id>`, valida el límite de licencia y siembra los datos básicos de la empresa base en la misma transacción; `GenEmpresaEditHook` (la empresa base solo la edita el perfil 1) y `GenEmpresaDeactivateHook`, que rechaza la desactivación y la reactivación genéricas (`409`, motivo `useCompanyTransfer`) aunque `edicionNext = 1`: la desactivación tiene su propio servicio con destino |
| SAMM NEXT WEB | >= 0.39.0      | Formulario de solo el nombre, vista en árbol y diálogo de desactivación con destino y vista previa                                           |
| BASE DE DATOS | >= 0.39.0      | `DML/106`: metadatos del formulario (solo el nombre), `arbolNext = 1` y `edicionNext = 1` (con `desactivarNext` en NULL)                      |

Detalle en [Empresas](./empresas.md). Es el primer formulario genérico cuyo alta **siembra datos de otras tablas** y cuya desactivación **no usa el motor genérico**: un formulario puede tener `edicionNext = 1` y aun así negar la desactivación genérica con un `IFormDeactivateHook`.

:::info **v0.37.0 - Editar y desactivar sucursales y forma de pago del tercero**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.37.0      | `SucursalEditHook`: al cambiar el padre o el tercero de una sucursal se recodifica ella y todo su subárbol en la misma transacción; un cambio de tercero con sucursales hijas activas es `400`. Una llave foránea opcional vacía u oculta toma el número explícito de `defectoNext` (p. ej. `0`) antes que el valor por defecto de la columna |
| BASE DE DATOS | >= 0.37.0      | `lkp_cat_listaPrecio_tercero`; `DML/101`: `edicionNext = 1` en `ter_sucursal`, campo de asociación `listasPrecio` y 11 relaciones de uso; `DML/102`: `ter_tercero.id_formaPago` vacía u oculta se guarda `0` (`defectoNext = '0'`) y se corrigen las filas con `NULL` |

:::info **v0.36.0 - Acciones del equipo y reglas del alta al editar**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.36.0      | El equipo aplica al editar las reglas del alta (fechas, nombre, coherencia de la lectura, solo la última lectura actualiza) y no admite ciclos en el equipo padre; los documentos derivan de nuevo nombre, vigencia, fecha fin, solicitante y fecha límite (`DocumentEditHook`) |
| BASE DE DATOS | >= 0.36.0      | `DML/099`: acción `modificarSerial` del equipo (y comprobación de `editarEstado`) concedidas solo al perfil 1; `equ_equipo.id_equipo` de solo lectura al editar. `DML/100`: se desactivan las acciones de las filas secundarias de OT y requisición (601, 602, 603, 451) y se habilita la edición de ambas; las relaciones de existencias de bodegas y elementos cuentan solo con `existencia > 0` (`donde` de `relacionPadreNext`) |
| SAMM NEXT API | >= 0.36.0      | Reactivar un usuario perfil 1 exige perfil 1 (`403`); el último usuario perfil 1 activo no pierde `accesoActivo` / `habilitado` (`400`); desactivar un usuario revoca también sus tokens de recuperación e invitación; una relación admite `donde` (`<columna> <operador> <número>`, validado) |

:::info **v0.35.0 - Editar y desactivar: equipos y cabecera de los documentos**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.35.0      | `EquipoEditHook` / `EquipoDeactivateHook`, `DocumentEditStateHook` para los demás tipos de documento; el motor admite `IFormEditHook.LockedFieldsAsync` (campos de solo lectura para este registro y este usuario, `lockedFields` en `GET rows/{id}/values`) y `IFormDeactivateHook.ReactivationProblemsAsync` |
| SAMM NEXT WEB | >= 0.35.0      | El formulario de edición muestra de solo lectura los campos de `lockedFields`                                                                |
| BASE DE DATOS | >= 0.35.0      | `DML/098`: `edicionNext = 1` en `equ_equipo` y siete tipos de documento; 8 relaciones de uso del equipo                                      |

## Requisitos Previos

- Aplicar el release `0.7.0` de `IDAE.SAMM.DBObjects` (después del `0.6.0`), para la oleada 1 el `0.8.0`, para la oleada 2a el `0.9.0`, para la oleada 2b el `0.10.0`, para los atributos y campos condicionales el `0.11.0`, para los sistemas (árbol) el `0.12.0` para los motivos de cancelación (asociación) el `0.13.0`, para los perfiles el `0.14.0` para los terceros el `0.15.0`, para las familias el `0.17.0`, para las zonas el `0.18.0` para el repuesto el `0.21.0` y para equipo, producto y otro el `0.23.0` y para actividad y tempario el `0.24.0` y para los documentos (solicitud y OT) el `0.25.0` y para el resto de los documentos el `0.26.0` y para los equipos el `0.27.0` y para editar, desactivar y reactivar el `0.30.0` (y el `0.32.0`, el `0.33.0`, el `0.34.0`, el `0.35.0` y el `0.36.0` para habilitar más formularios y completar los equipos). Los scripts son idempotentes: una segunda ejecución no cambia nada.
- El perfil necesita la acción `crear` del formulario (fila tipo 5 bajo el formulario). Un formulario sin esa fila no permite crear a nadie, ni siquiera al perfil 1.
- Cualquier empresa, padre u hoja, puede crear sus propios registros (la regla de hoja de legacy se eliminó; ver [Contexto de empresa](./company-context.md)).

## Formularios habilitados

Un formulario está habilitado cuando tiene campos marcados con `formNext = 1` en `_columnas`, su tabla existe y tiene el procedimiento `ins_<tabla>`. En esta entrega:

| Formulario      | Tabla           | Campos del formulario                                                               |
| --------------- | --------------- | ----------------------------------------------------------------------------------- |
| `seg_cargo`     | `seg_cargo`     | Cargo (obligatorio), Código, Técnico, Comercial, Coordinador, Valor hora, Administrativo |
| `cat_marca`     | `cat_marca`     | Marca (obligatorio), Código, Fabricante (combo de terceros)                         |
| `doc_formaPago` | `doc_formaPago` | Forma de pago (obligatorio), Código, Días para pago                                 |
| `gen_bodega`    | `gen_bodega`    | Bodega (obligatorio), Código, Permitir salidas en rojo, Usa localización, Sucursal (combo) |

Cualquier otro control responde `404`.

### Formularios habilitados en la oleada 1 (release 0.8.0)

La oleada 1 habilita 21 catálogos simples **sin llaves foráneas**, sin campos condicionales y sin efectos al guardar (el `.ascx.vb` de legacy solo llama al `ins_<tabla>`). Los booleanos son interruptores apagados por defecto (en legacy eran una lista de opciones obligatoria), salvo `seg_grupo.activo` y `ort_departamentoSolicitud.recibeSolicitudes`, que empiezan encendidos (`defectoNext = '1'`). El nombre es obligatorio en todos; el código y los demás campos son opcionales, salvo los indicados. El largo máximo es el de la columna real (300 para nombres, 100 para códigos), no el de 100 de la pantalla legacy.

| Formulario                  | Campos (además de nombre y código)                                         |
| --------------------------- | -------------------------------------------------------------------------- |
| `cat_pruebaCheckList`       | Activo                                                                     |
| `cat_tipoCatalogo`          | Afecta inventario, Afecta producción                                       |
| `cnt_periodoContrato`       | -                                                                          |
| `cnt_tipoContrato`          | -                                                                          |
| `doc_centroCosto`           | -                                                                          |
| `doc_condicion`             | Texto libre                                                                |
| `doc_incoterm`              | -                                                                          |
| `doc_medioSolicitud`        | -                                                                          |
| `doc_opcion`                | -                                                                          |
| `doc_tipoDocumento`         | Es salida, Mostrar bodega, Mostrar centro de costo, Mostrar Incoterm, Puede ser mayor, Puede ser menor, Es urgente |
| `equ_estadoEquipo`          | Activo                                                                     |
| `gen_impuesto`              | Valor (%) entre 0 y 100 (regla del `.ascx` legacy)                         |
| `gen_moneda`                | Abreviatura (obligatoria), Cambio (obligatorio)                            |
| `gen_tipoServicio`          | Tiene garantía; Días de garantía solo se muestra y es obligatorio si tiene garantía (oculto se guarda 0) |
| `gen_unidad`                | -                                                                          |
| `ort_departamentoSolicitud` | Recibe solicitudes                                                         |
| `seg_grupo`                 | Activo                                                                     |
| `ter_cargoContacto`         | -                                                                          |
| `ter_estadoTercero`         | Activo                                                                     |
| `ter_naturalezaTercero`     | El código también es obligatorio                                           |
| `ter_sector`                | -                                                                          |

Para crear en alguno de ellos el perfil necesita la acción `crear` del formulario (este release no concede permisos). Quedaron fuera de la oleada, entre otros: `cat_dimension`, `dis_estadoEvento` y `dis_motivoEvento` (su formulario está inactivo en `gui_funcionalidad`), `ort_motivoCancelacion` (guardaba además los tipos de programación asociados; se habilitó en el release 0.13.0 con un campo de asociación), `gen_diaFestivo` (se crea desde un calendario propio), `equ_certificado` (pertenece a la aplicación móvil) y todo catálogo con llaves foráneas (siguientes oleadas).

### Formularios habilitados en la oleada 2a (release 0.9.0)

La oleada 2a habilita 9 catálogos **con llaves foráneas** (los 8 de la tabla y `doc_tipoDocumento_tipoPendiente`, abajo) cuyo `.ascx.vb` de legacy solo llama al `ins_<tabla>` al crear. La obligatoriedad sale de la lista de campos obligatorios de legacy (`RequiredFieldValidator` y `a_bln_obligatorio`): una llave foránea obligatoria **no admite valor vacío**, aunque la base de datos tenga la fila `0` como valor por defecto; una llave opcional vacía sigue guardando `0`. Los booleanos empiezan apagados, salvo `doc_evaluacion.activa` y `doc_pregunta.activa`, que empiezan encendidos.

| Formulario               | Campos obligatorios                                                          | Combos (procedimiento `lkp_`)                                          |
| ------------------------ | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `cat_listaPrecio`        | Lista de precios, Descuento (%), Moneda                                       | Moneda (`lkp_gen_moneda`, «abreviatura - moneda»)                       |
| `cat_seccionAtributo`    | Sección de atributo, Orden, Uso                                               | Uso (`lkp_cat_usoSeccionAtributo`)                                      |
| `cat_subtipoCatalogo`    | Subtipo de catálogo, Tipo de catálogo                                         | Tipo de catálogo (`lkp_cat_tipoCatalogo`)                               |
| `doc_evaluacion`         | Tema de evaluación, Subtipo de documento                                      | Subtipo (`lkp_doc_subtipoDocumento`, «tipo / subtipo»; solo subtipos de un tipo de documento activo) |
| `doc_pregunta`           | Pregunta, Orden, Valor, Evaluación                                            | Evaluación (`lkp_doc_evaluacion`, solo las encendidas)                  |
| `doc_opcionCondicion`    | Opción de condición, Condición                                                | Condición (`lkp_doc_condicion`)                                         |
| `doc_prioridadDocumento` | Prioridad de documento, Tiempo de respuesta, Tipo de documento, Estrategia de prioridad | Tipo de documento (`lkp_doc_tipoDocumento`), Estrategia (`lkp_doc_estrategiaPrioridad`) |
| `equ_opcionAtributo`     | Opción de atributo, Orden, Atributo                                           | Atributo (`lkp_cat_atributo`, «código - nombre»)                        |

Todos los combos listan solo registros activos de la empresa de trabajo, excluyen la fila `0` y buscan en todas las columnas de su etiqueta. Un combo devuelve hasta **200** opciones; si llega a 200 la pantalla muestra «Hay más resultados. Escribe para refinar tu búsqueda.».

**`doc_tipoDocumento_tipoPendiente`** (asociar una clasificación a un tipo de documento): tipo de documento y clasificación obligatorios, descripción opcional. En legacy solo existía la acción `crear` bajo una pestaña del tipo de documento, así que el release `0.9.0` (`DML/037`) crea una fila de formulario propia (sin padre: no aparece en el menú) y su acción `crear`, concedida **solo al perfil 2** (administrador); cualquier otro perfil necesita que se le conceda esa acción.

**Clave única compuesta.** `_columnas.claveUnicaNext` agrupa campos de una tabla: los campos con el mismo valor forman **una** clave y el alta se rechaza con `400` (error en cada campo de la clave) si ya existe un registro **activo** de la empresa de trabajo con los mismos valores. Un registro desactivado no bloquea. Hoy solo la usa `doc_tipoDocumento_tipoPendiente` (`id_tipoDocumento` + `id_tipoPendiente`); es una regla nueva, legacy no la validaba.

No se habilita `doc_estadoTipoDocumento`: su guardado reordena los estados, copia reglas del flujo documental y puede dar el estado a todos los perfiles; se atenderá en un plan propio.

### Formularios habilitados en la oleada 2b (release 0.10.0)

La oleada 2b revisó 4 formularios y habilita **2**; los otros dos se descartaron por lógica oculta en el guardado de legacy (y siguen respondiendo `404`).

| Formulario         | Campos obligatorios                                    | Combos (procedimiento `lkp_`)                                                                              |
| ------------------ | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `doc_motivoestado` | Motivo de estado, Estado                               | Estado (`lkp_doc_estadoTipoDocumento`, «tipo de documento / estado»; solo estados de un tipo activo)        |
| `ter_contacto`     | Contacto, Tercero, Teléfono, Dirección                 | Tercero (`lkp_ter_tercero`), Usuario (`lkp_seg_usuario`: usuarios habilitados de la empresa, por nombre y sin mostrar el login; puede elegirse a sí mismo) |

- `ter_contacto`: el acceso al portal (`codigoAcceso`, `accesoActivo`) **no es un campo**: nace apagado y no se puede enviar; las columnas de auditoría raras (`ter_cargoContacto_id_usuario_*`) no se muestran. `Email` es de tipo `email`. «Cargo del contacto» (`id_cargoContacto`) es un combo opcional (`lkp_ter_cargoContacto`: cargos activos de la empresa, por nombre); la base de datos no tiene llave foránea, así que la API lo revalida con el lookup como a los demás combos, y vacío se guarda como `NULL` (la columna no tiene valor por defecto). `cargo` admite 100 caracteres porque `ins_ter_contacto` recibe `nvarchar(100)`.
- Descartados: `cat_versionEquipo` (al crear, legacy copia el detalle de tempario del modelo a la nueva versión) y `equ_prestamo` (legacy fija el estado en «solicitado», el combo de estado está deshabilitado, y el combo de usuario solo ofrece técnicos).
- **Columnas con punto.** La columna `id_catalogo.equipo` de `cat_versionEquipo` se llama `id_catalogo_equipo` en la API, el MCP y la pantalla (el punto pasa a guion bajo; es también el nombre del parámetro `@p_id_catalogo_equipo`). Está probada en una transacción con reversión; el release incluye `lkp_cat_catalogo_equipo` («código - nombre», modelos activos) para cuando se habilite.
- **Columna `NOT NULL` fuera del formulario.** La API la escribe con su valor vacío (apagado, texto vacío o 0), nunca `NULL`; una columna que admite `NULL` sigue en `NULL`.

### Formulario de atributos `cat_atributo` (release 0.11.0)

Crea un atributo de equipo en MAESTROS › Detalle Equipo › Atributos (acción `crear` del formulario; hoy solo la tiene el perfil 2, este release no concede permisos). `ins_cat_atributo` es un insert simple. El campo `nombreControl` no está en el formulario: el servidor guarda `''`. Los booleanos son interruptores (`esVariable` y `resaltado` empiezan encendidos, `esObligatorio` apagado); no hay regla de unicidad (como en legacy) ni se compara el mínimo con el máximo; se permiten decimales y negativos.

| Orden | Campo (etiqueta)                      | Obligatorio | Detalle                                                                                  |
| ----- | ------------------------------------- | ----------- | ---------------------------------------------------------------------------------------- |
| 1     | `atributo` (Atributo)                 | Sí          | Hasta 900 caracteres                                                                      |
| 2     | `atributo_codigo` (Código)            | No          | Hasta 100 caracteres                                                                      |
| 3     | `id_seccionAtributo` (Sección)        | Sí          | Combo `lkp_cat_seccionAtributo`; cada opción trae la propiedad `uso`                       |
| 4     | `esVariable` (Es variable)            | No          | Interruptor, encendido. **Visible si** el uso de la sección no es 2 (Documento)            |
| 5     | `resaltado` (Resaltado)               | No          | Interruptor, encendido                                                                    |
| 6     | `valorMinimo` (Valor mínimo)          | No          | Decimal. **Visible si** `esVariable` es verdadero; vacío o oculto guarda `0`               |
| 7     | `ValorMaximo` (Valor máximo)          | No          | Igual que el mínimo                                                                       |
| 8     | `id_tipoAtributo` (Tipo)              | Sí          | Combo `lkp_equ_tipoAtributo`                                                              |
| 9     | `id_unidad` (Unidad)                  | No          | Combo `lkp_gen_unidad`; opcional para todos los tipos (legacy la exigía para el tipo Número) |
| 10    | `esObligatorio` (Obligatorio)         | No          | Interruptor, apagado                                                                      |

Los combos listan solo registros activos de la empresa de trabajo y sin la fila `0`. La sección además excluye las de uso `3` (`_columnas`, reservado del sistema), que tampoco se aceptan al guardar; las de uso `0` (sin uso: MOTOR, NIVELES...) sí se listan, con `uso = 0`, y dejan visibles «Es variable» y el rango. Las opciones del tipo «Lista» no se piden aquí: se configuran en su propio formulario.

### Campos condicionales (`visibleSiNext` y `requeridoSiNext`)

Cada campo puede llevar **una** condición de visibilidad (`_columnas.visibleSiNext`) y **una** de obligatoriedad (`_columnas.requeridoSiNext`). Son texto JSON (dato, nunca SQL ni código), nulo = sin condición:

```json
{ "campo": "id_seccionAtributo", "propiedad": "uso", "operador": "noEn", "valor": [2] }
```

| Miembro     | Significado                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------------------------ |
| `campo`     | Campo del mismo formulario que se prueba (no puede ser el propio campo)                                       |
| `propiedad` | Opcional. En vez del valor del campo, una propiedad de la opción elegida en su combo (columna extra de `lkp_`) |
| `operador`  | Lista blanca: `igual` (un valor), `en` y `noEn` (lista de hasta 50 valores). No hay Y/O                       |
| `valor`     | Número, texto o booleano (`igual`); arreglo no vacío de ellos (`en`, `noEn`)                                  |

Reglas del motor, iguales en la API y en la pantalla:

- Un campo **oculto vale vacío** (booleano `false`, número `0`, sin opción) también para las condiciones que lo prueban, de modo que las condiciones encadenan: en `cat_atributo`, una sección de Documento oculta `esVariable`, y como `esVariable` oculto es `false`, el rango también se oculta.
- Un campo oculto **no se valida, no se exige y no se envía**. Si un cliente envía un valor para él, el servidor lo ignora y guarda su valor vacío (`false`, `0`, vacío).
- `requeridoSiNext`: el campo es obligatorio si `requeridoNext = 1` **o** si la condición se cumple (y el campo está visible). El motor lo soporta y está probado, pero `cat_atributo` no lo usa.
- El servidor **vuelve a evaluar** las condiciones con los valores recibidos y las propiedades de la opción que lee de su `lkp_` (nunca de lo que diga el cliente); una opción fuera de alcance se rechaza.
- Una condición mal formada o que apunta a un campo inexistente, a un campo sin combo (con `propiedad`) o en ciclo es un error de metadatos: la API responde `500` para ese formulario en lugar de mostrar un campo que debía ocultarse.
- Comparación: booleanos como `true`/`false`, números sin ceros sobrantes, texto sin espacios ni mayúsculas.

`GET /api/forms/{control}/fields` publica `visibleIf` y `requiredIf` (o `null`) como `{ field, property, operator, value }` con los mismos operadores `igual`, `en`, `noEn`; las opciones de un combo traen `properties` (por ejemplo `{ "uso": 2 }`) cuando el `lkp_` devuelve columnas además de `id` y `label`.

### Formulario de sistemas `cat_sistema` y campos árbol (release 0.12.0)

Crea un sistema de equipo en MAESTROS › Detalle Equipo › Sistemas (acción `crear`; hoy solo el perfil 2, este release no concede permisos). `ins_cat_sistema` es un insert simple; la tabla no guarda nivel ni ruta.

| Orden | Campo (etiqueta)                   | Obligatorio | Detalle                                                                                         |
| ----- | ---------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- |
| 1     | `sistema` (Sistema)                | Sí          | Hasta 300 caracteres (el límite real de la columna; legacy cortaba en 100). Sin regla de unicidad |
| 2     | `sistema_codigo` (Código)          | No          | Hasta 100 caracteres                                                                             |
| 3     | `id_sistema` (Sistema padre)       | No          | Combo de árbol `lkp_cat_sistema`. Vacío = sistema raíz (se guarda `0`, la fila marcador inactiva) |

Un campo es **árbol** cuando la llave foránea de su columna apunta a su propia tabla; la API lo detecta sola (sin bandera en `_columnas`) y publica `tree: true`. Para un campo árbol:

- Las opciones son la **ruta** desde la raíz con solo nombres, separados por « › » (por ejemplo `Eléctrico › Iluminación › Luminarias`); una ruta de más de 400 caracteres se corta por el medio y conserva el nodo. En pantalla las rutas largas también se abrevian por el medio y la ruta completa queda como título y nombre accesible.
- La búsqueda coincide con **cualquier nodo de la ruta**: escribir «Eléctrico» lista ese sistema y todos sus descendientes.
- Un ancestro inactivo o de otra empresa oculta todo su subárbol; la fila `0` nunca se lista. Un padre fuera de ese alcance se rechaza al guardar (400). La profundidad no tiene límite funcional (tope técnico de 32 niveles en la consulta) y el procedimiento no se cae con ciclos.
- La primera opción de la lista es «(Raíz / sin padre)» y es lo que muestra el campo vacío.
- `lkp_cat_sistema` acepta además `@p_excluirId` (opcional): deja fuera ese nodo y todos sus descendientes. El alta no lo usa; la futura edición lo usará para impedir que un sistema sea su propio descendiente. `lkp_cat_sistema.sql` es la **plantilla** para los demás árboles (`gen_zona`, `gen_familia`, `rep_categoria`): se copia cambiando tabla, columna de nombre y columna padre.
- Los sistemas de la empresa `01` no los ven las empresas `T01`/`T02`: el padre se limita a la empresa de trabajo, como en las oleadas anteriores.

### Formulario de motivos de cancelación `ort_motivoCancelacion` y campos de asociación (release 0.13.0)

Crea un motivo de cancelación en CONFIGURACIÓN › Servicio › Motivos cancelación (acción `crear`; hoy solo el perfil 2, este release no concede permisos). `ins_ort_motivoCancelacion` es un insert simple. Además del motivo se guardan los **tipos de programación** para los que se ofrece, en la misma transacción.

| Orden | Campo (etiqueta)                                 | Obligatorio | Detalle                                                                                              |
| ----- | ------------------------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------- |
| 1     | `motivoCancelacion` (Motivo de cancelación)      | Sí          | Hasta 300 caracteres (el límite real; legacy cortaba en 100). Los nombres repetidos se permiten      |
| 2     | `motivoCancelacion_codigo` (Código)              | No          | Hasta 100 caracteres                                                                                  |
| 3     | `responsableServicio` (Responsable servicio)     | No          | Interruptor apagado por defecto; apagado y sin dato significan lo mismo (se guarda `false`)           |
| 4     | `tiposProgramacion` (Tipos de programación)      | Sí (mínimo 1) | Grupo de casillas con los tipos activos de la empresa (`lkp_ort_tipoProgramacion`), todos marcados al abrir |

Un motivo solo se ofrece (al cancelar o aplazar una programación) para los tipos con los que está asociado; sin ninguno no se ofrecería nunca, por eso el formulario exige al menos uno.

Un **campo de asociación** (`type: "association"`) es una lista de opciones que se guarda en una tabla intermedia. No es una columna de la tabla del formulario: es una fila de metadatos de `_columnas` con `tipoVisual = 'association'` y la columna `asociacionNext`, un JSON con la tabla intermedia, la columna que apunta al registro nuevo y la que apunta a cada opción elegida:

```json
{"tabla":"ort_tipoProgramacion_motivoCancelacion","columnaPropia":"id_motivoCancelacion","columnaDestino":"id_tipoProgramacion"}
```

Sus opciones salen de `lookupSp` y su selección inicial de `defectoNext` (`all` = todas marcadas; la pantalla las marca, la API no aplica valor inicial). La API valida los nombres contra el catálogo de la base de datos antes de usarlos; un JSON mal formado, una tabla o columna inexistente o una columna `NOT NULL` que no sabe llenar es un error de metadatos (`500` para ese formulario).

Al guardar:

- `POST /rows` recibe un arreglo de ids, por ejemplo `"tiposProgramacion": [1, 2, 5]`. Los repetidos se descartan; un valor que no es un arreglo de enteros positivos, o más de 200 ids, da `400`.
- **Cada id se revalida** con el `lkp_` del campo: un tipo inactivo, de otra empresa, inexistente o el tipo `0` da `400` en ese campo. Sin ningún id, `400` (el campo es obligatorio).
- El registro y las filas intermedias se escriben en **una sola transacción**: si algo falla, no queda ninguno de los dos.
- La escritura es por conjuntos y sirve también para editar: un id elegido sin fila se inserta activo (`uid` = `<licencia>_<id>`, auditoría del usuario), uno con la fila inactiva se reactiva y una fila cuyo id ya no se eligió se **desactiva** (`active = 0`), nunca se borra. Al crear solo hay inserciones; la edición y la duplicación reutilizarán la misma escritura.
- Las opciones solo son las de la empresa de trabajo; un motivo y sus tipos pertenecen a esa empresa. En una empresa sin tipos de programación (hoy solo la `01` los tiene en la base de pruebas) el formulario no deja guardar.

### Formulario de perfiles `seg_perfil` y tablas que no son multiempresa (release 0.14.0)

Crea un perfil en SEGURIDAD › Perfiles (acción `crear` del formulario 7, concedida hoy solo al perfil 2; el perfil 1 pasa). `ins_seg_perfil` es un insert simple. El detalle de la funcionalidad está en [Perfiles](../security/profiles.md).

| Orden | Campo (etiqueta)                       | Obligatorio | Detalle                                                                                         |
| ----- | -------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- |
| 1     | `perfil` (Perfil)                      | Sí          | Hasta 300 caracteres (el límite real; legacy cortaba en 100). **Único entre los perfiles activos, sin distinguir mayúsculas** (`claveUnicaNext`) |
| 2     | `perfil_codigo` (Código)               | No          | Hasta 100 caracteres                                                                             |
| 3     | `descripcion` (Descripción)            | No          | Hasta 300 caracteres                                                                             |
| 4     | `mostrarBotones` (Mostrar botones)     | Interruptor | Empieza **encendido**                                                                            |
| 5     | `paraCliente` (Para cliente)           | Interruptor | Empieza apagado; grupo excluyente `clienteProveedor`                                              |
| 6     | `paraProveedor` (Para proveedor)       | Interruptor | Empieza apagado; mismo grupo: un perfil es de cliente **o** de proveedor, nunca de ambos (`400` en los dos campos) |

Reglas nuevas del motor que introduce este formulario:

- **Tabla que no es multiempresa.** Cuando `_tablas.esMultiempresa = 0` para la tabla del formulario, la fila nueva se escribe siempre con `eid = '01'` (la empresa compartida), sea cual sea la empresa de trabajo de quien crea, y la clave única se compara en `01`. Es genérico: se lee de `_tablas`, sin lista por formulario. Antes de `seg_perfil` ningún formulario habilitado estaba sobre una tabla así, de modo que ningún formulario anterior cambia.
- **Grupo de interruptores excluyentes (`excluyenteNext`).** Los campos booleanos de la tabla con el mismo valor forman un grupo en el que a lo sumo uno puede estar activo. Si llegan dos o más activos, el servidor responde `400` con un error en cada uno. La API publica el grupo como `exclusiveGroup` y la pantalla avisa en vivo y bloquea el envío. Un grupo con un solo campo o con un campo que no es booleano es un error de metadatos.
- **Comparación sin distinguir mayúsculas.** La unicidad usa el `=` de SQL Server, que sigue la intercalación de la base de datos (`Modern_Spanish_CI_AS` en la base de pruebas: no distingue mayúsculas pero **sí tildes**: «Técnico» y «Tecnico» son perfiles distintos). El motor no fuerza una intercalación propia.
- **Después de guardar.** Un perfil nuevo no tiene permisos: la pantalla lo abre en su pestaña **Permisos** (`/security/profiles/{id}?tab=inc_menu`) con el botón «Guardar y asignar permisos».

### Formulario de terceros `ter_tercero` y ganchos de creación (release 0.15.0)

Crea un tercero en MAESTROS › Terceros (acción `crear` del formulario 52, concedida hoy solo al perfil 2; el perfil 1 pasa). El detalle de la funcionalidad (campos, reglas por tipo y sucursal predeterminada) está en [Terceros](./third-parties.md). Reglas nuevas del motor:

- **Gancho de creación (`IFormCreateHook`).** Un efecto secundario del alta, identificado por el control del formulario. Decide con los valores ya validados y devuelve sentencias SQL con parámetros (`@h_*`, nunca valores dentro del texto) que se agregan al **mismo lote y la misma transacción** que el `ins_` y las tablas intermedias de los campos de asociación. Si algo falla, el tercero y su efecto se deshacen juntos. El primero es la sucursal predeterminada de un cliente.
- **Condición sobre varios campos.** Una condición puede llevar `"campos": ["a", "b", ...]` (de 2 a 10) en lugar de `"campo"`: con `igual` o `en` se cumple si **alguno** de los campos coincide; con `noEn`, si **ninguno** coincide. No se combina con `propiedad`. Ejemplo: «algún tipo de tercero es Sí».
- **Grupo excluyente con líder.** Un nombre de grupo que termina en `*` marca al líder: si el líder está activo ningún otro del grupo puede estarlo (`400` en cada interruptor activo), pero los demás **no** son excluyentes entre sí. Sin líder el grupo se comporta como en `seg_perfil`.
- **Elección explícita Sí/No (`eleccionExplicitaNext`).** Un booleano con `1` es obligatorio, sin valor inicial: hay que enviar `true` o `false` (si falta, `400`). La API lo publica con `explicitChoice = true`, `required = true` y `default = null`; la pantalla muestra dos opciones «Sí» y «No» sin ninguna marcada.
- **Formato del NIT.** Es una expresión regular **estática** (`_columnas.regex` con su `mensajeRegex`, igual para todas las empresas): `^\d{6,10}$`, el valor que tenía `validacionNit` de la empresa `01`. No se lee de `gen_config`. No hay dígito de verificación.
- **Vacío como `NULL` (`defectoNext = 'NULL'`).** En una columna que admite `NULL`, un campo vacío u oculto se guarda `NULL` (no `0` ni el valor por defecto de la base) y no tiene valor inicial. No usarlo en una llave foránea que una vista de grilla une con `INNER JOIN` (la fila desaparecería de la grilla); `ter_tercero` lo usa solo en los días de entrega.

### Formulario de familias `gen_familia` (release 0.17.0)

Crea una familia en MAESTROS › Familia (acción `crear` 828 del formulario 60; hoy solo el perfil 2, el perfil 1 pasa; este release no concede permisos). `ins_gen_familia` es un insert simple, sin efectos secundarios. Reutiliza el campo árbol de `cat_sistema`: no hay cambio de motor ni de pantalla.

| Orden | Campo (etiqueta)                 | Obligatorio | Detalle                                                                                       |
| ----- | -------------------------------- | ----------- | --------------------------------------------------------------------------------------------- |
| 1     | `familia` (Familia)              | Sí          | Hasta 300 caracteres (el límite de la columna)                                                |
| 2     | `familia_codigo` (Código)        | No          | Hasta 100 caracteres, **texto libre**: no se compone con el código del padre                  |
| 3     | `id_familia` (Familia padre)     | No          | Combo de árbol `lkp_gen_familia`. Vacío o `0` = familia raíz (se guarda `0`, la fila marcador inactiva) |

- Los nombres y códigos repetidos se permiten. El padre se limita a las familias activas de la empresa de trabajo; un padre inactivo, de otra empresa o inexistente se rechaza (400) y un ancestro inactivo oculta su subárbol.
- Un padre vacío se guarda `0` (el valor por defecto de la columna) y nunca `NULL`: `view_gen_familia` hace `INNER JOIN` con el padre, y un `NULL` sacaría la fila de la grilla.
- `lkp_gen_familia` acepta `@p_excluirId` (opcional) para la futura edición; el alta no lo usa.
- Las pestañas Fallas configuradas y Resumen catálogo, Unificar, la edición y el flujo «nueva familia hija del nodo seleccionado» (con la grilla en árbol) quedan para otros planes.

### Formulario de zonas `gen_zona` (release 0.18.0)

Crea una zona en CONFIGURACIÓN › Zonas (acción `crear` 900 del formulario 445; hoy solo el perfil 2, el perfil 1 pasa; este release no concede permisos). `ins_gen_zona` es un insert simple. Es el segundo árbol y el primero cuyo código y nivel dependen del padre: lo resuelve un **gancho de creación** (`GenZonaCreateHook`), no metadatos nuevos.

| Orden | Campo (etiqueta)                              | Obligatorio | Detalle                                                                                                  |
| ----- | --------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| 1     | `zona` (Zona)                                 | Sí          | Hasta 300 caracteres. Los nombres repetidos se permiten                                                  |
| 2     | `id_zona` (Zona padre)                        | No          | Combo de árbol `lkp_gen_zona_arbol`. Vacío o `0` = zona raíz (se guarda `0`, la fila marcador inactiva)  |
| 3     | `zona_codigo` (Código)                        | Sí          | Solo se escribe el **último segmento**; la pantalla muestra el código del padre como prefijo de solo lectura |
| 4     | `codigoExterno` (Código externo)              | No          | Hasta 50 caracteres; vacío se guarda `''` (el valor por defecto de la columna)                           |
| 5     | `tiempoDesplazamiento` (Tiempo de desplazamiento (horas)) | No | Decimal >= 0 (coma o punto), en **horas**; vacío se guarda `NULL`                                |

- `nivel` no es un campo: lo calcula el servidor (`nivel` del padre + 1; una raíz es 1).
- **Código.** Se guarda `<código del padre>-<segmento escrito>` (solo el segmento si el padre no tiene código). El segmento no puede llevar `-`; el código completo no puede pasar de 100 caracteres; y no puede repetirse entre las zonas **activas** de la empresa de trabajo. Cada incumplimiento es un 400 sobre `zona_codigo`. La comprobación de repetido y el insert no son atómicos (como cualquier `claveUnicaNext`).
- `lkp_gen_zona_arbol` devuelve además la propiedad `codigo` (el código de cada zona), que la pantalla usa como prefijo. `lkp_gen_zona` (plano, usado por terceros y usuarios) **no cambia**.
- Un padre vacío se guarda `0` y nunca `NULL`: `view_gen_zona` hace `INNER JOIN` con el padre y un `NULL` sacaría la fila de la grilla. El padre se limita a las zonas activas de la empresa de trabajo; uno inactivo, de otra empresa o inexistente se rechaza (400) y un ancestro inactivo oculta su subárbol.
- `tiempoDesplazamiento` vacío (`NULL`) es seguro: `a_sel_ort_infoProgramaciones` y `a_sel_ort_infoProgramaciones_m` lo leen con `isnull(tiempodesplazamiento, 0)`; las vistas que unen `gen_zona` solo lo reenvían.
- Los datos que ya existen (zonas que son su propio padre, códigos repetidos, hijos sin el prefijo del padre) no se corrigen aquí; quedan para un ticket de limpieza. Edición, Unificar y la ventana de alta rápida quedan para otros planes (la edición tendrá que reprefijar los códigos y recalcular el `nivel` del subárbol al cambiar el padre).

**Gancho con preparación.** `IFormCreateHook` ganó `PrepareAsync(contexto)`: corre después de validar los campos y las llaves foráneas y **antes** del insert, puede leer la base de datos, devolver errores por campo (400) y valores que se escriben (aquí `zona_codigo` compuesto, `nivel` y `codigoExterno`). `Build` sigue siendo el SQL de efectos secundarios de la misma transacción (`GenZonaCreateHook` no tiene).

### Formularios de elementos de catálogo `cat_catalogo_repuesto` (release 0.21.0, cortes S0 y S1)

Crea un elemento de catálogo de tipo **repuesto** en MAESTROS › Elementos (formulario 85, acción `crear` 835; hoy solo el perfil 2, el perfil 1 pasa; este release no concede permisos). En la base de datos un elemento son **dos filas con el mismo id**: el maestro `cat_catalogo` (compartido por los seis tipos) y el hijo de su tipo (`cat_catalogo.repuesto`). El procedimiento legacy `ins_cat_catalogo_repuesto` llama a `ins_cat_catalogo` y luego inserta el hijo, sin transacción; NEXT lo ejecuta dentro de **una sola transacción** (si el hijo falla no queda el maestro huérfano). No se escribe nada más (ni bodega, ni lista de precios, ni tarifa, ni atributo, ni imagen).

| Orden | Campo (etiqueta)                                 | Obligatorio | Detalle                                                                                           |
| ----- | ------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------- |
| 1     | `catalogo_repuesto` (Repuesto)                   | Sí          | Hasta 300. Es el nombre del maestro y del hijo (un solo campo)                                    |
| 2     | `codigoInventario` (Código de inventario)        | Sí          | Hasta 50. Único entre los elementos de catálogo **activos** de la empresa, de **cualquier tipo**; el 400 nombra el elemento que ya lo tiene |
| 3     | `catalogo_codigo` (Código alterno)               | No          | Hasta 100                                                                                         |
| 4-8   | `id_marca`, `id_familia`, `id_subtipoCatalogo`, `id_impuesto`, `id_unidad` | Sí | Combos `lkp_cat_marca`, `lkp_gen_familia` (cualquier familia activa), `lkp_cat_subtipoCatalogo` (solo los subtipos del tipo repuesto), `lkp_gen_impuesto`, `lkp_gen_unidad` |
| 9-13  | `precioVenta`, `peso`, `garantiaDias`, `garantiaHoras`, `tiempoConsecucion` | No | Vacío guarda `0`                                                          |
| 14-15 | `esNacional`, `vigente`                          | Sí          | Respuesta Sí / No explícita, sin valor inicial                                                    |
| 16-17 | `descripcion` (texto largo), `bloquearCostear`   | No          | `bloquearCostear` empieza en No                                                                   |

- **Campos del maestro.** Cuando la tabla del formulario lleva punto, el punto antes del primer `.` es su maestro. Una fila de `_columnas` con `tabla = 'cat_catalogo.repuesto'` cuya columna no existe en el hijo pero sí en `cat_catalogo` es un campo del maestro: toma de la columna del maestro el tipo, si admite `NULL` y el valor por defecto. Por eso el obligatorio, el orden, la etiqueta y el combo de cada campo del maestro se siembran **por tipo de catálogo**, con filas de `_columnas` cuya clave es la tabla hija (no se tocan las filas del propio `cat_catalogo`, que son de la grilla). `claveUnicaNext` sobre una columna del maestro se busca en la tabla maestra.
- **Procedimiento.** El nombre se arma cambiando el punto por `_` (`cat_catalogo.repuesto` → `ins_cat_catalogo_repuesto`), igual que la vista de la grilla.
- **Filtro fijo de un combo.** `_columnas.filtroLookupNext` (entero) se pasa al `lkp_` como entrada extra `@p_filtro`, tanto al listar como al revalidar el id al guardar. `lkp_cat_subtipoCatalogo` lo lee como el tipo de catálogo (`cat_tipoCatalogo.id`; repuesto = 2), así un subtipo de otro tipo ni se ofrece ni se acepta (400). Un campo sin filtro se sigue llamando con las cuatro entradas del contrato.
- **Números opcionales.** `defectoNext` numérico (`0`) en una columna que admite `NULL` es el valor que se guarda cuando el campo queda vacío (y el valor inicial que se muestra). Sin él, un número opcional vacío sigue tomando el valor numérico por defecto de la columna, o `NULL`.
- **Llaves foráneas.** Una llave opcional o vacía guarda el valor por defecto `0` de la columna (nunca `NULL`): `view_cat_catalogo_repuesto` hace `INNER JOIN` con usuarios, el maestro, familia, subtipo, unidad, impuesto, marca y empresa, y un `NULL` sacaría la fila de la grilla y de la búsqueda.
- **Código de inventario.** `CatalogoCreateHook` (uno por cada formulario de catálogo) compara con los elementos activos de la empresa en `cat_catalogo`, sea cual sea su tipo. Como cualquier `claveUnicaNext`, la comprobación y el insert no son atómicos.
- Actividad y tempario usan el mismo motor y llegan en sus propios cortes; hasta que tengan semilla su formulario sigue respondiendo 404. Pestañas, `duplicar`, importar, editar y eliminar quedan para otros planes.

#### Equipo, producto y otro (release 0.23.0, cortes S2 a S4)

El release `0.22.0` pertenece a otro cambio; estos tres formularios van en el `0.23.0` (`DML/062` a `067`, más `lkp_alq_periodoAlquiler`). Cada uno es la misma pareja maestro / hijo: el nombre es un solo campo (`catalogo_equipo`, `catalogo_producto`, `catalogo_otro`) y el código de inventario es único entre los elementos activos de cualquier tipo.

| Tipo (formulario)                          | Campos propios                                                                                                           | Reglas                                                                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Equipo (`cat_catalogo_equipo`, 78 / 833)   | Marca (obligatoria), `garantiaMeses`, `garantiaHoras`, `manejaHorometro`                                                 | Sin unidad (se guarda `0`); meses vacíos = `NULL`, horas vacías = `0`; subtipos del tipo Equipos                         |
| Producto (`cat_catalogo_producto`, 122 / 840) | Solo los campos del maestro; la unidad es obligatoria                                                                 | Subtipos del tipo Productos                                                                                              |
| Otro (`cat_catalogo_otro`, 123 / 841)      | `costo`, `periodoAlquiler` (combo `lkp_alq_periodoAlquiler`: hora, día, mes, semana, mes calendario, unidad, hora transcurrida) | Subtipos del tipo Otros. Subtipo 12 «Tarifa de Alquiler»: el costo se oculta (se guarda `0`) y el período es obligatorio; con otro subtipo el costo es obligatorio y el período opcional |

- La regla del subtipo 12 son condiciones de `_columnas` sobre el **id** de la opción elegida en el combo del subtipo (`visibleSiNext` / `requeridoSiNext`, sin `propiedad`); el servidor y la pantalla las evalúan igual. Si el subtipo «Tarifa de Alquiler» de un cliente tiene otro id, hay que cambiar esa metadata (un indicador en `cat_subtipoCatalogo` queda como mejora).
- Una columna entera con `lookupSp` es llave foránea aunque no tenga FK en la base ni `tipoVisual = 'fk'` (`periodoAlquiler`); su tipo de grilla sigue siendo `number`.
- **Producto depende del estado de cada cliente.** El formulario funciona solo si la fila del formulario 122 está activa y la acción `crear` 840 está activa y concedida al perfil (con el formulario inactivo todo responde 404, también al perfil 1; sin la acción o sin la concesión, 403). La fila de `gui_grilla` no hace falta para crear: sin ella el alta funciona y solo la grilla (`GET /api/forms/cat_catalogo_producto/rows`) responde 404. Este release no activa filas, no concede permisos y no agrega filas de grilla.

#### Actividad y tempario (release 0.24.0, cortes S5 y S6)

| Tipo (formulario)                              | Campos propios                                                                                                           | Reglas                                                                                                                  |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Actividad (`cat_catalogo_actividad`, 120 / 838) | `esProductiva` (empieza en No), `duracionEstimada` (vacío = 0), `dias_garantia`, `procedimiento` (texto largo)          | Todos los campos se muestran siempre. Sin `esNacional` ni `tiempoConsecucion`: `esNacional` se guarda en Sí (valor por defecto de la columna) y `tiempoConsecucion` queda `NULL`. Subtipos del tipo Actividades |
| Tempario (`cat_catalogo_tempario`, 121 / 839)   | Tipo de servicio (obligatorio), `enTaller`, `detieneEquipos`, `facturaTodo`, `proyectar`, `esNacional` (cinco respuestas Sí / No obligatorias y sin valor inicial), `horasDetencion`, `duracionEstimada` (vacío = 0) | Sin unidad (se guarda `0`); `porcGarantia` y `porcTropicalizacion` no son campos (se guardan `0`). Subtipos del tipo Temparios |

- **Tempario proyectado.** `periodoDias`, `periodoHoras`, `modoAjuste` (lista `lkp_cat_modoAjusteTempario`: horómetro exacto `0`, horómetro tempario `1`, ciclo tempario `2`), `incluirMenores` y `esCiclico` solo aparecen cuando `proyectar` = Sí (`visibleSiNext`); ocultos se guardan `0` / No. Con `proyectar` = Sí, `periodoHoras` o `periodoDias` debe ser mayor que 0 (400 en los dos campos). Esa comparación **no es una condición de metadatos** (el motor solo compara igual / en / no en): la hace `TemparioCreateHook` antes del insert.
- **Valor fijo de un parámetro que no es campo.** Una fila de `_columnas` de la tabla hija con `formNext = 0` y `defectoNext` fija el valor de ese parámetro del `ins_` (`1` / `0`, un número, texto o `NULL`; se convierte al tipo de la columna). Lo usa la actividad para `esNacional`. Sin esa fila, una columna `NOT NULL` que no es campo se escribe con su valor vacío (Sí/No = No, número = 0, texto = vacío).
- `modoAjuste` es la única lista cuyo valor `0` es una opción real (el combo lo muestra y se guarda `0`, igual que si se deja vacío).
- Actividad: el legacy ocultaba campos por empresa según `gen_config` módulo `catalogo`, config `CamposActividad`; NEXT los muestra siempre. En las bases revisadas (`sn_roca`, `sn_Moffat`, `sn_basica`, `sn_next_test`) ninguna empresa tiene esa fila.

### Documentos: solicitud y OT (release 0.25.0, cortes S0 a S2)

Crea una **solicitud** (formulario 229, acción `crear` 862; hoy perfiles 2, 3 y 7) o una **OT** (formulario 227, acción 861; perfiles 2 y 7); el perfil 1 pasa. Un documento son dos filas con el mismo id, el maestro `doc_documento` y el hijo `doc_documento.<tipo>`, que escribe `ins_doc_documento_<tipo>` junto con todo lo que sigue en **una sola transacción** (si algo falla no queda nada, ni el contador avanzado). Los demás tipos de documento son cortes posteriores.

| Qué hace el alta | Detalle |
| ---------------- | ------- |
| Subtipo | Solo se ofrecen los subtipos del tipo que se pueden crear **directamente** (`doc_flujoDocumento` con origen subtipo 0 y estado 0) y, si el perfil tiene filas en `seg_perfil_subtipoDocumento`, solo esos. Un subtipo no creable directamente es 400; uno de otro perfil es **403** |
| Número | `<prefijo>-<n>`: `n` es el mayor `consecutivo` de los subtipos activos del mismo tipo y prefijo (comparten un contador), tomado bajo un **bloqueo dentro de la transacción** (`doc_subtipoDocumento_bloquearNumeracion`). Si el contador quedó detrás de los números existentes la creación falla con un error en vez de quedar reintentando como en legacy. La respuesta trae el número (`number`) |
| Estado inicial | El primer estado del subtipo según el orden del estado; la OT nace en el estado `APR` cuando `ots/aprobarAlCrearOT = 1`. Sin estados, con el primero empatado entre dos estados distintos o sin el estado `APR`, es 400 «configurar los estados» (`scripts/doc-estados-report.sql` lista los subtipos con problemas, sin corregir nada) |
| Historial | Una fila de `doc_documento_estadoTipoDocumento` con el estado inicial |
| Fecha | Del llamador, no puede ser futura (400); vacía es ahora |
| Fecha límite | La escrita, o la calculada con la prioridad: horas del contrato vigente del equipo para esa prioridad, o las de la prioridad, contadas sobre las ventanas de apertura de la estrategia por día de la semana y festivos. Sin prioridad queda en 1900-01-01 |
| Listas dependientes | Sucursal del cliente, equipo de la sucursal, contrato y contactos del cliente, prioridad del subtipo: el combo ofrece lo del padre elegido (`parent`) y el servidor lo vuelve a comprobar (400 si no pertenece) |
| Contactos | Campo de asociación hacia `doc_documento_contacto` |
| Trazabilidad | Si el equipo es un componente (subtipo de catálogo 11), una fila `equ_trazabilidad` (tipo `componenteDocumento`) del equipo y otra de cada equipo en el que está montado |
| Moneda y totales | `id_moneda` = 1 (pendiente usar la moneda de la empresa), totales 0, fecha de cierre 1900-01-01 |
| Usuarios | Solo usuarios habilitados (`habilitado = 1`) |
| Con atributos obligatorios | Si `documentos/crearDocAtributoObligatorio = 1` y el subtipo tiene atributos obligatorios, 400 hasta que exista el corte de atributos |

- **Solicitud.** El texto de la solicitud (`motivoServicio`) es también el nombre del documento (los 300 primeros caracteres van a las columnas de nombre). Obligatorios: subtipo, cliente (solo clientes), sucursal, zona, departamento (los que reciben solicitudes), medio, solicitante, teléfono, dirección y el texto.
- **OT.** El nombre se genera en el servidor: serial, equipo, sucursal y cliente. Obligatorios: subtipo, cliente, sucursal, equipo, tipo de servicio, departamento, zona, prioridad y coordinador. **Guardia de soporte:** si la sucursal es de soporte y el equipo ya tiene una OT que no está cerrada (`CER`) ni cancelada (`CAN`), es 400 y el mensaje nombra esas OT.
- **Motor.** Un gancho de creación puede aportar SQL **antes** del insert (`BeforeSql`, aquí el bloqueo de la numeración), responder **403** (`FormHookPreparation.Forbidden`) y devolver el número; un combo puede **depender** de otro campo (`_columnas.dependeDeNext`, `dependsOn` en la definición, `parent` en las opciones y `@p_padre` en el `lkp_`); una fecha obligatoria que se deja vacía se guarda 1900-01-01.

### Documentos: traslado, alquiler, requisición, orden de compra, entrada, salida, cotización y gasto (release 0.26.0, cortes S3 a S7)

Los ocho tipos restantes crean **solo el encabezado básico** con la misma tubería de la solicitud y la OT (subtipo creable directamente y del perfil, número bajo bloqueo, estado inicial, historial, fecha no futura, una sola transacción). No hay ítems, totales (quedan en 0), selector de moneda (`id_moneda` = 1), flujos ni documento padre: son planes posteriores. Necesitan el formulario y la acción `crear` del tipo; las concesiones existentes no se cambian.

| Tipo | Formulario / acción `crear` | Reglas propias |
| ---- | --------------------------- | -------------- |
| Traslado | 300 / 869 | Bodega de origen y de destino obligatorias y distintas (400). Sin restricción a «mis bodegas» |
| Alquiler | 2313 / 2366 | Cliente, prioridad y fecha de compromiso (`fechaSugerida_fh`) obligatorios. `ejecutaDevolucion` se copia del subtipo (no es campo). La fecha de fin es opcional y no puede ser anterior a la de compromiso (400); «mes vencido» empieza en Sí |
| Requisición | 250 / 864 | El asunto es también el nombre. Solicitante vacío: si el subtipo carga el solicitante se usa el nombre del usuario, si no es 400 |
| Orden de compra | 290 / 868 | Proveedor, forma y fecha de pago, teléfono y solicitante obligatorios. La fecha de pago no puede ser anterior a la del documento (400) |
| Entrada | 270 / 866 | El asunto es el nombre. Los subtipos ENT (14) y SAT (15) son de taller (nacen de una OT): 400 aunque tengan flujo directo |
| Salida | 280 / 867 | Transportador y observaciones obligatorios; las observaciones (300 primeros caracteres) son el nombre. Subtipo SAT (15): 400 |
| Cotización | 260 / 865 | `version` = 1 y porcentajes / valores A, I, U = 0 son valores fijos; `validez` vacía = 20; `esAIU` Sí/No; asesor entre los usuarios habilitados |
| Gasto | 2812 / **nueva** `crear` | Solo perfiles 1 y 2. La fecha del documento es ahora y la fecha del gasto (`fecha_ff`) la escribe el usuario; `dias` vacío = 0 |

- **Contactos.** Requisición, cotización, entrada, salida y traslado asocian contactos del cliente (la orden de compra, los del proveedor) con el campo de asociación de la solicitud.
- **Listas nuevas.** `lkp_gen_bodega` (bodegas activas), `lkp_ter_tercero_proveedor` (`esProveedor = 1`) y `lkp_ter_tercero_transportador` (`esTransportador = 1`). El usuario que recibe, el solicitante del gasto y el asesor ofrecen los usuarios habilitados.
- **Datos de configuración.** Un subtipo sin fila de flujo directo no aparece en el combo (en la base de pruebas: requisición 3 y 13, entrada 6, devolución 12, remisión 7, solicitud de cotización 9, cotización de proveedor 10, gasto 18 y 19, entre otros). `scripts/doc-estados-report.sql` lo lista junto con los estados vacíos, empatados o de otro tipo y las filas de flujo duplicadas; solo informa, no corrige.
- **Efecto sobre legacy.** La acción nueva del gasto concede también el formulario 2812 al perfil 2, así que el perfil 2 ve la entrada de menú de gasto del legacy (antes solo el perfil 1).

### Equipos (release 0.27.0)

Crea un **equipo** (formulario 94, acción `crear` 836; hoy solo el perfil 2 además del 1, que pasa). En **una sola transacción** se escriben el equipo, su **primer ciclo de horómetro** (`Nciclo` 1, lectura inicial = final = el horómetro escrito) y la **traza inicial** (tipo 7, texto `trazainicial`, fecha = puesta en marcha, o ahora si no se escribe), también cuando el modelo no maneja horómetro (lectura 0). Si algo falla no queda nada.

| Regla | Detalle |
| ----- | ------- |
| Serial | Obligatorio y único entre los equipos **activos** de la empresa (uno inactivo no cuenta). El 400 nombra el equipo existente y su cliente |
| Nombre | Si se deja vacío se genera `[serial][modelo][código de inventario]`, omitiendo las partes vacías; el escrito manda. No hay interruptor «generar nombre»: vacío = generado |
| Fechas | Puesta en marcha y última lectura no pueden ser futuras; la lectura no puede ser anterior a la puesta en marcha. Sin fecha de lectura, con un modelo con horómetro, se usa ahora |
| Cliente → sucursal → padre | La sucursal es del cliente y el equipo padre es de la sucursal (400 si no). Un cliente con una sola sucursal la tiene elegida |
| Según el modelo | Componente (subtipo de catálogo 11): sistema (obligatorio) y equipo padre. Maneja horómetro: horas de garantía, horómetro actual (obligatorio), promedio y fecha de última lectura. Con versiones: la versión es obligatoria y solo se ofrecen las del modelo. Un campo oculto se guarda vacío (0) |
| Sugerencias | La web copia la zona, el contacto, el teléfono y la ubicación de la sucursal (o del equipo padre) y, del modelo, las horas de garantía y los dos vencimientos (puesta en marcha o hoy + meses de garantía). Son solo sugerencias: se pueden cambiar y el servidor no las aplica |
| Campos por empresa | Solo metadatos de `_columnas`: el semillero muestra **todos** los campos (centro de costo incluido) y no lee `gen_config`. Una empresa saca un campo del formulario poniendo `_columnas.formNext = 0` en su propia base. El centro de costo es opcional salvo que el `_columnas.requerido` de esa base lo marque |

Fuera de este corte: alquiler (`?e=a`), técnico proveedor automático, duplicar, cambiar estado, modificar serial, «generar serial» y las pestañas del detalle.

### Editar, desactivar y reactivar (release 0.30.0, motor E0/D0)

Los registros se editan con **el mismo formulario** del alta (los campos que no se pueden cambiar salen de solo lectura) y no se borran nunca: «Eliminar» **desactiva** (`active = 0`, con el procedimiento `act_<tabla>`) y desde «Ver inactivos» se puede **reactivar**. Es un motor genérico dirigido por metadatos: un formulario se habilita con una fila, sin código nuevo. Las reglas de cada familia (zonas, terceros, perfiles, usuarios, equipos, documentos, elementos de catálogo) llegan en sus propias entregas como ganchos; en esta entrega solo están habilitados `cat_marca` (catálogo simple) y `gen_familia` (árbol de código libre).

**Habilitar un formulario.** `gui_grilla.edicionNext = 1` en la fila del formulario (lista blanca de la grilla) enciende la edición, la desactivación y la reactivación; `gui_grilla.desactivarNext = 1` enciende solo la desactivación y la reactivación (release 0.38.0, ver «Eliminar sin formulario de edición»). Sin ninguno de los dos (`NULL` o `0`) los servicios responden `404`, incluso al perfil 1. Un formulario con **alta** propia (`seg_usuario`) sigue sin pasar por el alta genérica, pero su edición y desactivación sí usan el motor (release 0.34.0).

**Metadatos nuevos en `_columnas`:**

| Columna | Significado |
| ------- | ----------- |
| `editableNext` | `NULL` / `1` = editable. `0` = se escribe solo al crear (login del usuario, `paraCliente` / `paraProveedor` del perfil, subtipo / número / prefijo del documento): la edición lo muestra de solo lectura y el servidor responde `400` si se intenta cambiar |
| `relacionPadreNext` | JSON con el padre y el tipo (`hijo` o `uso`), por ejemplo `{"padre":"cat_marca","tipo":"uso"}`, declarado en la columna del hijo: un registro **activo** de esa tabla que apunta al padre impide desactivarlo. `hijo` = tiene hijos activos (hay que desactivarlos primero); `uso` = lo usan otros registros. El árbol (llave foránea a la misma tabla) se detecta solo |

**Lectura para editar.** `GET /api/forms/{control}/rows/{id}/values` devuelve `{ id, active, version, values, options }`: los valores guardados tal cual (una llave foránea es el id de su opción, una fecha texto ISO, una asociación la lista de ids activos), y por cada llave foránea con valor la opción actual `{ id, label, inactive, properties }`; `inactive = true` significa que la opción ya no está disponible (el combo la muestra «(inactivo)» y el usuario debe cambiarla). `GET /api/forms/{control}/fields?mode=edit` publica los campos con `locked`. En un árbol, `GET .../options?excludeId={id}` deja fuera el nodo y su subárbol.

**Edición.** `PUT /api/forms/{control}/rows/{id}` con `{ version, values }` envía **todos** los valores editables; un campo opcional vacío se **borra** (el `upd_` legacy no podía). Se valida igual que el alta (obligatorios, longitud, formato, rango, condiciones, llaves foráneas por su `lkp_`, claves únicas **excluyendo al propio registro**) y además:

- el registro debe ser de la empresa de trabajo (si no, `404`) y estar **activo** (inactivo: `409`, motivo `inactive`);
- la **versión**: el token es el hash SHA-256 de los valores guardados, `fechaModificacion` y `id_usuario_modifico`; se recalcula **bajo bloqueo** (`UPDLOCK, HOLDLOCK`) en el mismo lote que el `UPDATE`. Si alguien guardó antes: `409` con `reason = stale` y la pantalla pide recargar;
- una llave foránea que apunta a una opción inactiva se rechaza aunque no haya cambiado (`400`): hay que cambiarla;
- el padre de un árbol no puede ser el propio nodo ni un descendiente (`400`);
- todo en **una transacción** (el `UPDATE`, la sincronización de asociaciones y el SQL del gancho): si algo falla, no queda nada.

Respuesta `200 { id, version }`. Auditoría: solo `id_usuario_modifico` y `fechaModificacion`.

**Desactivar.** `GET .../rows/{id}/deactivation` (vista previa, no escribe) y `POST .../rows/{id}/deactivate`. Se **bloquea** (`409` con la lista `blockers`) cuando: es un **registro del sistema** (`uid` sin `_`; para `ter_tercero` la lista fija de los ids 0 y 1), tiene **hijos activos** o lo **usan** otros registros activos (relaciones declaradas), o lo impide una regla del gancho de su familia. Repetirlo sobre un registro ya inactivo responde `200` igual. Las filas de las tablas intermedias (asociaciones) se conservan y vuelven al reactivar. **Los formularios de documentos nunca ofrecen desactivar** (`403`): se cancelan por su flujo de estados.

**Reactivar.** `GET .../rows/{id}/reactivation` y `POST .../rows/{id}/reactivate`: `409` (`reason = notReactivable`, `problems`) si una clave única ya la tiene otro registro activo (`duplicateKey`) o si el padre del árbol está inactivo (`parentInactive`). Idempotente.

**Ver inactivos.** `GET /api/forms/{control}/rows?state=inactive` lista los registros desactivados de la empresa (plano, también en una grilla en árbol). Las vistas legacy `view_<tabla>` solo traen los activos, así que la lista sale de la tabla: tiene sus columnas propias; el **texto de las llaves foráneas no está disponible** (`GET grid` informa `inactiveColumns`).

**Permisos** (tabla de reglas de la entrega, solo lo decidido):

| Acción | Permiso | Notas |
| ------ | ------- | ----- |
| Leer valores, definición de edición | Formulario + pestaña de edición | `404` para otra empresa |
| Opciones de un campo | Quien puede **crear** o **editar** (formulario + pestaña + `crear` / `editar`) | |
| Editar | Formulario + pestaña de edición + `editar` | Sin fila `editar`: nadie (`403`) |
| Desactivar, reactivar, «Ver inactivos» | Formulario + `eliminar` (nivel formulario, sin la pestaña) | `eliminar` es también el permiso de reactivar; sin fila `eliminar`: nadie (`403`) |

**Pantalla.** En el detalle, la pestaña de edición es el formulario de edición cuando el formulario está habilitado (`form.editEnabled`) y el perfil tiene `editar`; si no, el resumen de solo lectura. **Eliminar** (barra de herramientas del detalle) abre un diálogo con la vista previa: lista qué lo bloquea o confirma; al confirmar vuelve a la lista. En la lista, el interruptor **Ver inactivos** (para quien tiene `eliminar`) muestra los inactivos con el botón **Reactivar** en cada fila.

**Acciones por contexto.** Cada acción vive en un solo lugar y solo se muestra si funciona:

| Dónde | Qué ofrece (solo lo que el perfil tiene **y** el formulario implementa) |
| ----- | ----------------------------------------------------------------------- |
| Barra de la lista | Crear. Importar, Exportar e Imprimir **se ocultan** hasta que estén implementados |
| Columna **Acciones** de cada fila (también en las grillas en árbol y en «Ver inactivos») | Solo lo que abrir el registro no hace: Eliminar como icono con nombre accesible y pista; en «Ver inactivos», Reactivar. Solo con el formulario habilitado (`edicionNext`) y la acción `eliminar` concedida; la columna no se dibuja si el perfil no tiene ninguna. **Sin Editar ni Abrir**: a un registro se entra con la fila (clic, o Enter / Espacio con la fila enfocada; la fila es una parada de tabulación, tiene cursor de mano y resalte al pasar). Abre la pestaña de edición (`?tab=`) si el perfil puede editar y el formulario está habilitado, y el resumen de solo lectura si no. Un clic en las acciones no abre el detalle. En las grillas en árbol Enter abre el registro y las flechas expanden o colapsan |
| Detalle | Título «Nombre (#id)», «Volver al listado» y, como acciones secundarias del encabezado, los botones propios del formulario (Unificar, Serializar…, «En migración» si no tienen manejador). **Sin Editar** (la pestaña Info Basica ya es el formulario en modo edición cuando el perfil puede editar y el formulario está habilitado; si no, el resumen de solo lectura), sin Duplicar ni Exportar PDF. **Eliminar** no está en el detalle: vive en la fila; solo se conserva uno en el detalle de un formulario **sin listado accesible** |

Eliminar abre el diálogo de confirmación con la vista previa de bloqueos (errores de negocio en el diálogo, no solo en un aviso); los fallos al guardar salen en un bloque `role="alert"` sobre el botón de guardar, y el conflicto de versión (409) ofrece **Recargar**. El título del detalle sale de la primera columna de texto de la grilla que no sea una llave foránea (`id_...`); sin acceso a la fila es el nombre del formulario con el id. Las grillas en árbol (familias, zonas, sistemas) abren el detalle con un clic en la fila: antes no podían abrir un registro, por eso editar una familia «no funcionaba».

**Ganchos para las siguientes entregas.** `IFormEditHook` (`PrepareUpdateAsync` valida y deriva valores antes del `UPDATE`; `BuildUpdate` agrega SQL a la misma transacción) e `IFormDeactivateHook` (`CheckAsync` aporta bloqueos y efectos; `Build` agrega SQL). Usan los mismos `FormHookPreparation` / `FormHookWrite` que el alta, se registran por `Control`. `IFormEditHook` también puede negar la edición por el estado del registro (`StateConflictAsync`: `409`, motivo `stateNotEditable`, antes de mirar los valores). `IFormEditHook.PresentValuesAsync` cambia lo que el formulario de edición muestra (la zona muestra el segmento del código). `IFormEditHook.ForbiddenAsync` niega la edición de un registro concreto con `403` (usuario perfil 1, perfil 1) justo después de encontrarlo y `IFormEditHook.HiddenFields` deja fuera del formulario de edición campos bloqueados; `FormDeactivateCheck.ForbiddenMessage` hace lo mismo en la vista previa y en la desactivación. Registrados: `CatalogoEditHook` (seis catálogos), `DocumentEditStateHook` (solicitud), `GenZonaEditHook`, `TemparioEditHook`, `TerceroEditHook`, `PerfilEditHook` / `PerfilDeactivateHook` y `UsuarioEditHook` / `UsuarioDeactivateHook`.

**Modelos de equipo y solicitudes (release 0.32.0).** Habilitados `cat_catalogo_equipo` (Modelos de equipo) y `doc_documento_solicitud` (Solicitudes) con `gui_grilla.edicionNext = 1`; el interruptor es **por control**, así que las filas de formulario 229, 421, 422, 438 y 440 de las solicitudes lo comparten (y cada una tiene su propia acción `editar` en el mismo segmento: el perfil edita mientras alguna esté concedida).

- **Modelo de equipo** (elemento de catálogo, maestro + hijo): el código de inventario debe ser único entre los elementos **activos** de la empresa de **cualquier tipo**, excluyendo al propio modelo (`400`, el mensaje nombra al elemento que lo tiene, igual que al crear); el nombre del maestro (`cat_catalogo.catalogo`) se mantiene igual al del hijo, y maestro e hijo se escriben en **una sola transacción**. Desactivar usa `act_cat_catalogo_equipo` (maestro e hijo) y se **bloquea** si lo usan registros activos: equipos (`equ_equipo`), existencias (`cat_catalogo_bodega`), ítems de documentos (`doc_itemDocumento`), detalle de alquiler (`equ_detalleAlquiler`) o listas de precios (`cat_catalogo_listaPrecio`); una relación puede apuntar al maestro (`cat_catalogo`) porque el hijo comparte su id. Otras referencias quedan pendientes en el plan.
- **Solicitud** (cabecera): solo se edita mientras el **estado actual** del documento tenga `doc_estadoTipoDocumento.editaDocumento = 1`; si no, `409` (`stateNotEditable`). Subtipo, número y prefijo no se escriben nunca (subtipo bloqueado con `editableNext = 0`: `400` si se intenta cambiar); los contactos (asociación) y los combos dependientes (cliente → sucursal → equipo) se leen y se guardan de ida y vuelta. **No se ofrece desactivar** (`403`, sin botón Eliminar). Al guardar, el **nombre del documento** se vuelve a derivar del motivo (`motivoServicio`, cortado a 300 caracteres, en el maestro y en el hijo, como al crear) y una **fecha límite vacía** se calcula desde la prioridad con la misma regla del alta (una escrita por el usuario se respeta; sin prioridad queda «sin fecha»).

**Catálogos simples, árboles y elementos de catálogo (release 0.33.0).** Se habilitan con `gui_grilla.edicionNext = 1` (42 formularios; todos necesitan sus filas de acción `editar` / `eliminar` y la pestaña de edición, si no responden `403`):

- **Catálogos simples** (36: atributos, listas de precios, pruebas de lista de chequeo, secciones de atributo, tipos y subtipos de catálogo, periodos y tipos de contrato, centros de costo, condiciones, evaluaciones, formas de pago, incoterms, medios de solicitud, motivos de estado, opciones, preguntas, prioridades, tipos de documento, estados de equipo, opciones de atributo, bodegas, impuestos, monedas, tipos de servicio, unidades, departamentos de solicitud, motivos de cancelación con su asociación, cargos, grupos, cargos de contacto, contactos, estados, naturalezas y sectores de tercero): el motor genérico basta; lo único propio son las relaciones. Desactivar se **bloquea** si lo usan registros activos (declarados en `_columnas.relacionPadreNext`, todos verificados contra la base) o si tiene hijos activos (un tipo con subtipos, una sección con atributos, una condición con opciones, una evaluación con preguntas). Las filas de las tablas puente (asociaciones) no bloquean ni se tocan. `doc_pregunta` se puede editar pero no tiene acción `eliminar`: no se desactiva (`403`).
- **Zonas**: el formulario edita el **segmento** del código (lo que se teclea después del código del padre; la tabla guarda el código completo). Si cambian el padre o el segmento, el código y el `nivel` de la zona y de **toda su rama** (también las inactivas) se recalculan en la misma transacción; el padre no puede ser la zona ni uno de sus descendientes (`400`), el segmento cambiado no puede llevar «-», el código completo (también el de la rama) no puede pasar de 100 caracteres ni repetir el de otra zona activa (excluyendo a la propia y a su rama). Si no cambian ni padre ni segmento, el código y el nivel guardados no se tocan (un cambio de nombre no «repara» datos del legado). Una zona que es su propio padre en los datos viejos pide otro padre para poder guardarse.
- **Sistemas** (árbol): el padre no puede ser el nodo ni un descendiente; se desactiva de las hojas hacia la raíz y no se reactiva un hijo con padre inactivo.
- **Elementos de catálogo** (repuesto, actividad, otro, tempario): igual que el modelo de equipo (código de inventario único entre activos de cualquier tipo excluyendo al propio, nombre del maestro igual al del hijo, maestro e hijo en una sola transacción, bloqueo por existencias, ítems de documentos y demás usos). El tempario conserva la regla del periodo del alta: proyectado exige horas o días mayores que 0. El producto queda listo, pero solo se habilita cuando el cliente activa su formulario y su fila de grilla.
- **Sucursales**: se habilitan en el release 0.37.0, ver más abajo.

**Terceros, perfiles y usuarios (release 0.34.0).** Los tres se habilitan con `gui_grilla.edicionNext = 1` y necesitan las filas `editar` / `eliminar` y la pestaña de edición como el resto.

- **Terceros** (`ter_tercero`): editar el NIT o el nombre **no toca** las sucursales existentes; el NIT es único entre los terceros activos excluyendo al propio (`400`). Si el tercero **pasa a ser cliente** (`esCliente` de no a sí) y no tiene ninguna sucursal activa, se crea la sucursal por defecto como en el alta (nombre del tercero, código `<NIT>-1`, código jerárquico `<NIT>-NNN` con el generador compartido), en la misma transacción; un tercero que ya tiene una sucursal activa no recibe otra. **No se desactiva** mientras tenga sucursales activas, contactos activos (hijos), equipos activos o lo usen documentos, contratos o el detalle de alquiler activos (`409`, motivo `blocked`, con la lista). Los terceros **0** («sin tercero», de la empresa 00) y **1** («Mi empresa propia») son registros del sistema **por id**, no por `uid`: `409` con motivo `systemRecord`. Al reactivar se revalida la clave única del NIT (`409`, `duplicateKey`).
- **Perfiles** (`seg_perfil`): cualquier perfil con `editar` edita; la fila del **perfil 1 solo la edita quien trabaja con el perfil 1** (`403`, antes de mirar versión o valores). `paraCliente` y `paraProveedor` quedan bloqueados (`400` si se intenta cambiarlos). **No se desactiva**: el perfil 1 (nunca), el perfil con el que trabaja quien lo intenta (regla `workingProfile`), uno con **usuarios activos** o con **asignaciones activas de un usuario a una empresa** (`seg_usuario_empresa`): el bloqueo trae la cuenta de cada uno. Los permisos del perfil son asociaciones y no bloquean.
- **Usuarios** (`seg_usuario`): el alta sigue siendo propia (`POST /api/security/users`), la edición pasa por el motor. El **login** queda bloqueado y el **perfil de empresa no está en el formulario de edición** (`IFormEditHook.HiddenFields`; se gestiona en la pestaña «Empresas»; el servidor lo conserva y `400` si se intenta cambiar). Cada uno puede editarse a sí mismo, pero **no quitarse** `accesoActivo` ni `habilitado` (`400` sobre el campo); `habilitado` apagado con `accesoActivo` encendido es `400` sobre `accesoActivo`; el jefe no puede formar un ciclo (`400`, mismo control que los árboles). Un usuario **perfil 1** (perfil guardado 1 o asignación activa con perfil 1 en la empresa de trabajo) solo lo edita o desactiva quien trabaja con el perfil 1 (`403`). **Desactivar**: nadie se desactiva a sí mismo (regla `ownUser`) y el **último** usuario perfil 1 activo (registro activo y con acceso) está protegido (`lastSuperAdministrator`); al desactivar se **cierran las sesiones abiertas** del usuario (motivo `UserDeactivated`), se **revocan sus tokens de refresco y sus tokens personales (PAT)** en la misma transacción (efecto `sessionsEnded` en la vista previa). Los registros que mencionan al usuario no bloquean. **Reactivar** a un usuario perfil 1 solo lo hace quien trabaja con el perfil 1 (`403` en la vista previa y en la acción), y al último usuario perfil 1 activo (registro activo y con acceso) no se le puede quitar `accesoActivo` ni `habilitado` (`400`, lo haga él mismo u otro usuario). Al desactivar también se revocan sus tokens de recuperación de contraseña e invitación pendientes.

**Sucursales (release 0.37.0).** Se habilitan con `gui_grilla.edicionNext = 1` (acciones `editar` 943 y `eliminar` 1057 y pestaña de edición 70 ya existentes). Se edita con el mismo formulario del alta, ahora con el campo **Listas de precios**: las listas asignadas al tercero elegido (sin tercero no se ofrece ninguna). Al guardar, el escritor genérico **reactiva** el vínculo que ya existe y desactiva (no borra) el que ya no se elige.

- **Código jerárquico.** Solo se recodifica cuando **cambia el padre o el tercero**; cualquier otro cambio conserva el código guardado. Entonces la sucursal toma el siguiente código de su nuevo lugar (NIT del tercero si es raíz, código del padre si es hija, y el siguiente consecutivo entre sus nuevas hermanas; ella misma no cuenta) y **todo su subárbol**, activo o no, se recodifica en la misma transacción.
- **Padre.** No puede ser la sucursal ni una descendiente (`400`; el combo la deja fuera con `excludeId`) ni pertenecer a otro tercero o estar inactivo (`400`).
- **Cambio de tercero.** Con sucursales hijas **activas** es `400` sobre `id_tercero`; sin ellas, la sucursal pasa a ser raíz del tercero nuevo y sus hijas inactivas la siguen.
- **Banderas** (`paraVenta`, `paraSoporte`, `paraAlquiler`): el formulario no las muestra y la edición **las conserva** tal como están (el legado ponía en falso dos de ellas).
- **Desactivar**: se bloquea con sucursales hijas activas, o si la usan contratos, documentos (cotización, entrada, orden de compra, OT, requisición, salida, solicitud), detalle de alquiler, equipos o bodegas activos (`409`); la sucursal de la empresa propia (`uid` sin `_`) es un registro del sistema. Las filas de contactos, usuarios y listas de precios de la sucursal son asociaciones y no bloquean.
- **Sin definir todavía** (pendiente de decisión): unicidad de `sucursal_codigo` al editar, bloqueo del tercero cuando la sucursal ya está en uso, tratamiento especial de la sucursal por defecto de un cliente y edición de las banderas.

**Forma de pago del tercero (release 0.37.0).** El campo `ter_tercero.id_formaPago` solo se muestra para proveedores. Vacío u oculto se guarda **`0`** (la fila 0 de `doc_formaPago`) al crear **y** al editar, porque la vista de la grilla une esa tabla con `INNER JOIN` y un `NULL` hacía desaparecer al tercero de la lista. Una llave foránea opcional vacía u oculta toma, en este orden: el número explícito de `_columnas.defectoNext` (`'0'`), el valor por defecto de la columna, o `NULL` solo si la columna admite `NULL` y no tiene ninguno de los dos (entonces hay que declarar su `defectoNext`). El release repara las filas que habían quedado en `NULL`.

**Existencias en bodegas y elementos (release 0.36.0).** Una bodega o un elemento de catálogo (modelo de equipo, repuesto, otro, actividad, tempario) solo cuenta como «en uso» por sus líneas de existencias (`cat_catalogo_bodega`) si la línea está activa y tiene `existencia > 0`: las líneas en cero no bloquean. Se declara con la clave opcional `donde` del JSON de `_columnas.relacionPadreNext`: solo se acepta `<columna> <operador> <número>` (operadores `>= <= <> != = > <`), la columna debe existir en la tabla hija y el número viaja como parámetro; cualquier otra cosa hace fallar la lectura de la relación.

**Equipos y documentos (release 0.35.0).** Se habilitan con `gui_grilla.edicionNext = 1` y necesitan las filas `editar` / `eliminar` y la pestaña de edición como el resto.

- **Equipos** (`equ_equipo`): hay campos de **solo lectura para este registro y este usuario** (`lockedFields` en la lectura de valores; el servidor conserva el valor guardado y responde `400` sobre el campo si se envía otro): el **serial** salvo que el perfil tenga la acción `modificarSerial`, el **estado** salvo que tenga `editarEstado`, y el **cliente y la sucursal** mientras el equipo esté **montado** (tenga equipo padre). El perfil 1 tiene todas las acciones. El serial cambiado debe ser único entre los equipos activos de la empresa excluyendo al propio (`400`, el mensaje nombra al equipo y su cliente). Si cambian el cliente, la sucursal o la lectura del horómetro se escribe en la **misma transacción** una traza de horómetro (tipo 7) en el ciclo actual del equipo. **No se desactiva** con contratos, órdenes de trabajo, solicitudes, cotizaciones, eventos, detalle o pagos de alquiler o préstamos activos que lo usen, ni con componentes montados activos (`409`, motivo `blocked`, con la lista y las cuentas); un equipo del sistema (`uid` sin `_`) tampoco. Reactivar revalida el serial (`409`, `duplicateKey`). El formulario de alquileres (fila 2314) comparte el control y no tiene acciones propias. Las acciones `modificarSerial` y `editarEstado` las registra el release `0.36.0` y las concede **solo al perfil 1**; el resto de perfiles las recibe cuando el usuario se las asigna en los permisos del perfil. El **equipo padre** (`id_equipo`) no se cambia desde la edición del componente (se monta con su propia funcionalidad): sale de solo lectura y no puede formar un ciclo. Las reglas del alta valen también al editar: fechas no futuras y última lectura no anterior a la puesta en marcha, nombre compuesto `[serial][modelo][código]` si se vacía, lectura coherente con las trazas del ciclo actual (`400` sobre la lectura) y solo la **última** lectura actualiza el equipo (con una lectura mayor en el ciclo se guarda la traza con la lectura escrita, pero el equipo conserva la suya). La actualización de las visitas de contrato al cambiar las horas promedio no está migrada.
- **Documentos** (alquiler, cotización, entrada, orden de compra, salida y traslado, además de la solicitud): solo se edita la **cabecera**, **solo mientras el estado actual del documento tenga `editaDocumento = 1`** (si no, `409` con motivo `stateNotEditable`, antes de mirar los valores); el subtipo, el número y el prefijo quedan bloqueados; un documento **nunca se desactiva** (`403`, se cancela por su flujo de estados). El gasto queda habilitado pero responde `403` a todos porque su formulario no tiene fila `editar`. La **orden de trabajo** y la **requisición** también se editan (release 0.36.0): su permiso vive solo en las filas principales del menú («Todas las OTs» y «Requisición»); las acciones de las filas secundarias (OTs abiertas, cerradas, canceladas y requisiciones pendientes, formularios inactivos) se desactivaron (no se borraron). Al editar se **derivan de nuevo** los valores que deriva el alta: el nombre del documento (maestro e hijo: asunto de la requisición, la orden y la entrada, observaciones de la salida, serial / equipo / sucursal / cliente de la OT), la vigencia de la cotización (vacía o 0 = 20 días), la fecha fin del alquiler vacía (sin fecha) y `ejecutaDevolucion` desde el subtipo, el solicitante de la requisición vacío (el usuario que edita si el subtipo lo carga, si no es obligatorio) y la fecha límite vacía (se calcula desde la prioridad).

**Eliminar sin formulario de edición (release 0.38.0).** Algunos maestros y catálogos no tienen campos de alta (`formNext`), así que `edicionNext` (que enciende la edición **y** la desactivación juntas) no sirve para ellos. La fila de `gui_grilla` tiene un segundo interruptor independiente, **`desactivarNext = 1`**: el formulario se puede **desactivar, reactivar y listar en «Ver inactivos»** sin pantalla de edición, con las mismas reglas de los formularios habilitados (vista previa y `dryRun`, bloqueo si está en uso o tiene hijos activos, registro de sistema por `uid`, permiso `eliminar`, `403` sin la fila de acción, `404` para otra empresa).

- **Cómo se leen los dos interruptores.** La desactivación se sirve con `desactivarNext = 1` **o** `edicionNext = 1` (ningún formulario ya habilitado pierde su Eliminar). La **edición** (`GET rows/{id}/values`, `PUT rows/{id}`, `fields?mode=edit`, la pestaña con el formulario de edición) depende **solo** de `edicionNext`: con `desactivarNext` solo, responde `404` (incluso al perfil 1) y la pestaña de edición muestra el resumen de solo lectura. La definición del formulario informa `form.editEnabled` y `form.deactivateEnabled`; el botón Eliminar y «Ver inactivos» salen de `deactivateEnabled`, y `standardActions.delete` sigue significando «la acción `eliminar` existe y está concedida».
- **Formularios habilitados (12):** `cat_detalleTempario`, `cat_reemplazo`, `cat_tarifa`, `cat_versionEquipo`, `cnt_visitaFija`, `equ_trazabilidad`, `gen_diaFestivo`, `doc_flujoDocumento`, `cat_catalogo.tempario`, `rep_categoria`, `rep_indicador` y `rep_reporte`. Siguen **sin** habilitar: los documentos (se cancelan por su flujo de estados, `403`), `gen_empresa`, `gui_funcionalidad`, los formularios de operación (`ort_programacion`, `ort_reporteTecnico`, `cnt_contrato`, `gas_gasto`, `equ_prestamo`) y los de configuración de plataforma (`gui_ayuda`, `gui_bloqueHome`, `gui_campoTexto`, `gui_detalleBloqueHome`, `gui_textoDefecto`): responden `404` como antes. Los 15 controles que aún no tienen grilla incluirán la desactivación en el plan de su migración.
- **Reglas de cada uno.** Árboles por llave propia (`rep_categoria`, `cat_detalleTempario`): se desactivan de las hojas a la raíz y un hijo no se reactiva con el padre inactivo (`409`, `parentInactive`, también sin campos de formulario). Un reporte con **indicadores** (`rep_indicador.id_reporte`) o **envíos de correo** (`gen_envioCorreo.id_reporte`) activos está **en uso**. Un tempario (`cat_catalogo.tempario`) conserva sus relaciones de hijo y de uso (detalle, visitas fijas, líneas de documento, y las del maestro `cat_catalogo`: existencias, listas de precios...); desactivarlo desactiva también su fila maestra, como el procedimiento legado. Los registros de sistema (`uid` sin guion bajo, p. ej. los reportes estándar 1 a 132) no se desactivan (`409`, `systemRecord`).
- **Sin declarar (se deja a la decisión del usuario):** las tablas de asociación y de historia no cuentan como «en uso» (`rep_reporte_categoria`, `cat_versionEquipo_detalleTempario`, `cat_reemplazo_catalogo.equipo`, `cat_sistema_catalogo.equipo`, `cat_catalogo.equipo_catalogo.tempario`, `cnt_visitaFija_catalogo`, `cnt_corrimientoVisitaFija`), tampoco las filas propias de la definición de un reporte (`rep_campoReporte`, `rep_opcionReporte`, `rep_origenDato`) ni las llaves foráneas sin ninguna fila activa que las compruebe (por ejemplo `equ_equipo.id_versionEquipo`, que hoy solo apunta al registro 0).

**Herramientas MCP.** `security_get_form_row_values` (lectura), `security_update_form_row` (escritura; exige la `version`), `security_deactivate_form_row` y `security_reactivate_form_row` (`dryRun` por defecto en `true` y `confirm = true` junto con `dryRun = false` para escribir). `security_list_form_rows` acepta `state = inactive`.

### Tipos de campo

`text`, `multiline` (texto largo; conserva saltos de línea; área de texto), `email` (una dirección con formato válido; entrada de correo), `integer`, `decimal`, `money`, `bool`, `date`, `datetime`, `fk` y `association` (varias opciones que se guardan en una tabla intermedia). Un texto es `multiline` o `email` cuando `_columnas.tipoVisual` lo dice. La primera oleada no usa todavía `multiline` ni `email`: quedan listos para las siguientes.

## Cómo funciona

### Metadatos en `_columnas`

El release `0.7.0` agrega estas columnas **nulas** a `_columnas` (las columnas de legacy no se tocan porque el script de corte final todavía las lee):

| Columna           | Uso                                                                                                       |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `formNext`        | `1` = el campo pertenece al formulario de NEXT                                                            |
| `ordenFormNext`   | Orden del campo en el formulario                                                                          |
| `requeridoNext`   | `1` = obligatorio. Reemplaza a `requerido`, que no es fiable (también marca columnas de sistema)          |
| `longitudMax`     | Longitud máxima del texto (nunca mayor que la columna real)                                               |
| `regex`           | Expresión regular .NET que debe cumplir el texto                                                          |
| `mensajeRegex`    | Mensaje (es-CO) cuando no cumple la expresión                                                             |
| `ayuda`           | Texto de ayuda del campo                                                                                  |
| `soloLectura`     | `1` = se muestra pero el formulario nunca lo escribe                                                      |
| `minimo`, `maximo`| Rango de los campos numéricos                                                                             |
| `lookupSp`        | **Nombre** del procedimiento `lkp_` que lista las opciones de una llave foránea (nunca SQL)               |
| `tablaReferencia` | Tabla a la que apunta la llave foránea real (informativa)                                                 |
| `defectoNext`     | Valor inicial explícito del campo (release 0.8.0). Para un booleano `1`/`0`; vacío = el booleano empieza apagado |
| `claveUnicaNext`  | Grupo de clave única (release 0.9.0). Los campos de la tabla con el mismo valor forman una clave compuesta que no puede repetirse entre registros activos de la empresa |
| `visibleSiNext`, `requeridoSiNext` | Condición JSON de visibilidad / obligatoriedad (release 0.11.0; ver «Campos condicionales») |
| `asociacionNext`  | JSON de un campo de asociación (release 0.13.0): tabla intermedia, columna propia y columna destino. `NULL` = campo normal |
| `excluyenteNext`  | Grupo de interruptores excluyentes (release 0.14.0): los campos booleanos con el mismo valor no pueden estar activos a la vez. `NULL` = sin grupo |
| `filtroLookupNext` | Filtro fijo de un combo (release 0.21.0): se pasa al `lkp_` como `@p_filtro`. `NULL` = sin filtro (el `lkp_` se llama con sus cuatro entradas) |

`etiqueta` (ya existente) y `ayuda` se siembran desde `res_metadata.resx` y `res_campoAyuda.resx` de legacy, solo en español, y **viven en la base de datos**, no en `lib/messages.ts`. Los scripts solo llenan valores nulos: lo que se edite a mano después se conserva. Las columnas de sistema (`id`, `uid`, `eid`, auditoría y `active`) nunca son campos del formulario.

### Procedimientos de búsqueda `lkp_`

Un campo con `lookupSp` es un combo. El procedimiento debe existir en `sys.procedures`, empezar por `lkp_` y cumplir este contrato:

- Entradas: `@p_eid` (empresa de trabajo), `@p_q` (texto), `@p_limit` y `@p_id`.
- Resultado: `id` y `label`; cualquier columna adicional (por ejemplo `uso` en `lkp_cat_seccionAtributo`) se publica como propiedad de la opción (`properties`) y puede probarse en una condición.
- Con `@p_id` informado devuelve solo esa fila **si está dentro del alcance**. La API usa esa llamada para volver a validar cada llave foránea que llega al guardar.

Cambiar el filtro de un combo es editar el procedimiento. Un `lkp_` por tabla destino, reutilizado por todos los formularios que la referencian; la etiqueta es el nombre (o «tipo / subtipo», «abreviatura - moneda», «código - nombre» donde el nombre solo no basta) y `@p_q` busca en todas las columnas de la etiqueta. Procedimientos de la oleada 2a: `lkp_gen_moneda`, `lkp_cat_usoSeccionAtributo`, `lkp_cat_tipoCatalogo`, `lkp_doc_subtipoDocumento`, `lkp_doc_evaluacion`, `lkp_doc_condicion`, `lkp_doc_tipoDocumento`, `lkp_doc_estrategiaPrioridad`, `lkp_doc_tipoPendiente` y `lkp_cat_atributo`. Oleada 2b: `lkp_doc_estadoTipoDocumento`, `lkp_ter_cargoContacto`, `lkp_seg_usuario` (solo `habilitado = 1`, etiqueta = nombre sin login; un usuario sin nombre sale como «(sin nombre) #id») y `lkp_cat_catalogo_equipo` (subtipo 1:1 de `cat_catalogo`: el `INNER JOIN` es el filtro). Elementos de catálogo (release 0.21.0): `lkp_cat_subtipoCatalogo` (con el filtro opcional `@p_filtro` = tipo de catálogo), `lkp_gen_impuesto`, `lkp_cat_marca` y `lkp_gen_tipoServicio`; `lkp_gen_familia` y `lkp_gen_unidad` se reutilizan. Procedimientos anteriores: `lkp_ter_sucursal_propia` (sucursales de los terceros de la empresa propia, `esEmpresaPropia = 1`, para `gen_bodega.id_sucursal`) y `lkp_ter_tercero` (terceros activos de la empresa, para `cat_marca.id_tercero_fabricante`).

### Alta de un registro

1. La pantalla `/forms/{control}/new` pide `GET /api/forms/{control}/fields?mode=create` y dibuja los campos: texto, número entero o decimal, moneda, fecha, **interruptor** para booleanos y **combo con búsqueda** para llaves foráneas. Las etiquetas y ayudas son las de la base de datos; un asterisco marca lo obligatorio.
2. Zod se construye dinámicamente con esa definición (obligatorio, longitud, expresión regular, rango y tipo), de modo que los errores salen junto al campo antes de enviar.
3. `POST /api/forms/{control}/rows` con `{ "values": { campo: valor } }` valida de nuevo en el servidor, con un mapa de errores por campo, y ejecuta `ins_<tabla>`.

El servidor decide `eid` (empresa de trabajo), `uid` (la licencia; el procedimiento lo completa como `<licencia>_<id>`), los usuarios de auditoría y `active`. Un valor enviado para una columna de sistema o para un campo que no está en el formulario se rechaza como error de ese campo. Los parámetros del procedimiento se derivan de `sys.parameters`; un parámetro que no es campo del formulario se envía como `NULL`.

Valores vacíos: el booleano vacío es `false`, la moneda vacía es `0`, un número opcional vacío toma el valor numérico por defecto de la columna cuando lo tiene (el rango de `cat_atributo` guarda `0`, nunca `NULL`), y una llave foránea opcional vacía usa la fila `0` («sin selección») que la base de datos ya usa como valor por defecto. Ese valor se lee del `DEFAULT` real de la columna (`sys.default_constraints`) aunque `_columnas.defecto` esté vacío, porque las vistas de las grillas hacen `INNER JOIN` con las tablas de los combos y un `NULL` donde legacy guarda `0` haría desaparecer el registro de la grilla y de la búsqueda; solo una columna sin `DEFAULT` queda en `NULL`.

### Permisos y reglas

| Acción                                | Permiso                       | Quién                                   | Otras reglas                                                           |
| ------------------------------------- | ----------------------------- | --------------------------------------- | ---------------------------------------------------------------------- |
| `POST /rows` (crear)                  | Segmento del formulario + `crear` | Cualquier perfil con `crear` en el formulario | `eid` de la empresa de trabajo (padre u hoja); llaves foráneas dentro del alcance del `lkp_` |
| `GET /fields` y `GET /fields/{campo}/options` | El mismo permiso          | Igual que crear                         | Solo la empresa de trabajo |
| Formulario sin fila de acción `crear` | Ninguno                       | Nadie (403)                             | Solo los formularios habilitados                                       |

Orden de las verificaciones: `404` (formulario no habilitado) → `403` (sin acceso o sin `crear`) → `400` (validación). No hay regla de empresa hoja.

### Pantalla

- Máquina de estados `modo (ver | crear | editar) × estado (reposo | modificado | enviando | error | guardado)`; hoy solo se usa `crear`, el resto queda para las siguientes entregas.
- Con cambios sin guardar, cerrar la pestaña pide confirmación y un clic en un enlace interno (o **Cancelar**) abre el diálogo «¿Salir sin guardar?».
- Al guardar, el usuario elige **Guardar y volver** (vuelve a la lista, `/forms/{control}`) o **Guardar y crear otro** (limpia el formulario y deja el foco en el primer campo). La excepción es el perfil, que abre su pestaña Permisos (**Guardar y asignar permisos**).
- La grilla de cada formulario muestra primero los registros más recientes cuando el usuario no ha elegido una columna de orden.
- Un formulario que la API no habilita conserva el aviso «En migración».
- Los textos de error de campo del servidor son técnicos (en inglés): la pantalla solo usa los nombres de campo y muestra un mensaje propio.

## Servicios

| Método y ruta                                      | Descripción                                                                  |
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| `GET /api/forms/{control}/fields?mode=create`      | Campos del formulario de alta (etiqueta, tipo, obligatorio, longitud, regex, ayuda, valor por defecto, `hasLookup`, orden, `visibleIf`, `requiredIf`) |
| `GET /api/forms/{control}/fields/{campo}/options?q=` | Opciones `{ id, label, properties }` (hasta 200) del combo de un campo, por su procedimiento `lkp_`. Con `?id=` devuelve solo esa opción (lista vacía si no está en alcance); `id` no se combina con `q` y debe ser positivo |
| `POST /api/forms/{control}/rows`                   | Crea el registro. Devuelve `201` con `{ id }`                                |

| Código             | HTTP | Cuándo                                                                               |
| ------------------ | ---- | ------------------------------------------------------------------------------------ |
| `NOT_FOUND`        | 404  | El formulario no está habilitado, o el campo no tiene combo                           |
| `FORBIDDEN`        | 403  | Sin acceso al formulario o sin la acción `crear`                                      |
| `VALIDATION`       | 400  | Errores por campo: obligatorio (también una llave foránea obligatoria vacía), longitud, formato, rango, tipo, campo no permitido, opción fuera de alcance o inactiva, combinación repetida de una clave única |

### Herramientas MCP

| Herramienta                       | Tipo      | Descripción                                                                                     |
| --------------------------------- | --------- | ----------------------------------------------------------------------------------------------- |
| `security_get_form_fields`        | Lectura   | Campos del formulario de alta: qué enviar, qué es obligatorio y los límites                      |
| `security_list_form_field_options`| Lectura   | Opciones (id y texto) de un campo con combo, para elegir el id a enviar; con `id`, solo esa opción |
| `security_create_form_row`        | Escritura | Crea un registro. **No es idempotente**: llamarla dos veces crea dos registros. Un campo de asociación se envía como arreglo de ids |

Todas usan el mismo manejador y el mismo permiso que los servicios REST.

## Cambios frente a legacy

| Legacy                                                        | SAMM NEXT                                                                       |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Un `formsV/<tabla>.ascx` por tabla                            | Un formulario dinámico alimentado por `_columnas`                               |
| Obligatorios y longitudes escritos en cada pantalla (100 caracteres) | Metadatos en la base de datos (`requeridoNext`, `longitudMax`)             |
| Booleano con lista de opciones o casilla                      | Interruptor, `false` por defecto                                                |
| Campos que se ocultan con código de cada pantalla (`s_seleccionarSeccion`) | Condiciones JSON en `_columnas` (`visibleSiNext`, `requeridoSiNext`), evaluadas igual en la pantalla y en el servidor |
| `cat_atributo`: unidad obligatoria para el tipo Número, tres radios sin valor inicial | Unidad opcional para todos los tipos; interruptores con valor inicial |
| Filtros de los combos en código de cada pantalla (`esempresapropia = 1`) | Procedimientos `lkp_` con un contrato fijo, reutilizados para validar |
| `cat_sistema`: el padre se elegía en una lista plana, sin ruta ni protección contra ciclos | Combo de árbol con ruta, búsqueda sobre toda la ruta y `@p_excluirId` para la edición |
| `gen_familia`: el código se componía como `<código del padre>-<sufijo>`, aunque los datos existentes no lo siguen | El código es texto libre, igual que en `cat_sistema`; si el negocio lo pide, se compondrá en el servidor |
| `gen_zona`: el código se componía en la pantalla como `<código del padre>-<texto>` y `nivel` era el número de segmentos del código; sin unicidad ni límite del código completo | El servidor compone el código, calcula `nivel` como el del padre + 1 (raíz = 1), rechaza `-` en el segmento, más de 100 caracteres y un código activo repetido; la pantalla muestra el prefijo de solo lectura |
| `ort_motivoCancelacion`: seis casillas fijas (los seis tipos de siempre), guardado en dos pasos sin transacción, se podía guardar un motivo sin tipos | Casillas según los tipos activos de la empresa, un solo guardado atómico y al menos un tipo obligatorio |
| `seg_perfil`: nombre de hasta 100 caracteres, sin unicidad, cliente y proveedor a la vez solo se impedía en el navegador, la fila llevaba la empresa de trabajo aunque la tabla no es multiempresa | Nombre de hasta 300, único entre los perfiles activos sin distinguir mayúsculas, cliente y proveedor excluyentes también en el servidor, siempre `eid = '01'` |
| `ter_tercero`: la sucursal del cliente se creaba en un segundo paso sin transacción (un fallo dejaba el tercero sin sucursal y mostraba otro error), una sucursal para cualquier tipo, NIT único solo entre cuatro tipos y también contra inactivos, tipo «cliente» marcado por defecto | Gancho en la misma transacción (todo o nada), sucursal `NIT-1` solo para clientes, NIT único entre los terceros activos de cualquier tipo, los cinco tipos sin valor por defecto |
| `cat_catalogo_<tipo>`: maestro e hijo en dos inserts sin transacción (un fallo dejaba un maestro huérfano), el subtipo se filtraba por `?t=` en la pantalla, el código se validaba con SQL concatenado y solo avisaba | Una sola transacción (todo o nada), el subtipo se limita al tipo del formulario en el servidor (400 si es de otro tipo), código de inventario único entre los activos de cualquier tipo con el nombre del elemento existente |
| Etiquetas y ayudas en archivos `.resx`                        | `_columnas.etiqueta` y `_columnas.ayuda`                                        |
| Tablas `*_aux`                                                | NEXT no las llena; se eliminarán en el release final de corte                   |

## Fuera de alcance

- Duplicar registros. Editar y desactivar solo están en el motor y en `cat_marca` y `gen_familia`; las reglas de cada familia (re-prefijar zonas, terceros, perfiles, usuarios, equipos, elementos de catálogo, documentos) y la historia de cambios por campo con el motivo de desactivación son entregas propias.
- Pantalla de administración de expresiones regulares (hoy se mantienen con DML).
- Pestañas con grillas hijas, importación y flujos de stock.
