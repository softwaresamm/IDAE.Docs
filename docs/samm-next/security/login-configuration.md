---
sidebar_position: 3
release_version: "0.2.0"
release_module: "SAMM NEXT - Seguridad"
---

# Configuración del inicio de sesión de SAMM NEXT

Este documento lista las variables de entorno de la API y de la Web, y las llaves de `gen_config` que controlan el inicio de sesión, la sesión y el correo de SAMM NEXT.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- TODO: agregar el ticket de la funcionalidad "Login" cuando exista en Jira.

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.2.0**
:::

| Aplicación    | Versión Mínima | Descripción     |
| ------------- | -------------- | --------------- |
| SAMM NEXT API | >= 0.2.0       | `IDAE.SAMM.Api` |
| SAMM NEXT WEB | >= 0.2.0       | `IDAE.SAMM.Web` |
| BASE DE DATOS | Release 0.2.0  | `gen_config` sembrado por el release |

## Requisitos Previos

- Despliegue base según [IIS](../deploy-iis.md) o [Docker](../deploy-docker.md).
- Cadena de conexión a la base de datos SAMM.

## Configuración

### Paso 1: Variables de la API

En ASP.NET Core, la sección se escribe con doble guion bajo (`Jwt__SigningKey`).

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `ConnectionStrings__Samm` | Sí | Cadena de conexión a la base de datos SAMM |
| `Jwt__SigningKey` | Sí | Clave de firma HS256 de los tokens, **mínimo 32 caracteres** |
| `Jwt__AccessTokenMinutes` | No | Duración del token de acceso (15 por defecto) |
| `License__Key` | No | Sobrescribe la clave de licencia. Por defecto se lee de `gen_empresa.uid` |
| `License__ApiUrl` | No | Servicio de licencias. Por defecto `https://softwaresamm.com/sa_idae/` |
| `Web__PublicUrl` | Para "Olvidé mi contraseña" | URL pública de la Web (por ejemplo `https://samm.cliente.com`, con la ruta base si la hay) usada para armar el enlace del correo de recuperación. Se configura a propósito, nunca se toma del host de la petición. Vacía: la API no envía el correo y registra una advertencia. En Docker: `SAMM_API_WEB_PUBLIC_URL`; en IIS: `-WebPublicUrl` de `publish-iis.ps1` |
| `Mcp__DocumentationUrl` | No | URL de documentación que se publica en los metadatos del recurso MCP |

```bash title="Generar Jwt__SigningKey (48 bytes aleatorios en Base64)"
openssl rand -base64 48
```

```powershell title="Generar Jwt__SigningKey en PowerShell"
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }) -as [byte[]])
```

:::warning Advertencia
Cambiar `Jwt__SigningKey` invalida todos los tokens de acceso emitidos. Guárdela como secreto y no la publique en el repositorio.
:::

#### Clave de licencia

Si `License__Key` está vacía, la API usa el único valor distinto de `gen_empresa.uid` entre las empresas activas. Si hay cero o varios valores distintos el ingreso falla con `LICENSE_SERVICE_ERROR`; defina entonces `License__Key` (para la licencia básica, `0000-0000-0000-0000-0000`). En los registros solo se escriben los últimos 4 caracteres.

### Paso 2: Variables de la Web

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `AUTH_SECRET` | Sí | Secreto de Auth.js. Genérelo con `npx auth secret` |
| `API_URL` | Sí | URL base de la API incluyendo `/api` (ej. `http://localhost:5080/api`). Solo la lee el servidor |
| `AUTH_TRUST_HOST` | Detrás de IIS o nginx | `true` para que Auth.js confíe en el host reenviado |
| `AUTH_URL` | No | URL pública completa (con la ruta base) si no puede inferirse |
| `MCP_URL` | No | URL pública del endpoint MCP que se muestra en "Mis tokens de acceso". Por defecto, `API_URL` sin `/api` más `/mcp`. Defínala cuando `API_URL` es un host interno (contenedores) |
| `NEXT_PUBLIC_BASE_PATH` | No | Ruta de la aplicación en IIS (en tiempo de compilación) |

### Paso 3: Llaves de `gen_config` (por empresa)

El release 0.2.0 las siembra para cada empresa que ya tiene la llave de referencia, sin modificar valores existentes. Se editan con SQL o, las de correo, desde la [pantalla de correo](./mail-settings.md).

| Módulo | Llave | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `seguridad` | `maxIntentosFallidos` | 5 | Intentos fallidos que bloquean temporalmente |
| `seguridad` | `segundosBloqueo` | 15 | Duración del bloqueo en segundos |
| `seguridad` | `diasTokenRefresco` | 7 | Edad máxima, en días, de una sesión renovable |
| `seguridad` | `usarDobleFactor` | 0 | `1` activa el código por correo |
| `seguridad` | `minutosSesion` | (existente) | Inactividad máxima de la sesión (60 si falta) |
| `otros` | `correoProveedor` | `SMTP` | `SMTP` u `O365_OAUTH` |
| `otros` | `correoServidor`, `correoPuerto`, `correoRemitente`, `correoCredenciales`, `correoCertificado` | (existentes) | SMTP: servidor, puerto, usuario, contraseña y `1` = SSL |
| `otros` | `correoTenantId`, `correoClientId` | vacío | Office 365 OAuth: identificadores de la aplicación en Entra ID |
| `otros` | `correoClientSecret` | vacío | Office 365 OAuth: secreto, cifrado con la clave de licencia |

Las reglas de contraseña (`claveLongitudMinima`, `claveExige*`, `claveDiasExpiracion`, `exigirCambioClave`) son las mismas de legacy.

## Resultado Esperado

1. **API** arranca con la firma y la conexión configuradas.
2. **Web** inicia sesión contra la API en `API_URL`.
3. **Correo** (si hay doble factor) envía con el proveedor configurado.

## Resolución de Problemas

### La API no arranca

Verifique que:

- `Jwt__SigningKey` tiene al menos 32 caracteres.
- `ConnectionStrings__Samm` es válida.

### La Web responde error de configuración o de sesión

Confirme que:

- `AUTH_SECRET` está definido y es el mismo en todas las instancias.
- `API_URL` es alcanzable desde el servidor de la Web y termina en `/api`.
- Detrás de un proxy está `AUTH_TRUST_HOST=true`.

### La licencia no se valida

Revise que:

- El servidor tiene salida a `License__ApiUrl`.
- `gen_empresa.uid` tiene una única clave, o defina `License__Key`.
