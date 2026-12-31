---
sidebar_position: 9
title: gen_empresa
description: Tabla gen_empresa del módulo General / Configuración
tags: [database, gen]
---

# gen_empresa

## Descripción

Tabla gen_empresa del módulo General / Configuración.

**Módulo**: General / Configuración  
**Prefijo**: `gen_`

## Estructura de la Tabla

| Columna | Tipo | Nulo | Clave | Descripción |
|---------|------|------|-------|-------------|
| empresa | VARCHAR | ✗ | - | - |
| empresa_codigo | VARCHAR | ✓ | - | - |
| codigo | VARCHAR | ✗ | - | - |
| costoAdministrativoMes | MONEY | ✗ | - | - |
| id_empresa | INTEGER | ✗ | FK | - |
| esBase | BIT | ✗ | - | Empresa base (SAMM NEXT, release 0.39.0). Valor por defecto 0 (`DF_gen_empresa_esBase`). Solo una empresa activa puede ser base (índice único filtrado `UX_gen_empresa_esBase`). La empresa base es la fuente de los datos básicos de toda empresa nueva, no cuenta contra el límite de la licencia y no se puede desactivar |

### Columnas de Auditoría

Todas las tablas incluyen estas columnas estándar:

| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | INTEGER | Clave primaria auto-incremental |
| active | BIT | Registro activo (soft delete) |
| id_usuario_creo | INTEGER | Usuario que creó el registro |
| id_usuario_modifico | INTEGER | Usuario que modificó el registro |
| fechaCreacion | DATETIME | Fecha y hora de creación |
| fechaModificacion | DATETIME | Fecha y hora de última modificación |
| uid | VARCHAR | Control multiempresa (User ID) |
| eid | VARCHAR | Control multiempresa (Entity ID) |

## Relaciones

### Relaciones Salientes (Foreign Keys)

- **id_empresa** → [gen_empresa](../general/gen_empresa) - Referencia a gen_empresa

### Relaciones Entrantes

*Esta tabla puede ser referenciada por otras tablas del sistema.*

## Notas Técnicas

- Esta tabla forma parte del módulo General / Configuración
- Nombre real en base de datos: `gen_empresa`
- **SAMM NEXT (release 0.39.0)**: `codigo` y `uid` de una empresa nueva valen `<licencia>_<id>`; el release normaliza las empresas existentes cuyo `uid` no tenía guion bajo (`DML/104`). Una empresa nueva siempre es raíz (`id_empresa = 0`).
- Procedimiento nuevo `ins_gen_empresa_datosBase(@p_eid_origen, @p_eid_destino, @p_uid, @p_id_usuario, @p_devolverResumen)`: siembra una empresa nueva con los datos básicos de la empresa base, copiando cada fila de las tablas de la siembra con un id nuevo y reescribiendo las referencias entre ellas. Lo llama la API dentro de la transacción de creación (no abre transacción propia); la empresa destino debe estar vacía en esas tablas (si no, error 50020) y la lista de tablas figura dentro del procedimiento. Detalle funcional en [Empresas](../../../samm-next/platform/empresas.md).
- Los procedimientos `ins_gen_empresa`, `upd_gen_empresa` y `act_gen_empresa` se recrearon con el mismo cuerpo y con `ANSI_NULLS` y `QUOTED_IDENTIFIER` en `ON`, requisito del índice único filtrado.

## Ejemplos de Uso

```sql
-- Consulta básica
SELECT * FROM [gen_empresa] WHERE active = 1;

-- Consulta con joins
SELECT t.*, u.usuario
FROM [gen_empresa] t
LEFT JOIN seg_usuario u ON t.id_usuario_creo = u.id
WHERE t.active = 1
ORDER BY t.id DESC;
```

---

**Nota**: Documentación generada desde el esquema real de la base de datos `sn_dev`.
