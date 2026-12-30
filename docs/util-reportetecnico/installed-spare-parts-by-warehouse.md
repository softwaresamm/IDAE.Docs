---
sidebar_position: 6
release_version: "4.8.0"
release_module: "Utilitario Reporte Técnico"
---

# Repuestos Instalados por Bodega

Este documento describe cómo funciona la sección **Repuestos instalados** del Utilitario de Reporte Técnico cuando el técnico elige primero la bodega y solo puede registrar repuestos disponibles en ella, y cómo se configura la regla de existencias de cada bodega.

Antes, el técnico seleccionaba el repuesto del catálogo general y después la bodega, sin que se verificaran las existencias. Ahora el flujo es: **bodega** (obligatoria), **centro de costo** (opcional), **repuestos** de esa bodega y **cantidad**. El listado se consulta por búsqueda, por lo que abre rápido aunque el catálogo tenga miles de repuestos.

## Referencias

- [SO-2339: Filtrar repuestos instalados por bodega y validar existencias al registrarlos](https://softwaresamm.atlassian.net/browse/SO-2339)
- [SO-2357: Agregar búsqueda y validación de existencias de repuestos por bodega en el reporte técnico (SAMM API)](https://softwaresamm.atlassian.net/browse/SO-2357)
- [SO-2296: Exigir recomendaciones, compromisos, repuestos y checklist según configuración del servicio](https://softwaresamm.atlassian.net/browse/SO-2296)

## Información de Versiones

### Versión de Lanzamiento

:::info **V.4.8.0**
:::

### Versiones Requeridas

| Aplicación                 | Versión Mínima                        | Descripción                                                    |
| -------------------------- | ------------------------------------- | -------------------------------------------------------------- |
| Utilitario Reporte Técnico | >= V.4.8.0                            | Utilitario web de reporte                                      |
| SAMMAPI                    | Release que incluya SO-2357           | Endpoints de repuestos por bodega y validación al guardar      |
| BASE DE DATOS              | Script `SO_2357_1.sql`                | Procedimiento almacenado `_repuestosPorBodega`                 |

:::important Importante
El utilitario nuevo consulta endpoints que solo existen en el SAMMAPI de SO-2357. Despliegue primero el SAMMAPI (con el script en la base de datos) y después el utilitario.
:::

## Requisitos Previos

Antes de iniciar la configuración, asegúrese de tener:

- Acceso a la base de datos SAMM con permisos para ejecutar scripts.
- El script `SO_2357_1.sql` (ubicado en `sammapi/capadatos/sps/SO_2357/`).
- Bodegas asignadas al técnico (tabla `gen_bodega_usuario`, activas). El técnico solo ve esas bodegas.
- Existencias registradas en `cat_catalogo_bodega` para las bodegas que no permiten salidas en rojo.

:::important Importante
La regla de existencias depende de la columna `salidasEnRojo` de cada bodega (`gen_bodega`). Revise su valor antes de probar: cambia qué repuestos se ofrecen.
:::

## Información del Servicio

:::note Información
El utilitario consulta dos servicios del SAMMAPI para esta sección. Ambos requieren autenticación con Bearer Token.
:::

### Parámetros del Servicio

| Servicio                                                          | Parámetro | Valor     | Descripción                                                                  |
| ----------------------------------------------------------------- | --------- | --------- | ---------------------------------------------------------------------------- |
| `GET api/cat/reporteTecnico/bodegas/{idBodega}/repuestos`         | `q`       | texto     | Texto a buscar en el código o en el nombre del repuesto (opcional).          |
| `GET api/cat/reporteTecnico/bodegas/{idBodega}/repuestos`         | `top`     | número    | Máximo de resultados. Por defecto 20, máximo 100.                            |
| `POST api/cat/reporteTecnico/repuestos/disponibilidad`            | cuerpo    | lista     | Pares `id_bodega` e `id_catalogo` a verificar.                               |

### Request

```bash title="Repuestos de una bodega con búsqueda"
curl --location '[SERVIDOR]/api/cat/reporteTecnico/bodegas/2/repuestos?q=tornillo&top=20' \
--header 'Authorization: Bearer [TOKEN]'
```

```bash title="Disponibilidad de pares bodega y repuesto"
curl --location '[SERVIDOR]/api/cat/reporteTecnico/repuestos/disponibilidad' \
--header 'Authorization: Bearer [TOKEN]' \
--header 'Content-Type: application/json' \
--data '[{"id_bodega": 1, "id_catalogo": 7}, {"id_bodega": 2, "id_catalogo": 7}]'
```

### Response

```json title="Ejemplo de respuesta de repuestos por bodega"
[
  {
    "id": 7,
    "elemento": "Tornillo Nivelación",
    "codigo": "REF01",
    "activo": true,
    "edita": false,
    "existencia": 1410.0
  }
]
```

```json title="Ejemplo de respuesta de disponibilidad (solo los pares disponibles)"
[{ "id_bodega": 2, "id_catalogo": 7 }]
```

:::tip Consejo
El campo `existencia` es informativo. El servicio no devuelve más de `top` repuestos, ordenados por código, por lo que el utilitario siempre busca por texto.
:::

## Configuración

### Paso 1: Ejecutar el script en la base de datos

Ejecute `SO_2357_1.sql` en la base de datos SAMM. Crea o actualiza el procedimiento almacenado `_repuestosPorBodega`.

```sql title="Verificación del procedimiento"
-- Repuestos de la bodega 1 que contienen "tornillo" (máximo 20)
EXEC [dbo].[_repuestosPorBodega] @p_id_bodega = 1, @p_eid = '01', @p_buscar = 'tornillo', @p_top = 20;
```

### Paso 2: Definir si la bodega permite salidas en rojo

La columna `salidasEnRojo` de `gen_bodega` define qué repuestos se ofrecen en esa bodega:

| `salidasEnRojo` | Repuestos que se ofrecen                                                                 |
| --------------- | ---------------------------------------------------------------------------------------- |
| `0` (no)        | Solo los que tienen registro en `cat_catalogo_bodega` de esa bodega con `existencia > 0`. |
| `1` (sí)        | Todos los repuestos vigentes, tengan o no existencias en la bodega.                      |

```sql title="Consultar la configuración de las bodegas"
SELECT id, bodega, salidasEnRojo
FROM gen_bodega
WHERE id IN (SELECT id_bodega FROM gen_bodega_usuario WHERE active = 1);
```

### Paso 3: Usar la sección en el reporte

1. Abra el reporte técnico y vaya a la sección **Repuestos instalados**.
2. Seleccione la **Bodega** (obligatoria). Si el técnico tiene una sola bodega, o una marcada como predeterminada, se selecciona automáticamente.
3. Si aplica, seleccione el **Centro de costo** (opcional).
4. Abra el selector de repuestos y escriba parte del código o del nombre. Se muestran los primeros 20 resultados.
5. Marque los repuestos y ajuste la **cantidad** de cada línea.

Cada línea conserva su **Bodega** y **Centro de costo** editables. En la bodega de la línea solo se ofrecen las bodegas donde ese repuesto está disponible.

## Casos Especiales

:::note Comportamientos Predefinidos
La disponibilidad de un repuesto se valida cada vez que cambia la bodega de una línea, cuando se precarga desde la OT y al guardar el reporte.
:::

| Caso                                          | Campo/Valor                    | Descripción                                                                                                                       |
| --------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Bodega sin repuestos con existencias          | `salidasEnRojo = 0`            | El selector muestra el aviso *La bodega seleccionada no tiene repuestos con existencia.*                                          |
| Cambio de bodega en una línea                 | Repuesto sin existencias       | La bodega no se ofrece en la lista de la línea. Si el cambio se intenta, se rechaza con un aviso.                                 |
| Repuesto precargado desde la OT               | Bodega sugerida sin existencias | La línea se carga, se marca en naranja con el aviso *Este repuesto no tiene existencia en la bodega…* y **Guardar** se deshabilita. |
| Cambio de la bodega superior                  | Líneas ya cargadas             | No se modifican; la nueva bodega aplica solo a los repuestos que se agreguen después.                                             |
| Guardado con repuestos sin existencias        | Validación del servidor        | El reporte no se guarda y se informa qué repuestos no tienen existencia en su bodega.                                             |

## Resultado Esperado

Una vez completada la configuración:

1. **Bodega primero**: el selector de repuestos permanece deshabilitado hasta elegir una bodega.
2. **Listado por búsqueda**: el selector muestra como máximo 20 repuestos de la bodega y la ayuda *Se muestran los primeros 20. Escribe para buscar un repuesto específico.*
3. **Líneas editables y consistentes**: cada línea permite cambiar bodega y centro de costo, pero solo hacia bodegas donde el repuesto está disponible.
4. **Líneas inválidas señaladas**: una línea sin existencias en su bodega se marca en naranja y **Guardar** queda deshabilitado hasta corregirla o eliminarla.
5. **Rechazo del servidor**: si un reporte llega con repuestos sin existencias, se rechaza completo con el mensaje *Los siguientes repuestos no tienen existencia en la bodega seleccionada: …*

## Resolución de Problemas

### El selector de repuestos no muestra resultados

Verifique que:

- Se haya seleccionado una bodega.
- Para bodegas con `salidasEnRojo = 0`, existan registros en `cat_catalogo_bodega` con `existencia > 0` para esa bodega.
- El texto buscado corresponda al código o a parte del nombre del repuesto.

### No aparece la bodega esperada en la lista

Confirme que:

- La bodega esté asignada al técnico en `gen_bodega_usuario` y activa.
- En la bodega de una **línea**, el repuesto tenga existencias en esa bodega (o la bodega permita salidas en rojo).

### Guardar está deshabilitado con líneas en naranja

Revise que:

- Cada línea tenga una bodega donde el repuesto esté disponible. Cambie la bodega de la línea o elimine el repuesto.
- Los repuestos precargados desde la OT (secciones 1 y 3 de `mob_repuestosSugeridos`) tengan existencias en la bodega sugerida.

### El servicio responde con error o el selector no carga

Confirme que:

- El script `SO_2357_1.sql` esté ejecutado en la base de datos.
- El SAMMAPI desplegado incluya SO-2357 antes del utilitario.
