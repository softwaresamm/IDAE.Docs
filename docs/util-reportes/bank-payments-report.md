---
sidebar_position: 8
release_version: "v0.7.0"
release_module: "Utilitario de Reportes"
---

# Informe de Pagos para el Banco y Autenticación con SAFE

Este documento describe el informe **Pagos para el banco** de SAFE, que lista la cédula y el total que cada asociado debe pagar para enviarlo a la entidad bancaria, y cómo se configura el Utilitario de Reportes para atender a SAFE. El Utilitario de Reportes es independiente del sistema que lo solicita (SAMM o SAFE): cada sistema entrega un token de sesión y el utilitario lo renueva con el servicio de ese sistema.

## Referencias

- [SO-2302: Generar informe de pagos para el banco y autenticar el reporteador con SAFE](https://softwaresamm.atlassian.net/browse/SO-2302)
- [SO-2301: Conciliar pagos del banco al cargar movimientos y exponer permisos del reporteador](https://softwaresamm.atlassian.net/browse/SO-2301)

La carga del archivo con la respuesta del banco se describe en [Conciliar Pagos del Banco al Cargar Movimientos](../safe/bank-payments-reconciliation.md).

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.7.0 (provisional)**
La versión definitiva se confirma al liberar el cambio.
:::

### Versiones Requeridas

| Aplicación      | Versión Mínima     | Descripción                                                    |
| --------------- | ------------------ | -------------------------------------------------------------- |
| REPORT SERVICES | >= v0.7.0          | Utilitario de Reportes (web y backend)                         |
| SAFE            | >= v0.15.0         | Botón del informe y servicio de permisos                       |
| BASE DE DATOS   | Scripts de SO-2302 | Procedimientos del informe y registros del reporte en `rep_safe` |

## Requisitos Previos

Antes de iniciar la configuración, asegúrese de tener:

- El Utilitario de Reportes (web y backend) instalado y operativo
- SAFE actualizado, con el procedimiento `mov.expectedPayment_sel` creado en su base de datos
- Acceso a SQL Server Reporting Services (SSRS) para desplegar el reporte
- Permisos de escritura sobre las bases de datos del Utilitario de Reportes y de SAFE

:::important Importante
El datasource `Safe` del reporte en SSRS debe apuntar a la base de datos de SAFE que contiene los procedimientos `mov.expectedPayment_sel` y `mov.expectedPayment_sel_by_report`. Si apunta a otra base, el reporte falla.
:::

## Configuración

### Paso 1: Crear los procedimientos en la base de datos de SAFE

Ejecute, en este orden, sobre la base de datos de SAFE:

1. `mov.expectedPayment_sel` (repositorio `IDAE.SAFE.DBObjects`)
2. `mov.expectedPayment_sel_by_report` (repositorio `IDAE.UTIL.RSObjects`)

El segundo procedimiento devuelve las columnas `Documento` y `Total`.

### Paso 2: Desplegar el reporte en SSRS

Despliegue `Safe.BankPayments.rdl` (repositorio `IDAE.UTIL.RSObjects`) en la carpeta `Safe/Formats` de SSRS. El nombre en el servidor debe ser `Safe.BankPayments`.

El reporte no tiene encabezado: solo trae el cuerpo con dos columnas, **Documento** y **Total**. Tiene un parámetro opcional `p_company` (empresa).

### Paso 3: Registrar el reporte

Ejecute los scripts de `IDAE.UTIL.ReportService.DBObjects` sobre la base de datos del Utilitario de Reportes (`rep_safe`):

| Tabla                    | Script                                                       | Registro                                                                            |
| ------------------------ | ------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `rep_reporte`            | `DML/SAFE/252_rep_reporte/Create.sql`                        | Reporte **Pagos para el banco**, código `BankPayments`, formato `esFormato = 0`     |
| `rep_campoReporte`       | `DML/SAFE/257_rep_campoReporte/Create.sql`                   | Filtro **Empresa** (`p_company`), tipo tabla foránea sobre `com.company`            |
| `rep_reporte_categoria`  | `DML/SAFE/261_rep_reporte_categoria/Create.sql`              | Categoría `movement`                                                                |

:::tip Consejo
Los scripts validan que el registro no exista antes de insertarlo, por lo que se pueden ejecutar más de una vez.
:::

### Paso 4: Configurar el Utilitario de Reportes Web para SAFE

En las variables de entorno del Utilitario de Reportes Web:

| Variable        | Valor para SAFE                      | Descripción                                                               |
| --------------- | ------------------------------------ | ------------------------------------------------------------------------- |
| `AUTH_ORIGIN`   | `safe`                               | Sistema que entrega el token. `sn_api` (SAMM) es el valor por defecto     |
| `AUTH_API_URL`  | `https://[HOST]/safe/api`            | Servicio de SAFE que renueva el token. Debe incluir el prefijo `/safe/api` |

```bash title="Ejemplo de variables para SAFE"
AUTH_ORIGIN=safe
AUTH_API_URL=https://[HOST]/safe/api
```

Con `sn_api` el utilitario renueva el token con `POST /login/renovarToken`. Con `safe` lo hace con `POST /authentication/authenticate-user/refresh`.

### Paso 5: Configurar el Utilitario de Reportes Backend para SAFE

En la sección `ProjectSettings:OriginSystem` del `appsettings` del ambiente:

```json title="OriginSystem para SAFE"
"OriginSystem": {
  "BaseRoute": "https://[HOST]/safe/api/",
  "GetCodesCategoryReport": "report/format-codes/{0}/{1}",
  "GetNameFormat": "report/format-name/{0}/{1}",
  "GetResourcesFiltered": "report/resources/get-by-filter",
  "GetPermissions": "report/permissions"
}
```

:::warning Advertencia
Verifique que el backend arranque con el ambiente correcto (`ASPNETCORE_ENVIRONMENT`). En el perfil `http` de `launchSettings.json` el ambiente es `Staging`, por lo que se lee `appsettings.Staging.json` y no `appsettings.Development.json`.
:::

### Paso 6: Habilitar los permisos de configuración

Los permisos los entrega SAFE con el procedimiento `rep.getReportServicePermissions`. Para habilitar a otro usuario, agregue su identificador a la lista `@reportAdmins` del procedimiento (ver la [guía de SAFE](../safe/bank-payments-reconciliation.md)).

## Casos Especiales

:::note Apertura sin identificador
El botón **Informe para el banco** de `/associates/list` abre el utilitario solo con `t=movement`, sin `id`. En ese modo el utilitario lista todos los reportes con `esFormato = 0`, sin considerar la categoría. Por eso el reporte se registra con `esFormato = 0`.
:::

| Caso                            | Comportamiento                                                              |
| ------------------------------- | --------------------------------------------------------------------------- |
| Sin empresa en el filtro        | El informe incluye a los asociados de todas las empresas                    |
| Asociado sin valores por pagar  | No aparece en el informe                                                    |
| Pagos con ahorros               | No se incluyen en el total                                                  |
| Cuotas posteriores a la primera | No se incluyen en el total                                                  |

## Resultado Esperado

Una vez completada la configuración:

1. **Informe disponible**: al seleccionar **Informe para el banco** en `/associates/list` se abre el Utilitario de Reportes y se lista **Pagos para el banco**.
2. **Filtro de empresa**: el filtro **Empresa** carga las empresas de SAFE.
3. **Total por asociado**: el informe muestra el documento y el total de otros descuentos más la primera cuota pendiente de cada crédito en proceso.
4. **Descarga a Excel**: el informe se exporta a Excel desde el visor.

## Resolución de Problemas

### Error 401 al ingresar al Utilitario de Reportes

Verifique que:

- `AUTH_ORIGIN` sea `safe` cuando el token lo entrega SAFE
- `AUTH_API_URL` incluya el prefijo `/safe/api`
- La sesión de SAFE esté vigente (cierre sesión y vuelva a ingresar)

El registro del servidor muestra `[auth] token renewal failed` con la dirección consultada y el código de respuesta.

### El backend responde `IDX10205: Issuer validation failed`

Confirme que:

- El ambiente con el que arranca el backend es el esperado
- El `Issuer` y el `Audience` de `JwtBearer` coinciden con los del servicio que emite el token

### Error al consultar los permisos

Revise que:

- La ruta `GetPermissions` apunte a `report/permissions` con la base `/safe/api/`
- El procedimiento `rep.getReportServicePermissions` exista en la base de datos de SAFE
- El usuario esté incluido en la lista `@reportAdmins`

### El informe no aparece en la lista

Verifique que:

- Existan los tres registros del paso 3 en `rep_safe`
- El reporte esté activo y con `esFormato = 0`
- El reporte esté desplegado en SSRS como `Safe.BankPayments`

### No se registran los errores del servicio de reportes

Confirme que la tabla `rep_registroError` exista en la base de datos del Utilitario de Reportes. Su script está en `IDAE.UTIL.ReportService.DBObjects` (`Tables/rep_registroError`).
