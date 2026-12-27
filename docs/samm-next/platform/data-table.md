---
sidebar_position: 1
release_version: "0.4.0"
release_module: "SAMM NEXT - Plataforma"
---

# Grilla de formularios (DataTable)

Este documento describe la grilla genérica de SAMM NEXT: una sola pantalla (`/forms/<control>`) que muestra, con paginación, orden y búsqueda en el servidor, los registros de cualquier formulario de legacy habilitado. Reemplaza el `GridView` de cada página `.aspx` y a `GrillaAvanzada`, y conecta el menú lateral con esas pantallas sin escribir una ruta por formulario.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- [SO-2341: Implementar la grilla genérica de formularios de SAMM NEXT con paginación en el servidor](https://softwaresamm.atlassian.net/browse/SO-2341)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.4.0**
:::

| Aplicación    | Versión Mínima | Descripción                                                                                  |
| ------------- | -------------- | -------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.4.0       | `GET /api/forms/{control}/grid`, `GET /api/forms/{control}/rows` y las herramientas MCP      |
| SAMM NEXT WEB | >= 0.4.0       | Página `/forms/[control]` y el componente `DataTable`                                        |
| BASE DE DATOS | Release 0.4.0 de `IDAE.SAMM.DBObjects` | Columnas nuevas de `_columnas` y tabla `gui_grilla`                  |

## Requisitos Previos

- Haber iniciado sesión en SAMM NEXT (ver [Inicio de sesión](../security/login.md)).
- Haber aplicado el release **0.4.0** de `IDAE.SAMM.DBObjects` con `apply-release.ps1` (scripts `009` a `015`).
- El perfil del usuario debe tener permiso sobre el formulario (ver [Navegación y permisos](../security/navigation.md)).

## Cómo funciona

1. El menú lateral muestra como enlace un formulario cuando su `nombreControl` está en la tabla `gui_grilla`. El enlace abre `/forms/<nombreControl>`.
2. La página pide a la API las columnas (`/grid`) y una página de filas (`/rows`).
3. Las columnas, su orden y su visibilidad salen de la tabla `_columnas`; las filas, de la vista `view_<tabla>` (o de la tabla si no hay vista).

### Qué formularios tienen grilla

La lista es explícita: solo los `nombreControl` registrados en `gui_grilla` abren una grilla (hoy 92). Un formulario fuera de la lista responde `404` aunque tenga filas en `_columnas`, de modo que ninguna pantalla se abre a medias. Quedan fuera, hasta tener un tratamiento propio, `gen_config`, `gen_envioCorreo`, `gen_registroEnvio` y los formularios que no son un listado de una tabla (documentos, despachos, cierres masivos).

Para habilitar otro formulario, inserte su `nombreControl` en `gui_grilla` desde un script idempotente del repositorio `IDAE.SAMM.DBObjects`.

### Columnas visibles y su orden

- `_columnas.gridNext = 1` muestra la columna; `0` la oculta. `_columnas.ordenNext` define el orden.
- Nunca se muestran `id`, `uid`, `eid`, los usuarios de auditoría, `fechaCreacion`, `fechaModificacion` ni `active`.
- Las columnas secretas (`clave`, `password*`, `contrase*`, `token*`) tienen `gridNext = 0`. La grilla de usuarios (`seg_usuario`) muestra todos los datos menos la clave.
- Las llaves foráneas (`id_sucursal`) se muestran con su texto (el de la vista), nunca con el número. Si la vista no expone el texto, la columna no se muestra. Las llaves con rol (`id_tercero_cliente`) resuelven su texto como `ter_tercero_cliente_tercero`.
- Las fechas `1900-01-01` (sin fecha en legacy) se muestran vacías.
- El orden inicial de las grillas de legacy se respeta: las columnas con `mostrarEnGrilla = 1` y `ordenGrilla > 0`.

### Tablas con punto: maestra y específica

En SAMM, `cat_catalogo` y `doc_documento` son tablas maestras, y las tablas `cat_catalogo.equipo`, `doc_documento.ot`, etc. guardan los datos específicos de cada tipo. El formulario usa el nombre con guion bajo (`cat_catalogo_equipo`, `doc_documento_ot`) y la grilla muestra primero las columnas de la maestra y luego las propias. Las vistas usan el mismo prefijo `view_` con guiones bajos. El permiso se valida con el nombre del formulario del menú.

## Servicios de consulta

| Método y ruta                         | Descripción                                                              |
| ------------------------------------- | ------------------------------------------------------------------------ |
| `GET /api/forms/{control}/grid`       | Columnas: `name`, `label`, `type`, `sortable`, `align`, `format`, `width` |
| `GET /api/forms/{control}/rows`       | Una página de filas: `items`, `page`, `pageSize`, `total`                |

Parámetros de `/rows`:

| Parámetro   | Valor por defecto | Descripción                                                           |
| ----------- | ----------------- | --------------------------------------------------------------------- |
| `page`      | 1                 | Página, desde 1                                                       |
| `pageSize`  | 15                | Filas por página, de 1 a 100                                          |
| `sort`      | sin orden         | Columna ordenable (de `/grid`); otra columna responde `400`           |
| `direction` | `asc`             | `asc` o `desc`                                                        |
| `search`    | vacío             | Texto de hasta 100 caracteres, buscado en las columnas de texto       |

Ambos requieren un usuario autenticado con acceso al formulario. Las filas se filtran por la empresa (`eid`) cuando la tabla es multiempresa (`_tablas.esMultiempresa = 1`) y solo incluyen registros activos.

| Respuesta | Cuándo                                                       |
| --------- | ------------------------------------------------------------ |
| `401`     | Sin sesión                                                   |
| `403`     | El perfil no tiene acceso al formulario (`FORBIDDEN`)        |
| `404`     | El formulario no está en `gui_grilla`                        |
| `400`     | Parámetros inválidos (por ejemplo `pageSize` mayor que 100)  |

## Herramientas MCP

El servidor MCP expone la misma grilla a los clientes de IA, con las mismas reglas de seguridad (ver [Tokens de acceso y MCP](../security/access-tokens-mcp.md)):

| Herramienta | Descripción |
| --- | --- |
| `security_get_form_grid` | Columnas de la grilla de un formulario (`control`), en el orden en que se muestran. Sirve para conocer los nombres que se pueden ordenar |
| `security_list_form_rows` | Una página de filas de un formulario. Admite `control`, `search`, `sort`, `direction`, `page` y `pageSize` (1 a 100, por defecto 20; un valor mayor se acota a 100) |

Las dos son de solo lectura. Para conocer el `control` de una pantalla se usa `security_get_navigation`: las pantallas con grilla tienen la ruta `/forms/<control>`. Los errores (formulario sin grilla, sin acceso, columna no ordenable) llegan como error de la herramienta con un mensaje legible.

## En la interfaz

- Tarjeta con barra de herramientas (búsqueda con debounce), encabezado fijo en mayúsculas, números alineados a la derecha, estado vacío con ícono y paginación Anterior/Siguiente.
- Valores sí/no como etiquetas, y un guion `—` (con la lectura "Sin valor") para los datos vacíos.
- Errores de la API con un botón para reintentar. El título de la página es el nombre del elemento del menú.
- Los encabezados se humanizan a partir del nombre de la columna (sin tildes) mientras `_columnas.etiqueta` esté vacía.

## Release 0.4.0 de `IDAE.SAMM.DBObjects`

Todos los scripts son idempotentes y se aplican con `apply-release.ps1` (`Releases/0.4.0/manifest.json`).

| Script | Descripción |
| --- | --- |
| `DML/009_columnas_grid_metadata_columns.sql` | Agrega a `_columnas` las columnas nulas `etiqueta`, `alineacion`, `formato`, `ordenable`, `ancho`, `tipoVisual`, `gridNext`, `ordenNext` y `obsoleta` |
| `DML/010_columnas_grid_sync.sql` | Reconcilia `_columnas` con el esquema real: inserta las columnas que faltan y marca como obsoletas las que ya no existen (sin borrar) |
| `DML/011_columnas_fk_grid_visibility.sql` | Visibilidad de las llaves foráneas en la grilla |
| `Tables/dbo.gui_grilla/DDL/Create.sql`, `Alter.sql` | Crea la lista de formularios con grilla |
| `DML/012_gui_grilla_seed.sql`, `013_gui_grilla_seed_forms.sql` | Siembra los primeros formularios y luego los formularios de menú que son un listado simple, y oculta las columnas secretas |
| `DML/014_gui_grilla_master_specific.sql` | Habilita `seg_usuario` y las tablas maestra/específica (`cat_catalogo.*`, `doc_documento.*`) |
| `DML/015_gui_grilla_legacy_order.sql` | Aplica a las demás grillas el orden y la visibilidad de las grillas de legacy |

Las tablas están descritas en el [diccionario de datos](../security/data-dictionary.md#_columnas-columnas-nuevas-de-samm-next).

## Corte por cliente: limpieza final de `_columnas`

SAMM NEXT migra cada cliente completo: se toma un respaldo de su base, se restaura como base nueva y se le aplican los releases. La consulta del sistema anterior se hace restaurando el respaldo previo en un sitio legacy aparte.

Al pasar a un cliente a SAMM NEXT se ejecuta **una sola vez**, después de los scripts `009` a `015`, el script `Releases/0.4.0/cutover/001_columnas_cleanup.sql`. No está en el manifest a propósito: no debe correr en una base que legacy todavía usa.

```powershell title="Limpieza de _columnas del corte"
sqlcmd -S <servidor> -d <base> -E -b -I -v CONFIRM_CUTOVER=YES -i Releases/0.4.0/cutover/001_columnas_cleanup.sql
```

| Paso | Qué hace |
| --- | --- |
| 1 | Verifica que se aplicó el release 0.4.0 (si no, se detiene con un mensaje) |
| 2 | Elimina las filas duplicadas de `(tabla, columna)` y deja la de `requerido = 1` |
| 3 | Elimina las filas obsoletas y las de objetos que ya no existen |
| 4 | Agrega la llave primaria `(tabla, columna)` |
| 5 | Reescribe `a_sel_columnas` sobre `gridNext` y `ordenNext` |
| 6 | Elimina `mostrarEnGrilla` y `ordenGrilla` |

Sin `CONFIRM_CUTOVER=YES` el script no hace nada. Una segunda ejecución no cambia datos. En el ensayo sobre una copia de la base de pruebas eliminó 191 filas de 4229.

:::warning Atención
Después de la limpieza no vuelva a aplicar el manifest del release 0.4.0 sobre esa base: los scripts `014` y `015` leen las columnas eliminadas. Se conservan `requerido`, `tipo`, `defecto`, `tamano`, `dependiente`, `id_seccionAtributo`, `ordenEdicion`, `condicion`, `tipoBusqueda`, `mostrarEnAPI`, `mostrarEnApp` y `obsoleta` hasta migrar los formularios de edición.
:::

:::note Otros lectores de la base
`sammapi`, la aplicación técnica y ReportService no leen la base migrada hasta que se ajusten para consumir la nueva API. Mientras tanto, un cliente ya cortado no puede usarlos.
:::

## Cambios frente a la pantalla de legacy

| Elemento | Resultado en SAMM NEXT |
| --- | --- |
| `GridView` por página | Una sola grilla genérica con metadatos de `_columnas` |
| Paginación en 188 grillas, orden en 24 | Paginación, orden y búsqueda en el servidor en todas |
| Etiquetas de `res_campoGrilla.resx` | Pendiente: hoy se humaniza el nombre de la columna |
| Acciones por fila (editar, eliminar, ver) | Posteriores: la ranura existe, faltan los servicios de escritura |
| Pie de grilla, selección múltiple, edición en línea | Posteriores |
| Carpeta de adjuntos de `GrillaAvanzada` | Posterior (depende de adjuntos) |
| Formularios con pestañas, documentos y calendarios | Quedan en "En migración" hasta su propia funcionalidad |

## Grilla en árbol (`cat_sistema`)

Un formulario cuya tabla tiene una llave foránea a sí misma (el padre) puede mostrarse como árbol. Se activa con la bandera explícita `gui_grilla.arbolNext = 1` (release 0.19.0, por defecto 0; hoy `cat_sistema` y, desde el release 0.20.0, también `gen_zona` y `gen_familia`; `ter_sucursal` y las demás tablas con llave a sí mismas siguen planas). Sin bandera la grilla sigue plana y sin cambios.

- **Metadatos**: `GET /api/forms/{control}/grid` agrega `tree: { parentColumn, nameColumn }` (nulo en una grilla plana). La columna del padre muestra la **ruta del padre** (`A › B`, vacía en una raíz); la columna del nombre es la primera columna de texto visible.
- **Filas**: cada fila trae `id`, `path`, `depth` (1 = raíz), `parentId` y `hasChildren`. Solo se recorren filas activas de la empresa de trabajo, con tope de 32 niveles y protección contra ciclos; un ancestro inactivo o de otra empresa oculta su subárbol.
- **Parámetros de `rows`**: sin `tree`, lista plana en orden de árbol (la búsqueda mira columnas propias y la ruta). `tree=roots` (raíces paginadas), `tree=children&parentId=` (hijos, hasta 100 por llamada; un nodo inexistente o inalcanzable responde 404), `tree=full` (árbol completo si tiene hasta 500 nodos, si no solo el total; con `search` devuelve los aciertos con sus ancestros, máximo 500, con `match`), `tree=unplaced` (filas que ninguna raíz alcanza: ciclo, padre inactivo o de otra empresa, más de 32 niveles).
- **Interfaz**: `TreeDataTable` (`role=treegrid`, `aria-level/expanded/setsize/posinset`, tabindex móvil; teclas ↑ ↓ → ← Inicio Fin Enter). Un árbol pequeño llega en una sola llamada; uno grande carga raíces y expande los hijos bajo demanda. Las filas inalcanzables aparecen en el grupo «Sin ubicación en el árbol».
- **MCP**: `security_list_form_rows` acepta `tree` y `parentId`; `security_get_form_grid` describe `tree`.
- **Tamaños medidos** (lectura, copias de cliente): `gen_zona` 2.108 filas en `sn_roca`, 50 en `sn_Moffat`; `gen_familia` 118 y 28; `cat_sistema` 0 en las tres copias.

## Resultado Esperado

1. **Menú conectado**: cada formulario habilitado abre su grilla desde el menú lateral, con el elemento activo resaltado.
2. **Datos legibles**: llaves foráneas con texto, fechas y valores sí/no formateados, sin columnas técnicas ni secretos.
3. **Acceso protegido**: un perfil sin permiso recibe `403` y la página 403 en la interfaz; un formulario fuera de la lista recibe `404`.

## Resolución de Problemas

### El formulario aparece "En migración" en el menú

Confirme que:

- El `nombreControl` está en `gui_grilla` (el script `012` a `015` lo hace para los formularios de esta versión).
- Se aplicó el release 0.4.0 y se desplegó la versión de la API que lo incluye.
- La caché del menú (hasta 5 minutos) ya venció.

### La grilla responde 404

El formulario no está en `gui_grilla`. Agréguelo con un script idempotente; no hay una pantalla para administrarla.

### La grilla responde 403

El perfil no tiene permiso activo sobre el formulario en `seg_perfil_funcionalidad`. Se concede desde el formulario **Perfil** de legacy.

### Falta una columna o aparece una que no corresponde

Revise la fila de la columna en `_columnas`: `gridNext` decide si se muestra y `ordenNext` su orden. Una llave foránea sin texto en la vista no se muestra; hay que exponer el texto en la vista `view_<tabla>`.

### Una columna no se puede ordenar

La API responde `400` con "The column is not sortable". Solo se ordena por las columnas con `sortable = true` en `/grid`.
