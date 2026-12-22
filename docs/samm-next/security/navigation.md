---
sidebar_position: 7
release_version: "0.3.0"
release_module: "SAMM NEXT - Seguridad"
---

# Navegación y permisos

Este documento describe cómo SAMM NEXT construye el menú lateral de cada usuario a partir de `gui_funcionalidad`, cómo lo filtra según los permisos del perfil (`seg_perfil_funcionalidad`) y cómo las pantallas y acciones de la API validan esos mismos permisos. Es el equivalente del menú `menuFinal.ascx` y de la validación de acceso a páginas (`f_bol_permisosASPX`) de legacy.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- [SO-2336: Navegación y permisos de SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2336)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.3.0**
:::

| Aplicación    | Versión Mínima | Descripción                                                              |
| ------------- | -------------- | ------------------------------------------------------------------------ |
| SAMM NEXT API | >= 0.3.0       | `GET /api/security/navigation` y `GET /api/security/permissions`         |
| SAMM NEXT WEB | >= 0.3.0       | Barra lateral, menú de usuario, paleta de búsqueda y `PermissionGate`    |
| BASE DE DATOS | Release 0.3.0 de `IDAE.SAMM.DBObjects` | Acción `gen_config/configurarCorreo` y corrección de etiquetas |

## Requisitos Previos

- Haber iniciado sesión en SAMM NEXT (ver [Inicio de sesión](./login.md)).
- Base de datos SAMM con `gui_funcionalidad` y `seg_perfil_funcionalidad` pobladas por legacy (las mantiene el formulario **Perfil** de legacy).
- Haber aplicado el release **0.3.0** de `IDAE.SAMM.DBObjects` con `apply-release.ps1`.

:::important Importante
Los permisos se administran en legacy (formulario Perfil). SAMM NEXT solo los lee. Un cambio de permisos llega a los usuarios en máximo 5 minutos (caché), sin necesidad de volver a iniciar sesión.
:::

## Cómo se construye el menú

El menú de cada usuario se arma en la API (`GET /api/security/navigation`) con estas reglas, que replican legacy:

1. Se leen las filas activas de `gui_funcionalidad` con `esMenu = 1` y `esMvc = 0`, ordenadas por `orden` (los empates se ordenan por `id`).
2. El perfil **1** (superadministrador) ve todo sin necesidad de permisos.
3. Los demás perfiles ven solo las filas con un permiso activo en `seg_perfil_funcionalidad`. Nunca ven las filas con `nombreComando = 'gui'` ni la raíz AVANZADO (`id = 2`).
4. Un hijo solo se muestra si su padre es visible (un hijo con permiso bajo un padre sin permiso queda oculto).
5. Los submenús sin hijos visibles se eliminan (mejora respecto a legacy, que mostraba menús vacíos).
6. No se filtra por `eid`: `gui_funcionalidad` y `seg_perfil_funcionalidad` no son multiempresa en la práctica, igual que en legacy.

Según la columna `url`, cada nodo se devuelve con uno de estos tipos (`kind`):

| `kind`     | Cuándo                                                                                  | Qué hace la interfaz                                    |
| ---------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `group`    | `url` vacía y con hijos visibles                                                        | Submenú desplegable                                     |
| `link`     | La `url` está registrada en `NextRoutes`                                                | Enlace a la ruta de SAMM NEXT                           |
| `pending`  | Pantalla aún no migrada, o enlace externo con `{{tokenApi}}`                            | Elemento deshabilitado con la marca "En migración"      |
| `external` | `url` `http(s)` sin token                                                               | Enlace a otro sitio                                     |

:::note Pantallas pendientes
`Navigation:ShowPending` controla qué ocurre con las pantallas `pending`: en desarrollo (`true`) se muestran deshabilitadas; en producción (`false`, valor por defecto) se ocultan y se eliminan los grupos que quedan vacíos. Los enlaces con `{{tokenApi}}` nunca llevan el token en la URL.
:::

### Qué incluye el menú de SAMM NEXT

- Barra lateral en escritorio y cajón en móvil, con el árbol del perfil y el elemento activo resaltado.
- **Menú de usuario** con las páginas propias de SAMM NEXT: tokens de acceso, cambio de contraseña y correo.
- **Búsqueda** con Ctrl/Cmd + K (insensible a tildes, muestra la ruta del elemento).
- Estado vacío si el perfil no tiene elementos de menú (el inicio de sesión sigue funcionando).
- Los nombres se muestran como están guardados; las raíces se presentan con mayúscula inicial solo en pantalla.

## Registro de rutas `NextRoutes`

