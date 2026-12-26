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

## Requisitos Previos

- Aplicar el release `0.7.0` de `IDAE.SAMM.DBObjects` (después del `0.6.0`), para la oleada 1 el `0.8.0`, para la oleada 2a el `0.9.0` y para la oleada 2b el `0.10.0`. Los scripts son idempotentes: una segunda ejecución no cambia nada.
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
| `gen_tipoServicio`          | Tiene garantía, Días de garantía                                           |
| `gen_unidad`                | -                                                                          |
| `ort_departamentoSolicitud` | Recibe solicitudes                                                         |
| `seg_grupo`                 | Activo                                                                     |
| `ter_cargoContacto`         | -                                                                          |
| `ter_estadoTercero`         | Activo                                                                     |
| `ter_naturalezaTercero`     | El código también es obligatorio                                           |
| `ter_sector`                | -                                                                          |

Para crear en alguno de ellos el perfil necesita la acción `crear` del formulario (este release no concede permisos). Quedaron fuera de la oleada, entre otros: `cat_dimension`, `dis_estadoEvento` y `dis_motivoEvento` (su formulario está inactivo en `gui_funcionalidad`), `ort_motivoCancelacion` (guarda además los tipos de programación asociados), `gen_diaFestivo` (se crea desde un calendario propio), `equ_certificado` (pertenece a la aplicación móvil) y todo catálogo con llaves foráneas (siguientes oleadas).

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

### Tipos de campo

`text`, `multiline` (texto largo; conserva saltos de línea; área de texto), `email` (una dirección con formato válido; entrada de correo), `integer`, `decimal`, `money`, `bool`, `date`, `datetime` y `fk`. Un texto es `multiline` o `email` cuando `_columnas.tipoVisual` lo dice. La primera oleada no usa todavía `multiline` ni `email`: quedan listos para las siguientes.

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

`etiqueta` (ya existente) y `ayuda` se siembran desde `res_metadata.resx` y `res_campoAyuda.resx` de legacy, solo en español, y **viven en la base de datos**, no en `lib/messages.ts`. Los scripts solo llenan valores nulos: lo que se edite a mano después se conserva. Las columnas de sistema (`id`, `uid`, `eid`, auditoría y `active`) nunca son campos del formulario.

### Procedimientos de búsqueda `lkp_`

Un campo con `lookupSp` es un combo. El procedimiento debe existir en `sys.procedures`, empezar por `lkp_` y cumplir este contrato:

- Entradas: `@p_eid` (empresa de trabajo), `@p_q` (texto), `@p_limit` y `@p_id`.
- Resultado: `id` y `label`.
- Con `@p_id` informado devuelve solo esa fila **si está dentro del alcance**. La API usa esa llamada para volver a validar cada llave foránea que llega al guardar.

