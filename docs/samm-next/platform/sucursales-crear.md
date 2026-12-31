---
sidebar_position: 8
release_version: "0.31.0"
release_module: "SAMM NEXT - Plataforma"
---

# Sucursales (crear una sucursal)

Este documento describe cómo SAMM NEXT **crea una sucursal** de un tercero (`ter_sucursal`) en MAESTROS › Terceros › Sucursal con el [formulario de alta genérico](./edit-form.md): los campos, la sucursal padre por tercero, el **código jerárquico** que genera el servidor y las reglas. Es la primera entrega (crear). **Editar y desactivar** la sucursal (incluido recodificar su subárbol cuando cambia el padre o el tercero) y las **listas de precios** llegan en el release 0.37.0 y se describen en [Formulario de alta genérico](./edit-form.md) (sección «Sucursales (release 0.37.0)»); el formulario ahora incluye el campo «Listas de precios», también al crear. Duplicar, unificar y la hoja de vida son entregas posteriores.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- TODO: agregar el ticket de la funcionalidad "Crear sucursal" (`SO-____`) cuando exista en Jira.
- [Formulario de alta genérico](./edit-form.md), [Terceros](./third-parties.md) (la sucursal predeterminada de un cliente usa el mismo generador de código), [Pestaña de edición](./edit-tab.md) y [Sucursales: jerarquía](./sucursales-hijas.md).

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.31.0**
:::

| Aplicación    | Versión Mínima                          | Descripción                                                                                                              |
| ------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| SAMM NEXT API | >= 0.31.0                               | `SucursalCreateHook` y el generador compartido `BranchCode`: código jerárquico bajo bloqueo en la misma transacción; código libre único |
| SAMM NEXT WEB | >= 0.31.0                               | `/forms/ter_sucursal/new`: padre en árbol que depende del tercero y sugerencias del tercero (zona, estado, contacto, teléfono, dirección, email, fax) |
| BASE DE DATOS | Release 0.31.0 de `IDAE.SAMM.DBObjects` | `lkp_ter_sucursal_padre`, `lkp_seg_usuario_cargo`, propiedades de sugerencia en `lkp_ter_tercero`, semilla y etiquetas de `ter_sucursal` (DML 093 y 094) |

## Requisitos Previos

- Aplicar el release `0.31.0` (después del `0.30.0`). Los scripts son idempotentes.
- El perfil necesita la acción `crear` del formulario `ter_sucursal` (fila 829) **y** el permiso de la pestaña de edición «Info Basica» (fila 70), según la [regla de la pestaña de edición](./edit-tab.md). Hoy los tiene el perfil 2 (Administrador); el perfil 1 pasa siempre. **El release no concede permisos.**

## Cómo crear una sucursal

1. Abrir MAESTROS › Terceros › Sucursal y pulsar **Nuevo** (o ir a `/forms/ter_sucursal/new`).
2. Completar los campos:

| Campo                  | Obligatorio | Detalle                                                                                              |
| ---------------------- | ----------- | ---------------------------------------------------------------------------------------------------- |
| Nombre de la sucursal  | Sí          | Hasta 300 caracteres                                                                                  |
| Tercero                | Sí          | Cualquier tercero activo de la empresa. Al elegirlo se **sugieren** zona, estado, contacto, teléfono, dirección, email y fax del tercero; se pueden cambiar |
| Sucursal padre         | No          | Árbol de las sucursales activas **de ese tercero**; está deshabilitado hasta elegir el tercero y se borra si cambia el tercero. Vacío = sucursal raíz |
| Código                 | No          | Código propio, hasta 100 caracteres; si se escribe no puede repetirse entre las sucursales **activas** de la empresa |
| Zona, Estado           | Sí          | Combos de los registros activos de la empresa (la zona en árbol)                                      |
| Dirección              | Sí          | Hasta 300 caracteres                                                                                  |
| Teléfono               | Sí          | Hasta 100 caracteres                                                                                  |
| Contacto, Email, Fax   | No          | Hasta 100 caracteres; el email se valida                                                              |
| Asesor                 | No          | Usuarios habilitados cuyo cargo es comercial. Quien crea puede asignarse a sí mismo                   |
| Técnico                | No          | Usuarios habilitados cuyo cargo es técnico                                                            |