La API decide si una fila del menú es `link` o `pending` consultando `Navigation/NextRoutes.cs`, que relaciona la `url` de legacy con la ruta de SAMM NEXT. La clave es la ruta más la consulta normalizada (minúsculas, sin `~`, con barra inicial y parámetros ordenados), de modo que `?b=1&a=2` y `?a=2&b=1` son la misma pantalla.

### Cómo se une una pantalla migrada al menú

1. Cree la pantalla en SAMM NEXT Web con una ruta en inglés agrupada por módulo (por ejemplo `/security/mail-settings`).
2. Agregue **una línea** en `NextRoutes.cs`:

```csharp title="Registrar una pantalla migrada"
[Normalize("/forms/gen/maestros.aspx")] = "/security/mail-settings",
```

3. Proteja los endpoints de la pantalla con `RequireFormAccess` o `RequirePermission` (ver abajo).
4. Despliegue: el elemento pasa de `pending` a `link` sin tocar la base de datos.

Hoy el registro incluye `/forms/gen/maestros.aspx` (Parámetros generales, solo la configuración de correo está migrada).
## Permisos

### Reglas de legacy que se conservan

- **Acceso a página (`RequireFormAccess`)**: si existe una fila activa de tipo 3 en `gui_funcionalidad` cuyo `nombreControl` es el nombre de la página, el perfil necesita un permiso activo sobre ella (cualquier variante de la consulta cuenta). Una página que no existe en `gui_funcionalidad` queda abierta. El perfil 1 siempre pasa.
- **Acción (`RequirePermission`)**: fila activa de tipo 5 con `nombreComando` igual al comando y `nombreControl` igual al formulario. El perfil 1 siempre pasa.

### Uso en la API

```csharp title="Proteger endpoints de SAMM NEXT"
group.MapGet("mail-settings", handler)
     .RequireFormAccess("gen_config");

group.MapPost("mail-settings/test", handler)
     .RequirePermission("gen_config", "configurarCorreo");
```

Si el perfil no tiene el permiso, la API responde `403` con el código `FORBIDDEN` (ProblemDetails).

### Servicios de consulta

| Método y ruta                    | Descripción                                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `GET /api/security/navigation`   | Árbol de menú del perfil del usuario (`items`, cada nodo con `id`, `label`, `kind`, `route`, `externalUrl`, `target`, `children`) |
| `GET /api/security/permissions`  | Permisos del perfil: `profileId`, `isSuperAdministrator`, `forms` (nombres con permiso) y `actions` (`control` y `command`) |

Ambos requieren un usuario autenticado, devuelven solo datos de su propio perfil y se almacenan en caché por perfil durante `Navigation:CacheMinutes` (5 por defecto). Para el superadministrador, `forms` y `actions` vienen vacíos porque todas las validaciones pasan.

```json title="Ejemplo de respuesta de /api/security/permissions"
{
  "profileId": 2,
  "isSuperAdministrator": false,
  "forms": ["gen_config"],
  "actions": [{ "control": "gen_config", "command": "configurarCorreo" }]
}
```

### En la interfaz

`PermissionGate` y `usePermissions` (SAMM NEXT Web) leen `/api/security/permissions` para ocultar o mostrar botones y secciones; las rutas sin permiso muestran la página 403. La interfaz solo mejora la experiencia: la API siempre vuelve a validar.

## Nueva acción `gen_config/configurarCorreo`

Antes, la pantalla de [Configuración de correo](./mail-settings.md) solo se permitía a los perfiles 1 y 2 de forma fija en el código. El release 0.3.0 la reemplaza por un permiso de `gui_funcionalidad`:

| Elemento | Valor |
| --- | --- |
| Fila nueva en `gui_funcionalidad` | Tipo 5 (acción), `nombreControl = 'gen_config'`, `nombreComando = 'configurarCorreo'`, `esMenu = 0`, hija del formulario 14 (Parámetros generales) |
| Concesión | Al perfil 2 (Administrador), para conservar su acceso anterior |
| Perfil 1 | Siempre tiene acceso |

Para dar acceso a otro perfil, concédale esta acción en el formulario **Perfil** de legacy o inserte una fila activa en `seg_perfil_funcionalidad` para esa fila de `gui_funcionalidad`.

## Release 0.3.0 de `IDAE.SAMM.DBObjects`

Todos los scripts son idempotentes y se aplican con `apply-release.ps1` (`Releases/0.3.0/manifest.json`).

