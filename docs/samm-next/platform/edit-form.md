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

## Requisitos Previos

- Aplicar el release `0.7.0` de `IDAE.SAMM.DBObjects` (después del `0.6.0`). Los scripts son idempotentes: una segunda ejecución no cambia nada.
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

`etiqueta` (ya existente) y `ayuda` se siembran desde `res_metadata.resx` y `res_campoAyuda.resx` de legacy, solo en español, y **viven en la base de datos**, no en `lib/messages.ts`. Los scripts solo llenan valores nulos: lo que se edite a mano después se conserva. Las columnas de sistema (`id`, `uid`, `eid`, auditoría y `active`) nunca son campos del formulario.

### Procedimientos de búsqueda `lkp_`

Un campo con `lookupSp` es un combo. El procedimiento debe existir en `sys.procedures`, empezar por `lkp_` y cumplir este contrato:

- Entradas: `@p_eid` (empresa de trabajo), `@p_q` (texto), `@p_limit` y `@p_id`.
- Resultado: `id` y `label`.
- Con `@p_id` informado devuelve solo esa fila **si está dentro del alcance**. La API usa esa llamada para volver a validar cada llave foránea que llega al guardar.

Cambiar el filtro de un combo es editar el procedimiento. Procedimientos entregados: `lkp_ter_sucursal_propia` (sucursales de los terceros de la empresa propia, `esEmpresaPropia = 1`, para `gen_bodega.id_sucursal`) y `lkp_ter_tercero` (terceros activos de la empresa, para `cat_marca.id_tercero_fabricante`).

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
| Formulario sin fila de acción `crear` | Ninguno                       | Nadie (403)                             | Solo los cuatro formularios habilitados                                |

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
| `GET /api/forms/{control}/fields/{campo}/options?q=` | Opciones `{ id, label }` (hasta 50) del combo de un campo, por su procedimiento `lkp_` |
| `POST /api/forms/{control}/rows`                   | Crea el registro. Devuelve `201` con `{ id }`                                |

| Código             | HTTP | Cuándo                                                                               |
| ------------------ | ---- | ------------------------------------------------------------------------------------ |
| `NOT_FOUND`        | 404  | El formulario no está habilitado, o el campo no tiene combo                           |
| `FORBIDDEN`        | 403  | Sin acceso al formulario o sin la acción `crear`                                      |
| `VALIDATION`       | 400  | Errores por campo: obligatorio, longitud, formato, rango, tipo, campo no permitido, opción fuera de alcance |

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
