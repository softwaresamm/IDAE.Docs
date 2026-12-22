---
sidebar_position: 4
release_version: "0.2.0"
release_module: "SAMM NEXT - Seguridad"
---

# Configuración de correo (SMTP y Office 365 OAuth 2.0)

Este documento describe la pantalla **Correo** de SAMM NEXT (`/security/mail-settings`), con la que se configura el envío de correos de la empresa (por ejemplo, el código de doble factor) usando SMTP clásico u Office 365 con OAuth 2.0. Es el equivalente de la configuración de correo de `maestros.aspx` en legacy.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- TODO: agregar el ticket de la funcionalidad "Login" cuando exista en Jira.
- [SO-2332: Correo Office 365 OAuth 2.0 en sammapi](https://softwaresamm.atlassian.net/browse/SO-2332)
- [SO-2333: Correo Office 365 OAuth 2.0 en sammnew](https://softwaresamm.atlassian.net/browse/SO-2333)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.2.0**
:::

| Aplicación    | Versión Mínima | Descripción                              |
| ------------- | -------------- | ---------------------------------------- |
| SAMM NEXT API | >= 0.2.0       | `/api/security/mail-settings`            |
| SAMM NEXT WEB | >= 0.2.0       | Pantalla `/security/mail-settings`       |
| BASE DE DATOS | Release 0.2.0  | Llaves `otros.correo*` en `gen_config`   |

## Requisitos Previos

- Usuario con perfil **1** o con la acción `gen_config/configurarCorreo` concedida (desde el release 0.3.0; antes se exigía perfil 1 o 2). Ver [Navegación y permisos](./navigation.md).
- Para Office 365: una aplicación registrada en Microsoft Entra ID con permiso de envío SMTP y su Tenant ID, Client ID y secreto.

## Configuración

### Paso 1: Elegir el proveedor

Abra **Correo** y elija el proveedor (`correoProveedor`).

#### SMTP (usuario y contraseña)

| Campo | Llave `gen_config` | Descripción |
| --- | --- | --- |
| Servidor | `correoServidor` | Host SMTP |
| Puerto | `correoPuerto` | Puerto SMTP |
| Remitente | `correoRemitente` | Usuario / correo remitente |
| Contraseña | `correoCredenciales` | Contraseña (no se vuelve a mostrar) |
| Usar SSL | `correoCertificado` | `1` = STARTTLS (SSL directo solo en el puerto 465); `0` = STARTTLS si el servidor lo ofrece |

#### Office 365 OAuth 2.0

| Campo | Llave `gen_config` | Descripción |
| --- | --- | --- |
| Tenant ID | `correoTenantId` | Directorio de Entra ID |
| Client ID | `correoClientId` | Aplicación registrada |
| Secreto | `correoClientSecret` | Secreto de la aplicación (no se vuelve a mostrar) |
| Remitente | `correoRemitente` | Buzón desde el que se envía |

Usa credenciales de cliente (alcance `https://outlook.office365.com/.default`) y SMTP XOAUTH2 con STARTTLS en `smtp.office365.com:587`, salvo que se indiquen servidor y puerto.

### Paso 2: Guardar

Los secretos se guardan **cifrados** y nunca se devuelven: la pantalla solo indica si ya hay uno (`hasPassword`, `hasClientSecret`). Dejar el campo vacío al guardar conserva el secreto actual.

### Paso 3: Enviar correo de prueba

Use la acción de prueba: envía un correo al destino indicado o, por defecto, al correo del usuario que la ejecuta. Si falla, el detalle del error SMTP u OAuth se muestra en pantalla (`MAIL_SEND_FAILED`).

## Casos Especiales

:::note Contraseña SMTP de legacy
Legacy guarda `correoCredenciales` en texto plano. SAMM NEXT lee ambos formatos y, al guardar, escribe la contraseña cifrada (prefijo `enc:`). Los valores en texto plano siguen funcionando hasta que se guarde de nuevo. Después de guardar desde SAMM NEXT, el código de correo de legacy leería `enc:...` como contraseña (aceptable: el cliente deja legacy).
:::

El cifrado usa 3DES con la clave de licencia (la misma de `Criptografia.cs` de legacy).

## Resultado Esperado

1. **Configuración guardada** por empresa en `gen_config`.
2. **Correo de prueba** recibido en el destino.
3. **Código 2FA** enviado con el proveedor elegido.

## Resolución de Problemas

### FORBIDDEN al abrir la pantalla

Verifique que el perfil del usuario es 1 o tiene concedida la acción `gen_config/configurarCorreo` (el perfil 2 la recibe con el release 0.3.0).

### MAIL_SEND_FAILED

Confirme que:

- Servidor, puerto y SSL corresponden al proveedor.
- En Office 365, Tenant ID, Client ID y secreto son vigentes y la aplicación puede enviar por SMTP.
- Cambió la clave de licencia: los secretos cifrados con la anterior no pueden descifrarse; vuelva a guardarlos.

### El correo de prueba llega pero el código 2FA no

Revise que el usuario tiene correo registrado y que `seguridad.usarDobleFactor = 1` corresponde a su empresa.