| Script | Descripción |
| --- | --- |
| `DML/005_gui_funcionalidad_configurar_correo.sql` | Crea la acción `gen_config/configurarCorreo` bajo el formulario 14 |
| `DML/006_gui_funcionalidad_fix_labels.sql` | Corrige las etiquetas dañadas de los ids 3072, 3150, 3152 y 3154 |
| `DML/007_seg_perfil_funcionalidad_configurar_correo_perfil2.sql` | Concede la acción al perfil 2 |
| `DML/008_gui_funcionalidad_fix_labels_cion.sql` | Corrige otras etiquetas con "ción" mal codificada (ids 3162 a 3175 y 3180) |

Las tablas involucradas están descritas en el [diccionario de datos](./data-dictionary.md#gui_funcionalidad-columnas-que-usa-samm-next).

## Herramientas MCP

El servidor MCP de SAMM expone el mismo modelo de permisos a los clientes de IA (con un [token de acceso personal](./access-tokens-mcp.md)):

| Herramienta | Descripción |
| --- | --- |
| `security_get_navigation` | Lista aplanada de las pantallas visibles para el perfil del token (ruta de menú, ruta de SAMM NEXT, estado y URL legacy). Admite `query` (palabras, sin distinguir mayúsculas ni tildes) y `limit` (1 a 200, por defecto 50). Usa las mismas reglas que `GET /api/security/navigation` |
| `security_list_my_permissions` | Formularios y acciones permitidos al perfil del token, igual que `GET /api/security/permissions`. Admite `form` (nombre del formulario), `page` y `pageSize` (1 a 500, por defecto 100), porque un perfil puede tener cientos de acciones |

Las dos son de solo lectura y requieren un usuario autenticado; no devuelven tokens en las URLs. Las pantallas `pending` solo aparecen cuando `Navigation:ShowPending` es `true`.

## Cambios frente a la pantalla de legacy

| Elemento | Resultado en SAMM NEXT |
| --- | --- |
| Menú `menuFinal.ascx` | Reemplazado por barra lateral, cajón móvil y menú de usuario |
| Submenús sin hijos visibles | Se eliminan (mejora) |
| Orden con empates en `orden` | Se desempata por `id` |
| Caché de permisos en sesión (cambios solo tras volver a entrar) | Caché de 5 minutos en API y Web |
| Permiso de correo fijo para perfiles 1 y 2 | Acción `gen_config/configurarCorreo` |
| Etiquetas dañadas | Corregidas con script |
| Color hexadecimal por módulo (`nombreControl` de las raíces) | Se descarta; iconos por módulo |
| Enlaces con `{{tokenApi}}` | Quedan como `pending`; no se envía el token en URL |
| Menú "Recientes", Reportes, Seguimientos, `reportePredeterminado`, panel de notificaciones | Posteriores (otros módulos) |
| Menú MVC (`esMvc = 1`) | Posterior (grupo "Portal") |
| Permisos de pestañas y botones de barra | Posteriores (motor de formularios con pestañas) |
| Búsqueda en el menú | Nueva (Ctrl/Cmd + K) |

## Resultado Esperado

1. **Menú por perfil**: cada usuario ve solo las opciones concedidas a su perfil; el perfil 1 ve todas.
2. **Pantallas migradas navegables**: las opciones registradas en `NextRoutes` abren la pantalla de SAMM NEXT; las demás aparecen como "En migración" o se ocultan según `Navigation:ShowPending`.
3. **Acceso protegido**: un usuario sin permiso recibe `403 FORBIDDEN` de la API y la página 403 en la interfaz.

## Resolución de Problemas

### El menú aparece vacío

Verifique que:

- El perfil del usuario tiene permisos activos en `seg_perfil_funcionalidad` (formulario Perfil de legacy).
- En producción, `Navigation:ShowPending` es `false`: si ninguna de las pantallas concedidas está migrada, el menú queda vacío por diseño.
- Pasaron hasta 5 minutos desde el cambio de permisos (caché).

### Una pantalla migrada aparece "En migración"

Confirme que:

- La `url` de `gui_funcionalidad` coincide con la clave registrada en `NextRoutes.cs` (misma ruta y mismos parámetros, sin importar su orden ni las mayúsculas).
- Se desplegó la versión de la API que incluye la nueva línea.

### 403 FORBIDDEN al abrir una pantalla o ejecutar una acción

Revise que:

- Existe un permiso activo del perfil sobre el formulario (tipo 3) o la acción (tipo 5, `nombreControl` y `nombreComando`).
- Para el correo, el perfil tiene `gen_config/configurarCorreo`.
- Un hijo concedido no está bajo un padre sin permiso (queda oculto).

### Etiquetas con caracteres extraños

Verifique que se aplicó el release 0.3.0 (scripts 006 y 008).
