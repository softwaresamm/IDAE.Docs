---
sidebar_position: 9
release_version: "0.14.0"
release_module: "SAMM NEXT - Seguridad"
---

# Perfiles (crear un perfil)

Este documento describe cómo SAMM NEXT **crea un perfil** (`seg_perfil`) en SEGURIDAD › Perfiles con el [formulario de alta genérico](../platform/edit-form.md). Un perfil es el conjunto de permisos que se asigna a los usuarios; asignar esos permisos se hace en la pestaña **Permisos** (ver [Acciones y permisos de perfil](./actions.md)). Editar, duplicar, desactivar, importar, exportar y las pestañas «Bloque Home» y «Estados» son entregas posteriores.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- TODO: agregar el ticket de la funcionalidad "Crear perfil" (`SO-____`) cuando exista en Jira.
- [Formulario de alta genérico](../platform/edit-form.md): campos, validaciones y herramientas MCP.

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.14.0**
:::

| Aplicación    | Versión Mínima                         | Descripción                                                                                       |
| ------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------- |
| SAMM NEXT API | >= 0.14.0                              | `POST /api/forms/seg_perfil/rows` (eid `01`, nombre único, cliente/proveedor excluyentes)          |
| SAMM NEXT WEB | >= 0.14.0                              | `/forms/seg_perfil/new` y, al guardar, `/security/profiles/{id}?tab=inc_menu`                      |
| BASE DE DATOS | Release 0.14.0 de `IDAE.SAMM.DBObjects` | `_columnas.excluyenteNext` y semilla del formulario `seg_perfil` (DML 046 y 047)                   |

## Requisitos Previos

- Aplicar el release `0.14.0` (después del `0.13.0`). Los scripts son idempotentes.
- El perfil necesita la acción `crear` del formulario `seg_perfil` (fila 813). Hoy la tiene el perfil 2 (Administrador); el perfil 1 pasa siempre. **El release no concede permisos.**

## Cómo crear un perfil

1. Abrir SEGURIDAD › Perfiles y pulsar **Nuevo** (o ir a `/forms/seg_perfil/new`).
2. Completar el formulario:

| Campo             | Obligatorio | Regla                                                                                      |
| ----------------- | ----------- | ------------------------------------------------------------------------------------------ |
| Perfil            | Sí          | Hasta 300 caracteres. No puede repetir el nombre de otro perfil **activo** (no distingue mayúsculas) |
| Código            | No          | Hasta 100 caracteres                                                                        |
| Descripción       | No          | Hasta 300 caracteres                                                                        |
| Mostrar botones   | Interruptor | Empieza encendido                                                                           |
| Para cliente      | Interruptor | Empieza apagado                                                                             |
| Para proveedor    | Interruptor | Empieza apagado. No puede estar encendido junto con «Para cliente»                          |

3. Pulsar **Guardar y asignar permisos**: el perfil se crea y se abre en la pestaña **Permisos**.

## Reglas

- **Un perfil nuevo no tiene permisos ni usuarios.** No se copian permisos de otro perfil al crear (la copia seguirá en `duplicar`, que tendrá su propio plan por el riesgo de escalar permisos). Hasta que se le concedan acciones, quien tenga ese perfil no ve ni puede hacer nada.
- **Empresa:** los perfiles son compartidos por todas las empresas (`_tablas.esMultiempresa = 0`): la fila se guarda siempre con `eid = '01'`, sin importar la empresa de trabajo de quien la crea. El nombre se compara entre los perfiles activos de esa empresa.
- **Nombre único:** se compara con la intercalación de la base de datos, que no distingue mayúsculas. Un perfil desactivado no cuenta, así que su nombre se puede reutilizar. Como la intercalación sí distingue tildes, «Técnico» y «Tecnico» serían perfiles distintos.
- **Cliente o proveedor, nunca ambos.** Legacy solo lo impedía en el navegador; ahora el servidor también responde `400` con un error en ambos interruptores. «Interno» es un perfil con los dos apagados.
- **Quién puede asignar el perfil a usuarios:** no cambia; sigue vigente la regla «solo el perfil 1 asigna el perfil 1».
- **Sin límite** en el número de perfiles (legacy no tenía).
- La selección múltiple de subtipos de documento (`seg_perfil_subtipoDocumento`) no forma parte de este formulario.

## Permisos y respuestas

| Acción            | Permiso                    | Quién                                          | Respuestas                                                                                  |
| ----------------- | -------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Crear un perfil   | `seg_perfil` + `crear` (813) | Cualquier perfil con `crear` (hoy el 2; el 1 pasa) | `201` con `{ id }`; `403` sin acceso o sin `crear`; `404` formulario no habilitado; `400` nombre repetido, falta el nombre, valor demasiado largo o cliente y proveedor a la vez |

## Herramientas MCP

`security_get_form_fields` (control `seg_perfil`) describe los campos y `security_create_form_row` crea el perfil con el mismo permiso. La descripción de la herramienta de creación avisa que **un perfil nuevo empieza sin permisos** y que la herramienta no es idempotente.

## Cambios frente a legacy

| Legacy                                                                 | SAMM NEXT                                                                  |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Nombre de hasta 100 caracteres en pantalla (la columna admite 300)      | Hasta 300                                                                   |
| Sin control de nombres repetidos                                        | Nombre único entre los perfiles activos, sin distinguir mayúsculas          |
| Cliente y proveedor excluyentes solo con JavaScript (`formularios.js`)  | También en el servidor (`400`)                                              |
| Cliente, proveedor y «Mostrar botones» como listas Sí/No obligatorias   | Interruptores; «Mostrar botones» empieza encendido, los otros apagados      |
| `eid` = la empresa de trabajo en una tabla que no es multiempresa       | `eid = '01'` siempre                                                        |
| Tras guardar, el formulario legacy quedaba en el perfil sin guía        | Se abre la pestaña Permisos del perfil nuevo                                |

## Fuera de alcance

Editar, duplicar (copiar permisos de otro perfil), desactivar, importar, exportar, imprimir, PDF, las pestañas «Bloque Home» y «Estados», y los subtipos de documento del perfil.
