---
sidebar_position: 3
release_version: "0.1.0"
release_module: "SAMM NEXT"
---

# Arquitectura y decisiones de SAMM NEXT

SAMM NEXT es la nueva aplicación SAMM, construida desde cero para reemplazar a SAMM legacy (`sammnew` WebForms y `sammapi` .NET Framework 4.8) y, al final, a los utilitarios (reportes, impresiones, descarga masiva, certificados y reporte técnico). Convive con el legacy sobre la **misma base de datos**, módulo a módulo, y queda preparada para modelos de IA mediante MCP.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.1.0**
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción                                   |
| ------------- | -------------- | --------------------------------------------- |
| SAMM NEXT API | >= 0.1.0       | `IDAE.SAMM.Api`                               |
| SAMM NEXT WEB | >= 0.1.0       | `IDAE.SAMM.Web`                               |
| BASE DE DATOS | BD SAMM actual | Compartida con SAMM legacy                    |

## Requisitos Previos

Para trabajar en SAMM NEXT:

- .NET SDK 10, Node.js 22 y Docker.
- Acceso a una base de datos SAMM local (ej. `sn_basica`).
- Claude Code con la configuración compartida de `IDAE.ClaudeConfig` (skills y agentes `samm-*`).

## Información del Servicio

:::note Información
La API expone REST bajo `/api/<módulo>` y un servidor MCP (HTTP streamable) en `/mcp`, ambos con el mismo JWT del usuario y los mismos permisos.
:::

### Repositorios

| Repositorio           | Contenido                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| `IDAE.SAMM.Api`       | Monolito modular .NET 10: `Samm.Host`, `Samm.SharedKernel`, `Samm.Infrastructure`, `Modules/*` |
| `IDAE.SAMM.Web`       | Next.js 16, Auth.js v5, TanStack Query, shadcn/ui (Radix) con tokens SAMM                     |
| `IDAE.SAMM.DBObjects` | Objetos de BD propios de SAMM NEXT, scripts idempotentes y releases                            |

### Decisiones

| Tema           | Decisión                                                                                                        |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| Backend        | Monolito modular (un despliegue, fácil en IIS y Docker); módulos sin referencias entre sí                       |
| Frontend       | Next.js; el navegador solo llama al BFF `/api/samm/*`, el token nunca llega al navegador                          |
| Base de datos  | Misma BD SAMM; escrituras por los SP legacy (`ins_/upd_/act_`) mientras convivan ambas aplicaciones              |
| Autenticación  | Usuarios SAMM (`seg_usuario`), JWT emitido por la API; permisos desde `gui_funcionalidad` y `seg_perfil_funcionalidad` |
| Alcance de la migración | Se migra la funcionalidad (lo que el negocio hacía), no la exactitud del código legacy; SAMM NEXT diseña el "deber ser" y la compatibilidad con legacy no es un requisito |
| Eliminación    | En la BD no se eliminan registros, se inactivan (`active = 0`), aunque la interfaz diga "eliminar"               |
| Idioma         | Código en inglés; objetos de BD nuevos con la convención legacy (español y prefijo de módulo)                    |
| IA             | Cada funcionalidad expone tools MCP que reutilizan su lógica de negocio                                          |

### Request

```bash title="Consulta de ejemplo a la API"
curl --location 'https://cliente.com/samm-api/api/security/functionality-types' \
--header 'Authorization: Bearer [TOKEN]'
```

### Response

```json title="Respuesta de ejemplo"
[
  { "id": 1, "name": "Tab" },
  { "id": 3, "name": "Formulario" }
]
```

## Configuración

### Paso 1: Consultar el estado de la migración

El estado vive en el repo, no en una conversación:

- `IDAE.SAMM.Api/docs/ROADMAP.md`: decisiones, fases y puntos abiertos.
- `IDAE.SAMM.Api/docs/migration/inventory.md`: tablero de migración, un formulario legacy por fila, generado desde `gui_funcionalidad`.

```text title="Estado desde Claude Code"
/samm-migrar estado
```

### Paso 2: Migrar una funcionalidad

```text title="Rutinario por funcionalidad"
/samm-migrar Inventario › Entrada
```

1. El agente **samm-planner** arma el alcance desde `gui_funcionalidad` y el código legacy y hace las preguntas necesarias.
2. Con el alcance confirmado, **samm-executor** implementa BD, API y Web con pruebas, y **samm-ai** crea las tools MCP.
3. **samm-documenter** documenta en IDAE.Docs y actualiza el tablero; Jira, ramas, commits y PR siguen la skill `idae-novedad`.

:::tip Consejo
Para retomar una funcionalidad a medias use `/samm-migrar reanudar <funcionalidad>`; el plan de cada funcionalidad queda en `docs/migration/<módulo>/<funcionalidad>.md`.
:::

## Resultado Esperado

1. **Trazabilidad**: cada formulario legacy tiene su estado en el tablero y su ticket bajo la épica SO-2334.
2. **Convivencia**: los usuarios pueden usar el legacy y SAMM NEXT sobre los mismos datos mientras se migra.
3. **Preparación para IA**: cada funcionalidad migrada queda disponible como tool MCP.

## Resolución de Problemas

### `/samm-migrar` no encuentra la funcionalidad

Verifique que:

- Las variables `SAMM_DB_SERVER`, `SAMM_DB_NAME`, `SAMM_DB_USER` y `SAMM_DB_PASSWORD` apuntan a una BD SAMM con `gui_funcionalidad`.
- El nombre, `nombreControl` o id existe (pruebe `--control`, `--name` o `--id`).

### Una pantalla del legacy deja de funcionar tras migrar

Revise que:

- La funcionalidad migrada escribió por los SP legacy y mantuvo las tablas relacionadas (incluidas las `*_aux`).
