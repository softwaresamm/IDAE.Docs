---
sidebar_position: 2
release_version: "0.7.7"
release_module: "Utilidades de Solicitudes"
---

# Parámetros de URL para Configurar Campos

Este documento describe cómo configurar, mediante parámetros en la URL del utilitario de solicitudes, qué campos se ocultan, cuáles quedan de solo lectura y qué valor tienen por defecto. También explica cómo aplicar esos parámetros automáticamente, por medio de una variable de entorno, cuando la URL que el cliente ya tiene publicada no los incluye.

## Referencias

- [SO-73: Parametrizar la visualización de los campos](https://softwaresamm.atlassian.net/browse/SO-73)
- [SO-2303: Aplicar parámetros de URL por defecto desde variable de entorno en solicitud](https://softwaresamm.atlassian.net/browse/SO-2303)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.7.7**
:::

La convención de parámetros de URL (SO-73) está disponible en versiones anteriores. La variable de entorno `REACT_APP_DEFAULT_URL_PARAMS` se incorpora en esta versión.

### Versiones Requeridas

| Aplicación | Versión Mínima | Descripción   |
| ---------- | -------------- | ------------- |
| SAMMAPI    | >= 1.2.19.5    | API principal |

## Requisitos Previos

Antes de iniciar la configuración, asegúrese de tener:

- Acceso a la URL de la aplicación de solicitudes
- Los identificadores (`id`) de los campos que desea configurar, tomados de la respuesta del servicio `api/docs/campos/{subtipodocumento}`
- Acceso al archivo `.env` y capacidad de generar nuevamente el build de la aplicación (solo para los parámetros por defecto)

:::important Importante
Las variables `REACT_APP_*` se incorporan al momento del build. Si cambia el valor de `REACT_APP_DEFAULT_URL_PARAMS`, debe generar y desplegar nuevamente la aplicación.
:::

## Información del Servicio

:::note Información
Todos los campos de la pantalla se obtienen del servicio `api/docs/campos/{subtipodocumento}`. Los parámetros de URL se asocian a los campos por el `id` que retorna este servicio.
:::

```json title="Estructura de respuesta de api/docs/campos"
{
  "principales": [
    {
      "filtro": "string",
      "busExacta": "string",
      "id": "string",
      "item": "string",
      "seccion": "string",
      "tipo": "string",
      "obligatorio": false,
      "servicio": "string"
    }
  ],
  "atributos": [
    {
      "id": 0,
      "item": "string",
      "seccion": "string",
      "seccion_codigo": "string",
      "tipo": "string",
      "orden": "string",
      "dependiente": false,
      "opciones": []
    }
  ]
}
```

## Configuración

### Paso 1: Definir los parámetros de URL

Cada parámetro se construye con un prefijo y el `id` del campo: `{prefijo}{id}={valor}`.

| Prefijo | Aplica a                         | Comportamiento                      |
| ------- | -------------------------------- | ----------------------------------- |
| `r_`    | Campos del arreglo `principales` | Solo lectura, con el valor indicado |
| `ra_`   | Campos del arreglo `atributos`   | Solo lectura, con el valor indicado |
| `h_`    | Campos del arreglo `principales` | Oculto, con el valor indicado       |
| `ha_`   | Campos del arreglo `atributos`   | Oculto, con el valor indicado       |

El valor del parámetro es el valor que se asigna al campo y que se envía al crear la solicitud (`api/docs/solicitud`).

```text title="Ejemplos de parámetros"
r_id_equipo=61      # principales: id_equipo de solo lectura con valor 61
ra_718=45           # atributos: atributo 718 de solo lectura con valor 45
h_id_equipo=61      # principales: id_equipo oculto con valor 61
ha_718=45           # atributos: atributo 718 oculto con valor 45
ra_965=[12,21,2]    # atributo de selección múltiple: ids separados por coma entre corchetes
```

```text title="Ejemplo de URL completa"
/react/solicitud/?r_id_subtipoDocumento=20&h_id_prioridadDocumento=2&ha_249=0&ha_250=0
```

:::tip Consejo
Para los atributos de selección múltiple, el valor del parámetro son los ids deseados separados por comas y dentro de corchetes cuadrados.
:::

### Paso 2 (opcional): Aplicar parámetros por defecto con variable de entorno

Use este paso cuando la URL ya fue entregada a los usuarios finales y no puede modificarse. Si la variable tiene valor, la aplicación agrega esos parámetros a la URL del navegador al cargar.

Configure la variable en el archivo `.env` (existe un ejemplo en `.env.example`), sin el signo `?` inicial:

```bash title="Variable en .env"
REACT_APP_DEFAULT_URL_PARAMS="r_id_subtipoDocumento=20&h_id_prioridadDocumento=2&ha_249=0&ha_250=0"
```

Reglas de combinación:

- Si la variable está vacía, la aplicación se comporta como siempre.
- Los parámetros que ya vienen en la URL tienen prioridad sobre los de la variable. La comparación se hace por el `id` del campo, sin importar el prefijo: si la URL trae `h_id_prioridadDocumento=3`, se ignora el `h_id_prioridadDocumento=2` por defecto.
- Los demás parámetros de la URL, como `qr`, se conservan.

:::note Nota
La URL que el usuario ya tiene publicada no cambia; la aplicación agrega los parámetros en la barra de direcciones al cargar.
:::

![Formulario de solicitud con parámetros de URL: Medio de solo lectura con valor Web; Departamento y Zona ocultos](./img/service-request-url-parameters.png)

## Casos Especiales

:::note Comportamientos Predefinidos
Estas reglas se aplican a cualquier parámetro de URL, sea enviado en la URL o agregado por la variable de entorno.
:::

| Caso                                       | Comportamiento                                                              |
| ------------------------------------------ | --------------------------------------------------------------------------- |
| Parámetro con valor                        | Se respeta el prefijo (solo lectura u oculto) y se asigna el valor al campo |
| Parámetro sin valor y campo no obligatorio | Se respeta el prefijo del campo                                             |
| Parámetro sin valor y campo obligatorio    | No se respeta el prefijo: el campo no se oculta ni queda de solo lectura    |
| Parámetro `qr` presente                    | La funcionalidad del `qr` predomina sobre la convención de este documento   |
| Campos sin parámetro asociado              | Funcionan como siempre                                                      |
| Atributos de tipo archivo                  | Fuera de alcance: no se cargan valores por parámetro                        |

## Resultado Esperado

Una vez completada la configuración:

1. **Campos configurados**: los campos con parámetro quedan ocultos o de solo lectura según el prefijo, con el valor indicado.
2. **Valores en la solicitud**: al crear la solicitud se envían los valores asignados por los parámetros.
3. **Parámetros por defecto**: al ingresar por la URL original, la barra de direcciones muestra los parámetros de `REACT_APP_DEFAULT_URL_PARAMS` y los campos se comportan como si la URL los trajera.
4. **Sin afectaciones**: los campos sin parámetro, la búsqueda en las listas desplegables y la autenticación con Office 365 funcionan como siempre.

## Resolución de Problemas

### Un campo no se oculta ni queda de solo lectura

Verifique que:

- El prefijo corresponde al arreglo correcto: `r_`/`h_` para `principales` y `ra_`/`ha_` para `atributos`
- El `id` del parámetro coincide con el `id` que retorna `api/docs/campos/{subtipodocumento}`
- El parámetro tiene valor, en caso de que el campo sea obligatorio

### Los parámetros por defecto no aparecen en la URL

Confirme que:

- `REACT_APP_DEFAULT_URL_PARAMS` tiene valor en el `.env` usado para el build
- Generó y desplegó nuevamente la aplicación después de cambiar el valor
- El valor no incluye el signo `?` inicial

### Un parámetro por defecto no se aplica

Revise que:

- La URL no trae un parámetro para el mismo `id` de campo (con cualquier prefijo), ya que el de la URL tiene prioridad
- La URL no incluye `qr`, que predomina sobre la convención de parámetros

## QA — Pruebas

### Escenario 1: Ingreso por la URL publicada sin parámetros

**Criterio de aceptación:** Como cliente final, debería poder ingresar por la URL publicada sin parámetros, para que el formulario se configure según los valores por defecto.

**Precondiciones:** Aplicación desplegada con `REACT_APP_DEFAULT_URL_PARAMS="h_id_departamentoSolicitud=1&h_id_zona=3&r_id_medioSolicitud=5"`.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Abrir la URL publicada sin parámetros (`/react/solicitud/`) | La barra de direcciones muestra los parámetros de la variable de entorno |
| 2 | Revisar los campos del formulario | **Departamento y Zona quedan ocultos** con los valores `1` y `3`, y **Medio queda de solo lectura** con el valor Web (`5`) |

### Escenario 2: Variable de entorno vacía

**Criterio de aceptación:** Como administrador, debería poder dejar la variable vacía, para que el comportamiento actual no cambie.

**Precondiciones:** Aplicación desplegada con `REACT_APP_DEFAULT_URL_PARAMS` vacía.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Abrir la URL publicada sin parámetros (`/react/solicitud/`) | La barra de direcciones no cambia |
| 2 | Revisar los campos del formulario | **El formulario funciona como siempre**, sin campos ocultos ni de solo lectura por parámetros |

### Escenario 3: Prioridad de los parámetros de la URL

**Criterio de aceptación:** Como usuario, debería poder abrir una URL con parámetros propios, para que prevalezcan sobre los configurados por defecto.

**Precondiciones:** Aplicación desplegada con la variable del Escenario 1.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Abrir `/react/solicitud/?r_id_medioSolicitud=1` | **Prevalece el parámetro de la URL**: Medio queda de solo lectura con el valor Teléfono (`1`). Departamento y Zona toman los valores por defecto |
| 2 | Abrir `/react/solicitud/?h_id_medioSolicitud=1` | Medio queda oculto con el valor `1` y no se agrega `r_id_medioSolicitud=5`, porque la comparación se hace por el `id` del campo sin importar el prefijo |

### Escenario 4: Uso de `qr` con parámetros por defecto

**Criterio de aceptación:** Como usuario, debería poder usar `qr` junto con los parámetros por defecto, para que el flujo de código QR siga funcionando.

**Precondiciones:** Aplicación desplegada con la variable del Escenario 1 y una URL de código QR.

| Paso | Acción | Resultado esperado |
| ---- | ------ | ------------------ |
| 1 | Abrir la URL del formulario con el parámetro `qr` | El parámetro `qr` se conserva en la URL |
| 2 | Continuar con el flujo del código QR | **El flujo del código QR funciona como siempre**; el `qr` predomina sobre la convención de parámetros |
