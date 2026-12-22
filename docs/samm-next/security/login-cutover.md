---
sidebar_position: 2
release_version: "0.2.0"
release_module: "SAMM NEXT - Seguridad"
---

# Pase a SAMM NEXT: release 0.2.0 y reinicio de contraseñas

Este documento describe cómo preparar la base de datos de un cliente para SAMM NEXT: aplicar el release 0.2.0 de `IDAE.SAMM.DBObjects` y ejecutar **una sola vez** el script manual que asigna la contraseña inicial `samm` a todos los usuarios.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- TODO: agregar el ticket de la funcionalidad "Login" cuando exista en Jira.

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.2.0**
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción                          |
| ------------- | -------------- | ------------------------------------ |
| SAMM NEXT API | >= 0.2.0       | Valida contraseñas con PBKDF2        |
| BASE DE DATOS | Release 0.2.0  | `IDAE.SAMM.DBObjects/Releases/0.2.0` |

## Requisitos Previos

- **Copia de seguridad** de la base de datos del cliente.
- Acceso con `sqlcmd` y permisos para modificar el esquema.
- El cliente deja SAMM legacy por completo (pase total por cliente).

:::danger Ventana de exposición y legacy deja de validar
El script deja a **todos los usuarios con la misma contraseña conocida (`samm`)** hasta que cada uno la cambie en su primer ingreso. Mientras tanto, cualquiera que conozca un nombre de usuario puede entrar a su cuenta y cambiarle la contraseña. Ejecute el script justo antes de abrir SAMM NEXT, pida a los usuarios que ingresen cuanto antes y, si es posible, restrinja el acceso a la aplicación durante esa ventana. Además, **SAMM legacy deja de validar a estos usuarios**: las contraseñas pasan a ser hashes PBKDF2 que legacy no entiende.
:::

## Configuración

### Paso 1: Aplicar el release 0.2.0

El release se aplica con `apply-release.ps1` (idempotente: una segunda ejecución no cambia nada). Crea o modifica:

- `seg_usuario.clave` pasa a `varchar(256)` y se agrega `bloqueadoHasta_fh`.
- Tablas `seg_tokenRefresco`, `seg_tokenPersonal` y `seg_codigo2FA`, más 4 procedimientos de 2FA.
- Llaves de `gen_config` (seguridad, correo, doble factor).

Detalle en el [diccionario de datos de seguridad](./data-dictionary.md).

### Paso 2: Ejecutar el script de pase (manual)

El script `Releases/0.2.0/cutover/001_reset_passwords_to_samm.sql` **no** está en `manifest.json` (figura en `manualScripts`) a propósito, para que `apply-release.ps1` nunca reinicie contraseñas de una base que legacy todavía usa. Exige confirmación explícita:

```bash title="Ejecución del script de pase"
sqlcmd -S <servidor> -d <base_de_datos> -E -b -I -v CONFIRM_CUTOVER=YES -i Releases/0.2.0/cutover/001_reset_passwords_to_samm.sql
```

Sin `-v CONFIRM_CUTOVER=YES` el script falla con "Cut-over script not confirmed".

El script, dentro de una transacción:

- Asigna a cada usuario el hash de la contraseña `samm` (PBKDF2-HMAC-SHA512, 100.000 iteraciones).
- Marca `cambiarClave = 1` y actualiza `fechaUltimoCambioClave_fh`.
- Pone `intentosFallidos = 0` y `bloqueadoHasta_fh = NULL`.
- Imprime cuántos usuarios fueron reiniciados.

Comportamientos:

- **Idempotente**: solo toca usuarios cuya `clave` no empieza por `AQAAAA` (aún no es un hash de SAMM NEXT). Una segunda ejecución no sobrescribe la contraseña que un usuario eligió después.
- **Omite usuarios sin contraseña** (`clave` vacía o NULL): legacy ya les negaba el ingreso ("clave no asignada").

:::note Pendiente de decisión
TODO: definir si los usuarios sin contraseña también deben recibir `samm` (en `sn_basica` son los ids 11 y 13).
:::

### Paso 3: Comunicar a los usuarios

Indique usuario y contraseña inicial `samm`. En el primer ingreso el sistema obliga a elegir una contraseña nueva distinta de `samm`.

## Resultado Esperado

1. **Base actualizada** al release 0.2.0.
2. **Todos los usuarios con contraseña** quedan con `samm` y `cambiarClave = 1`.
3. **Primer ingreso** de cada usuario termina en cambio de contraseña obligatorio.

## Resolución de Problemas

### El script falla con "not confirmed"

Verifique que pasó `-v CONFIRM_CUTOVER=YES` a `sqlcmd`.

### Un usuario no puede ingresar con `samm`

Confirme que:

- El usuario tenía contraseña en legacy (si no, fue omitido).
- No ingresó antes y cambió la contraseña (el script no vuelve a sobrescribirla).
- No está inactivo (`accesoActivo = 0`) ni bloqueado temporalmente.

### Error por columna `clave` demasiado corta

Revise que el release 0.2.0 se aplicó antes del script (`seg_usuario.clave` debe ser `varchar(256)`).
