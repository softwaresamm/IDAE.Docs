---
sidebar_position: 3
release_version: "0.6.0"
release_module: "SAMM NEXT - Plataforma"
---

# Contexto de empresa (empresa de trabajo, asignación de usuarios y regla de hoja)

Este documento describe cómo SAMM NEXT maneja la **empresa de trabajo** de cada sesión: qué empresas puede usar un usuario y con qué perfil, cómo se elige al ingresar, cómo se cambia después y y que cada empresa, sea padre u hoja, crea sus propios registros (la regla de hoja se eliminó). Reemplaza el esquema de legacy en el que el usuario tenía una empresa y podía bajar a sus descendientes por el prefijo del código.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- [SO-2345: Contexto de empresa](https://softwaresamm.atlassian.net/browse/SO-2345)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.6.0**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                                                                 |
| ------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.6.0       | Ingreso sin código de empresa, `COMPANY_SELECTION_REQUIRED`, `POST /api/auth/company`, asignación de empresas |
| SAMM NEXT WEB | >= 0.6.0       | Paso de elección de empresa en el login, selector en el encabezado y pestaña «Empresas» del formulario de usuario                            |
| BASE DE DATOS | >= 0.6.0       | Tabla `seg_usuario_empresa`, columna `seg_sesion.id_empresa`, acción `seg_usuario/empresas` y pestaña `inc_empresas`                         |

## Requisitos Previos

- Aplicar el release `0.6.0` de `IDAE.SAMM.DBObjects`: crea la tabla de asignaciones y **siembra una asignación por usuario** a partir de `seg_usuario.eid` y `seg_usuario.id_perfil`, de modo que nadie cambia de empresa ni de perfil al migrar.
- La jerarquía de empresas sale de `gen_empresa.id_empresa` (id de la empresa padre; `0` = raíz). Las empresas inactivas se ignoran.

## Cómo funciona

### Qué es una asignación

Una asignación (`seg_usuario_empresa`) dice que un usuario puede trabajar en una empresa y **con qué perfil**. Un administrador de grupo puede tener varias empresas y un perfil distinto en cada una. `seg_usuario.eid` sigue siendo la **empresa predeterminada** del usuario y siempre queda asignada.

Un usuario sin asignaciones activas ingresa con la empresa y el perfil de su registro en `seg_usuario`, para no quedar bloqueado por falta de datos.

### Ingreso

1. El usuario escribe usuario y contraseña; **ya no se escribe la empresa**.
2. Si tiene **una** empresa asignada, entra directo a ella.
3. Si tiene **varias**, el login responde `COMPANY_SELECTION_REQUIRED` con las empresas asignadas y la pantalla muestra el paso «Elige la empresa», con la predeterminada marcada. Este paso va después del segundo factor y del cambio de contraseña obligatorio, y abre la sesión.
4. La sesión (`seg_sesion`) guarda la empresa de trabajo en `eid` y `id_empresa`.

### Cambio de empresa

El encabezado muestra el selector **solo si el usuario tiene más de una empresa asignada**. Cambiar solo es posible entre las asignadas, nunca libremente:

- La API abre una **sesión nueva** en la empresa elegida y cierra la anterior (`sesion_codigo = CompanySwitch`); el token de acceso y el de renovación anteriores dejan de funcionar de inmediato.
- Los permisos pasan a ser los del **perfil que el usuario tiene en esa empresa**.
- La pantalla vacía la caché de datos (TanStack Query), actualiza la sesión de Auth.js y refresca la página.
- Una empresa no asignada responde `403 COMPANY_NOT_ASSIGNED`. Un token personal de acceso (MCP) no puede cambiar de empresa: trabaja siempre en la empresa predeterminada.

La renovación del token mantiene la empresa de trabajo y toma el perfil **vigente** de esa empresa; si la empresa se desasigna o se desactiva, la sesión termina.

### Qué cambia en el token

| Claim       | Significado                                                                |
| ----------- | -------------------------------------------------------------------------- |
| `eid`       | Código de la empresa de trabajo (todas las consultas filtran por él)       |
| `homeEid`   | Empresa predeterminada del usuario                                         |
| `companyId` | `gen_empresa.id` de la empresa de trabajo                                  |
| `profileId` | Perfil del usuario **en la empresa de trabajo**                            |
| `leaf`      | `1` si la empresa no tiene sucursales activas, `0` si es padre (informativo: no bloquea nada) |

Las grillas y los registros siguen mostrando **solo la empresa de trabajo** (`eid =`); ver las sucursales desde la empresa padre queda para más adelante.

### Regla de hoja (eliminada el 2026-12-23)

En legacy los datos nuevos solo se creaban en una empresa **hoja** porque las lecturas eran jerárquicas (`LIKE eid%`): la empresa padre veía los datos de sus hijas. SAMM NEXT lee **solo la empresa de trabajo**, así que la regla perdió su razón de ser: una empresa padre también puede **crear, duplicar e importar** sus propios registros, y la definición del formulario ya no incluye `segment.companyRule` ni existe el error `NOT_LEAF_COMPANY`. El claim `leaf` se conserva solo como dato informativo.

Si algún cliente tiene una empresa padre solo de consolidación, se evaluará un indicador opcional por empresa («permite registros»).

## Asignar empresas a un usuario

En el formulario de **Usuario** la pestaña **Empresas** muestra el árbol de empresas con una casilla y un perfil por empresa. La empresa predeterminada no se puede quitar. Guardar envía el conjunto completo; las empresas que quedan fuera se **desactivan** (nunca se borran) y las sesiones abiertas en ellas se cierran. Volver a asignar una empresa reactiva su fila.

Reglas:

- Requiere la acción protegida `seg_usuario` / `empresas` (concedida al perfil 2 por el release; el perfil 1 pasa todo).
- Al menos una empresa, sin repetidas, con perfiles y empresas activos, e incluyendo la predeterminada.
- Solo un superadministrador puede asignar, cambiar o quitar el perfil 1, y cualquier usuario con el permiso puede editar también sus propias empresas, salvo quitar la empresa en la que está trabajando en ese momento (error de validación, también en la vista previa; la pantalla bloquea esa casilla): primero debe cambiar de empresa.
- El perfil de la empresa predeterminada se refleja también en `seg_usuario.id_perfil`.
- Un cambio de perfil llega al usuario con su próximo token (hasta 15 minutos).

## Servicios

| Método y ruta                              | Descripción                                                                                            |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `POST /api/auth/login`                     | `{ username, password }`. Puede responder `COMPANY_SELECTION_REQUIRED` (401) con `challengeToken` y `companies` |
| `POST /api/auth/select-company`            | Anónimo. `{ challengeToken, companyId }`: abre la sesión en la empresa elegida                         |
| `GET /api/auth/companies`                  | Empresas asignadas al usuario autenticado y la empresa de trabajo actual                               |
| `POST /api/auth/company`                   | `{ companyId }`: cambia la empresa de trabajo y entrega tokens nuevos                                  |
| `GET /api/security/users/{id}/companies`   | Asignaciones del usuario y las empresas y perfiles asignables (permiso `seg_usuario/empresas`)         |
| `PUT /api/security/users/{id}/companies`   | `{ assignments: [{ companyId, profileId }] }`: reemplaza el conjunto completo                          |

| Código                       | HTTP | Cuándo                                                                 |
| ---------------------------- | ---- | ---------------------------------------------------------------------- |
| `COMPANY_SELECTION_REQUIRED` | 401  | El usuario tiene varias empresas y debe elegir una                     |
| `COMPANY_NOT_ASSIGNED`       | 403  | La empresa no está asignada al usuario (o no tiene ninguna)            |
| `FORBIDDEN`                  | 403  | Sin el permiso `seg_usuario/empresas` o violación de las reglas de perfil 1 |

### Herramientas MCP

| Herramienta                     | Tipo     | Descripción                                                                                           |
| ------------------------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `security_list_user_companies`  | Lectura  | Empresas y perfil de un usuario, más las empresas y perfiles asignables                               |
| `security_set_user_companies`   | Escritura | Fija el conjunto de empresas. Por defecto solo **vista previa** (`dryRun = true`); aplicar exige `dryRun = false` y `confirm = true` |

Ambas usan el mismo manejador y el mismo permiso que los servicios REST.
## Cambios frente a legacy

| Legacy                                                          | SAMM NEXT                                                                  |
| --------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Una empresa por usuario; puede bajar a descendientes            | Asignaciones explícitas usuario, empresa y perfil                          |
| Jerarquía por prefijo del `codigo`                              | Jerarquía por `gen_empresa.id_empresa`                                     |
| Solo una empresa hoja (ninguna con código que empiece igual, incluía inactivas) creaba datos | Cualquier empresa crea sus propios registros; la hoja es solo un dato informativo (empresa **activa** sin hijas) |
| El perfil no cambiaba al cambiar de empresa                     | Cada empresa tiene su perfil                                               |
| Se escribía la empresa al ingresar                              | Se elige entre las asignadas; directo si solo hay una                      |
| Cambio de empresa sin auditoría                                 | Sesión nueva por empresa; la anterior se cierra con el motivo `CompanySwitch` |

## Administrar las empresas

La pantalla Configuración › Seguridad › Empresas (crear, editar el nombre, desactivar con traslado, reactivar y logo por empresa) está en [Empresas](./empresas.md). Lo que cambia para el contexto de empresa:

- Toda empresa nueva es **raíz** y su código es `<licencia>_<id>`; ese código es el `eid` de sus datos. La jerarquía por `gen_empresa.id_empresa` se conserva solo para las jerarquías heredadas (por ejemplo `01` con `T01` y `T02`).
- Crear una empresa **no asigna** al creador a ella: se asigna desde la pestaña «Empresas» del usuario.
- Desactivar una empresa traslada sus datos a otra, mueve los usuarios y asignaciones al destino y **cierra las sesiones** abiertas en ella. No se puede desactivar la empresa base ni la empresa en la que trabaja quien desactiva.
- La API publica el logo de la empresa de trabajo (`GET /api/companies/current/logo`) para el encabezado; la caché de empresas se invalida después de cada alta, edición o traslado.
- El claim `companyId` del token es el que resuelve la empresa de trabajo por id; no hace falta analizar el código.

## Fuera de alcance

- Ver los datos de las sucursales desde la empresa padre, catálogos compartidos del padre y «incluir sucursales».
- `eid` en tablas no multiempresa (se evalúa cuando una de esas tablas entre al motor).
- Regla de edición del `uid` por licencia y sincronización entre instalaciones.

## Datos de prueba

La jerarquía de prueba (empresa `01` con las hijas `T01` y `T02`) está en `scripts/test-data/001_company_hierarchy_test.sql` de `IDAE.SAMM.DBObjects`. **No forma parte de ningún release**: solo se ejecuta en bases de prueba.
