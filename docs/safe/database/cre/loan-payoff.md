---
sidebar_position: 7
title: cre.loanPayoff
description: "Créditos recogidos (cancelados) con el valor de un crédito nuevo: cada fila une el crédito nuevo con un crédito vigente del mismo asociado cuyo saldo de capital se cancela."
tags: [database, cre]
---

# cre.loanPayoff

## Descripción

Créditos recogidos (cancelados) con el valor de un crédito nuevo: cada fila une el crédito nuevo con un crédito vigente del mismo asociado cuyo saldo de capital se cancela.

**Módulo**: Créditos  
**Nombre en base de datos**: `[cre].[loanPayoff]`  
**Origen (migración)**: `app_febancol.dbo.SOL_RECOGIDA (sin migración; solo aplica a créditos creados en la web)`

## Estructura de la Tabla

| Columna | Tipo | Nulo | Clave | Default | Descripción |
|---------|------|------|-------|---------|-------------|
| name | NVARCHAR(500) | ✓ | - | - | Sin uso |
| id_loan | INT | ✗ | FK, UQ | - | Crédito nuevo que paga (cre.loan) |
| id_paidLoan | INT | ✗ | FK, UQ | - | Crédito vigente que se recoge (cre.loan) |
| capitalAmount | INT | ✗ | - | - | Saldo de capital del crédito recogido al crear el crédito nuevo |
| appliedDate | DATETIME2(0) | ✓ | - | - | Fecha en que se aplicó la cancelación; NULL mientras el crédito nuevo no esté EN PROCESO |

### Columnas Estándar

| Columna | Tipo | Nulo | Descripción |
|---------|------|------|-------------|
| id | INT | ✗ | Clave primaria auto-incremental |
| uid | NVARCHAR(500) | ✗ | Control multiempresa (User ID) |
| eid | NVARCHAR(50) | ✗ | Control multiempresa (Entity ID) |
| id_user_creator | INT | ✓ | Usuario que creó el registro |
| id_user_modifier | INT | ✓ | Usuario que modificó el registro por última vez |
| dateCreation | DATETIME2(0) | ✓ | Fecha y hora de creación |
| dateModification | DATETIME2(0) | ✓ | Fecha y hora de última modificación |
| isActive | BIT | ✗ | Registro activo (borrado lógico) |
| isWebUpdated | BIT | ✗ | Actualizado desde la web (legado: ActuWeb) |
| isWebCreated | BIT | ✗ | Creado desde la web (legado: CreaWeb) |

### Índices Únicos

- `UQ__cre__loanPayoff__id_loan__id_paidLoan` (id_loan, id_paidLoan) — filtro `([isActive]=(1))`

## Diagrama ER

Tabla y sus relaciones directas (sin las columnas de auditoría).

```mermaid
erDiagram
    cre_loanPayoff {
        int id PK
        int id_loan FK,UK
        int id_paidLoan FK,UK
    }
    cre_loan
    cre_loan ||--o{ cre_loanPayoff : "id_loan"
    cre_loan ||--o{ cre_loanPayoff : "id_paidLoan"
```

## Relaciones

### Relaciones Salientes (Foreign Keys)

| Columna | Referencia | Constraint |
|---------|------------|------------|
| id_loan | [`cre.loan`](../cre/loan.md).id | `FK__cre__loanPayoff__id_loan` |
| id_paidLoan | [`cre.loan`](../cre/loan.md).id | `FK__cre__loanPayoff__id_paidLoan` |

### Relaciones Entrantes

*Ninguna tabla referencia a esta tabla.*

## Objetos Relacionados

| Objeto | Tipo |
|--------|------|
| `cre.loanPayoff_act` | Procedimiento |
| `cre.loanPayoff_ins_bulk` | Procedimiento |
| `cre.loanPayoff_sel` | Procedimiento |
| `cre.loanPayoff_sel_by_idLoan` | Procedimiento |
| `cre.loanPayoff_typ` | Tipo tabla |
| `cre.loanPayoff_upd_bulk` | Procedimiento |
| `cre.loanPayoff_view` | Vista |
| `cre.loanPayoff_view_base` | Vista |

## Notas Técnicas

- Se crea junto con el crédito nuevo (SO-2323). `capitalAmount` toma el saldo de capital del crédito recogido en ese momento.
- Al pasar el crédito nuevo a EN PROCESO se cancela el saldo vigente del crédito recogido (movimiento de operación 48, cuotas pendientes en PAGADA, saldo 0 y estado FINALIZADA) y se llena `appliedDate`. Si `appliedDate` ya tiene valor, no se vuelve a aplicar.
- Índice único filtrado sobre (`id_loan`, `id_paidLoan`) para los registros activos: un crédito no se recoge dos veces en el mismo crédito nuevo.

---

**Nota**: Documentación generada desde el esquema real de la base de datos `pro_safe` con la skill `data-dictionary` (IDAE.ClaudeConfig).
