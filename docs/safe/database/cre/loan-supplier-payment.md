---
sidebar_position: 11
title: cre.loanSupplierPayment
description: "Pagos a proveedores hechos con el valor de un crédito: nombre libre del proveedor y monto, sin catálogo de proveedores ni facturas."
tags: [database, cre]
---

# cre.loanSupplierPayment

## Descripción

Pagos a proveedores hechos con el valor de un crédito: nombre libre del proveedor y monto, sin catálogo de proveedores ni facturas.

**Módulo**: Créditos  
**Nombre en base de datos**: `[cre].[loanSupplierPayment]`  
**Origen (migración)**: `app_febancol.dbo.SOL_PROVEEDOR`

## Estructura de la Tabla

| Columna | Tipo | Nulo | Clave | Default | Descripción |
|---------|------|------|-------|---------|-------------|
| name | NVARCHAR(500) | ✓ | - | - | Sin uso |
| id_loan | INT | ✗ | FK | - | Crédito del que sale el pago (legado: Idsolicitud, resuelto por código) |
| supplierName | NVARCHAR(500) | ✗ | - | - | Nombre del proveedor, texto libre (legado: NombreProveedor) |
| amount | INT | ✗ | - | - | Valor pagado al proveedor (legado: Monto) |
| appliedDate | DATETIME2(0) | ✓ | - | - | Fecha en que se generó el movimiento de pago; NULL mientras el crédito no esté EN PROCESO |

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

## Diagrama ER

Tabla y sus relaciones directas (sin las columnas de auditoría).

```mermaid
erDiagram
    cre_loanSupplierPayment {
        int id PK
        int id_loan FK
    }
    cre_loan
    cre_loan ||--o{ cre_loanSupplierPayment : "id_loan"
```

## Relaciones

### Relaciones Salientes (Foreign Keys)

| Columna | Referencia | Constraint |
|---------|------------|------------|
| id_loan | [`cre.loan`](../cre/loan.md).id | `FK__cre__loanSupplierPayment__id_loan` |

### Relaciones Entrantes

*Ninguna tabla referencia a esta tabla.*

## Objetos Relacionados

| Objeto | Tipo |
|--------|------|
| `cre.loanSupplierPayment_act` | Procedimiento |
| `cre.loanSupplierPayment_ins_bulk` | Procedimiento |
| `cre.loanSupplierPayment_sel` | Procedimiento |
| `cre.loanSupplierPayment_sel_by_idLoan` | Procedimiento |
| `cre.loanSupplierPayment_typ` | Tipo tabla |
| `cre.loanSupplierPayment_upd_bulk` | Procedimiento |
| `cre.loanSupplierPayment_view` | Vista |
| `cre.loanSupplierPayment_view_base` | Vista |

## Notas Técnicas

- Se migra con `Migration/36_loanSupplierPayment.sql`, solo inserción (no hay llave natural: un mismo proveedor puede recibir el mismo valor dos veces en un crédito). Se omiten 1.004 de 21.202 renglones cuyo crédito no existe en `cre.loan`.
- El sistema anterior tiene 293 pagos con valor negativo; se migran tal cual para que la suma por crédito coincida con `cre.loan.supplierPayment`.
- En lo migrado, `appliedDate` es la fecha de aprobación del crédito si está EN PROCESO o FINALIZADA; con otro estado queda en NULL.
- Se crea junto con el crédito (SO-2323). Al pasar el crédito a EN PROCESO se genera un movimiento de operación 64 (Pag. Prov.) por cada renglón y se llena `appliedDate`; si ya tiene valor, no se repite.
- La suma de los pagos a proveedores más el capital recogido no puede superar el monto solicitado del crédito.

---

**Nota**: Documentación generada desde el esquema real de la base de datos `pro_safe` con la skill `data-dictionary` (IDAE.ClaudeConfig).
