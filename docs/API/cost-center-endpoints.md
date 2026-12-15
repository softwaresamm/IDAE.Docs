---
sidebar_position: 3
release_version: "1.2.39.0"
release_module: "API"
---

# Endpoints de Centros de Costo (Maestros)

Este documento describe los endpoints de **Samm API** que permiten consultar, crear, actualizar y eliminar centros de costo (tabla `doc_centroCosto`), agrupados en Swagger bajo **Maestros**. Antes, los centros de costo solo podían administrarse desde la aplicación web; ahora otros sistemas pueden integrarse con este maestro a través de la API.

## Referencias

- [SO-2300: Endpoints para consulta, creación, actualización y eliminación de centros de costo](https://softwaresamm.atlassian.net/browse/SO-2300)

## Información de Versiones

### Versión de Lanzamiento

:::info **v1.2.39.0 (provisional)**
La versión definitiva se confirma al liberar el release que incluya SO-2300.
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción                                   |
| ------------- | -------------- | --------------------------------------------- |
| SAMMAPI       | >= 1.2.39.0    | API principal (provisional)                   |
| SAM CORE      | >= 2.0.34.0    | Lógica de centros de costo (provisional)      |
| BASE DE DATOS | Sin cambios    | No requiere scripts: los campos ya están registrados en `_columnas` |

## Requisitos Previos

Antes de usar los endpoints, asegúrese de tener:

- Un token JWT válido, obtenido con el servicio de login de Samm API.

## Información del Servicio

:::note Información
Todos los endpoints requieren autenticación **Bearer Token** y aparecen en Swagger dentro del grupo **Maestros**. La baja de un centro de costo es lógica: queda inactivo y deja de aparecer en el listado.
:::

### Endpoints

| Método   | Ruta                                          | Descripción                                        |
| -------- | --------------------------------------------- | -------------------------------------------------- |
| `GET`    | `/api/maestros/centrosCosto`                  | Lista los centros de costo activos.                |
| `GET`    | `/api/maestros/centrosCosto/obtener/{id}`     | Consulta un centro de costo por su `id`.           |
| `POST`   | `/api/maestros/centrosCosto/crear`            | Crea uno o varios centros de costo.                |
| `PUT`    | `/api/maestros/centrosCosto/actualizar`       | Actualiza uno o varios centros de costo por `id`.  |
| `DELETE` | `/api/maestros/centrosCosto/eliminar/{id}`    | Da de baja (lógica) un centro de costo por `id`.   |

### Campos del Centro de Costo

| Campo                | Tipo   | Descripción                                                                          |
| -------------------- | ------ | ------------------------------------------------------------------------------------ |
| `id`                 | entero | Identificador. Obligatorio al actualizar; no se envía al crear.                      |
| `centroCosto`        | texto  | Nombre del centro de costo. **Obligatorio.**                                         |
| `centroCosto_codigo` | texto  | Código del centro de costo. **Obligatorio y único** entre centros de costo activos.  |

### Parámetros de los Endpoints

| Parámetro | Valor  | Descripción                                                                  |
| --------- | ------ | ---------------------------------------------------------------------------- |
| `id`      | entero | En `obtener` y `eliminar`, va en la ruta.                                    |
| Body      | JSON   | En `crear` y `actualizar`, lista de centros de costo dentro de `doc_centroCosto`. |

### Request

```bash title="Crear un centro de costo"
curl --location '[URL]/api/maestros/centrosCosto/crear' \
--header 'Authorization: Bearer [TOKEN]' \
--header 'Content-Type: application/json' \
--data '{
  "doc_centroCosto": [
    {
      "centroCosto": "Administración",
      "centroCosto_codigo": "CC-001"
    }
  ]
}'
```

```bash title="Actualizar un centro de costo"
curl --location --request PUT '[URL]/api/maestros/centrosCosto/actualizar' \
--header 'Authorization: Bearer [TOKEN]' \
--header 'Content-Type: application/json' \
--data '{
  "doc_centroCosto": [
    {
      "id": 5,
      "centroCosto": "Administración central",
      "centroCosto_codigo": "CC-001"
    }
  ]
}'
```

```bash title="Consultar y eliminar"
curl --location '[URL]/api/maestros/centrosCosto' \
--header 'Authorization: Bearer [TOKEN]'

curl --location '[URL]/api/maestros/centrosCosto/obtener/5' \
--header 'Authorization: Bearer [TOKEN]'

curl --location --request DELETE '[URL]/api/maestros/centrosCosto/eliminar/5' \
--header 'Authorization: Bearer [TOKEN]'
```

:::tip Consejo
En `actualizar`, los campos que no se envíen conservan su valor actual. Solo se modifican los campos presentes en el JSON.
:::

### Response

```json title="Consulta por id"
{
  "id": 5,
  "centroCosto": "Administración",
  "centroCosto_codigo": "CC-001"
}
```

```json title="Crear o actualizar: una respuesta por cada centro de costo enviado"
[
  {
    "respuesta": 200,
    "codigo": "CC-001",
    "descripcion": "Administración",
    "id": 5
  }
]
```

:::note
En `crear` y `actualizar`, el campo `codigo` de cada respuesta repite el `centroCosto_codigo` enviado y `id` es el identificador del centro de costo. Un error en un elemento no impide procesar los demás del mismo arreglo.
:::

### Respuestas

| Código HTTP | Motivo                                                                     |
| ----------- | -------------------------------------------------------------------------- |
| `200`       | Operación exitosa (revise `respuesta` por cada elemento en crear/actualizar). |
| `400`       | La solicitud no es válida.                                                 |
| `401`       | Se ha denegado la autorización para la solicitud.                          |
| `404`       | No se ha encontrado la ruta o el centro de costo solicitado.               |
| `500`       | Ha ocurrido un error interno.                                              |

## Configuración

### Probar desde Swagger

1. Abra Swagger de Samm API y autentíquese con su token.
2. Despliegue el grupo **Maestros**.
3. Ejecute `POST /api/maestros/centrosCosto/crear` con el ejemplo incluido y verifique la respuesta.

## Casos Especiales

| Caso                                        | Campo/Valor                         | Descripción                                                                                       |
| ------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------- |
| Falta `centroCosto` o `centroCosto_codigo`  | `schema\|Es necesario el campo ...` | El centro de costo no se guarda y la respuesta indica el campo faltante.                          |
| Código repetido                             | `centroCosto_codigo`                | Se rechaza si otro centro de costo **activo** ya usa el código (al actualizar se excluye el propio). |
| Código de un centro de costo dado de baja   | `centroCosto_codigo`                | Puede reutilizarse, porque la unicidad solo compara centros de costo activos.                     |
| Eliminar un centro de costo                 | `active = 0`                        | Baja lógica: no aparece en el listado, pero se conserva para los documentos que lo referencian.   |
| Actualizar sin `id`                         | `id`                                | La respuesta indica que el campo `id` es necesario.                                               |

## Resultado Esperado

Una vez desplegada la versión:

1. **Listado**: `GET /api/maestros/centrosCosto` devuelve solo los centros de costo activos.
2. **Creación**: `POST /api/maestros/centrosCosto/crear` registra el centro de costo.
3. **Actualización**: `PUT /api/maestros/centrosCosto/actualizar` modifica solo los campos enviados.
4. **Eliminación**: `DELETE /api/maestros/centrosCosto/eliminar/{id}` deja el centro de costo inactivo.
5. **Swagger**: los cinco endpoints aparecen en el grupo **Maestros** con descripción y ejemplos.

## Resolución de Problemas

### La respuesta indica que falta un campo obligatorio

Verifique que:

- El body tiene la forma `{ "doc_centroCosto": [ ... ] }`.
- Cada elemento incluye `centroCosto` y `centroCosto_codigo` con valor no vacío.
- En `actualizar`, cada elemento incluye `id`.

### La respuesta indica que el código ya existe

Confirme que:

- No hay otro centro de costo **activo** con el mismo `centroCosto_codigo`.
- Si necesita reutilizar el código de uno obsoleto, primero elimínelo con `DELETE`.

### Respuesta 401

Revise que:

- El encabezado `Authorization: Bearer [TOKEN]` está presente.
- El token no ha expirado.
