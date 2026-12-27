---
sidebar_position: 10
release_version: "0.16.0"
release_module: "SAMM NEXT - Seguridad"
---

# Usuarios (crear un usuario)

Este documento describe cómo SAMM NEXT **crea un usuario** (`seg_usuario`) en SEGURIDAD › Usuarios. A diferencia de los catálogos, un usuario **no usa el motor genérico de alta**: tiene un servicio propio, porque además de la fila del usuario escribe su fila de empresa y su invitación, y aplica reglas de perfil. **Nadie escribe, ve ni recibe una contraseña**: el usuario recibe un correo con un enlace de un solo uso para elegir la suya. Editar, duplicar, desactivar, importar, exportar, la pestaña «Cambiar Clave» (restablecimiento por un administrador) y las pestañas de competencias y bodegas son entregas posteriores.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- TODO: agregar el ticket de la funcionalidad "Crear usuario" (`SO-____`) cuando exista en Jira.
- [Formulario de alta genérico](../platform/edit-form.md): los campos, etiquetas y combos de este formulario salen de la misma metadata (`_columnas`).
- [Contexto de empresa](../platform/company-context.md) y [Acceso (login)](./login.md): empresa de trabajo, fila usuario-empresa y flujo «¿Olvidaste tu contraseña?».

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.16.0**
:::

| Aplicación    | Versión Mínima                          | Descripción                                                                                                                |
| ------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.16.0                               | `POST /api/security/users` (usuario + fila de empresa + invitación), herramienta MCP `security_create_user`                |
| SAMM NEXT WEB | >= 0.16.0                               | `/forms/seg_usuario/new` con el mismo formulario dinámico, enviando al servicio propio y avisando del correo de invitación |
| BASE DE DATOS | Release 0.16.0 de `IDAE.SAMM.DBObjects` | `@p_clave varchar(256)` en `ins_/upd_seg_usuario`, índice único del login, `lkp_seg_perfil`, `lkp_seg_cargo`, `lkp_seg_grupo` y la semilla (DML 050 y 051) |

## Requisitos Previos

- Aplicar el release `0.16.0` (después del `0.15.0`). Los scripts son idempotentes. **El script del índice único se detiene con un error, sin tocar datos, si ya hay logins repetidos** (sin distinguir mayúsculas): corregirlos y volver a ejecutar.
- El perfil necesita la acción `crear` del formulario `seg_usuario` (fila 812). Hoy la tiene el perfil 2 (Administrador); el perfil 1 pasa siempre. **El release no concede permisos.**
- La API necesita `Web__PublicUrl` (URL pública de la web) para armar el enlace de la invitación y la **configuración de correo de la empresa de trabajo** (Configuración › Correo). Sin alguna de las dos el usuario se crea igual, pero sin invitación (ver «Respuestas»).
- **Trigger `trg_seg_usuario_sync`:** si la base tiene este trigger (copia cada usuario nuevo a la base de reportes `rep_sw_test`) y esa base **no existe** en el servidor, **ninguna inserción en `seg_usuario` funciona** (error 208 y transacción cancelada), tampoco la de esta funcionalidad. El trigger no forma parte de este alcance: ni se usa ni se toca; la sincronización de usuarios con ReportService queda como punto abierto en el ROADMAP.

## Cómo crear un usuario

1. Abrir SEGURIDAD › Usuarios y pulsar **Nuevo** (o ir a `/forms/seg_usuario/new`).
2. Completar el formulario:

| Campo              | Obligatorio | Regla                                                                                                                           |
| ------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Login usuario      | Sí          | Hasta 300 caracteres. **Único en toda la instalación**, sin distinguir mayúsculas, aunque el otro usuario esté inactivo          |
| Usuario código     | No          | Hasta 100 caracteres                                                                                                            |
| Perfil             | Sí          | Combo de perfiles activos. No se ofrecen los de cliente ni proveedor; el perfil 1 solo lo asigna un usuario con perfil 1       |
| Cargo              | Sí          | Cargos activos de la empresa de trabajo                                                                                         |
| Jefe               | No          | Usuarios habilitados de la empresa de trabajo                                                                                   |
| Grupo              | No          | Grupos activos de la empresa de trabajo                                                                                         |
| Zona               | Sí          | Zonas activas de la empresa de trabajo                                                                                          |
| Nombre, Cédula, Profesión, Dirección, Teléfono | No | Largos de la columna (100/100/100/300/100)                                                                  |
| Email              | Sí          | Hasta 100 caracteres y con formato de correo. **No** se exige único. Ahí llega la invitación                                     |
| Costo hora, Comisión (%) | No    | Vacíos se guardan en 0                                                                                                          |
| Habilitado         | Interruptor | Empieza encendido. Indica si el usuario trabaja actualmente en la empresa. Apagado exige apagar también «Acceso activo» (si no, `400`)  |
| Acceso activo      | Interruptor | Empieza encendido. Indica si el usuario puede iniciar sesión. Apagado: no se envía invitación                                    |
| Aplica recargo     | Sí          | Respuesta explícita Sí/No, sin valor inicial                                                                                     |
| Sexo               | Sí          | Respuesta explícita Masculino/Femenino, sin valor inicial                                                                        |

3. Pulsar **Guardar y ver detalle** (o **Guardar y crear otro**). El mensaje dice si el correo de invitación salió.