3. Pulsar **Guardar y volver** o **Guardar y crear otro**.

## Código jerárquico

El campo **Código jerárquico** (`codigorecursiva`) no se escribe: lo genera el servidor **en la misma transacción** que crea la sucursal, bajo un bloqueo por grupo de hermanas, de modo que dos altas simultáneas bajo el mismo padre nunca obtienen el mismo número.

- Sucursal raíz: `<NIT del tercero>-NNN`. Sucursal hija: `<código jerárquico del padre>-NNN`.
- `NNN` es el **mayor sufijo numérico entre todas las hermanas, activas e inactivas, más 1**, con al menos 3 dígitos (pasa de 999 sin truncar). Los huecos no se rellenan. Hermanas = las sucursales del mismo tercero con el mismo padre (las raíces tienen padre 0). Un sufijo que no es número se ignora.
- Sin NIT, o con un padre sin código, el código es solo el número.
- La grilla mantiene oculto este código; el detalle lo muestra.
- La sucursal predeterminada de un cliente nuevo (`<NIT>-1`) usa el mismo generador y sigue obteniendo `<NIT>-001`.

## Reglas

- **Padre.** Debe ser una sucursal activa del **mismo tercero** y de la empresa; de otro tercero, inactiva o inexistente se rechaza con `400` (en legacy era solo un filtro de pantalla). El servidor lo revalida con `lkp_ter_sucursal_padre`. Los datos existentes no se tocan.
- **Código libre.** Es una regla nueva (legacy solo la validaba al importar): el `400` nombra la sucursal y el tercero que ya lo usan. Los repetidos que ya existen se conservan.
- **Marcas de venta, soporte y alquiler.** No se piden: se guardan en No, como legacy. Se decidirán en la edición o en alquiler.
- **Listas de precios.** Este formulario no las guarda (legacy tampoco lo hacía al crear).
- **Permisos.** `crear` + pestaña de edición; sin alguno de los dos, `403`. No hay permisos por tercero ni por sucursal.
- **Atomicidad.** Si algo falla (el código, la fila) no queda nada.

## Herramientas MCP

`security_get_form_fields` describe el formulario (el padre con `tree` y `dependsOn`), `security_list_form_field_options` lista el padre pasando `parent` = el tercero, y `security_create_form_row` crea la sucursal; sus descripciones advierten de que el código jerárquico lo genera el servidor. No es idempotente.

## Cambios frente a legacy

| Tema | Legacy | SAMM NEXT |
| ---- | ------ | --------- |
| Numeración | Cuenta + 1 con retroceso, sin bloqueo; podía repetir códigos | Mayor sufijo + 1 entre todas las hermanas, bajo bloqueo y en la misma transacción |
| Padre de otro tercero | Solo filtro de pantalla | `400` en el servidor |
| Código libre | Solo en la importación | Único entre activas al crear |
| Largos | 100 en pantalla | Los de la base (300 nombre y dirección; 100 el resto) |
| Sugerencias del tercero | No | Zona, estado, contacto, teléfono, dirección, email y fax |
| Listas de precios | Se intentaban guardar con el id en 0 y no se guardaban | Fuera de este formulario |

## Fuera de alcance

- Editar (incluido recodificar el subárbol), duplicar, unificar, hoja de vida, ver tercero y las pestañas 87, 91 y 92.
- Crear desde la pestaña Sucursales del tercero o la pestaña 1961 con datos prellenados.
- Listas de precios de la sucursal y la restricción `CotClientesAsociados` (junto con la edición del tercero).
- Importar, exportar e imprimir.
