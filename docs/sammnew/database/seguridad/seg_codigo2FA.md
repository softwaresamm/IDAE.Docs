---
sidebar_position: 16
title: seg_codigo2FA
description: Tabla seg_codigo2FA del módulo Seguridad
tags: [database, seg]
---

# seg_codigo2FA

## Descripción

Códigos de un solo uso que SAMM envía por correo para la verificación en dos pasos del inicio de sesión. El código se guarda cifrado (hash con sal), nunca en texto claro. Solo hay un código activo por usuario: al generar uno nuevo se invalidan los anteriores.

**Módulo**: Seguridad  
**Prefijo**: `seg_`

Funcionalidad: [Verificación en dos pasos por correo en el inicio de sesión](../../email-two-factor-login.md).

## Estructura de la Tabla

| Columna | Tipo | Nulo | Clave | Descripción |
|---------|------|------|-------|-------------|
| codigo2FA | VARCHAR(200) | ✗ | - | Hash con sal del código de 6 dígitos enviado al usuario |
| codigo2FA_codigo | VARCHAR(100) | ✓ | - | Columna de código estándar de las tablas SAMM; no se usa en esta tabla |
| id_usuario | INTEGER | ✗ | FK | Usuario al que se le envió el código |
| expiracion_fh | DATETIME | ✗ | - | Fecha y hora en que vence el código (10 minutos después de generarlo) |
| intentos | INTEGER | ✗ | - | Intentos fallidos de digitación; al llegar a 5 el código se invalida (por defecto 0) |
| usado | BIT | ✗ | - | Indica que el código ya fue usado o invalidado (por defecto 0) |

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

## Índices

| Índice | Columnas | Descripción |
|--------|----------|-------------|
| PK_seg_codigo2FA | id | Clave primaria |
| IX_seg_codigo2FA | eid | Búsqueda por empresa |
| IX_seg_codigo2FA_id_usuario | id_usuario, usado | Búsqueda del código vigente de un usuario |

## Relaciones

### Relaciones Salientes (Foreign Keys)

- **id_usuario** → [seg_usuario](../seguridad/seg_usuario) - Referencia a seg_usuario (`FK_seg_codigo2FA_seg_usuario`)

### Relaciones Entrantes

*Esta tabla no es referenciada por otras tablas.*

## Notas Técnicas

- Esta tabla forma parte del módulo Seguridad
- Nombre real en base de datos: `seg_codigo2FA`
- Se crea con `capadatos/sps/SO_2304/SO_2304_1.sql`; los procedimientos propios (`_generarCodigo2FA`, `_obtenerCodigo2FAVigente`, `_incrementarIntentosCodigo2FA`, `_invalidarCodigo2FA`) están en `SO_2304_2.sql`
- Solo se usa cuando `usarDobleFactor` (módulo `seguridad` de `gen_config`) está activo

## Ejemplos de Uso

```sql
-- Código vigente de un usuario
SELECT TOP 1 id, expiracion_fh, intentos
FROM [seg_codigo2FA]
WHERE id_usuario = 1 AND usado = 0 AND active = 1
ORDER BY id DESC;
```

---

**Nota**: Documentación generada desde el esquema real de la base de datos `sw_publicado`.
