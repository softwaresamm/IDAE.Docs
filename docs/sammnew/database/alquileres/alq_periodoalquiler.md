---
sidebar_position: 4
title: alq_periodoalquiler
description: Tabla alq_periodoalquiler del módulo Alquileres
tags: [database, alq]
---

# alq_periodoalquiler

## Descripción

Tabla alq_periodoalquiler del módulo Alquileres.

**Módulo**: Alquileres  
**Prefijo**: `alq_`

## Estructura de la Tabla

| Columna | Tipo | Nulo | Clave | Descripción |
|---------|------|------|-------|-------------|
| periodoalquiler | VARCHAR | ✗ | - | - |
| periodoalquiler_codigo | VARCHAR | ✓ | - | - |

### Valores

Los ids deben coincidir con `enu_periodoAlquiler` de `samm_logica`. En pantalla el nombre se toma de los recursos de la aplicación (por ejemplo `Mes Dias` para `mes` y `Mes Contable` para `mesCalendario`).

| id | periodoalquiler | periodoalquiler_codigo | Cobro |
|----|-----------------|------------------------|-------|
| 1 | Hora-horómetro | hora | Diferencia de horómetro entre despacho y devolución |
| 2 | Día | dia | Días calendario |
| 3 | Mes | mes | Valor mensual / 30 × días |
| 4 | Semana | semana | Valor semanal / 7 × días |
| 5 | Mes Calendario | mesCalendario | Mes calendario |
| 6 | Unidad | unidad | Por unidad |
| 7 | Hora | horaTranscurrida | Horas transcurridas entre despacho y devolución (SO-2297) |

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

*Esta tabla no tiene relaciones salientes definidas.*

### Relaciones Entrantes

*Esta tabla puede ser referenciada por otras tablas del sistema.*

## Notas Técnicas

- Esta tabla forma parte del módulo Alquileres
- Nombre real en base de datos: `alq_periodoalquiler`

## Ejemplos de Uso

```sql
-- Consulta básica
SELECT * FROM [alq_periodoalquiler] WHERE active = 1;

-- Consulta con joins
SELECT t.*, u.usuario
FROM [alq_periodoalquiler] t
LEFT JOIN seg_usuario u ON t.id_usuario_creo = u.id
WHERE t.active = 1
ORDER BY t.id DESC;
```

---

**Nota**: Documentación generada desde el esquema real de la base de datos `sn_dev`.
