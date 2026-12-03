---
sidebar_position: 8
release_version: "0.6.0"
release_module: "Utilitario de Reportes"
---

# Configuración de Categorías, Reportes y Bitácora de Errores

Este documento describe cómo habilitar y usar el módulo de **Configuración** de Report Services. Desde él se organizan las categorías y sus reportes (incluidos los filtros de cada reporte) y se consulta la bitácora de errores de generación. Antes, la organización del catálogo solo podía hacerse desde SAMM y el detalle de un error 500 solo se conocía revisando los logs del servidor de la API (`sr_api`) y de SSRS. Ahora el usuario ve un mensaje claro con un código de referencia, y el equipo de soporte encuentra el detalle técnico de la falla en la misma aplicación.

## Referencias

- [SO-2104: Gestionar errores de formatos y configurar categorías, reportes y filtros en Report Services](https://softwaresamm.atlassian.net/browse/SO-2104)
- [SO-2260: Registrar permisos de configuración de Report Services en el árbol de funcionalidades](https://softwaresamm.atlassian.net/browse/SO-2260)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.6.0**
:::

### Versiones Requeridas

| Aplicación      | Versión Mínima | Descripción                                  |
| --------------- | -------------- | -------------------------------------------- |
| REPORT SERVICES | >= 0.6.0       | Utilitario de Reportes (`sr_web` y `sr_api`) |
| SAMMAPI         | >= 1.2.36.0    | API principal                                |
| SAMM LOGICA     | >= 5.6.28.0    | Lógica de negocio                            |
| CAPADATOS       | >= 2.1.23.0    | Capa de acceso a datos                       |
| SAMCORE         | >= 2.0.31.0    | Core del sistema                             |
| BASE DE DATOS   | >= C2.1.23.0   | Base de datos                                |

## Requisitos Previos

Antes de iniciar la configuración, asegúrese de tener:

- Report Services desplegado (ver [Despliegue en IIS](./deploy-iis-readme.md)), con `sr_api` apuntando a la SAMM API en `ProjectSettings:OriginSystem:BaseRoute`.
- Acceso de escritura a la base de datos de SAMM y a la base de datos de reportes (`rep_basica` o la del cliente).
- Un usuario con acceso al árbol de funcionalidades de SAMM para asignar permisos por perfil.

:::important Importante
Sin el procedimiento `_reportservice_permissions` en la base de datos de SAMM, Report Services no puede leer los permisos. En ese caso no se muestra la opción **Configuración** y el API responde `403` a toda creación, edición o eliminación de categorías, reportes y filtros.
:::

## Información del Servicio

:::note Información
El navegador solo se comunica con `sr_api`. Para conocer los permisos, `sr_api` consulta a la SAMM API (`util/mobsp/_reportservice_permissions`) con el token del usuario y guarda el resultado en caché durante 2 minutos. La misma información decide qué ve la pantalla y qué operaciones acepta el API.
:::

### Parámetros del Servicio

| Endpoint (`sr_api`)                                   | Método | Descripción                                                         |
| ----------------------------------------------------- | ------ | ------------------------------------------------------------------- |
| `/api/report-service/permission`                      | GET    | Permisos del usuario sobre la configuración                         |
| `/api/report-service/error-log`                       | GET    | Bitácora de errores, filtrable por `dateFrom`, `dateTo`, `keyword`, `page` y `pageSize` |
| `/api/report-service/error-log/{id}`                  | GET    | Detalle técnico de un error                                         |
| `/api/report-service/category/{id}/reports`           | POST   | Crea un reporte dentro de la categoría                              |
| `/api/report-service/category/{id}/reports/{idReport}` | PUT   | Mueve u ordena un reporte (`idCategorySource`, `position`)          |

### Request

```bash title="Consultar los permisos del usuario"
curl --location 'https://dominio/sr_api/api/report-service/permission' \
--header 'Authorization: Bearer [TOKEN]'
```

### Response

```json title="Permisos del usuario (extracto)"
{
  "status": "Ok",
  "statusCode": 200,
  "data": [
    { "id": 391, "nombreControl": "rep_categoria", "nombreComando": "ver" },
    { "id": 3165, "nombreControl": "rep_categoria", "nombreComando": "asignarReportes" },
    { "id": 1898, "nombreControl": "inc_campoReporte", "nombreComando": "ver" },
    { "id": 1951, "nombreControl": "inc_campoReporte", "nombreComando": "crear" },
    { "id": 3166, "nombreControl": "rep_reporte", "nombreComando": "verErrores" }
  ]
}
```

Cuando falla la generación de un reporte, el API responde con el **código de referencia** del error registrado, sin exponer el detalle técnico:

```json title="Respuesta de un error de generación"
{
  "status": "InternalServerError",
  "statusCode": 500,
  "message": "InternalServerError",
  "referenceCode": "A1B2C3D4"
}
```

:::tip
`referenceCode` es el dato que el usuario debe reportar a soporte. Con él se busca el error en **Configuración → Errores**.
:::

## Configuración

### Paso 1: Ejecutar los scripts de base de datos

Ejecute en la **base de datos de SAMM** los scripts de SO-2260, en este orden:

```sql title="SAMM: registra las acciones y el procedimiento de permisos"
-- 1. Acciones 'Asignar Reportes' (rep_categoria) y 'Ver Errores' (rep_reporte), asignadas al perfil 1
:r capadatos\sps\SO-2260\SO_2260_1.sql
-- 2. Procedimiento _reportservice_permissions
:r capadatos\sps\SO-2260\SO_2260_2.sql
```

Ejecute en la **base de datos de reportes** la tabla de la bitácora:

```sql title="Reportes: tabla e índices de la bitácora de errores"
:r Idae.Util.ReportService.DBObjects\Tables\rep_registroError\DDL\Create.sql
:r Idae.Util.ReportService.DBObjects\Indexes\rep_registroError\DDL\Create.sql
```

:::tip Consejo
Todos los scripts se pueden ejecutar varias veces sin riesgo: no duplican funcionalidades, permisos ni objetos.
:::

### Paso 2: Asignar los permisos por perfil

En SAMM, en el árbol de funcionalidades del perfil, marque las opciones que correspondan bajo **Reportes (Menú)**.

![Árbol de funcionalidades de SAMM con los permisos de Categorías y Reportes](./img/report-service-permissions-tree.png)

| Funcionalidad SAMM                              | Habilita en Report Services                                        |
| ----------------------------------------------- | ------------------------------------------------------------------ |
| Categorias (Formulario)                         | Ver el árbol de categorías y reportes                              |
| Nuevo / Editar / Eliminar Categorias            | Crear subcategorías, editar y eliminar categorías                  |
| Asignar Reportes (Acción de Categorias)         | Arrastrar reportes para moverlos u ordenarlos, y asignarlos a una categoría |
| Reportes (Formulario)                           | Ver el detalle de un reporte                                       |
| Nuevo / Editar / Eliminar Reportes              | Crear, editar y eliminar reportes                                  |
| Campo Reporte (Tab) y sus acciones              | Ver, crear, editar y eliminar los filtros de un reporte            |
| Ver Errores (Acción de Reportes)                | Consultar la bitácora de errores                                   |

:::note
Crear un reporte desde una categoría exige **Nuevo Reportes** y además **Asignar Reportes**, porque el reporte queda asignado a esa categoría.
:::

### Paso 3: Ingresar a la configuración

En el menú lateral de Report Services aparece la opción **Configuración**, solo si el perfil tiene al menos un permiso de configuración. La opción conserva los parámetros con los que se abrió el utilitario desde SAMM, y **Volver a reportes** regresa al mismo punto.

### Paso 4: Organizar categorías y reportes

La sección **Categorías y reportes** muestra un árbol con las categorías (`rep_categoria`) y, dentro de cada una, sus reportes (`rep_reporte_categoria`). Al seleccionar un elemento, su información se muestra a la derecha.

| Acción                  | Cómo se hace                                                                 |
| ----------------------- | ---------------------------------------------------------------------------- |
| Crear categoría raíz    | Botón **Nuevo** junto al buscador                                            |
| Crear subcategoría      | Ícono de carpeta con "+" al pasar el mouse sobre la categoría                |
| Crear reporte           | Ícono de documento con "+" sobre la categoría; se diligencia también el **Código de subtipo SAMM**; al guardar, el reporte queda seleccionado en la pestaña **Filtros** |
| Editar                  | Seleccionar la categoría o el reporte en el árbol                            |
| Eliminar                | Papelera al final de la línea, con confirmación                              |
| Mover un reporte        | Arrastrarlo (agarre ⋮⋮) hasta otra categoría                                 |
| Ordenar reportes        | Arrastrarlo sobre otro reporte; una línea indica si queda antes o después    |
| Quitar de la categoría  | Arrastrarlo hasta **Sin categoría**                                          |
| Buscar                  | Escribir en el buscador; la **x** o `Esc` limpian la búsqueda                |

:::tip Consejo
El arrastre también funciona con teclado: enfoque el agarre, presione espacio o enter, use las flechas para elegir el destino y vuelva a presionar espacio o enter.
:::

#### Código de subtipo SAMM

Cada reporte dentro de una categoría tiene un **código de subtipo SAMM** (`rep_reporte_categoria.reporte_categoria`), por ejemplo `OTT`, `ort_reporteTecnico` o `equ_equipo`. Con ese código, el servicio de formatos obtiene los formatos que aplican al documento desde el que se abre el utilitario. Se edita al seleccionar el reporte, en **Información básica → Ubicación en «Categoría»**. Es obligatorio cuando el reporte es formato de impresión.

:::important Importante
Si un formato queda con un código de subtipo incorrecto, deja de aparecer al abrir el utilitario desde ese documento en SAMM.
:::

### Paso 5: Configurar los filtros de un reporte

Seleccione el reporte y abra la pestaña **Filtros**. Cada filtro corresponde a un parámetro del RDL (`rep_campoReporte`): nombre, parámetro (por ejemplo `p_fecha_fh`), tipo, tabla origen, valor por defecto, condición y las marcas *Es parámetro*, *Es serie* y *Parámetro total*. Los cambios se reflejan de inmediato en el formulario de filtros del dashboard. Para las dependencias entre filtros, vea [Dependencia entre filtros](./dependency-between-filters.md).

### Paso 6: Consultar la bitácora de errores

En **Configuración → Errores** se listan, del más reciente al más antiguo, las fallas de generación de reportes y formatos, y cualquier error 500 del API. Se puede filtrar por rango de fechas y por código de referencia o texto del mensaje. **Ver detalle** muestra el reporte, el usuario, el estado HTTP, la ruta, el mensaje y el **detalle técnico** (respuesta de SSRS y traza). Desde ahí el detalle se puede **Copiar** o **Descargar** como `error-<código>.txt`.

## Video

- [Video: Gestionar errores de formatos y configurar categorías, reportes y filtros en Report Services](https://www.youtube.com/watch?v=wRRv5TGl6NE)

## Casos Especiales

:::note Comportamientos Predefinidos
Reglas que aplican Report Services y su API, independientemente de la pantalla desde donde se opere.
:::

| Caso                               | Campo/Valor                     | Descripción                                                                                     |
| ---------------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------- |
| Eliminar categoría                 | Subcategorías o reportes activos | Solo se eliminan categorías vacías; la papelera aparece deshabilitada y el API responde `400`    |
| Eliminar reporte                   | `rep_reporte_categoria`         | También se retira el reporte de todas sus categorías                                             |
| Reportes sin categoría             | Nodo **Sin categoría**          | Agrupa los reportes activos que no están en ninguna categoría                                    |
| Mover un reporte                   | `reporte_categoria`             | Conserva su código de subtipo SAMM; las asignaciones nuevas sugieren el código más usado de la categoría |
| Orden de los reportes              | `rep_reporte.orden`             | El orden se guarda en el reporte y el menú del dashboard lo respeta; los reportes sin orden se muestran por nombre |
| Consultas del dashboard            | Métodos `GET`                   | No exigen permisos de configuración, para que la consulta de reportes no se vea afectada           |
| Perfil superadministrador          | Perfil 1                        | No tiene acceso implícito: se le asignan explícitamente las acciones (los scripts ya lo hacen con las nuevas) |

## Resultado Esperado

Una vez completada la configuración:

1. **Mensaje claro al usuario**: cuando un formato no se genera, en lugar del error 500 en rojo aparece un aviso con el código de referencia.
2. **Diagnóstico sin acceso al servidor**: el error aparece en **Configuración → Errores** con el detalle de SSRS, y se puede copiar o descargar.
3. **Catálogo administrable**: categorías, reportes y filtros se crean, editan, mueven y ordenan desde el árbol, y los cambios se reflejan en el menú de reportes.
4. **Acceso controlado**: cada opción aparece y funciona solo si el perfil SAMM la tiene asignada.

## Resolución de Problemas

### No aparece la opción Configuración

Verifique que:

- Los scripts de SO-2260 se ejecutaron en la base de datos de SAMM a la que apunta la SAMM API.
- El perfil del usuario tiene marcado al menos el formulario **Categorias** o la acción **Ver Errores**.
- Pasaron al menos 2 minutos desde el cambio de permisos (caché de `sr_api`), o se reinició el sitio.

### Guardar o eliminar responde "No tienes permisos para realizar esta acción"

Confirme que:

- El perfil tiene la acción correspondiente (Nuevo, Editar o Eliminar) en el formulario o tab correcto. Los filtros dependen del tab **Campo Reporte**, no del formulario Reportes.
- Para crear un reporte, el perfil tiene **Nuevo Reportes** y **Asignar Reportes**.

### El error no muestra código de referencia o no aparece en la bitácora

Revise que:

- La tabla `rep_registroError` existe en la base de datos de reportes configurada en `sr_api`.
- El log de `sr_api` (carpeta `Logs`) no registra el mensaje "Error log could not be saved".

### No se puede eliminar una categoría

Verifique que:

- La categoría no tiene subcategorías ni reportes. Mueva los reportes a otra categoría o arrástrelos a **Sin categoría** antes de eliminarla.

### Un formato no aparece al abrir el utilitario desde un documento de SAMM

Confirme que:

- El formato está en una categoría y su **Código de subtipo SAMM** corresponde al documento (por ejemplo `OTT` para órdenes de trabajo).
- El formato está marcado como **Es formato de impresión**.

Para la estructura de las tablas involucradas, vea el [Diccionario de datos de Report Services](./database/index.md).

## Errores Conocidos

No aplica para esta funcionalidad.

## QA — Pruebas

### Escenario 1: Acceso a la plataforma y al módulo de configuración

**Precondiciones:** Usuario con los permisos del árbol Avanzados → Reportes → Categorías → Reportes.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Validar el ingreso a la plataforma web | La plataforma carga correctamente, mostrando la pantalla principal sin errores de carga, bloqueos o mensajes de fallo |
| 2 | Validar la visualización de las categorías de reportes disponibles | Las categorías de reportes se visualizan completas, ordenadas y disponibles para selección sin errores |
| 3 | Verificar que el usuario tenga asignados los permisos correspondientes en el árbol: Avanzados → Reportes → Categorías → Reportes | El sistema reconoce los permisos asignados al usuario y habilita las funcionalidades correspondientes |
| 4 | Ingresar a la plataforma de reportes de servicios con un usuario que tenga los permisos correspondientes | El sistema muestra en la parte inferior el icono de engranaje y permite visualizar la opción de configuración |
| 5 | Seleccionar el icono de engranaje para ingresar a la configuración | El sistema carga correctamente el formulario de configuración, sin presentar errores |
| 6 | Verificar la visualización de las pestañas Categorías, Reportes y Errores | El formulario muestra correctamente las tres pestañas y permite acceder a ellas según los permisos asignados |
| 7 | Ingresar a las pestañas Categorías y Reportes y verificar las opciones disponibles | El sistema muestra correctamente las funcionalidades y acciones habilitadas de acuerdo con los permisos del usuario |

### Escenario 2: Mensaje y código de referencia ante un error de generación

**Criterio de aceptación:** Como usuario debería ver un mensaje comprensible con un código de referencia cuando un formato no se genere, en lugar del error 500, para reportar la falla sin exponer información técnica.

**Precondiciones:** Formato que presente un error durante su procesamiento.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Intentar generar un formato desde Report Services que presente un error durante su procesamiento | El sistema muestra un mensaje comprensible para el usuario, sin presentar el error HTTP 500 ni información técnica del servidor |
| 2 | Provocar una falla durante la generación de un formato y verificar el código de referencia presentado | El sistema genera y muestra un código de referencia único que permite identificar la falla registrada en la bitácora |

### Escenario 3: Bitácora de errores

**Criterio de aceptación:** Como soporte debería buscar el error por código o fecha en Configuración → Errores, ver el detalle técnico de SSRS y copiarlo o descargarlo, para diagnosticar sin entrar al servidor.

**Precondiciones:** Perfil con el permiso `verErrores` y fallas de generación registradas.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Provocar una falla y consultar la bitácora utilizando el código de referencia mostrado al usuario | El sistema permite localizar el registro correspondiente y muestra el detalle técnico asociado a la falla |
| 2 | Provocar una falla durante la generación de un formato y consultar la bitácora de errores | El sistema registra la falla con su información técnica, fecha y código de referencia correspondiente |
| 3 | Generar un formato que provoque una falla en el servicio SSRS | El sistema registra el detalle técnico del error generado por SSRS y permite consultarlo desde Report Services |
| 4 | Ingresar a Configuración → Errores con un perfil que tenga asignado el permiso `verErrores` | El sistema permite acceder al módulo y visualizar la bitácora de errores registrados |
| 5 | Ingresar un código de referencia existente en el buscador de la bitácora | El sistema muestra el registro correspondiente al código consultado y su detalle técnico |
| 6 | Consultar la bitácora utilizando una fecha en la que se hayan registrado errores | El sistema muestra los errores registrados en la fecha seleccionada |
| 7 | Ingresar un código de referencia que no exista en la bitácora | El sistema no presenta registros coincidentes e informa que no se encontraron resultados |
| 8 | Seleccionar un registro de la bitácora para consultar su detalle | El sistema muestra la información técnica asociada a la falla, incluyendo el detalle del error generado por SSRS cuando corresponda |
| 9 | Consultar un registro de la bitácora y utilizar la opción para copiar su detalle técnico | El sistema copia correctamente el contenido del error y permite pegarlo en otra aplicación sin perder la información |
| 10 | Consultar la bitácora y utilizar la opción de descarga de la información del error | El sistema genera y descarga el archivo correspondiente con la información técnica del registro seleccionado o los registros consultados, según el alcance definido |

### Escenario 4: Administración de categorías, reportes y filtros

**Criterio de aceptación:** Como administrador debería ver en un árbol las categorías con sus reportes, y crear, editar o eliminar categorías (solo vacías), reportes y filtros, para mantener el catálogo sin usar SAMM legacy.

**Precondiciones:** Perfil autorizado para consultar y administrar categorías, reportes y filtros.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Ingresar al módulo de configuración con un perfil autorizado para consultar las categorías y reportes | El sistema muestra el árbol jerárquico con las categorías y los reportes asociados a cada una |
| 2 | Ingresar al módulo de configuración y registrar una nueva categoría con la información requerida | El sistema permite crear la categoría y la muestra en el árbol de configuración |
| 3 | Intentar crear una categoría omitiendo los campos definidos como obligatorios | El sistema valida la información y evita guardar la categoría mientras no se completen los campos obligatorios |
| 4 | Seleccionar una categoría existente, modificar su información y guardar los cambios | El sistema actualiza la información de la categoría y refleja los cambios en el árbol de configuración |
| 5 | Seleccionar una categoría que no tenga reportes asociados y ejecutar la acción de eliminar | El sistema permite eliminar la categoría y esta deja de visualizarse en el árbol |
| 6 | Intentar eliminar una categoría que tenga uno o varios reportes asociados | El sistema impide eliminar la categoría mientras tenga reportes asociados y presenta un mensaje informativo |
| 7 | Seleccionar una categoría y registrar un nuevo reporte con la información requerida | El sistema permite crear el reporte y lo muestra asociado a la categoría seleccionada |
| 8 | Seleccionar un reporte existente, modificar su información y guardar los cambios | El sistema actualiza la información del reporte y conserva su asociación con la categoría correspondiente |
| 9 | Seleccionar un reporte existente y ejecutar la acción de eliminar | El sistema elimina el reporte y deja de mostrarlo en el árbol y en el menú de reportes, según corresponda |
| 10 | Ingresar a la configuración de un reporte y registrar los filtros correspondientes desde la pestaña Campo Reporte | El sistema permite crear los filtros y los asocia correctamente al reporte seleccionado |
| 11 | Seleccionar un filtro existente, modificar su configuración y guardar los cambios | El sistema actualiza la información del filtro y conserva su asociación con el reporte correspondiente |
| 12 | Seleccionar un filtro existente y ejecutar la acción de eliminar | El sistema elimina el filtro seleccionado y deja de mostrarlo en la configuración del reporte |
| 13 | Consultar la configuración de un reporte que tenga filtros registrados | El sistema muestra los filtros asociados al reporte y su configuración correspondiente |

### Escenario 5: Mover y ordenar reportes arrastrándolos

**Criterio de aceptación:** Como administrador debería arrastrar un reporte para moverlo a otra categoría o cambiar su orden, y ver ese orden en el menú de reportes, para organizar lo que ven los usuarios.

**Precondiciones:** Perfil con el permiso `asignarReportes` y categorías con reportes asociados.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Seleccionar un reporte y arrastrarlo desde su categoría actual hacia otra categoría | El sistema permite mover el reporte, actualiza su asociación y lo muestra en la nueva categoría |
| 2 | Arrastrar un reporte dentro de una misma categoría para modificar su posición | El sistema actualiza el orden del reporte y refleja la nueva posición en el árbol de configuración |
| 3 | Modificar el orden de varios reportes, guardar los cambios y volver a ingresar al módulo de configuración | El sistema conserva el orden establecido y muestra los reportes en las posiciones configuradas |
| 4 | Modificar el orden de los reportes desde el árbol de configuración e ingresar al menú de reportes como usuario autorizado | El menú de reportes muestra los elementos en el mismo orden definido desde la configuración |

### Escenario 6: Permisos por perfil

**Criterio de aceptación:** Como QA debería comprobar que cada opción (ver, crear, editar, eliminar, asignar reportes, filtros y errores) aparece y funciona solo si el perfil SAMM la tiene asignada, para asegurar que la configuración respeta los permisos.

**Precondiciones:** Perfiles SAMM con diferentes permisos sobre `rep_categoria`, `rep_reporte`, el tab Campo Reporte y las acciones `asignarReportes` y `verErrores`.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Ingresar con un perfil que tenga asignado el formulario `rep_categoria` y verificar las opciones disponibles | El sistema permite visualizar el módulo y sus opciones de acuerdo con los permisos asignados al perfil |
| 2 | Ingresar con un perfil que tenga permiso de creación en el formulario `rep_categoria` e intentar registrar una categoría | El sistema permite crear categorías únicamente cuando el perfil tiene asignada la acción correspondiente |
| 3 | Ingresar con un perfil autorizado para editar categorías e intentar modificar una existente | El sistema permite editar categorías únicamente cuando el perfil tiene asignado el permiso correspondiente |
| 4 | Ingresar con un perfil autorizado para eliminar categorías e intentar eliminar una categoría vacía | El sistema permite ejecutar la eliminación únicamente cuando el perfil tiene asignado el permiso correspondiente y se cumple la condición de categoría vacía |
| 5 | Ingresar con perfiles que tengan diferentes permisos asignados al formulario `rep_reporte` | El sistema muestra y habilita las opciones de consulta, creación, edición y eliminación de reportes de acuerdo con los permisos del perfil |
| 6 | Ingresar a la configuración de un reporte con perfiles que tengan o no asignado el permiso correspondiente a la pestaña Campo Reporte | El sistema permite visualizar y gestionar los filtros únicamente a los perfiles que tengan los permisos correspondientes |
| 7 | Ingresar con un perfil que tenga asignada la acción `asignarReportes` y realizar una operación de asignación o movimiento de reportes | El sistema permite realizar la acción de acuerdo con el permiso asignado. Los perfiles sin este permiso no pueden ejecutar la operación |
| 8 | Ingresar al módulo Configuración → Errores con un perfil que tenga asignado el permiso `verErrores` | El sistema permite acceder a la bitácora y consultar los registros de errores |
| 9 | Ingresar con un perfil que no tenga asignado el permiso `verErrores` e intentar acceder al módulo de errores | El sistema restringe el acceso al módulo y no permite consultar la bitácora |
| 10 | Ingresar con un perfil sin permisos e intentar ejecutar acciones de creación, edición o eliminación mediante acceso directo a las funcionalidades | El sistema valida los permisos en el servidor y rechaza las operaciones no autorizadas, aunque el usuario intente ejecutarlas sin utilizar la interfaz |
| 11 | Configurar dos perfiles con diferentes permisos sobre categorías, reportes, filtros y errores | El sistema muestra y permite ejecutar únicamente las funcionalidades autorizadas para cada perfil, sin afectar los permisos del otro |
| 12 | Modificar los permisos de un perfil y volver a ingresar al módulo de configuración | El sistema actualiza las opciones disponibles de acuerdo con los nuevos permisos asignados |
| 13 | Crear, modificar, eliminar y reorganizar reportes desde el módulo de configuración. Posteriormente, consultar el menú de reportes | El menú refleja los cambios realizados en el catálogo y no presenta reportes eliminados ni asociaciones incorrectas |
