---
sidebar_position: 2
release_version: "1.2.39.0"
release_module: "API"
---

# Endpoints de Bodegas (Maestros)

Este documento describe los endpoints de **Samm API** que permiten consultar, crear, actualizar y eliminar bodegas (tabla `gen_bodega`), agrupados en Swagger bajo **Maestros**. Antes, las bodegas solo podían administrarse desde la aplicación web; ahora otros sistemas pueden integrarse con el maestro de bodegas a través de la API.

## Referencias

- [SO-2299: Endpoints para consulta, creación, actualización y eliminación de bodegas](https://softwaresamm.atlassian.net/browse/SO-2299)

## Información de Versiones

### Versión de Lanzamiento

:::info **v1.2.39.0 (provisional)**
La versión definitiva se confirma al liberar el release que incluya SO-2299.
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción                                |
| ------------- | -------------- | ------------------------------------------ |
| SAMMAPI       | >= 1.2.39.0    | API principal (provisional)                |
| SAM CORE      | >= 2.0.34.0    | Lógica de bodegas (provisional)            |
| BASE DE DATOS | Script SO_2299_1 | Registra en `_columnas` los campos `salidasEnRojo` y `usaLocalizacion` |

## Requisitos Previos

Antes de usar los endpoints, asegúrese de tener:

- Un token JWT válido, obtenido con el servicio de login de Samm API.
- Ejecutado el script `SO_2299_1.sql` en la base de datos del cliente.

:::important Importante
Sin el script `SO_2299_1.sql`, los campos `salidasEnRojo` y `usaLocalizacion` se ignoran al crear o actualizar: la bodega queda con los valores por defecto (`salidasEnRojo = true`, `usaLocalizacion = false`) aunque se envíen otros.
:::

## Información del Servicio

:::note Información
Todos los endpoints requieren autenticación **Bearer Token** y aparecen en Swagger dentro del grupo **Maestros**. La baja de una bodega es lógica: la bodega queda inactiva y deja de aparecer en el listado.
:::

### Endpoints

| Método   | Ruta                                       | Descripción                                   |
| -------- | ------------------------------------------ | --------------------------------------------- |
| `GET`    | `/api/maestros/bodegas`                    | Lista las bodegas activas.                    |
| `GET`    | `/api/maestros/bodegas/obtener/{id}`       | Consulta una bodega por su `id`.              |
| `POST`   | `/api/maestros/bodegas/crear`              | Crea una o varias bodegas.                    |
| `PUT`    | `/api/maestros/bodegas/actualizar`         | Actualiza una o varias bodegas por su `id`.   |
| `DELETE` | `/api/maestros/bodegas/eliminar/{id}`      | Da de baja (lógica) una bodega por su `id`.   |

### Campos de la Bodega

| Campo             | Tipo    | Descripción                                                                 |
| ----------------- | ------- | --------------------------------------------------------------------------- |
| `id`              | entero  | Identificador. Obligatorio al actualizar; no se envía al crear.             |
| `bodega`          | texto   | Nombre de la bodega (máx. 300). **Obligatorio.**                            |
| `bodega_codigo`   | texto   | Código de la bodega (máx. 100). **Obligatorio y único** entre bodegas activas. |
| `salidasEnRojo`   | booleano | Permite salidas que dejen el inventario negativo. Por defecto `true`.       |
| `usaLocalizacion` | booleano | Indica si la bodega maneja localizaciones. Por defecto `false`.             |
| `id_sucursal`     | entero  | Sucursal a la que pertenece la bodega (opcional).                           |

### Parámetros de los Endpoints

| Parámetro | Valor     | Descripción                                                      |
| --------- | --------- | ---------------------------------------------------------------- |
| `id`      | entero    | En `obtener` y `eliminar`, va en la ruta.                        |
| Body      | JSON      | En `crear` y `actualizar`, lista de bodegas dentro de `gen_bodega`. |

### Request

```bash title="Crear una bodega"
curl --location '[URL]/api/maestros/bodegas/crear' \
--header 'Authorization: Bearer [TOKEN]' \
--header 'Content-Type: application/json' \
--data '{
  "gen_bodega": [
    {
      "bodega": "Bodega principal",
      "bodega_codigo": "BOD-001",
      "salidasEnRojo": false,
      "usaLocalizacion": true,
      "id_sucursal": 1
    }
  ]
}'
```

```bash title="Actualizar una bodega"
curl --location --request PUT '[URL]/api/maestros/bodegas/actualizar' \
--header 'Authorization: Bearer [TOKEN]' \
--header 'Content-Type: application/json' \
--data '{
  "gen_bodega": [
    {
      "id": 5,
      "bodega": "Bodega principal norte",
      "bodega_codigo": "BOD-001"
    }
  ]
}'
```

```bash title="Consultar y eliminar"
curl --location '[URL]/api/maestros/bodegas' \
--header 'Authorization: Bearer [TOKEN]'

curl --location '[URL]/api/maestros/bodegas/obtener/5' \
--header 'Authorization: Bearer [TOKEN]'

curl --location --request DELETE '[URL]/api/maestros/bodegas/eliminar/5' \
--header 'Authorization: Bearer [TOKEN]'
```

:::tip Consejo
En `actualizar`, los campos que no se envíen conservan su valor actual. Solo se modifican los campos presentes en el JSON.
:::

### Response

```json title="Consulta por id"
{
  "id": 5,
  "bodega": "Bodega principal",
  "bodega_codigo": "BOD-001",
  "salidasEnRojo": false,
  "usaLocalizacion": true,
  "id_sucursal": 1
}
```

```json title="Crear o actualizar: una respuesta por cada bodega enviada"
[
  {
    "respuesta": 200,
    "codigo": "BOD-001",
    "descripcion": "Bodega principal",
    "id": 5
  }
]
```

:::note
En `crear` y `actualizar`, el campo `codigo` de cada respuesta repite el `bodega_codigo` enviado y `id` es el identificador de la bodega. Un error en una bodega no impide procesar las demás del mismo arreglo.
:::

### Respuestas

| Código HTTP | Motivo                                              |
| ----------- | --------------------------------------------------- |
| `200`       | Operación exitosa (revise `respuesta` por cada bodega en crear/actualizar). |
| `400`       | La solicitud no es válida.                          |
| `401`       | Se ha denegado la autorización para la solicitud.   |
| `404`       | No se ha encontrado la ruta o la bodega solicitada. |
| `500`       | Ha ocurrido un error interno.                       |

## Configuración

### Paso 1: Ejecutar el script de `_columnas`

Ejecute en la base de datos el script `capadatos/sps/SO_2299/SO_2299_1.sql`, que registra en `_columnas` los campos `salidasEnRojo` y `usaLocalizacion` de `gen_bodega`. Es idempotente: puede ejecutarse más de una vez sin duplicar registros.

```sql title="Verificar que los campos quedaron registrados"
SELECT columna, tipo, defecto
FROM _columnas
WHERE tabla = 'gen_bodega'
  AND columna IN ('salidasEnRojo', 'usaLocalizacion')
```

### Paso 2: Probar desde Swagger

1. Abra Swagger de Samm API y autentíquese con su token.
2. Despliegue el grupo **Maestros**.
3. Ejecute `POST /api/maestros/bodegas/crear` con el ejemplo incluido y verifique la respuesta.

## Casos Especiales

:::note Comportamientos Predefinidos
Las reglas de `_columnas` de `gen_bodega` se aplican como en los demás servicios de la API; además, estos endpoints validan los campos obligatorios y la unicidad del código.
:::

| Caso                                  | Campo/Valor                    | Descripción                                                                  |
| ------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------- |
| Falta `bodega` o `bodega_codigo`      | `schema\|Es necesario el campo ...` | La bodega no se guarda y la respuesta indica el campo faltante.         |
| Código repetido                       | `bodega_codigo`                | Se rechaza si otra bodega **activa** ya usa el código (al actualizar se excluye la propia bodega). |
| Código de una bodega dada de baja     | `bodega_codigo`                | Puede reutilizarse, porque la unicidad solo compara bodegas activas.         |
| Eliminar una bodega                   | `active = 0`                   | Baja lógica: no aparece en el listado, pero se conserva para los documentos que la referencian. |
| Actualizar sin `id`                   | `id`                           | La respuesta indica que el campo `id` es necesario.                          |

## Resultado Esperado

Una vez ejecutado el script y desplegada la versión:

1. **Listado**: `GET /api/maestros/bodegas` devuelve solo las bodegas activas.
2. **Creación**: `POST /api/maestros/bodegas/crear` registra la bodega con todos sus campos, incluidos `salidasEnRojo` y `usaLocalizacion`.
3. **Actualización**: `PUT /api/maestros/bodegas/actualizar` modifica solo los campos enviados.
4. **Eliminación**: `DELETE /api/maestros/bodegas/eliminar/{id}` deja la bodega inactiva.
5. **Swagger**: los cinco endpoints aparecen en el grupo **Maestros** con descripción y ejemplos.

## Resolución de Problemas

### La respuesta indica que falta un campo obligatorio

Verifique que:

- El body tiene la forma `{ "gen_bodega": [ ... ] }`.
- Cada bodega incluye `bodega` y `bodega_codigo` con valor no vacío.
- En `actualizar`, cada bodega incluye `id`.

### La respuesta indica que el código ya existe

Confirme que:

- No hay otra bodega **activa** con el mismo `bodega_codigo`.
- Si necesita reutilizar el código de una bodega obsoleta, primero elimínela con `DELETE`.

### `salidasEnRojo` o `usaLocalizacion` no cambian

Revise que:

- El script `SO_2299_1.sql` se ejecutó en la base de datos (consulta del Paso 1).
- Los valores se envían como booleanos JSON (`true` / `false`).

### Respuesta 401

Revise que:

- El encabezado `Authorization: Bearer [TOKEN]` está presente.
- El token no ha expirado.
