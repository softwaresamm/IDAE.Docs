---
sidebar_position: 5
release_version: "0.2.0"
release_module: "SAMM NEXT - Seguridad"
---

# Tokens de acceso personales y cliente MCP

Este documento describe la pantalla **Mis tokens de acceso** (`/account/access-tokens`) y cómo usar un token personal para conectar un cliente MCP (por ejemplo Claude Code o MCP Inspector) a SAMM NEXT, de modo que las herramientas se ejecuten con los permisos y la empresa del usuario.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- TODO: agregar el ticket de la funcionalidad "Login" cuando exista en Jira.

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.2.0**
:::

| Aplicación    | Versión Mínima | Descripción                      |
| ------------- | -------------- | -------------------------------- |
| SAMM NEXT API | >= 0.2.0       | `/api/auth/tokens` y `/mcp`      |
| SAMM NEXT WEB | >= 0.2.0       | Pantalla `/account/access-tokens`|
| BASE DE DATOS | Release 0.2.0  | Tabla `seg_tokenPersonal`        |

## Requisitos Previos

- Haber iniciado sesión en la Web (solo una sesión web puede crear o revocar tokens; un token personal no puede).
- Un cliente MCP con transporte Streamable HTTP.

## Configuración

### Paso 1: Crear un token

En **Mis tokens de acceso** indique un nombre y la vigencia en días (1 a 365; 90 por defecto) y cree el token.

:::warning El token se muestra una sola vez
Cópielo en ese momento: solo se guarda su hash (SHA-256) y no puede recuperarse. Si lo pierde, revóquelo y cree otro.
:::

Características:

- Formato `samm_pat_` seguido de 43 caracteres.
- Siempre vence (máximo 365 días). Máximo 20 tokens activos por usuario (`CONFLICT` si se excede).
- No es una sesión: usarlo no cierra la sesión web del usuario.
- Deja de funcionar si el usuario se inactiva (`accesoActivo = 0`). El bloqueo temporal por intentos fallidos **no** lo detiene.
- La lista muestra prefijo, creación, vencimiento, último uso y revocación. Desde allí se puede **revocar**.

### Paso 2: Configurar el cliente MCP

| Dato | Valor |
| --- | --- |
| Transporte | Streamable HTTP |
| URL | `https://<api>/mcp` (la pantalla muestra la URL pública exacta; se controla con `MCP_URL`) |
| Encabezado | `Authorization: Bearer samm_pat_...` |

```bash title="Ejemplo: registrar el servidor en Claude Code"
claude mcp add --transport http samm https://<api>/mcp --header "Authorization: Bearer samm_pat_XXXXXXXX"
```

No hay flujo OAuth: el token se pega como encabezado. Un token revocado, vencido o desconocido, o un usuario inactivo o bloqueado, recibe 401 con `WWW-Authenticate: Bearer resource_metadata="<origen>/.well-known/oauth-protected-resource/mcp"`.

### Paso 3: Probar con la herramienta de sesión

La herramienta `security_get_current_session` (solo lectura, sin parámetros) devuelve la identidad de quien llama. Es la misma respuesta de `GET /api/security/current-session`.

```json title="Ejemplo de respuesta"
{
  "userId": 7,
  "userName": "Ana Pérez",
  "login": "aperez",
  "eid": "001",
  "companyName": "Empresa Demo",
  "profileId": 3,
  "isSuperAdministrator": false,
  "authKind": "personal_access_token",
  "sessionId": null,
  "personalTokenId": 12,
  "expiresAt": "2027-03-19T15:00:00Z",
  "expiresInSeconds": 7776000
}
```

:::tip
`authKind` es `session` o `personal_access_token`. Con un token personal, `sessionId` es nulo y `expiresAt` es el vencimiento del token.
:::

## Resultado Esperado

1. **Token creado** y mostrado una única vez.
2. **Cliente MCP conectado** a `/mcp` con el encabezado `Authorization`.
3. **`security_get_current_session`** responde con el usuario y la empresa del token.

## Resolución de Problemas

### 401 en /mcp

Verifique que:

- El token no fue revocado ni venció.
- El usuario no está inactivo.
- El encabezado es `Authorization: Bearer samm_pat_...` completo.

### FORBIDDEN al crear o revocar

Confirme que está usando una sesión web y no un token personal.

### La pantalla muestra una URL interna

Defina `MCP_URL` en la Web con la URL pública (ver [configuración](./login-configuration.md)).