Cambiar el filtro de un combo es editar el procedimiento. Un `lkp_` por tabla destino, reutilizado por todos los formularios que la referencian; la etiqueta es el nombre (o «tipo / subtipo», «abreviatura - moneda», «código - nombre» donde el nombre solo no basta) y `@p_q` busca en todas las columnas de la etiqueta. Procedimientos de la oleada 2a: `lkp_gen_moneda`, `lkp_cat_usoSeccionAtributo`, `lkp_cat_tipoCatalogo`, `lkp_doc_subtipoDocumento`, `lkp_doc_evaluacion`, `lkp_doc_condicion`, `lkp_doc_tipoDocumento`, `lkp_doc_estrategiaPrioridad`, `lkp_doc_tipoPendiente` y `lkp_cat_atributo`. Oleada 2b: `lkp_doc_estadoTipoDocumento`, `lkp_ter_cargoContacto`, `lkp_seg_usuario` (solo `habilitado = 1`, etiqueta = nombre sin login; un usuario sin nombre sale como «(sin nombre) #id») y `lkp_cat_catalogo_equipo` (subtipo 1:1 de `cat_catalogo`: el `INNER JOIN` es el filtro). Procedimientos anteriores: `lkp_ter_sucursal_propia` (sucursales de los terceros de la empresa propia, `esEmpresaPropia = 1`, para `gen_bodega.id_sucursal`) y `lkp_ter_tercero` (terceros activos de la empresa, para `cat_marca.id_tercero_fabricante`).

### Alta de un registro

1. La pantalla `/forms/{control}/new` pide `GET /api/forms/{control}/fields?mode=create` y dibuja los campos: texto, número entero o decimal, moneda, fecha, **interruptor** para booleanos y **combo con búsqueda** para llaves foráneas. Las etiquetas y ayudas son las de la base de datos; un asterisco marca lo obligatorio.
2. Zod se construye dinámicamente con esa definición (obligatorio, longitud, expresión regular, rango y tipo), de modo que los errores salen junto al campo antes de enviar.
3. `POST /api/forms/{control}/rows` con `{ "values": { campo: valor } }` valida de nuevo en el servidor, con un mapa de errores por campo, y ejecuta `ins_<tabla>`.

El servidor decide `eid` (empresa de trabajo), `uid` (la licencia; el procedimiento lo completa como `<licencia>_<id>`), los usuarios de auditoría y `active`. Un valor enviado para una columna de sistema o para un campo que no está en el formulario se rechaza como error de ese campo. Los parámetros del procedimiento se derivan de `sys.parameters`; un parámetro que no es campo del formulario se envía como `NULL`.

Valores vacíos: el booleano vacío es `false`, la moneda vacía es `0`, y una llave foránea opcional vacía usa la fila `0` («sin selección») que la base de datos ya usa como valor por defecto.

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
- Al guardar, el usuario elige **Guardar y ver detalle** (va a `/forms/{control}/{id}`) o **Guardar y crear otro** (limpia el formulario y deja el foco en el primer campo).
- Un formulario que la API no habilita conserva el aviso «En migración».
- Los textos de error de campo del servidor son técnicos (en inglés): la pantalla solo usa los nombres de campo y muestra un mensaje propio.

## Servicios

| Método y ruta                                      | Descripción                                                                  |
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| `GET /api/forms/{control}/fields?mode=create`      | Campos del formulario de alta (etiqueta, tipo, obligatorio, longitud, regex, ayuda, valor por defecto, `hasLookup`, orden) |
| `GET /api/forms/{control}/fields/{campo}/options?q=` | Opciones `{ id, label }` (hasta 200) del combo de un campo, por su procedimiento `lkp_` |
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
| `security_list_form_field_options`| Lectura   | Opciones (id y texto) de un campo con combo, para elegir el id a enviar                          |
| `security_create_form_row`        | Escritura | Crea un registro. **No es idempotente**: llamarla dos veces crea dos registros                   |

Todas usan el mismo manejador y el mismo permiso que los servicios REST.

## Cambios frente a legacy

| Legacy                                                        | SAMM NEXT                                                                       |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Un `formsV/<tabla>.ascx` por tabla                            | Un formulario dinámico alimentado por `_columnas`                               |
| Obligatorios y longitudes escritos en cada pantalla (100 caracteres) | Metadatos en la base de datos (`requeridoNext`, `longitudMax`)             |
| Booleano con lista de opciones o casilla                      | Interruptor, `false` por defecto                                                |
| Filtros de los combos en código de cada pantalla (`esempresapropia = 1`) | Procedimientos `lkp_` con un contrato fijo, reutilizados para validar |
| Etiquetas y ayudas en archivos `.resx`                        | `_columnas.etiqueta` y `_columnas.ayuda`                                        |
| Tablas `*_aux`                                                | NEXT no las llena; se eliminarán en el release final de corte                   |

## Fuera de alcance

- Editar, duplicar y desactivar registros; regla de edición de registros predeterminados.
- Pantalla de administración de expresiones regulares (hoy se mantienen con DML).
- Pestañas con grillas hijas, importación y flujos de stock.
