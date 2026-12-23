---
sidebar_position: 2
release_version: "0.6.0"
release_module: "SAMM NEXT - Plataforma"
---

# Motor de formularios (pestañas, barra de herramientas y resumen del registro)

Este documento describe el motor de formularios de SAMM NEXT: la pantalla de detalle genérica `/forms/<control>/<id>` que reemplaza el patrón de las páginas `s_crearViews` de legacy (pestañas de `tabs.ascx` y botones de `barraHerramientas.ascx`). A partir de la definición del formulario que entrega la API, muestra solo las pestañas y los botones que el perfil tiene concedidos; la pestaña de edición muestra por ahora un resumen de solo lectura del registro.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- [SO-2343: Motor de formularios de SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2343)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.6.0**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                   |
| ------------- | -------------- | ------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.6.0       | `GET /api/forms/{control}/definition`, `GET /api/forms/{control}/rows/{id}` y las herramientas MCP           |
| SAMM NEXT WEB | >= 0.6.0       | Rutas `/forms/[control]/[id]` y `/forms/[control]/new`, `FormTabs`, `FormToolbar` y `RecordSummary`           |
| BASE DE DATOS | Sin cambios    | Usa las tablas `gui_funcionalidad`, `gui_grilla`, `_columnas` y `_tablas` existentes                          |

## Requisitos Previos

- Haber iniciado sesión en SAMM NEXT (ver [Inicio de sesión](../security/login.md)).
- Que el formulario esté en `gui_grilla` para abrir su detalle desde la grilla (ver [Grilla de formularios](./data-table.md)).
- Que el perfil tenga acceso al formulario (ver [Navegación y permisos](../security/navigation.md) y [Acciones](../security/actions.md)).

## Cómo funciona

1. Al hacer clic en una fila de la grilla, la pantalla abre `/forms/<control>/<id>`.
2. La pantalla pide la **definición** del formulario (`/definition`): el segmento del formulario (acciones estándar y botones) y un segmento por cada pestaña concedida, con sus propias acciones.
3. Las pestañas y los botones que el perfil no tiene concedidos **no se muestran**. El perfil 1 (superadministrador) ve todo.
4. Cada pestaña muestra su contenido migrado; si aún no existe, muestra «En migración».
5. La pestaña de edición (la cuyo control es el del formulario) muestra el **resumen del registro** con las mismas columnas, etiquetas y formatos de la grilla.

### Resumen del registro

- Es de solo lectura: cada columna visible de la grilla se muestra como pareja etiqueta y valor. Los valores vacíos se muestran con un guion `—`.
- Las llaves foráneas se muestran con su texto, nunca con el número, y las columnas secretas (`clave`, `password*`, `token*`) nunca llegan porque tienen `gridNext = 0`.
- La edición, creación, duplicado y desactivación del registro llegarán con el plan `platform/edit-form`.
- En la ruta `/forms/<control>/new` no hay registro, por lo que la pestaña de edición muestra «En migración».

## Servicios de consulta

| Método y ruta                          | Descripción                                                                                   |
| -------------------------------------- | --------------------------------------------------------------------------------------------- |
| `GET /api/forms/{control}/definition`  | Segmento del formulario y pestañas concedidas, cada una con sus acciones                      |
| `GET /api/forms/{control}/rows/{id}`   | Un registro por su `id`, con las mismas columnas que una fila de `/rows` y la llave técnica `id` |

`/rows/{id}` aplica las mismas reglas que `/rows`: solo formularios de `gui_grilla`, acceso al formulario por perfil, filtro por empresa (`eid`) cuando `_tablas.esMultiempresa = 1`, solo registros activos y sin columnas secretas.

| Respuesta | Cuándo                                                                                     |
| --------- | ------------------------------------------------------------------------------------------ |
| `401`     | Sin sesión                                                                                 |
| `403`     | El perfil no tiene acceso al formulario (`FORBIDDEN`)                                      |
| `404`     | El formulario no está en `gui_grilla`, o el registro no existe, está inactivo o es de otra empresa (`NOT_FOUND`) |

## Herramientas MCP

| Herramienta                    | Descripción                                                              |
| ------------------------------ | ------------------------------------------------------------------------ |
| `security_get_form_definition` | Definición del formulario: pestañas, acciones y botones concedidos       |
| `security_get_form_row`        | Un registro de un formulario por `control` e `id`                        |

Son de solo lectura e idempotentes, con las mismas reglas de seguridad que la API (ver [Tokens de acceso y MCP](../security/access-tokens-mcp.md)).

## Cómo agregar el contenido de una pestaña

El contenido migrado de cada pestaña se registra en `features/forms/tabs/registry.tsx`, con la clave `"<formulario>/<pestaña>"` (específica de un formulario) o `"<pestaña>"` (cualquier formulario que use ese control). La clave específica tiene prioridad y no se distinguen mayúsculas. Lo que no está registrado muestra «En migración»; las pestañas de edición muestran el resumen del registro, y las de enlace con ruta migrada, un botón «Abrir».

## Lo que no incluye todavía

- Crear, editar, duplicar o desactivar registros (plan `platform/edit-form`).
- Pestañas con grillas hijas, pestañas de enlace a documentos y ocultamiento de pestañas por registro.
- Impresiones, exportación e importación: la barra de herramientas muestra «En migración».
