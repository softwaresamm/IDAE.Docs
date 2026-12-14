---
sidebar_position: 9
release_version: "7.1.28.0"
release_module: "SAMM New"
---

# Verificación en Dos Pasos por Correo en el Inicio de Sesión

Este documento describe cómo habilitar y usar la **verificación en dos pasos por correo** en el inicio de sesión de SAMM New. Cuando la empresa activa el parámetro **Exigir verificación en dos pasos por correo al iniciar sesión** (`usarDobleFactor`), después de validar usuario y contraseña el sistema envía al correo del usuario un código de 6 dígitos, que debe digitar en una pantalla adicional para completar el ingreso. Así, conocer la contraseña ya no basta para entrar a SAMM.

## Referencias

- [SO-2304: Implementar el manejo de doble factor en SAMM API](https://softwaresamm.atlassian.net/browse/SO-2304)

## Información de Versiones

### Versión de Lanzamiento

:::info **SN 7.1.28.0 · SA 1.2.38.0**
:::

### Versiones Requeridas

| Aplicación    | Versión Mínima | Descripción                                   |
| ------------- | -------------- | --------------------------------------------- |
| SAMMNEW       | >= 7.1.28.0    | Aplicación web (pantalla de verificación)     |
| SAMMAPI       | >= 1.2.38.0    | API principal                                 |
| SAMM LOGICA   | >= 5.6.31.0    | Lógica de negocio (parámetro en `enu_config`) |
| SAMM CORE     | >= 2.0.33.0    | Servicio de códigos de verificación           |
| CAPA DE DATOS | >= 2.1.25.0    | Acceso a la tabla `seg_codigo2FA`             |
| BASE DE DATOS | >= C2.1.25.0   | Scripts `SO_2304_1` a `SO_2304_4`             |

## Requisitos Previos

Antes de iniciar la configuración, asegúrese de tener:

- Todas las aplicaciones actualizadas a las versiones mínimas indicadas
- Los scripts de `capadatos/sps/SO_2304` ejecutados, en orden, en la base de datos de la empresa
- Un usuario con perfil administrador
- Acceso al menú `configuracion > aplicacion > parametros generales` en SAMM New
- El correo saliente de la empresa configurado (servidor, remitente, credenciales y puerto en la pestaña **General** de los mismos parámetros)
- Un correo electrónico válido registrado en cada usuario que vaya a ingresar, en el campo **Email** de `configuracion > seguridad > usuario`
- La plantilla del correo de verificación (`plantillaMail.cuerpo_codigo2FA`) cargada en los recursos del ambiente; sin ella, el correo llega con ese texto en lugar del código de 6 dígitos

:::important Importante
Con el parámetro activo, un usuario **sin correo válido no puede ingresar**: el sistema le muestra un mensaje y debe pedirle al administrador que registre su correo. Antes de activar el parámetro, verifique que los usuarios tengan correo.
:::

## Información del Servicio

No aplica para esta funcionalidad.

## Configuración

### Paso 1: Ejecutar los scripts de base de datos

Ejecute, en este orden, los scripts de `capadatos/sps/SO_2304` en la base de datos de la empresa:

| Script         | Qué crea                                                                                                       |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| `SO_2304_1.sql` | Tabla `seg_codigo2FA` y su metadata en `_columnas`                                                            |
| `SO_2304_2.sql` | Procedimientos propios que generan, consultan e invalidan los códigos                                         |
| `SO_2304_3.sql` | Parámetro `usarDobleFactor` (módulo `seguridad`) en `gen_config`, desactivado (`0`) para cada empresa         |
| `SO_2304_4.sql` | Procedimientos CRUD y vista `view_seg_codigo2FA` generados por `capadatos`                                    |

:::tip Consejo
La estructura de la tabla nueva está en el [diccionario de datos](./database/seguridad/seg_codigo2FA.md). Los scripts se pueden ejecutar más de una vez sin duplicar datos. Después de ejecutarlos, el parámetro queda **desactivado**, por lo que el inicio de sesión de la empresa no cambia hasta que el administrador lo active.
:::

### Paso 2: Activar el parámetro

Con el perfil administrador, ingrese a `configuracion > aplicacion > parametros generales`, abra la pestaña **Seguridad**, marque **Sí** en **Exigir verificación en dos pasos por correo al iniciar sesión** y presione **Aceptar**.

![Parámetro Exigir verificación en dos pasos por correo en la pestaña Seguridad de los parámetros generales](./img/two-factor-parameter-security-tab.png)

Este parámetro corresponde a `usarDobleFactor` (módulo `seguridad`) en la tabla `gen_config`. Si la empresa no tenía la fila, el sistema la crea al guardar.

### Paso 3: Probar el ingreso

Cierre la sesión e ingrese de nuevo con un usuario que tenga correo válido. Después de digitar usuario y contraseña, el sistema envía el código al correo y abre la pantalla **Verificación en dos pasos**.

## Casos Especiales

:::note Comportamientos Predefinidos
El código se genera con un generador aleatorio criptográfico, se guarda cifrado (no en texto claro) y no se envía con copia oculta al correo de soporte.
:::

| Caso                                 | Configuración o situación                         | Descripción                                                                                                                      |
| ------------------------------------ | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Parámetro desactivado                | `usarDobleFactor` en `0` o sin fila               | El inicio de sesión funciona como antes, sin pedir código                                                                        |
| Vigencia del código                  | Código recién enviado                             | Dura 10 minutos y sirve una sola vez                                                                                             |
| Intentos permitidos                  | Código digitado incorrectamente                   | Se permiten 5 intentos; al superarlos se cancela el ingreso y el usuario debe iniciar sesión de nuevo                            |
| Reenvío del código                   | Enlace **Reenviar código**                        | Genera un código nuevo e invalida el anterior; solo se puede solicitar uno cada 30 segundos                                      |
| Tiempo de la verificación pendiente  | Usuario sin digitar el código                     | A los 15 minutos la verificación expira y debe iniciar sesión de nuevo                                                           |
| Usuario sin correo válido            | Correo vacío o con formato inválido               | No se envía código y el ingreso se bloquea con un mensaje                                                                        |
| Falla en el envío del correo         | Servidor de correo mal configurado o sin conexión | El ingreso no continúa; se muestra un mensaje para intentar de nuevo o contactar al administrador                                |
| Usuario con otra sesión abierta      | Contraseña válida y sesión previa activa          | También se pide el código; la sesión se crea solo después de verificarlo                                                         |
| Ingresos sin pantalla de login       | `crossLogin.aspx`, `LoginToken`, `inbyser`, `sie_accede`, servicios `ws_*` y `authenticate` de la API | No usan la verificación en dos pasos en esta versión; siguen ingresando solo con usuario y contraseña |

## Resultado Esperado

Una vez completada la configuración:

1. **Parámetro disponible**: en la pestaña **Seguridad** de los parámetros generales, el administrador puede activar o desactivar la verificación en dos pasos.
2. **Código por correo**: con el parámetro activo, después de validar usuario y contraseña el usuario recibe un correo con asunto **Código de verificación de SAMM**, con un código de 6 dígitos.
3. **Ingreso solo con el código correcto**: el usuario entra a SAMM únicamente después de digitar el código vigente.
4. **Sin cambios para quienes no lo usan**: con el parámetro desactivado, el inicio de sesión se comporta igual que antes.

### Pantalla de verificación

La pantalla muestra el correo al que se envió el código con parte del usuario oculta (por ejemplo `je***@idaesoluciones.com`), el campo para digitar el código, el botón **Verificar** y los enlaces **Reenviar código** y **Volver al inicio de sesión**.

![Pantalla Verificación en dos pasos con el campo del código, el botón Verificar y el mensaje de envío al correo](./img/two-factor-verification-page.png)

## Resolución de Problemas

### El parámetro no aparece en Seguridad

Verifique que:

- Esté ingresando con un usuario con perfil administrador
- Esté en `configuracion > aplicacion > parametros generales`, pestaña **Seguridad**
- La empresa seleccionada sea una empresa hoja, porque el botón **Aceptar** de la pestaña solo se muestra en esas empresas
- Las aplicaciones estén actualizadas a las versiones mínimas indicadas

### El código no llega al correo

Confirme que:

- El correo saliente de la empresa esté configurado (servidor, remitente, credenciales y puerto)
- El usuario tenga un correo válido registrado
- El mensaje no esté en la carpeta de correo no deseado
- No haya pasado menos de 30 segundos desde el último envío antes de usar **Reenviar código**

### Aparece "Su usuario no tiene un correo electrónico válido registrado"

Revise que:

- El usuario tenga el campo **Email** diligenciado en `configuracion > seguridad > usuario`
- El correo tenga un formato válido
- El administrador registre el correo y el usuario vuelva a intentar el ingreso

### Aparece "El código expiró o ya fue utilizado"

Verifique que:

- No hayan pasado más de 10 minutos desde que se envió el código
- No se haya digitado ya ese código con éxito
- Use **Reenviar código** para recibir uno nuevo y digite el más reciente

### Aparece "Superó el número de intentos permitidos"

Confirme que:

- El usuario digite el código exacto del último correo recibido
- Inicie sesión de nuevo para que el sistema envíe un código nuevo

## Errores Conocidos

- `crossLogin.aspx` y los demás accesos sin pantalla de login no usan todavía la verificación en dos pasos, por lo que con el parámetro activo siguen entrando solo con usuario y contraseña.
- El `versionbd` y la versión de `capadatos` no se incrementaron en SO-2304 y SO-2305; deben revisarse antes del despliegue.

## QA — Pruebas

### Escenario 1: Activar la verificación en dos pasos

**Criterio de aceptación:** Como administrador, debería poder activar o desactivar la verificación en dos pasos en Parámetros generales → Seguridad, para exigir el segundo factor a los usuarios de la empresa.

**Precondiciones:** Usuario con perfil administrador. Scripts `SO_2304` ejecutados.

| Paso | Acción                                                                                                          | Resultado esperado                                                       |
| ---- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1    | Ingresar con el usuario administrador a `configuracion > aplicacion > parametros generales`, pestaña Seguridad  | El parámetro **Exigir verificación en dos pasos por correo** se visualiza en **No** por defecto |
| 2    | Marcar **Sí** y presionar **Aceptar**                                                                           | El valor se guarda sin errores; en `gen_config` queda `usarDobleFactor = 1` |

### Escenario 2: Ingreso con código correcto

**Criterio de aceptación:** Como usuario, debería recibir un código por correo y poder ingresar al digitarlo, para completar el inicio de sesión de forma segura.

**Precondiciones:** Parámetro activo. Usuario con correo válido y correo saliente configurado.

| Paso | Acción                                                  | Resultado esperado                                                                   |
| ---- | ------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 1    | Digitar usuario y contraseña en el login                | Se abre la pantalla **Verificación en dos pasos** con el correo parcialmente oculto  |
| 2    | Abrir el correo y copiar el código de 6 dígitos         | El correo con asunto **Código de verificación de SAMM** llega con un código vigente  |
| 3    | Digitar el código y presionar **Verificar**             | **El usuario ingresa a SAMM** y llega a su página de inicio                          |

### Escenario 3: Código incorrecto, vencido o reenviado

**Criterio de aceptación:** Como usuario, debería recibir un mensaje claro cuando el código no sirva y poder pedir uno nuevo, para no quedar bloqueado sin explicación.

**Precondiciones:** Parámetro activo. Verificación pendiente en la pantalla del código.

| Paso | Acción                                                                          | Resultado esperado                                                                  |
| ---- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1    | Digitar un código incorrecto y presionar **Verificar**                          | Se muestra **El código ingresado es incorrecto.**                                   |
| 2    | Digitar 5 códigos incorrectos                                                   | **Se cancela el ingreso** y el usuario vuelve al login con el mensaje de intentos superados |
| 3    | Iniciar sesión de nuevo y usar **Reenviar código** antes de 30 segundos         | Se muestra el mensaje de esperar los segundos restantes                             |
| 4    | Esperar 30 segundos y usar **Reenviar código**                                  | Llega un código nuevo y el anterior deja de servir                                  |

### Escenario 4: Usuario sin correo y parámetro desactivado

**Criterio de aceptación:** Como administrador, debería bloquear el ingreso a usuarios sin correo cuando el parámetro está activo y no afectar a nadie cuando está desactivado, para no interrumpir la operación.

**Precondiciones:** Un usuario sin correo registrado.

| Paso | Acción                                                        | Resultado esperado                                                                   |
| ---- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 1    | Con el parámetro activo, ingresar con el usuario sin correo   | **No ingresa** y se muestra el mensaje de que debe registrar un correo válido       |
| 2    | Desactivar el parámetro (**No**) e ingresar con el mismo usuario | El usuario ingresa directamente, sin pantalla de código                           |
