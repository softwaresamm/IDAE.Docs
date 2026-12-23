---
sidebar_position: 6
release_version: "0.2.0"
release_module: "SAMM NEXT - Seguridad"
---

# Diccionario de datos: seguridad e inicio de sesión

Este documento lista los objetos de base de datos nuevos o modificados por el release 0.2.0 de `IDAE.SAMM.DBObjects` para el inicio de sesión de SAMM NEXT. Aún no existe un diccionario generado de SAMM NEXT (skill `data-dictionary`), por lo que esta página se mantiene a mano y solo cubre los objetos de este release, del 0.3.0 (navegación: `gui_funcionalidad` y `seg_perfil_funcionalidad`) y del 0.5.0 (acciones y permisos de perfil).

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- TODO: agregar el ticket de la funcionalidad "Login" cuando exista en Jira.
- [SO-2304: Doble factor por correo (legacy)](https://softwaresamm.atlassian.net/browse/SO-2304)
- [SO-2332: Correo Office 365 OAuth 2.0](https://softwaresamm.atlassian.net/browse/SO-2332)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.2.0**
:::

Todos los scripts son idempotentes y se aplican con `apply-release.ps1`, salvo el [script de pase](./login-cutover.md).

## `seg_usuario` (modificada)

| Columna | Tipo | Cambio | Descripción |
| --- | --- | --- | --- |
| `clave` | `varchar(256)` | Ampliada desde `varchar(48)` | Hash PBKDF2-HMAC-SHA512 (Identity `PasswordHasher`, 100.000 iteraciones, sal aleatoria, ~84 caracteres, prefijo `AQAAAA`) |
| `bloqueadoHasta_fh` | `datetime NULL` | Nueva | Hora del servidor hasta la que el usuario no puede iniciar sesión; `NULL` = sin bloqueo |

Scripts: `Tables/dbo.seg_usuario/DDL/Alter_clave.sql`, `Alter_bloqueo.sql`. Las columnas existentes `intentosFallidos`, `cambiarClave`, `accesoActivo` y `fechaUltimoCambioClave_fh` conservan su significado.

## `seg_tokenRefresco` (nueva)

Tokens de refresco de un solo uso, atados a una fila de `seg_sesion`. Solo se guarda el hash.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | `int` identity, PK | Identificador |
| `tokenRefresco` | `varchar(200)` | SHA-256 hexadecimal del token opaco |
| `id_usuario` | `int` | Usuario dueño |
| `id_sesion` | `int` | Sesión (`seg_sesion`) a la que pertenece |
| `expiracion_fh` | `datetime` | Vencimiento por inactividad (`minutosSesion`), limitado por la edad de la sesión (`diasTokenRefresco`) |
| `rotado_fh` | `datetime NULL` | Fecha en que se cambió por uno nuevo |
| `revocado_fh` | `datetime NULL` | Fecha de revocación (cierre de sesión, cierre por sesión o reutilización) |

Incluye las columnas estándar de SAMM: `uid`, `eid`, `id_usuario_modifico`, `id_usuario_creo`, `fechaModificacion`, `fechaCreacion`, `active`, `tokenRefresco_codigo`.

## `seg_tokenPersonal` (nueva)

Tokens de acceso personales (clientes MCP, scripts). No dependen de `seg_sesion`.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | `int` identity, PK | Identificador |
| `tokenPersonal` | `varchar(300)` | Nombre que el usuario le dio al token |
| `id_usuario` | `int` | Usuario dueño |
| `hashToken` | `varchar(128)` | SHA-256 hexadecimal del token (el token solo se muestra al crearlo) |
| `prefijoToken` | `varchar(20)` | Primeros caracteres, para reconocerlo en la lista |
| `expiracion_fh` | `datetime NULL` | Vencimiento; `NULL` = no vence (la aplicación siempre define uno) |
| `ultimoUso_fh` | `datetime NULL` | Último uso |
| `revocado_fh` | `datetime NULL` | Fecha de revocación |

Incluye las columnas estándar de SAMM y `tokenPersonal_codigo`.

## `seg_codigo2FA` (nueva, copiada de legacy SO-2304)

Códigos de verificación por correo. Copia de `SO_2304_1.sql` para que SAMM NEXT no dependa de esa entrega.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | `int` identity, PK | Identificador |
| `codigo2FA` | `varchar(200)` | Código almacenado con sal y SHA-256 (`v2:<sal>:<hash>`) |
| `id_usuario` | `int`, FK a `seg_usuario` | Usuario |
| `expiracion_fh` | `datetime` | Vencimiento (10 minutos) |
| `intentos` | `int` | Intentos fallidos (máximo 5) |
| `usado` | `bit` | `1` = ya usado o invalidado |

Incluye las columnas estándar de SAMM y `codigo2FA_codigo`. Índices: `IX_seg_codigo2FA` (`eid`) e `IX_seg_codigo2FA_id_usuario` (`id_usuario`, `usado`). No se copiaron los procedimientos CRUD generados ni la vista (SAMM NEXT no los usa).

### Procedimientos almacenados

| Procedimiento | Parámetros | Descripción |
| --- | --- | --- |
| `_generarCodigo2FA` | `@p_uid`, `@p_eid`, `@p_id_usuario`, `@p_codigo2FA`, `@p_minutosExpiracion` | Invalida los códigos vigentes del usuario e inserta uno nuevo; devuelve `id` |
| `_obtenerCodigo2FAVigente` | `@p_id_usuario` | Devuelve el código vigente más reciente (`id`, `codigo2FA`, `expiracion_fh`, `intentos`) |
| `_incrementarIntentosCodigo2FA` | `@p_id` | Suma un intento fallido |
| `_invalidarCodigo2FA` | `@p_id` | Marca el código como usado |

## `gen_config` (llaves nuevas)

Una fila por empresa (`eid`), sembrada solo si la empresa ya tiene la llave de referencia y sin modificar valores existentes. Scripts: `DML/001_gen_config_seguridad_login.sql`, `002_gen_config_correo_o365.sql`, `003_columnas_seg_codigo2FA.sql` (metadatos de columnas de `seg_codigo2FA`), `004_gen_config_doble_factor.sql`.

| Módulo | Llave | Valor inicial | Descripción |
| --- | --- | --- | --- |
| `seguridad` | `maxIntentosFallidos` | `5` | Intentos fallidos que bloquean |
| `seguridad` | `segundosBloqueo` | `15` | Segundos de bloqueo |
| `seguridad` | `diasTokenRefresco` | `7` | Edad máxima de una sesión renovable (días) |
| `seguridad` | `usarDobleFactor` | `0` | `1` = verificación en dos pasos por correo (copiada de SO-2304) |
| `otros` | `correoProveedor` | `SMTP` | `SMTP` u `O365_OAUTH` (copiada de SO-2332) |
| `otros` | `correoTenantId` | vacío | Tenant ID de Entra ID |
| `otros` | `correoClientId` | vacío | Client ID de Entra ID |
| `otros` | `correoClientSecret` | vacío | Secreto, cifrado por la aplicación |

La contraseña SMTP (`otros.correoCredenciales`) es una llave existente; SAMM NEXT la guarda cifrada con el prefijo `enc:`.

## `gui_funcionalidad` (columnas que usa SAMM NEXT)

Tabla existente de legacy con el árbol de menús, formularios y acciones. SAMM NEXT solo la lee (más las filas sembradas por el release 0.3.0, ver [Navegación y permisos](./navigation.md)). Solo se listan las columnas que SAMM NEXT usa; no filtra por `eid`.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | `int`, PK | Identificador |
| `id_funcionalidad` | `int` | Padre (`0` = raíz) |
| `funcionalidad` | `varchar` | Etiqueta mostrada |
| `id_tipoFuncionalidad` | `int` | Tipo de fila: `3` = formulario (página), `5` = acción; el menú usa las filas con `esMenu = 1` |
| `esMenu` | `bit` | `1` = aparece en el menú |
| `esMvc` | `bit` | `1` = pantalla MVC (no se muestra en SAMM NEXT por ahora; solo `esMvc = 0`) |
| `url` | `varchar` | Vacía = grupo; relativa = pantalla de legacy (se busca en `NextRoutes`); `http(s)` = enlace externo |
| `targetUrl` | `varchar` | Destino del enlace externo |
| `orden` | `int` | Orden entre hermanos (hay empates; se desempata por `id`) |
| `nombreControl` | `varchar` | Nombre del formulario/página (tipo 3) o formulario padre de la acción (tipo 5); en las raíces guarda el color hexadecimal del módulo (SAMM NEXT lo ignora) |
| `nombreComando` | `varchar` | Comando de la acción (tipo 5); `gui` marca filas solo del superadministrador |
| `id_aplicacion` | `int` | Aplicación a la que pertenece (las filas nuevas heredan la del padre) |
| `active` | `bit` | Solo se leen filas activas |

Incluye las columnas estándar de SAMM. Filas sembradas en el release 0.3.0: tipo 5, `nombreControl = 'gen_config'`, `nombreComando = 'configurarCorreo'`, `esMenu = 0`, hija del formulario 14.

## `seg_perfil_funcionalidad` (existente)

Permisos concedidos a cada perfil. SAMM NEXT lee las filas activas del perfil del usuario y, en el release 0.3.0, inserta la concesión de `configurarCorreo` al perfil 2.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | `int`, PK | Identificador |
| `perfil_funcionalidad` | `varchar` | Nombre/código de la fila (se guarda vacío en las filas nuevas) |
| `id_perfil` | `int` | Perfil (`seg_perfil`); el perfil 1 no necesita filas |
| `id_funcionalidad` | `int` | Fila de `gui_funcionalidad` concedida |
| `active` | `bit` | `1` = concesión vigente |

Incluye las columnas estándar de SAMM. Los permisos se leen sin filtrar por `eid`, igual que en legacy.

## `gui_funcionalidad` y `seg_perfil_funcionalidad`: uso desde el release 0.5.0

El release 0.5.0 ([Acciones y permisos de perfil](./actions.md)) hace que SAMM NEXT también **escriba** estas tablas. Scripts `DML/016` a `DML/022`, todos idempotentes. La regla general de no borrar registros está en la [arquitectura](../architecture.md).

### Llave efectiva de una acción

Una acción (`id_tipoFuncionalidad = 5`) se identifica por el **segmento** de su padre directo más su `nombreComando` (modelo del 2026-12-22): control del formulario, `formulario/pestaña` bajo una pestaña o control del botón de barra. Su propio `nombreControl` es solo informativo. Los scripts `DML/021` y `DML/022` quedan como historia y son inocuos.

| Regla | Detalle |
| --- | --- |
| Relleno desde el padre (`DML/022`, historia) | Las acciones activas con `nombreControl` vacío o `NULL` toman el `nombreControl` de su padre **directo** (sin subir más niveles), igual que `f_bln_tienePermiso` de legacy. Solo si el padre tiene control no vacío y sin sobrescribir valores existentes |
| Excluidas del relleno | Ids `1521`, `1522`, `1523` (`inc_inventario`/`verCosto`, alcance por formulario en legacy), `2630`, `3015`, `3016` (el padre es un menú) y las ~50 acciones "muertas" sin control propio ni del padre (formularios 170, 312, 404, 405, 435, 639). Quedan vacías; el catálogo las marca "Sin control" |
| Archivos (`DML/021`) | Las 79 acciones activas bajo el botón `pop_archivos` (control propio = nombre de la tabla, por ejemplo `doc_documento_ot`) pasan a `pop_archivos.<controlActual>` para no chocar con las acciones `crear`/`eliminar` derivadas de cada formulario. El código legacy `archivos.ascx.vb` (`f_bol_tienePermisoArchivosDeBarraHerramientas`) lee el nombre anterior; se acepta porque el corte por cliente es completo |
| Unicidad | Los duplicados existentes (34 grupos de padre + comando) se permiten por ahora (el índice único queda para el release final del corte); SAMM NEXT exige que no haya otra acción **activa** con el mismo comando bajo el mismo padre al crear, editar o reactivar |
| Alta desde SAMM NEXT | `ins_gui_funcionalidad`: `esMenu = 0`, `esMvc` y `id_aplicacion` del padre, `eid = '01'`; el padre debe ser formulario (tipo 3) o pestaña (tipo 1) activos |
| Baja | `act_gui_funcionalidad(active = 0)`: solo se inactiva. Otras tablas la referencian (`rep_reporte`, `gui_campoTexto`, filas hijas) |

Otros scripts del release:

| Script | Efecto |
| --- | --- |
| `DML/016` | La acción 26 "Guardar Permisos" pasa a `nombreControl = 'inc_menu'` (`nombreComando = 'guardar'`) y se usa como compuerta del guardado |
| `DML/017` | Siembra `gui_funcionalidad`/`crear`, `editar`, `eliminar` (tipo 5) bajo el formulario 153 |
| `DML/018` | Concede esas tres acciones al perfil 2 (administrador) |
| `DML/019` | Corrige `eid = '1'` a `'01'` en 16 concesiones (perfiles 4 y 7) y en la fila 2755 de `gui_funcionalidad`, que legacy no veía |

### Reglas de `seg_perfil_funcionalidad`

| Regla | Detalle |
| --- | --- |
| Sin borrado físico | Quitar un permiso lo inactiva (`active = 0`); marcarlo de nuevo reactiva la fila más antigua del par (perfil, funcionalidad) o inserta una nueva (`perfil_funcionalidad = ''`, `eid = '01'`) |
| Duplicados (`DML/020`) | Si un par (perfil, funcionalidad) tiene varias filas activas se deja activa la de menor `id` y se inactivan las demás. La tabla no tiene índice único por ese par; el índice único filtrado sobre filas activas se agregará solo en el release final de corte |
| Acción inactiva | Una concesión sobre una acción inactiva no cuenta; la fila se conserva y vuelve a valer al reactivar la acción. El estado del padre no se evalúa |
| Perfil 1 | No necesita filas; la API rechaza guardar sus permisos |
| Guardado | Solo cambia las filas de los elementos visibles y editables según el filtro; las concesiones de otros elementos no se tocan |

## `_columnas` (columnas nuevas de SAMM NEXT)

Tabla existente de legacy con una fila por columna de cada tabla (`tabla`, `columna`) y sus metadatos. Legacy la lee con `select *` y por nombre de columna, por eso el release 0.4.0 solo agrega columnas nulas (scripts `DML/009` a `015`). La usa la [grilla de formularios](../platform/data-table.md).

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `etiqueta` | `varchar(200) NULL` | Texto del encabezado de la columna; vacío = se humaniza el nombre |
| `alineacion` | `varchar(10) NULL` | `left`, `right` o `center` |
| `formato` | `varchar(30) NULL` | Formato de presentación (por ejemplo fecha o moneda) |
| `ordenable` | `bit NULL` | `1` = se puede ordenar en la grilla |
| `ancho` | `int NULL` | Ancho preferido en píxeles |
| `tipoVisual` | `varchar(20) NULL` | `text`, `number`, `money`, `date`, `datetime`, `bool` o `fk` |
| `gridNext` | `bit NULL` | `1` = la columna se muestra en la grilla de SAMM NEXT (independiente de `mostrarEnGrilla` de legacy). Las columnas secretas tienen `0` |
| `ordenNext` | `int NULL` | Orden de la columna en la grilla de SAMM NEXT |
| `obsoleta` | `bit NULL` | `1` = la columna ya no existe en el esquema real (se marca, no se borra) |

Las columnas de legacy (`mostrarEnGrilla`, `ordenGrilla`, `requerido`, `tipo`, `defecto`, `tamano`, `dependiente`, `id_seccionAtributo`, `mostrarEnAPI`, `ordenEdicion`, `mostrarEnApp`, `condicion`, `tipoBusqueda`) no cambian. `_columnas.tabla` también guarda nombres con punto (`doc_documento.ot`): son subformularios de una tabla maestra.

El script de corte `Releases/0.4.0/cutover/001_columnas_cleanup.sql` (se ejecuta una vez por cliente, fuera del manifest) elimina duplicados y filas obsoletas, agrega la llave primaria `(tabla, columna)` y elimina `mostrarEnGrilla` y `ordenGrilla`. Ver [Corte por cliente](../platform/data-table.md#corte-por-cliente-limpieza-final-de-_columnas).

## `gui_grilla` (nueva)

Lista de formularios (`gui_funcionalidad.nombreControl`) cuya pantalla es la grilla genérica `/forms/<control>`. Un formulario que no está en la lista responde `404`. Script: `Tables/dbo.gui_grilla/DDL/Create.sql` y `Alter.sql`; la siembra está en `DML/012` a `015`.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | `int` identity, PK | Identificador |
| `nombreControl` | `varchar(100)` | Nombre del formulario o tabla (`gen_bodega`, `cat_catalogo_equipo`); índice único `UQ_gui_grilla_nombreControl` |

Incluye las columnas estándar de SAMM (`uid`, `eid`, `id_usuario_modifico`, `id_usuario_creo`, `fechaModificacion`, `fechaCreacion`, `active`).
## `seg_usuario_empresa` (nueva, release 0.6.0)

Empresas en las que puede trabajar un usuario y el perfil que tiene en cada una (ver [Contexto de empresa](../platform/company-context.md)). Script: `Tables/dbo.seg_usuario_empresa/DDL/Create.sql` y `Alter.sql`; la siembra (una fila por usuario desde `seg_usuario.eid`) está en `DML/025`.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | `int` identity, PK | Identificador |
| `id_usuario` | `int` | Usuario (FK a `seg_usuario`) |
| `id_empresa` | `int` | Empresa (FK a `gen_empresa`); índice único filtrado `UQ_seg_usuario_empresa_id_usuario_id_empresa` por (usuario, empresa) con `active = 1` |
| `id_perfil` | `int` | Perfil del usuario en esa empresa (FK a `seg_perfil`) |

Incluye las columnas estándar de SAMM, `usuario_empresa` y `usuario_empresa_codigo`. Quitar una empresa es `active = 0`; volver a asignarla reactiva la fila.

## `seg_sesion` (modificada, release 0.6.0)

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id_empresa` | `int NULL` | `gen_empresa.id` de la empresa de trabajo de la sesión (`NULL` en sesiones anteriores al release). Un cambio de empresa cierra la sesión (`sesion_codigo = CompanySwitch`) y abre otra |

## Resolución de Problemas

### El diccionario general no muestra estas tablas

Verifique que ejecutó el release 0.2.0 sobre la base que se consulta; este diccionario es manual hasta que exista un diccionario generado de SAMM NEXT.
