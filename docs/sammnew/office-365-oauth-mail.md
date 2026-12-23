---
sidebar_position: 10
release_version: "7.1.30.0"
release_module: "SAMM New"
---

# Envío de Correo por Office 365 con OAuth 2.0

Este documento describe cómo configurar el envío de correo de SAMM a través de **Office 365 con OAuth 2.0**, para las empresas cuyo correo saliente ya no puede autenticarse con usuario y contraseña porque Microsoft bloquea la autenticación básica de SMTP. La opción es **por empresa**: las empresas que no la activan siguen enviando correo con usuario y contraseña, sin ningún cambio.

## Referencias

- [SO-2332: Permitir enviar correos por Office 365 con OAuth 2.0 configurable por cliente (SAMM API)](https://softwaresamm.atlassian.net/browse/SO-2332)
- [SO-2333: Agregar configuración de correo Office 365 con OAuth 2.0 por cliente (SAMM New)](https://softwaresamm.atlassian.net/browse/SO-2333)

## Información de Versiones

### Versión de Lanzamiento

:::info **SN 7.1.30.0 · SA 1.2.40.0**
:::

:::warning Versión provisional
Las versiones de lanzamiento son provisionales hasta que el tester confirme el release que incluye SO-2332 y SO-2333.
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción                                          |
| ------------- | -------------- | ---------------------------------------------------- |
| SAMMNEW       | >= 7.1.30.0    | Aplicación web (pantalla de parámetros)              |
| SAMMAPI       | >= 1.2.40.0    | API principal (envío de correo con OAuth 2.0)        |
| BASE DE DATOS | Script `SO_2332_1` | Parámetros de correo en `gen_config`             |

## Requisitos Previos

Antes de iniciar la configuración, asegúrese de tener:

- Las aplicaciones actualizadas a las versiones mínimas indicadas
- El script `capadatos/sps/SO_2332/SO_2332_1.sql` ejecutado en la base de datos de la empresa
- Un usuario con perfil administrador de SAMM y acceso a `configuracion > aplicacion > parametros generales`
- Un tenant de Microsoft 365 con **Exchange Online** y un buzón con licencia que será el remitente
- Un administrador del tenant que pueda registrar aplicaciones en Microsoft Entra ID y ejecutar comandos de Exchange Online PowerShell
- El correo saliente de la empresa ya configurado (servidor, remitente, certificado y puerto) en la pestaña **Otros Parametros**

:::important Importante
Cada empresa usa su **propio tenant y su propia aplicación registrada**: el Tenant ID, el Client ID y el secreto son distintos por cliente. Registre la aplicación y los permisos en Microsoft **antes** de cambiar la autenticación en SAMM; si se cambia antes, los correos fallarán hasta completar la configuración.
:::

## Información del Servicio

No aplica para esta funcionalidad. El envío sigue usando los servicios de correo existentes de SAMM API; solo cambia la forma de autenticarse ante Office 365.

## Configuración

### Paso 1: Ejecutar el script de base de datos

Ejecute `capadatos/sps/SO_2332/SO_2332_1.sql` en la base de datos de la empresa. El script crea, para cada empresa que ya tiene configurado el correo remitente, los parámetros del módulo `otros` en `gen_config`:

| Parámetro            | Valor inicial | Descripción                                                              |
| -------------------- | ------------- | ------------------------------------------------------------------------ |
| `correoProveedor`    | `SMTP`        | `SMTP` usa usuario y contraseña; `O365_OAUTH` usa Office 365 con OAuth 2.0 |
| `correoTenantId`     | vacío         | Tenant ID (identificador del directorio) del cliente                     |
| `correoClientId`     | vacío         | Client ID (identificador de la aplicación) registrada en Entra ID        |
| `correoClientSecret` | vacío         | Secreto de la aplicación; se guarda **cifrado**                          |

:::tip Consejo
El script se puede ejecutar más de una vez sin duplicar filas. Después de ejecutarlo, todas las empresas quedan con `SMTP`, por lo que el envío de correo no cambia hasta que el administrador elija OAuth 2.0.
:::

### Paso 2: Registrar la aplicación en Microsoft Entra ID

Con un administrador del tenant del cliente, en [Microsoft Entra](https://entra.microsoft.com):

1. Cree un registro de aplicación en **Identity > Applications > App registrations**. Anote el **Application (client) ID** y el **Directory (tenant) ID**.
2. En **Certificates & secrets**, cree un **client secret** y copie su valor (solo se muestra una vez). Defina una fecha de vencimiento y anótela para renovarlo a tiempo.
3. En **API permissions > Add a permission > APIs my organization uses**, busque **Office 365 Exchange Online**, elija **Application permissions** y agregue **`SMTP.SendAsApp`**. Luego presione **Grant admin consent**.

### Paso 3: Autorizar la aplicación sobre el buzón remitente

La aplicación debe registrarse en Exchange Online y recibir permiso sobre el buzón. Con un administrador de Exchange, en Exchange Online PowerShell:

```powershell title="Autorizar la aplicación sobre el buzón remitente"
Connect-ExchangeOnline

New-ServicePrincipal -AppId <ClientId> -ObjectId <ObjectId de la Enterprise application>

Add-MailboxPermission -Identity "remitente@dominio.com" -User <ObjectId de la Enterprise application> -AccessRights FullAccess

Set-CASMailbox -Identity "remitente@dominio.com" -SmtpClientAuthenticationDisabled $false
```

:::warning Atención
El `ObjectId` correcto es el de **Enterprise applications** en Entra ID, no el del registro de la aplicación. Usar el equivocado es la causa más común del error `535 5.7.3 Authentication unsuccessful`. Los permisos de Exchange pueden tardar unos minutos en propagarse.
:::

### Paso 4: Configurar SAMM

Con el perfil administrador, ingrese a `configuracion > aplicacion > parametros generales` y abra la pestaña **Otros Parametros**.

1. Verifique el correo saliente: **Correo Servidor** `smtp.office365.com`, **Correo Remitente** con el buzón autorizado en el paso 3, **Correo Certificado** en **Sí** y **Correo Puerto** `587`.
2. En **Autenticación del correo**, seleccione **Office 365 OAuth 2.0**.

![Selector Autenticación del correo con las opciones Usuario y contraseña y Office 365 OAuth 2.0](./img/mail-authentication-selector.png)

3. Al elegir OAuth 2.0 aparecen los campos **Tenant ID (Directorio)**, **Client ID (Aplicación)** y **Secreto de la aplicación**. Diligéncielos con los datos del paso 2 y presione **Aceptar**.

![Parámetros de correo con Office 365 OAuth 2.0 seleccionado y los campos Tenant ID, Client ID y Secreto de la aplicación](./img/mail-oauth-settings.png)

:::note Información
Los campos **Servidor**, **Puerto**, **Usuario**, **Clave** y **Dominio** que aparecen más abajo en la misma pestaña corresponden al **proxy** de la empresa, no al correo.
:::

### Paso 5: Probar el envío

Dispare un correo que se envíe por SAMM API, por ejemplo **Recordar contraseña** desde el login, o una regla de correo de un documento. Confirme que el correo llega al destinatario.

## Casos Especiales

:::note Comportamientos Predefinidos
El secreto de la aplicación nunca se vuelve a mostrar en pantalla. SAMM lo guarda cifrado y solo lo lee el servicio de envío.
:::

| Caso                                   | Configuración o situación                         | Descripción                                                                                                                       |
| -------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Empresa sin cambios                    | **Autenticación del correo** en **Usuario y contraseña** | El correo se envía exactamente como antes, con **Correo Credenciales**                                                      |
| Conservar el secreto guardado          | Campo **Secreto de la aplicación** en blanco al guardar | Se mantiene el secreto ya guardado; solo se reemplaza si se escribe uno nuevo                                               |
| Volver a usuario y contraseña          | Cambiar a **Usuario y contraseña** y guardar      | Los datos de OAuth 2.0 quedan guardados por si se vuelve a activar; el envío vuelve a usar usuario y contraseña (mientras Microsoft lo permita) |
| Falla de OAuth 2.0                     | Tenant, Client ID, secreto o permisos incorrectos | El correo **no** se envía con usuario y contraseña como respaldo; se muestra un mensaje que empieza por `Office 365 OAuth 2.0:`   |
| Remitentes por regla de correo         | Reglas con un remitente propio (`gen_remitenteCorreo`) | Esta versión aplica OAuth 2.0 a la cuenta general de la empresa; los remitentes propios sin Google Workspace usan la cuenta general |
| Remitentes de Google Workspace         | Regla con remitente `esGSuite`                    | Siguen enviándose con su propio mecanismo; no se ven afectados                                                                    |
| Correos directos de SAMM New           | Formulario **Enviar mail**, correo de error de la aplicación y alertas de licencia | Con OAuth 2.0 activo se envían por Office 365 con OAuth 2.0; sin él, siguen con usuario y contraseña. Las alertas de licencia usan la cuenta de la empresa `01` |

## Resultado Esperado

Una vez completada la configuración:

1. **Opción disponible**: en **Otros Parametros** aparece **Autenticación del correo**, con **Usuario y contraseña** como valor por defecto.
2. **Campos de OAuth 2.0**: al elegir **Office 365 OAuth 2.0** se muestran el Tenant ID, el Client ID y el secreto; al volver a **Usuario y contraseña** se ocultan.
3. **Envío por OAuth 2.0**: los correos que envía SAMM API (reglas de correo, envío masivo, recordar contraseña y verificación en dos pasos) y los correos directos de SAMM New (**Enviar mail**, correo de error y alertas de licencia) se autentican contra Office 365 con OAuth 2.0.
4. **Sin cambios para el resto**: las empresas que no activan la opción siguen enviando con usuario y contraseña.

## Resolución de Problemas

### Aparece "Office 365 OAuth 2.0: no se pudo obtener el token"

Verifique que:

- El **Tenant ID** y el **Client ID** correspondan a la aplicación registrada en el tenant del cliente
- El **secreto** no haya vencido y se haya copiado completo (si dudó, genere uno nuevo y vuelva a guardarlo)
- El permiso **`SMTP.SendAsApp`** tenga el consentimiento de administrador
- El mensaje incluye el código de error de Microsoft; úselo para localizar la causa

### Aparece "Office 365 OAuth 2.0: fallo el envio del correo" o `535 5.7.3`

Confirme que:

- Se ejecutó `New-ServicePrincipal` con el `ObjectId` de la **Enterprise application**
- Se otorgó `FullAccess` sobre el buzón remitente a ese mismo `ObjectId`
- **Correo Remitente** en SAMM es exactamente el buzón autorizado
- Pasaron unos minutos desde que se configuraron los permisos en Exchange

### El correo falla aunque la aplicación está bien configurada

Revise que:

- La autenticación SMTP esté habilitada para el buzón (`SmtpClientAuthenticationDisabled $false`) y no esté deshabilitada a nivel de la organización
- **Correo Servidor** sea `smtp.office365.com` y **Correo Puerto** `587`
- El buzón tenga licencia de Exchange Online

### Aparece "no se pudo leer el secreto de la aplicación"

Verifique que:

- Vuelva a escribir el secreto en **Secreto de la aplicación** y guarde; el secreto cifrado depende de la licencia del ambiente y debe guardarse de nuevo si el ambiente cambió de licencia

## Errores Conocidos

- No se puede elegir OAuth 2.0 por remitente de regla de correo: en esta versión aplica solo a la cuenta general de la empresa ([SO-2333](https://softwaresamm.atlassian.net/browse/SO-2333)).
- La pantalla no tiene un botón de correo de prueba; la validación se hace disparando un correo desde SAMM ([SO-2333](https://softwaresamm.atlassian.net/browse/SO-2333)).

## QA — Pruebas

### Escenario 1: Cambiar la autenticación a OAuth 2.0

**Criterio de aceptación:** Como administrador de un cliente, debería elegir Office 365 OAuth 2.0 y registrar los datos de la aplicación, para migrar solo a los clientes afectados por el bloqueo de Microsoft.

**Precondiciones:** Usuario administrador. Script `SO_2332_1` ejecutado.

| Paso | Acción                                                                                         | Resultado esperado                                                                  |
| ---- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1    | Ingresar a `configuracion > aplicacion > parametros generales`, pestaña **Otros Parametros**   | **Autenticación del correo** muestra **Usuario y contraseña** y no se ven los campos de OAuth 2.0 |
| 2    | Seleccionar **Office 365 OAuth 2.0**                                                           | Aparecen Tenant ID, Client ID y Secreto de la aplicación                            |
| 3    | Diligenciar los tres campos y presionar **Aceptar**                                            | Se guarda sin errores; en `gen_config` quedan `correoProveedor = O365_OAUTH` y el secreto cifrado |
| 4    | Recargar la pantalla                                                                           | Se conserva **Office 365 OAuth 2.0** y el secreto **no** se muestra                 |

### Escenario 2: Envío con OAuth 2.0 y regreso a usuario y contraseña

**Criterio de aceptación:** Como administrador de un cliente, debería enviar correos con OAuth 2.0 y poder volver a usuario y contraseña, para diagnosticar y revertir sin intervención de desarrollo.

**Precondiciones:** Aplicación y buzón configurados en Microsoft (pasos 2 y 3). OAuth 2.0 activo en SAMM.

| Paso | Acción                                                              | Resultado esperado                                                                  |
| ---- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1    | Usar **Recordar contraseña** desde el login con un usuario con correo | **El correo llega** al destinatario                                                |
| 2    | Escribir un secreto incorrecto, guardar y repetir el paso 1         | **No se envía** el correo y el mensaje empieza por `Office 365 OAuth 2.0:`         |
| 3    | Cambiar a **Usuario y contraseña** y guardar                        | El envío vuelve a usar **Correo Credenciales**; los datos de OAuth 2.0 siguen guardados |

### Escenario 3: Correo directo desde SAMM New

**Criterio de aceptación:** Como administrador de un cliente, debería enviar también los correos directos de SAMM New con OAuth 2.0, para que ningún envío falle cuando Microsoft bloquee la autenticación básica.

**Precondiciones:** OAuth 2.0 activo y funcionando en SAMM (escenario 2).

| Paso | Acción                                                                  | Resultado esperado                                                       |
| ---- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1    | Abrir el formulario **Enviar mail**, diligenciar destinatario y mensaje, y enviar | **El correo llega** al destinatario y no se muestra error                |
| 2    | Cambiar a **Usuario y contraseña** y repetir el paso 1                  | El correo sigue llegando con **Correo Credenciales**                     |
