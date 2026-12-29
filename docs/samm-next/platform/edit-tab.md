---
sidebar_position: 6
release_version: "0.28.0"
release_module: "SAMM NEXT - Plataforma"
---

# Pestaña «Info Basica» y niveles de permiso de un formulario

Cada formulario de mantenimiento (CRUD) de SAMM NEXT tiene una pestaña de edición llamada **Info Basica**. En ella se ve el detalle de un registro, se crea uno nuevo y se edita. Esta regla es de toda la plataforma y define tres niveles de permiso: formulario, pestaña y acción.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.28.0**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                  |
| ------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.28.0      | Leer el detalle de un registro y crear registros exigen el permiso de la pestaña de edición del formulario                   |
| SAMM NEXT WEB | Sin cambios    | La definición del formulario ya entrega solo las pestañas concedidas                                                         |
| BASE DE DATOS | >= 0.28.0      | `DML/089` siembra la pestaña y sus permisos; `DML/090` unifica el nombre a «Info Basica»                                     |

## Requisitos Previos

- Haber iniciado sesión en SAMM NEXT (ver [Inicio de sesión](../security/login.md)).
- Que el formulario esté en el menú y tenga grilla (ver [Grilla de formularios](./data-table.md)).
- Conocer el [Motor de formularios](./form-engine.md) y las [Acciones](../security/actions.md).

## Niveles de permiso

| Nivel | Qué permite | Dónde se concede |
| ----- | ----------- | ---------------- |
| 1. Formulario | Ver la grilla de registros | El formulario del menú |
| 2. Pestaña «Info Basica» | Ver el **detalle** de un registro (solo lectura) | La pestaña de edición del formulario |
| 3. Acciones (`crear`, `editar`, …) | Cambiar datos | Las acciones del formulario |

- Con la pestaña y sin la acción, el perfil ve el detalle pero no puede crear ni editar.
- **Crear** exige la acción `crear` **y** el permiso de la pestaña. No se puede crear lo que no se puede ver.
- `eliminar` y las acciones genéricas de la grilla (buscar, exportar, imprimir) dependen solo del formulario.
- El perfil 1 (superadministrador) siempre tiene acceso.
- El permiso se valida en la API: sin la pestaña, abrir el detalle o crear responde «sin acceso» (403), no solo se oculta en pantalla.

## Cómo se identifica la pestaña de edición

Es la pestaña (tipo 1 en `gui_funcionalidad`) hija del formulario cuyo control coincide con el del formulario. La pantalla `/forms/<control>/new` no abre si el formulario no la tiene.

## Configuración

1. Aplicar la versión 0.28.0 de la base de datos (`DML/089` y `DML/090`). Son idempotentes: ejecutarlos de nuevo no cambia nada.
2. `DML/089` crea la pestaña «Info Basica» en todo formulario activo cuyo control sea una tabla con sus procedimientos `ins_` y `upd_` y que aún no la tenga. Una por control, aunque varias filas del menú compartan control.
3. Los permisos se copian así: cada perfil y empresa que ya tenía el formulario recibe la pestaña; el perfil 1 la recibe de forma explícita; y todo perfil con una acción `crear` o `editar` activa recibe la pestaña del formulario. Nadie pierde lo que podía hacer y nadie gana `crear` ni `editar`.
4. `DML/090` renombra a «Info Basica» las pestañas de edición que legacy llamaba «Formulario», «Informacion basica» o «Info Básica». Las que tienen nombre propio (por ejemplo «Items») conservan su nombre.

## Casos especiales

- **Formularios con otras pestañas:** «Info Basica» queda de primera (`orden` 0) y las demás se conservan.
- **Páginas que no son CRUD** (comentarios, masivos, auditoría, hoja de vida): no tienen pestaña de edición.
- **Revocar la pestaña a un perfil** desde la pantalla de permisos le quita el detalle y la creación aunque conserve las acciones.

## Resultado esperado

- Un perfil con formulario, pestaña y acción `crear` ve el detalle y crea registros.
- Un perfil sin la pestaña ve la grilla, pero el detalle y la creación responden «sin acceso».
- Un perfil con la pestaña y sin acciones ve el detalle en solo lectura.

## Resolución de problemas

| Síntoma | Causa probable | Qué hacer |
| ------- | -------------- | --------- |
| El perfil ve la grilla pero el detalle responde «sin acceso» | No tiene el permiso de la pestaña «Info Basica» | Conceder la pestaña al perfil en la pantalla de permisos |
| El perfil tiene `crear` pero no puede crear | Le falta el permiso de la pestaña | Conceder la pestaña al perfil |
| `/forms/<control>/new` no abre | El formulario no tiene pestaña de edición | Aplicar `DML/089` o crear la pestaña si el formulario es nuevo |
| La pestaña no se llama «Info Basica» | Tiene nombre propio, o el DML 090 no se aplicó | Aplicar `DML/090`; los nombres propios no se tocan |
