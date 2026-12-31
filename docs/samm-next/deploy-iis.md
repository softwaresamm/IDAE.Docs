---
sidebar_position: 1
release_version: "0.1.0"
release_module: "SAMM NEXT"
---

# Despliegue de SAMM NEXT en IIS

Esta guía describe cómo instalar SAMM NEXT (API .NET 10 y Web Next.js) en un servidor Windows con IIS, el escenario de los clientes con servidor propio. La API y la Web se publican como dos aplicaciones IIS independientes que usan el módulo ASP.NET Core (`AspNetCoreModuleV2`).

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.1.0**
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción                                          |
| ------------- | -------------- | ---------------------------------------------------- |
| SAMM NEXT API | >= 0.1.0       | `IDAE.SAMM.Api`, monolito modular .NET 10            |
| SAMM NEXT WEB | >= 0.1.0       | `IDAE.SAMM.Web`, Next.js 16                          |
| BASE DE DATOS | BD SAMM actual | Misma base de datos del SAMM legacy (convivencia)    |

## Requisitos Previos

Antes de iniciar, asegúrese de tener en el servidor:

- Windows Server con IIS habilitado.
- **ASP.NET Core 10 Hosting Bundle** (instala `AspNetCoreModuleV2` y el runtime de ASP.NET Core 10).
- **Node.js 22 LTS** en `C:\Program Files\nodejs\node.exe` (lo usa la Web).
- Acceso de red del servidor a la base de datos SAMM del cliente.
- En la máquina de compilación: .NET SDK 10, Node.js 22 y los repos `IDAE.SAMM.Api` e `IDAE.SAMM.Web`.

:::important Importante
Los `web.config` generados contienen secretos (cadena de conexión, llave JWT, secreto de Auth.js). Restrinja los permisos NTFS de las carpetas a la identidad del grupo de aplicaciones.
:::

## Configuración

### Paso 1: Publicar la API

Desde la raíz de `IDAE.SAMM.Api`:

```powershell title="Publicación de la API para un cliente"
./deploy/publish-iis.ps1 -Client cliente_x `
  -ConnectionString "Server=sql01;Database=sn_cliente;User Id=samm;Password=...;TrustServerCertificate=True" `
  -JwtSigningKey "<mínimo 32 caracteres>"
```

El paquete queda en `%USERPROFILE%\Downloads\samm-api\cliente_x`, con un `web.config` en modo **in-process** y la configuración como variables de entorno (`ConnectionStrings__Samm`, `Jwt__SigningKey`, `ASPNETCORE_ENVIRONMENT`, `Api__EnableOpenApi`).

:::tip Consejo
Agregue `-EnableOpenApi` en ambientes de prueba para tener la documentación interactiva en `/scalar`.
Agregue `-WebPublicUrl "https://samm.cliente.com"` (variable `Web__PublicUrl`) para que el correo "Olvidé mi contraseña" lleve el enlace correcto; sin ella la API no envía ese correo.
:::

#### Carpeta del logo por empresa

Cada empresa puede tener su propio logo (ver [Empresas](./platform/empresas.md)). La API lo guarda como archivo en la carpeta de `Branding__LogoPath`. El parámetro `-LogoPath` de `publish-iis.ps1` la define:

```powershell title="Publicación con carpeta de logos fuera del sitio"
./deploy/publish-iis.ps1 -Client cliente_x `
  -ConnectionString "..." -JwtSigningKey "<mínimo 32 caracteres>" `
  -LogoPath "D:\samm-data\branding"
```

:::important Importante
La carpeta de publicación se borra en cada publicación: use una carpeta **fuera** del paquete (como `D:\samm-data\branding`) y dé a la identidad del grupo de aplicaciones de la API permiso de **escritura** sobre ella. Si no se indica `-LogoPath`, la API usa `App_Data/branding` dentro del sitio y los logos se perderían al publicar de nuevo.
:::

El navegador nunca lee esa carpeta: el logo lo sirve la API con sesión en `GET /api/companies/current/logo`.

### Paso 2: Compilar la Web

Desde la raíz de `IDAE.SAMM.Web`:

```powershell title="Compilación de la Web para un cliente"
./deploy/build-for-iis.ps1 -Client cliente_x -BasePath /samm `
  -ApiUrl https://cliente.com/samm-api/api `
  -AuthUrl https://cliente.com/samm `
  -AuthSecret "<secreto generado con npx auth secret>"
```

El paquete queda en `%USERPROFILE%\Downloads\samm-web\cliente_x` con `server.js`, `iis-server.js` y un `web.config` que ejecuta Node.js en modo **out-of-process**.

:::note
`-BasePath` es el único valor que se fija al compilar: si la aplicación IIS cambia de ruta hay que recompilar. `API_URL`, `AUTH_URL` y `AUTH_SECRET` se editan en el `web.config` sin recompilar.
:::

### Paso 3: Crear las aplicaciones en IIS

1. Copie cada paquete al servidor (por ejemplo `D:\sitios\samm-api` y `D:\sitios\samm-web`).
2. Cree un grupo de aplicaciones por aplicación con **Versión de .NET CLR = Sin código administrado**.
3. Cree la aplicación de la API (ej. `/samm-api`) y la de la Web en la ruta indicada en `-BasePath` (ej. `/samm`), cada una con su grupo de aplicaciones.
4. Dé a cada identidad de grupo permisos de lectura sobre su carpeta y de escritura sobre su carpeta `logs`.

## Resultado Esperado

1. **API viva**: `https://cliente.com/samm-api/health/live` responde `200`.
2. **API conectada a la BD**: `https://cliente.com/samm-api/health/ready` responde `200`.
3. **Web**: `https://cliente.com/samm` redirige a la pantalla de inicio de sesión y `https://cliente.com/samm/api/health` responde `{"status":"ok"}`.
4. **Seguridad**: cualquier endpoint de negocio de la API (`/api/...`) y el endpoint MCP (`/mcp`) responden `401` sin token.

## Resolución de Problemas

### Error 500.19 o 500.30 al abrir la API o la Web

Verifique que:

- El ASP.NET Core 10 Hosting Bundle está instalado (reinicie IIS con `iisreset` después de instalarlo).
- El grupo de aplicaciones está en "Sin código administrado".
- El archivo `logs\stdout_*.log` de la carpeta del sitio no muestra un error de configuración.

### La API no inicia con "Jwt:SigningKey must be configured"

Confirme que:

- `Jwt__SigningKey` existe en el `web.config` y tiene al menos 32 caracteres.

### `/health/ready` responde 503

Revise que:

- La cadena de conexión `ConnectionStrings__Samm` apunta a la base de datos SAMM correcta.
- El servidor IIS tiene acceso de red al SQL Server (puerto y firewall).

### La Web redirige en bucle al inicio de sesión

Verifique que:

- `AUTH_URL` es la URL pública completa, incluida la ruta de la aplicación (`/samm`).
- `AUTH_SECRET` es el mismo con el que se inició la sesión (cambiarlo invalida las sesiones abiertas).