«Habilitado» (trabaja en la empresa) y «Acceso activo» (puede iniciar sesión) son campos distintos, pero **un usuario no habilitado no puede tener acceso activo**: esa combinación responde `400` con el error en «Acceso activo». Sin habilitar y sin acceso el usuario se crea sin invitación. El servidor fija por su cuenta `cambiarClave` en encendido, deja la clave vacía y la empresa del usuario es la **empresa de trabajo** de quien lo crea. Enviar `clave`, `cambiarClave`, `eid` u otro campo que no es del formulario responde `400`.

## Qué se escribe (una sola transacción)

1. El usuario con `ins_seg_usuario` (clave vacía, `cambiarClave = 1`, `habilitado` y `accesoActivo` según el formulario, contadores en cero).
2. Su fila en `seg_usuario_empresa`: empresa de trabajo + el perfil elegido (no se asignan otras empresas en este paso).
3. Si hay invitación, el token de un solo uso (`seg_tokenRecuperacion`; solo se guarda su hash SHA-256).

Después de confirmar la transacción se envía el correo. Un usuario con la clave vacía **nunca** puede iniciar sesión (ni con clave vacía ni con otra): el login responde que el usuario no tiene clave asignada.

## La invitación

Se reutiliza el flujo de «¿Olvidaste tu contraseña?»: el correo lleva un enlace a `/reset-password?token=…` donde la persona elige su contraseña (con las reglas de clave de la empresa). El enlace se usa **una vez** y **vence a las 72 horas** (el de «olvidé mi contraseña» vence a los 15 minutos). Al elegir la clave se limpia `cambiarClave`.

| Estado `invitation` | Significa                                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `sent`              | El usuario se creó y el correo se entregó al servidor de correo                                                                                  |
| `notSent`           | El usuario se creó pero no salió el correo (sin `Web__PublicUrl`, sin configuración de correo de la empresa, o el servidor de correo lo rechazó). La persona puede usar «¿Olvidaste tu contraseña?» con su usuario y correo |
| `notRequested`      | Acceso activo o Habilitado apagado: no se envía invitación                                                                                                    |

La respuesta y los registros **nunca** incluyen la contraseña, el hash, el token ni el enlace. El correo se envía con la configuración de correo de la **empresa de trabajo**.

## Permisos y respuestas

| Acción                  | Permiso                      | Quién                                                | Respuestas                                                                                                                      |
| ----------------------- | ---------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Crear un usuario        | `seg_usuario` + `crear` (812) | Cualquier perfil con `crear` (hoy el 2; el 1 pasa)   | `201` con `{ id, invitation, login, email, profileId, companyCode }`; `403` sin acceso o sin `crear`; `404` formulario no habilitado o empresa de trabajo inactiva; `400` con un error por campo (obligatorio, largo, correo, opción no permitida, login repetido) |
| Asignar el perfil 1     | el mismo `crear`             | Solo quien tiene el perfil 1                          | `403` para cualquier otro perfil                                                                                                |
| Perfiles de cliente y proveedor | el mismo `crear`     | Nadie: no se ofrecen                                   | `400` en `id_perfil`                                                                                                            |
| Crear en otra empresa   | el mismo `crear`             | Solo la empresa de trabajo                            | La fila usuario-empresa es la de la empresa de trabajo; no hay forma de elegir otra                                              |
| Límite de usuarios de la licencia | —                  | No se revisa al crear                                  | Se sigue exigiendo al iniciar sesión (`maximoUsuarios`)                                                                         |

El motor genérico **no** crea usuarios: `POST /api/forms/seg_usuario/rows` y `security_create_form_row` responden `404`. No se compara lo que el perfil elegido puede hacer con lo que puede hacer quien crea (no hay restricción por «más permisos»).

## Herramientas MCP

`security_get_form_fields` (control `seg_usuario`) describe los campos y `security_list_form_field_options` lista los combos. **`security_create_user`** crea el usuario con el mismo servicio y permiso: por defecto `dryRun = true` (solo muestra qué se crearía y no escribe ni envía correo); para escribir hay que enviar `dryRun = false` **y** `confirm = true`. No es idempotente y nunca devuelve secretos.

## Cambios frente a legacy

| Legacy                                                                                     | SAMM NEXT                                                                                 |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| El usuario nacía sin clave; el administrador generaba una desde «Cambiar Clave» y se enviaba **en texto plano** por correo | El usuario recibe un enlace de un solo uso y elige su clave; nadie la ve ni se envía        |
| Login único solo por empresa y solo al crear (consulta con SQL concatenado)                | Único en toda la instalación, sin distinguir mayúsculas, con índice único en la base       |
| Login de hasta 100 caracteres en pantalla (la columna admite 300)                          | Hasta 300                                                                                   |
| Perfiles 1, 3 y 7 con ids fijos en el código                                               | Se usan las marcas `paraCliente` / `paraProveedor` y la regla «solo el perfil 1 asigna el perfil 1» |
| Filtro de cargos técnicos que no son hoja; actualización de la llave del superadministrador | No se llevan                                                                               |
| `ins_seg_usuario` con clave de 48 caracteres                                               | 256 (los hashes de NEXT miden 84)                                                          |

## Fuera de alcance

Editar, duplicar, desactivar, importar, exportar, imprimir; la pestaña «Cambiar Clave» (un administrador restablece la clave de otro usuario) y las de competencias y bodegas; asignar más empresas al crear (ya existe la acción `empresas`); el trigger `trg_seg_usuario_sync` y la copia de usuarios a la base de reportes (punto abierto en el ROADMAP).
