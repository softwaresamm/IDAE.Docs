---
sidebar_position: 1
release_version: "0.2.0"
release_module: "SAMM NEXT - Seguridad"
---

# Inicio de sesión en SAMM NEXT

Este documento describe cómo funciona el inicio de sesión de SAMM NEXT: elección de empresa de trabajo, verificación en dos pasos por correo, cambio obligatorio de contraseña, bloqueo temporal, manejo de la sesión, cierre de sesión y validación de licencia. Reemplaza a la pantalla pública `login.aspx` de SAMM legacy.

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334) (épica)
- TODO: agregar el ticket de la funcionalidad "Login" (aún no existe en Jira; se usa la épica SO-2334 mientras tanto).
- [SO-2304: Doble factor de autenticación por correo (legacy)](https://softwaresamm.atlassian.net/browse/SO-2304)
- [SO-2332: Correo Office 365 OAuth 2.0 en sammapi](https://softwaresamm.atlassian.net/browse/SO-2332)
- [SO-2333: Correo Office 365 OAuth 2.0 en sammnew](https://softwaresamm.atlassian.net/browse/SO-2333)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.2.0**
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción                                       |
| ------------- | -------------- | ------------------------------------------------- |
| SAMM NEXT API | >= 0.2.0       | `IDAE.SAMM.Api` (módulo Seguridad, `/api/auth/*`) |
| SAMM NEXT WEB | >= 0.2.0       | `IDAE.SAMM.Web` (`/login`, `/account/*`)          |
| BASE DE DATOS | Release 0.2.0  | `IDAE.SAMM.DBObjects`, ver [pase a SAMM NEXT](./login-cutover.md) |

## Requisitos Previos

- API y Web desplegadas y configuradas según [Configuración del inicio de sesión](./login-configuration.md).
- Release 0.2.0 de la base de datos aplicado.
- Pase a producción ejecutado ([contraseñas](./login-cutover.md)) para que los usuarios existentes puedan entrar.
- Licencia SAMM vigente (la clave se lee de `gen_empresa.uid`).

:::important Importante
SAMM NEXT usa un esquema de contraseña nuevo (PBKDF2). Las contraseñas de SAMM legacy **no** sirven en SAMM NEXT: tras el pase, todos los usuarios entran con la contraseña `samm` y deben cambiarla.
:::

## Flujo de inicio de sesión

El flujo es: usuario y contraseña, luego (si aplica) código de verificación por correo, luego (si aplica) cambio obligatorio de contraseña. La sesión solo se abre en el último paso.

### Paso 1: Empresa, usuario y contraseña

La pantalla `/login` pide solo usuario y contraseña: **la empresa ya no se escribe**. Al final del ingreso, si el usuario tiene una sola empresa asignada entra directo; si tiene varias, la API responde `COMPANY_SELECTION_REQUIRED` y la pantalla muestra el paso «Elige la empresa» con las empresas **asignadas** al usuario (ver [Contexto de empresa](../platform/company-context.md)). El nombre de usuario es único entre empresas.

Orden de las validaciones: bloqueo temporal, licencia, contraseña, usuario activo (`accesoActivo`), cupo de usuarios de la licencia, doble factor, cambio obligatorio de contraseña, empresa de trabajo y apertura de sesión.

### Paso 2: Verificación en dos pasos por correo (opcional)

Se activa por empresa con `seguridad.usarDobleFactor = 1`. SAMM envía un código al correo del usuario.

- El código vale **10 minutos** y admite **5 intentos**.
- Se puede reenviar cada **30 segundos**.
- El usuario debe tener correo registrado; si no, el ingreso se rechaza (`TWO_FACTOR_NO_EMAIL`).
- El correo sale con la [configuración de correo](./mail-settings.md) de la empresa.
- La verificación debe completarse dentro de 15 minutos desde que se digitó la contraseña; pasado ese tiempo hay que iniciar de nuevo (`CHALLENGE_INVALID`).

### Paso 3: Cambio obligatorio de contraseña

Se exige cuando `cambiarClave = 1` (todos los usuarios tras el pase) o cuando la contraseña venció (`claveDiasExpiracion`, con la regla de legacy: hoy > último cambio + días − 5, salvo `exigirCambioClave = 0`).

- Es un paso de la misma pantalla `/login`; mientras el cambio está pendiente todavía no existe sesión.
- La nueva contraseña debe cumplir las reglas de la empresa (`claveLongitudMinima`, `claveExige*`; máximo 128 caracteres) y ser **diferente de la actual** (para que nadie conserve `samm`).
- Al terminar, el ingreso se completa en el mismo paso.
- El cambio voluntario está en `/account/change-password`.

### Paso 4: Sesión abierta

Al completar el flujo se inserta la fila de `seg_sesion` y se cierran las demás sesiones del usuario (**una sola sesión por usuario**, igual que legacy: un ingreso nuevo desconecta al anterior).

## Olvidé mi contraseña

Desde `/login`, el enlace **¿Olvidaste tu contraseña?** lleva a `/forgot-password`, donde el usuario digita su **usuario y su correo registrado**. Reemplaza al "recordar contraseña" de legacy, que enviaba una contraseña nueva en texto claro por correo (con copia oculta a soporte).

1. La API responde **siempre lo mismo** ("si los datos coinciden, recibirás un correo"), coincidan o no los datos: no revela si un usuario o correo existe. Solo se envía el enlace si el usuario existe, tiene `accesoActivo = 1` y el correo coincide (sin distinguir mayúsculas ni espacios en los extremos).
2. El correo (en español, con el nombre del usuario) sale con la [configuración de correo](./mail-settings.md) de la empresa del usuario y trae un enlace `{Web__PublicUrl}/reset-password?token=...`. **No se copia a soporte** ni viaja ninguna contraseña por correo.
3. El enlace **vence a los 15 minutos** y **solo sirve una vez**. En la base solo se guarda su hash SHA-256 (`seg_tokenRecuperacion`). Una solicitud nueva invalida los enlaces anteriores sin usar.
4. Límite por usuario: una solicitud cada **60 segundos** y máximo **5 por hora**. Lo que exceda se ignora en silencio (la respuesta sigue siendo la misma).
5. En `/reset-password` el usuario digita la contraseña nueva dos veces. Debe cumplir las reglas de la empresa (`claveLongitudMinima`, `claveExige*`). Al terminar:
   - se guarda el nuevo hash PBKDF2 y `cambiarClave = 0`;
   - se limpian los intentos fallidos y el bloqueo temporal;
   - se **cierran las sesiones abiertas** del usuario y se **revocan sus tokens de refresco** (los [tokens de acceso personales](./access-tokens-mcp.md) siguen funcionando);
   - el usuario inicia sesión con la contraseña nueva.

:::note Nota
Si `Web__PublicUrl` está vacía, la API no envía el correo (registra una advertencia) y la pantalla igualmente responde el mensaje genérico. Ver [configuración](./login-configuration.md).
:::

## Bloqueo temporal por intentos fallidos

| Parámetro (`gen_config`, módulo `seguridad`) | Valor por defecto | Descripción |
| --- | --- | --- |
| `maxIntentosFallidos` | 5 | Intentos fallidos que activan el bloqueo |
| `segundosBloqueo` | 15 | Duración del bloqueo en **segundos** (no minutos) |

- Tras 5 fallos el usuario no puede iniciar sesión durante 15 segundos; cada fallo posterior vuelve a bloquear otros 15 segundos (un intento por ventana).
- Equivocarse en la contraseña actual al cambiar la contraseña también cuenta.
- El bloqueo **solo impide nuevos ingresos** (login, paso de 2FA y cambio de contraseña). Las **sesiones abiertas, la renovación (refresh) y los tokens de acceso personales siguen funcionando**, para que un tercero que digite contraseñas erradas no pueda sacar a un usuario de su sesión.
- **Inactivar** al usuario (`accesoActivo = 0`) sí corta todo de inmediato: sesiones, renovación y tokens personales.

## Sesión y renovación

- El token de acceso (JWT) dura **15 minutos**; la Web lo renueva automáticamente con el token de refresco (Auth.js).
- El token de refresco es de un solo uso (rotación). **Reutilizar un token de refresco antiguo cierra toda la sesión** (`REFRESH_TOKEN_REUSED`); no hay periodo de gracia.
- Vencimiento del refresco: inactividad máxima `seguridad.minutosSesion` (60 si falta) y tope absoluto `seguridad.diasTokenRefresco` días (7) desde el ingreso.
- El token de acceso deja de servir apenas se cierra su sesión (cierre de sesión, un ingreso nuevo del mismo usuario, reutilización detectada, vencimiento o usuario inactivado).

## Cierre de sesión

La opción de cerrar sesión cierra la fila de `seg_sesion` y revoca los tokens de refresco. No afecta los tokens de acceso personales.

## Validación de licencia

En cada ingreso la API consulta el servicio de licencias (`obtenerSwl`) con la clave de la empresa y valida vencimiento, cupo de minutos y `maximoUsuarios` (el usuario debe estar dentro del cupo, ordenado por último ingreso entre los usuarios habilitados que no son superadministradores). Si el servicio no responde, el ingreso falla con `LICENSE_SERVICE_ERROR`. Esto reemplaza la revalidación de 90 días de legacy. SAMM NEXT no escribe en `_idae`.

## Qué cambió frente a legacy

| Elemento | Legacy | SAMM NEXT |
| --- | --- | --- |
| Contraseña | SHA1 con sal | PBKDF2-HMAC-SHA512 (Identity), 100.000 iteraciones |
| Intentos fallidos | Solo se contaban | Bloqueo temporal configurable |
| Renovación de sesión | No existía | Tokens de refresco rotativos con detección de reutilización |
| Tokens para integraciones | No existían | [Tokens de acceso personales y MCP](./access-tokens-mcp.md) |
| Correo | Solo SMTP | SMTP u Office 365 OAuth 2.0 desde una pantalla ([correo](./mail-settings.md)) |
| Contraseña SMTP | Texto plano | Cifrada al guardar desde SAMM NEXT |
| Cambio de contraseña | Pantalla aparte | Paso del login; la nueva debe ser distinta de la actual |
| Olvidé mi contraseña | Enviaba una contraseña nueva en texto claro, con copia a soporte, y avisaba si el usuario no existía | Enlace de un solo uso (15 min), respuesta genérica, límite de solicitudes; no viaja ninguna contraseña |
| Cupo de minutos de la licencia | Nunca se aplicaba (defecto de legacy) | Se aplica; **pendiente**: aún nada acumula `minutosConsumidos` |
| Enlaces a legacy (`urlSite`, `crossLogin`), validación de versión de BD, aviso de almacenamiento y redirección móvil | Sí | No se migran (pase completo por cliente) |

El cambio de empresa desde el encabezado se describe en [Contexto de empresa](../platform/company-context.md).

## Resultado Esperado

1. **Ingreso**: el usuario entra con usuario y contraseña (y elige empresa si tiene varias asignadas).
2. **Doble factor**: si está activo, se pide el código recibido por correo.
3. **Contraseña**: si corresponde, se obliga a cambiarla antes de entrar.
4. **Sesión única**: un ingreso nuevo cierra la sesión anterior del usuario.
5. **Bloqueo**: 5 fallos bloquean nuevos ingresos 15 segundos sin afectar las sesiones abiertas.

## Resolución de Problemas

Cada error de la API llega como ProblemDetails con un `code`; la Web lo muestra con un mensaje en español.

| Código (HTTP) | Mensaje al usuario | Causa y acción |
| --- | --- | --- |
| `INVALID_CREDENTIALS` (401) | Usuario o contraseña incorrectos | Verifique usuario y contraseña. Tras el pase la contraseña inicial es `samm`. Los usuarios sin contraseña en legacy no fueron reiniciados por el script y no pueden ingresar |
| `USER_LOCKED` (423, `retryAfterSeconds`) | Demasiados intentos fallidos | Espere el tiempo indicado. Revise `maxIntentosFallidos` y `segundosBloqueo` |
| `USER_INACTIVE` (403) | Usuario inactivo | `seg_usuario.accesoActivo = 0`. Reactive al usuario |
| `COMPANY_SELECTION_REQUIRED` (401) | El usuario trabaja en varias empresas | Es un paso del ingreso, no un error: elegir una empresa asignada |
| `COMPANY_NOT_ASSIGNED` (403) | El usuario no tiene empresas asignadas o eligió una que no es suya | Asigne empresas en la pestaña «Empresas» del usuario |
| `LICENSE_INVALID` (403) | Licencia no válida o vencida | Revise vigencia y cupo de minutos con soporte IDAE. Con `reason: MAX_USERS` se superó `maximoUsuarios` y el mensaje habla del máximo de usuarios |
| `LICENSE_SERVICE_ERROR` (502) | No se pudo validar la licencia | Revise la salida a internet hacia `License__ApiUrl` y que `gen_empresa.uid` tenga una única clave distinta entre las empresas activas (cero o varias claves producen este error; ver `License__Key`) |
| `TWO_FACTOR_REQUIRED` (401) | Ingrese el código enviado | No es un error: la Web pasa a la pantalla del código |
| `TWO_FACTOR_INVALID`, `TWO_FACTOR_EXPIRED`, `TWO_FACTOR_ATTEMPTS_EXCEEDED` (401) | Código incorrecto, vencido o intentos agotados | Solicite un código nuevo (reenviar) |
| `TWO_FACTOR_RESEND_WAIT` (429) | Espere antes de pedir otro código | Espere 30 segundos |
| `TWO_FACTOR_NO_EMAIL` (400) | Usuario sin correo | Registre el correo del usuario |
| `TWO_FACTOR_SEND_FAILED` (502) | No se pudo enviar el código | Revise la [configuración de correo](./mail-settings.md) y use "Enviar correo de prueba" |
| `CHALLENGE_INVALID` (401) | La verificación expiró | Pasaron más de 15 minutos; inicie sesión de nuevo |
| `PASSWORD_CHANGE_REQUIRED` (403) | Debe cambiar su contraseña | No es un error: la Web pasa al cambio obligatorio |
| `CURRENT_PASSWORD_INVALID` (400) | Contraseña actual incorrecta | Digite la actual (o `samm` tras el pase). Cuenta para el bloqueo |
| `PASSWORD_SAME_AS_CURRENT` (400) | La nueva debe ser diferente | Elija otra contraseña |
| `PASSWORD_POLICY` (400) | No cumple las reglas | Cumpla la longitud mínima, mayúsculas, números y símbolos de la empresa (también aplica en `/reset-password`; ese intento no consume el enlace) |
| `INVALID_REFRESH_TOKEN` (401) | Sesión expirada | Inactividad superior a `minutosSesion` o sesión mayor a `diasTokenRefresco`. Inicie sesión de nuevo |
| `REFRESH_TOKEN_REUSED` (401) | Sesión cerrada por seguridad | Se reutilizó un token de refresco (por ejemplo, dos renovaciones en paralelo con el mismo token). Inicie sesión de nuevo |
| `MAIL_SEND_FAILED` (502) | No se pudo enviar el correo | Revise la configuración de correo (el detalle trae el error SMTP u OAuth) |
| `RESET_TOKEN_INVALID` (400) | El enlace no es válido, ya se usó o venció | El enlace de recuperación es desconocido, ya se usó, venció (15 min), lo reemplazó una solicitud más nueva o el usuario fue inactivado. Pida uno nuevo en `/forgot-password` |
| `FORBIDDEN` (403) | Sin permiso | Cambiar contraseña y crear o revocar tokens exigen sesión web (un token personal no puede). La pantalla de correo exige perfil 1 o 2 |
| `CONFLICT` (409) | Límite de tokens | Máximo 20 tokens personales activos por usuario |
| `VALIDATION` (400) | Datos inválidos | Corrija los campos indicados |

### La sesión se cerró sola

Verifique que:

- El mismo usuario no inició sesión en otro equipo (sesión única por usuario).
- No hubo inactividad superior a `minutosSesion`.
- El usuario no fue inactivado.

### No llega el correo de "Olvidé mi contraseña"

La pantalla responde siempre el mismo mensaje. Si el correo no llega, verifique que:

- `Web__PublicUrl` esté definida (si no, la API registra "Web:PublicUrl ... is not set" y no envía).
- El usuario tenga `accesoActivo = 1` y el correo registrado coincida con el digitado.
- No haya excedido el límite (1 solicitud por 60 segundos y 5 por hora).
- La [configuración de correo](./mail-settings.md) de la empresa del usuario funcione ("Enviar correo de prueba"). Si el envío falla, el enlace se revoca y el registro de la API trae "The password reset mail ... could not be sent".

### La Web no inicia sesión

Confirme que:

- `AUTH_SECRET`, `API_URL` y `Jwt__SigningKey` están definidos (ver [configuración](./login-configuration.md)).
- Detrás de IIS o nginx está `AUTH_TRUST_HOST=true`.

## Verificaciones pendientes

- Paridad de reglas contra legacy con una copia de BD de un cliente real.
- No se ha probado contra el servicio de licencias real, un SMTP real ni un tenant de Office 365 real (solo con simuladores).
- Aprobación del checkpoint de usuario.
