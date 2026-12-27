---
sidebar_position: 5
release_version: "0.15.0"
release_module: "SAMM NEXT - Plataforma"
---

# Terceros (crear un tercero)

Este documento describe cómo SAMM NEXT **crea un tercero** (`ter_tercero`) en MAESTROS › Terceros con el [formulario de alta genérico](./edit-form.md): los campos, las reglas según el tipo de tercero, el NIT y la **sucursal predeterminada** de un cliente. Es la primera entrega (S1). Editar, duplicar, desactivar, las listas de precios y sectores (S2), el contacto comercial automático (S3) y la cotización de prospecto (S4) son entregas posteriores.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- TODO: agregar el ticket de la funcionalidad "Crear tercero" (`SO-____`) cuando exista en Jira.
- [Formulario de alta genérico](./edit-form.md): reglas del motor (ganchos, condiciones sobre varios campos, elección Sí/No).

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.15.0**
:::

| Aplicación    | Versión Mínima                          | Descripción                                                                                                        |
| ------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| SAMM NEXT API | >= 0.15.0                               | `POST /api/forms/ter_tercero/rows` con obligatorios por tipo, NIT con formato y único, y sucursal `NIT-1` del cliente |
| SAMM NEXT WEB | >= 0.15.0                               | `/forms/ter_tercero/new` con los cinco tipos como elección Sí / No y campos que aparecen o se exigen según el tipo |
| BASE DE DATOS | Release 0.15.0 de `IDAE.SAMM.DBObjects` | `_columnas.eleccionExplicitaNext`, cuatro `lkp_*` y semilla del formulario (DML 048 y 049) |

## Requisitos Previos

- Aplicar el release `0.15.0` (después del `0.14.0`). Los scripts son idempotentes.
- El perfil necesita la acción `crear` del formulario `ter_tercero` (fila 825). Hoy la tiene el perfil 2 (Administrador); el perfil 1 pasa siempre. **El release no concede permisos.** No hay permisos por tipo de tercero.

## Cómo crear un tercero

1. Abrir MAESTROS › Terceros y pulsar **Nuevo** (o ir a `/forms/ter_tercero/new`).
2. Responder **Sí o No** en los cinco tipos (no hay valor por defecto): Es cliente, Es proveedor, Es transportador, Es fabricante, Es prospecto.
3. Completar los campos. Lo obligatorio depende de los tipos:

| Campo                  | Siempre | Si algún tipo es Sí | Si ningún tipo es Sí | Detalle                                                                         |
| ---------------------- | ------- | ------------------- | -------------------- | ------------------------------------------------------------------------------- |
| Tercero                | Sí      |                     |                      | Hasta 300 caracteres                                                             |
| Teléfono               | Sí      |                     |                      | Hasta 100 caracteres                                                             |
| Nombre corto           |         | Sí                  | No                   | Hasta 100 caracteres                                                             |
| NIT                    |         | Sí                  | No                   | Hasta **98** caracteres; de 6 a 10 dígitos; **único entre los terceros activos** de la empresa (cualquier tipo) |
| Naturaleza, Estado, Zona |       | Sí                  | No                   | Combos de los registros activos de la empresa                                    |
| Dirección              |         | Sí                  | No                   | Hasta 300 caracteres                                                             |
| Contacto               |         | No                  | **Sí**               | Hasta 100 caracteres                                                             |
| Código, Fax, Email, Website, Representante, Clasificación (50), Notas | No | No      | No                   | Email con formato válido; Notas hasta 8000 caracteres                            |
| Forma de pago, Días de entrega | No |                    |                      | **Solo se muestran si es proveedor**; una forma de pago vacía u oculta se guarda `0` (la fila marcador, como en legacy; un `NULL` haría desaparecer el tercero de la grilla) y los días de entrega vacíos, `NULL`         |

4. Pulsar **Guardar y ver detalle** o **Guardar y crear otro**.

## Reglas

- **Prospecto.** Un prospecto no puede ser a la vez cliente, proveedor, transportador ni fabricante: el servidor responde `400` en los interruptores que estén en Sí. Al responder Sí a «Es prospecto», la pantalla pone los otros cuatro en No. Cliente, proveedor, transportador y fabricante sí pueden combinarse entre sí.
- **NIT.** Debe cumplir la expresión regular `^\d{6,10}$` (de 6 a 10 dígitos, sin puntos ni guiones; es la misma para todas las empresas y ya no se lee de la configuración `validacionNit`) y no repetir el NIT de un tercero **activo** de la misma empresa, sea cual sea su tipo. Un tercero inactivo no cuenta. Es una regla nueva: legacy solo comparaba cuatro tipos y también bloqueaba los inactivos. Los grupos de NIT repetidos que ya existen no se tocan: la regla se aplica a los registros nuevos. No hay dígito de verificación. Un tercero sin tipo puede quedar sin NIT.
- **Empresa propia.** El campo «Es empresa propia» no se pide: siempre se guarda en No.
- **Sucursal predeterminada.** Solo un **cliente** (Es cliente = Sí) recibe, en la misma transacción, una sucursal con el nombre del tercero y el código **`<NIT>-1`** (código recursivo `<NIT>-001`), con zona, estado, contacto, teléfono, fax, email y dirección copiados del tercero y sin las marcas de venta, soporte ni alquiler. Un proveedor, un prospecto, un transportador o un fabricante que no sea cliente no recibe sucursal. Si la sucursal no se puede guardar, tampoco se crea el tercero. Legacy creaba una sucursal para cualquier tercero.
- **Permisos.** Crear la sucursal solo necesita la acción `crear` del tercero.
- **Combos.** Zona (plana, sin jerarquía por ahora), estado, naturaleza y forma de pago listan solo registros activos de la empresa de trabajo; uno inactivo o de otra empresa se rechaza con `400`.

## Herramientas MCP

`security_get_form_fields` describe el formulario (incluye `explicitChoice`, `exclusiveLeader` y condiciones con `fields`) y `security_create_form_row` crea el tercero; su descripción advierte del efecto secundario (la sucursal del cliente). No es idempotente.

## Fuera de alcance

- Editar, duplicar y desactivar terceros; importar y exportar.
- Listas de precios y sectores del tercero (S2), contacto comercial automático (S3) y cotización de prospecto (S4).
- Dígito de verificación del NIT.
