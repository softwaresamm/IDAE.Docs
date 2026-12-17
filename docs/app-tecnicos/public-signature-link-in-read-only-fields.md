---
sidebar_position: 15
release_version: "2.3.10.3"
release_module: "App 2.0 Checklist"
---

# Enlace Público de Firma en Campos de Lectura

Este documento describe cómo configurar un campo de tipo `lectura` de la lista de chequeo de una orden de trabajo para que el App 2.0 muestre el enlace público de firma del documento, permitiendo que el cliente firme desde el dispositivo del técnico sin iniciar sesión en SAMM. El consultor personaliza el enlace en el procedimiento almacenado `mob_plantillaListaChequeo` mediante un marcador, y SAMM API lo convierte en la URL final, de modo que no necesita cifrar ni armar la dirección por su cuenta. Los campos de lectura con enlaces a páginas externas siguen funcionando igual que antes.

Esta guía es la contraparte del App de [Enlace Público de Firma en Correos](../sammnew/email-signature-link.md) (SO-2291), que describe el mismo enlace dentro de los correos de **Envío Correo**.

## Referencias

- [SO-2330 / SOL-34455: Generar enlace público de firma en campos de solo lectura del checklist](https://softwaresamm.atlassian.net/browse/SO-2330)
- [SO-2331 / SOL-34455: Abrir el enlace público de firma desde campos de solo lectura del app](https://softwaresamm.atlassian.net/browse/SO-2331)
- [SO-2078 / OTT-3848: Habilitar apertura de links en campos de lectura del app](https://softwaresamm.atlassian.net/browse/SO-2078) — ver [Apertura de Links en Campos de Lectura](./linking-read-only-attributes.md)
- [SO-2291: SOL-34335 | Incluir link público de firma en correos configurados de envío](https://softwaresamm.atlassian.net/browse/SO-2291)
- [SO-2292: SOL-34335 | Exponer endpoints públicos de firma de documentos en SAMM API](https://softwaresamm.atlassian.net/browse/SO-2292)
- [SO-2293: SOL-34335 | Crear página pública de firma de documentos en ReportService](https://softwaresamm.atlassian.net/browse/SO-2293)

## Información de Versiones

### Versión de Lanzamiento

:::info **v2.3.10.3 (provisional)**
:::

### Versiones Requeridas

| Aplicación              | Versión Mínima          | Descripción                                                                |
| ----------------------- | ----------------------- | -------------------------------------------------------------------------- |
| APP 2.0                 | >= 2.3.10.3 (provisional) | Aplicación móvil del técnico                                             |
| SAMMAPI                 | Por confirmar (SO-2330) | Resuelve el marcador en `api/docs/listaServicio/{idOT}`                    |
| SAMMAPI                 | >= 1.2.38.0             | Endpoints públicos de firma, solo con el servicio de reportes nuevo        |
| SR                      | >= 6.0.0.17             | Página pública de firma (sitio de reportes clásico)                        |
| REPORT SERVICE FRONTEND | Ver SO-2293             | Página pública `/firma`, solo con el servicio de reportes nuevo            |

:::note Nota
Los valores provisionales deben ajustarse a la versión real que incluya el cambio. SAMMAPI (endpoints públicos) y el frontend de Report Service solo son necesarios cuando `tipoReportServices` está en `2`. SAMM New, SAMM LOGICA y la base de datos no requieren cambios para esta funcionalidad.
:::

## Requisitos Previos

Antes de iniciar la configuración, asegúrese de tener:

- Las aplicaciones actualizadas a las versiones mínimas indicadas
- Acceso para modificar el procedimiento almacenado `mob_plantillaListaChequeo` (normalmente a cargo del consultor)
- Un campo de tipo `lectura` en la lista de chequeo de la orden de trabajo, donde se mostrará el enlace
- Un formato de reporte (`rep_reporte`) activo con el que el cliente firmará
- Las claves `urlSAMMReportes` y `tipoReportServices` configuradas en el `Web.config` de SAMM API, igual que en SAMM New
- Solo con el servicio de reportes nuevo: `tipoReportServices` en `2`, `urlSAMMReportes` apuntando a la raíz del frontend (por ejemplo `https://<host>/sr_web`), `urlReportService` y `licencia` configuradas en SAMM API, el secreto JWT compartido con el Backend de Report Service, y el usuario `Superadministrador` existente y habilitado

:::important Importante
El procedimiento almacenado no cifra nada: el consultor deja un **marcador** como valor por defecto (`vrDefecto`) y SAMM API lo reemplaza por la URL completa antes de enviar la lista de chequeo al App. El marcador solo se resuelve en los campos de tipo `lectura` (`tipo = 8`).
:::

## Información del Servicio

SAMM API resuelve el marcador al responder la lista de chequeo de la orden de trabajo.

| Método | Ruta                          | Descripción                                                                    |
| ------ | ----------------------------- | ------------------------------------------------------------------------------ |
| GET    | `api/docs/listaServicio/{idOT}` | Devuelve los ítems de la lista de chequeo; en los de tipo `lectura`, `vrDefecto` ya trae la URL final |

La URL se arma igual que en el correo:

- Con `tipoReportServices` en `2`: `<urlSAMMReportes>/firma?qry=<texto cifrado>`
- Con cualquier otro valor: `<urlSAMMReportes>/servicios/reporte/rep_indicador.aspx?qry=<texto cifrado>`

El texto del marcador se cifra con el mismo esquema del enlace del correo, y las páginas públicas de firma lo descifran y validan al abrirlo. Si `urlSAMMReportes` no está configurada, se usa `sitioSammWeb`.

### Ejemplo de respuesta

```json title="GET api/docs/listaServicio/7444 (fragmento, host y qry abreviados)"
[
  {
    "id": 528,
    "item": "Lectura",
    "lista": "Todos los atributos 2",
    "seccion": "Uno de cada uno 1",
    "tipo": 8,
    "IDsOpciones": "",
    "textosOpciones": "",
    "esVariable": false,
    "orden": 0,
    "rango": "NI",
    "obligatorio": false,
    "id_lista": 68,
    "esDependiente": false,
    "vrDefecto": "https://<host>/<sitio_reportes>/servicios/reporte/rep_indicador.aspx?qry=aTG9sk8K...MioMdaSw"
  }
]
```

## Configuración

### Paso 1: Agregar el marcador en `mob_plantillaListaChequeo`

En la copia personalizada del procedimiento `mob_plantillaListaChequeo`, cambie la columna `vrDefecto` para que devuelva el marcador solo en el ítem de lectura que mostrará el enlace. En los demás ítems conserve el valor por defecto original.

```sql title="mob_plantillaListaChequeo (ejemplo con orden de trabajo)"
CREATE OR ALTER PROCEDURE [dbo].[mob_plantillaListaChequeo]
    @p_id_OT int
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @tab1 AS TABLE (id_check int)
    INSERT INTO @tab1 (id_check)
    (
        SELECT list.id_pruebaCheckList
        FROM [doc_documento.ot] ot
        INNER JOIN [doc_documento.ot_pruebaCheckList] list ON ot.id = list.[id_documento.ot]
        WHERE ot.id = @p_id_OT
          AND ot.active = 1
          AND list.active = 1
    )

    SELECT DISTINCT
         CLA.id
        ,CLA.item
        ,CLA.lista
        ,CLA.seccion
        ,CLA.tipo
        ,CLA.IDsOpciones
        ,CLA.textosOpciones
        ,CLA.esVariable
        ,CLA.orden
        ,CLA.rango
        ,CLA.obligatorio
        ,CLA.id_lista
        ,dbo.esDependiente(CLA.id) AS esDependiente
        -- Only the read-only item that shows the link carries the marker
        ,CASE WHEN CLA.tipo = 8 AND CLA.item = '<nombre del ítem de lectura>'
              THEN '[[urlFirma]][[[t=doc_documento_ot&key=f&r='
                   + CONVERT(varchar(20),
                       (SELECT TOP 1 rr.id FROM rep_reporte rr
                         WHERE rr.reporte_codigo = 'formatos/pri_OT' AND rr.active = 1
                         ORDER BY rr.id))
                   + '&id=' + CAST(@p_id_OT AS varchar(20)) + '&acep=1]]]'
              ELSE CLA.vrDefecto
         END AS vrDefecto
    FROM [v_checklistTodas] CLA
    WHERE CLA.id_lista IN (SELECT id_check FROM @tab1)
    ORDER BY CLA.orden
END
```

#### Estructura del marcador

El marcador tiene dos partes seguidas: `[[urlFirma]]` (base del enlace) y `[[[ ... ]]]` (texto que SAMM API cifra).

| Parámetro | Valor de ejemplo                    | Descripción                                                                 |
| --------- | ----------------------------------- | --------------------------------------------------------------------------- |
| `t`       | `doc_documento_ot`                  | Código del documento. El consultor lo cambia según el documento a firmar    |
| `key`     | `f`                                 | Indica que es un enlace de firma. No se modifica                            |
| `r`       | `formatos/pri_OT` (por subconsulta) | Id del reporte (`rep_reporte`). Puede ir por subconsulta o con un id fijo   |
| `id`      | `@p_id_OT`                          | Id del documento que se firma                                               |
| `acep`    | `1`                                 | Fijo para el enlace de firma                                                |

:::warning Precaución
No deje el marcador como valor por defecto de todos los ítems. SAMM API solo lo resuelve en los de tipo `lectura`: en cualquier otro tipo el marcador se mostraría tal cual y se perdería el valor por defecto real del ítem. Filtre por `CLA.tipo = 8` y por el nombre (o `id`) del ítem donde debe aparecer el enlace.
:::

:::tip Consejo
Si el enlace no debe aparecer para algunos tipos de documento, envuelva el marcador en un `CASE` que devuelva cadena vacía (`''`) en los demás casos. Un valor vacío no genera ningún enlace.
:::

### Paso 2: Verificar la respuesta de SAMM API

Consulte `api/docs/listaServicio/{idOT}` con un token válido y confirme que, en el ítem de lectura, `vrDefecto` comienza con `https://` y termina en `?qry=<texto cifrado>` o `/firma?qry=<texto cifrado>`, según `tipoReportServices`.

### Paso 3: Probar en el App 2.0

Abra en el App 2.0 la lista de chequeo de la orden de trabajo y toque el campo de lectura. Se abre la página pública de firma del documento.

## Casos Especiales

:::note Comportamientos Predefinidos
El enlace público de firma no incluye datos de sesión del usuario: cualquier persona con el enlace puede abrir la página de firma del documento. Compártalo únicamente con el cliente que debe firmar.
:::

| Caso                               | Configuración                                      | Descripción                                                                                           |
| ---------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Página externa en el campo         | `vrDefecto` con `http://` o `https://` normal      | Se entrega sin cambios; el App la abre como cualquier otro enlace                                     |
| Sitio de reportes clásico          | `tipoReportServices` distinto de `2`               | El enlace abre `.../servicios/reporte/rep_indicador.aspx` del sitio configurado en `urlSAMMReportes`  |
| Servicio de reportes nuevo         | `tipoReportServices` en `2`                        | El enlace se arma como `.../firma` sobre `urlSAMMReportes`                                            |
| Sitio de reportes sin configurar   | Marcador correcto, sin `urlSAMMReportes` ni `sitioSammWeb` | El campo llega vacío, pero el resto de la lista de chequeo se carga normalmente              |
| Valor sin marcador o incompleto    | Texto sin `[[urlFirma]][[[...]]]` completo         | Se entrega sin cambios, tal como está escrito (un marcador incompleto se verá como texto)             |
| Encuesta obligatoria               | Encuesta con **Obligatoria** en Sí                 | La firma por enlace exige diligenciar la encuesta, ver [Encuesta obligatoria para firmar](../sammnew/mandatory-survey-before-signing.md) |

:::warning Alcance con el servicio de reportes nuevo
Con `tipoReportServices` en `2` el enlace abre la página pública `/firma` de Report Service, que permite la firma dibujada y guarda el PDF firmado. Esta primera versión no cambia el estado del documento, no envía el correo de "documento firmado", no admite el modo con código de acceso y el enlace no tiene vencimiento. Ver [Enlace Público de Firma en Correos](../sammnew/email-signature-link.md).
:::

## Resultado Esperado

Una vez completada la configuración:

1. **Enlace en el campo**: el ítem de lectura se muestra en el App 2.0 como un enlace navegable.
2. **Apertura de la firma**: al tocarlo, se abre la página pública de firma del documento en el navegador del dispositivo, sin iniciar sesión.
3. **Firma registrada**: el cliente firma y el documento queda firmado, igual que cuando firma desde el correo.
4. **Páginas externas intactas**: los campos de lectura con enlaces a páginas externas se siguen abriendo como antes.
5. **Resto de ítems sin cambios**: los demás ítems de la lista conservan su valor por defecto.

## Resolución de Problemas

### El campo muestra el marcador en lugar del enlace

Verifique que:

- El ítem sea de tipo `lectura` (`tipo = 8`); en otros tipos el marcador no se resuelve
- SAMM API esté en una versión que incluya SO-2330
- El marcador esté escrito exactamente como `[[urlFirma]][[[...]]]`, con tres corchetes en la parte cifrada; un marcador incompleto se entrega tal cual y no se resuelve

### El campo aparece vacío

Confirme que:

- La clave `urlSAMMReportes` (o `sitioSammWeb`) esté configurada en el `Web.config` de SAMM API
- El marcador esté completo (`t`, `key`, `r`, `id` y `acep`); si la subconsulta de `r` no encuentra el formato, el valor queda incompleto y la página de firma lo rechaza
- El formato de reporte (`rep_reporte.reporte_codigo`) exista y esté activo

### El enlace abre pero la página muestra "El enlace de firma no es válido"

Verifique que:

- El valor de `t` sea `ort_reporteTecnico` o empiece por `doc_documento`, y `id` y `r` sean numéricos
- El enlace no haya sido modificado ni cortado al copiarlo

### El enlace abre el sitio equivocado

Revise que:

- `tipoReportServices` esté en `2` para usar ReportService, o en otro valor para el visor clásico
- Con ReportService, `urlSAMMReportes` apunte a la raíz del frontend (por ejemplo `https://<host>/sr_web`), de modo que el enlace termine en `/sr_web/firma?qry=`

### El App no abre el enlace

Confirme que:

- El valor comience con `http://` o `https://`, como se describe en [Apertura de Links en Campos de Lectura](./linking-read-only-attributes.md)
- El dispositivo tenga acceso a la red donde está publicado el sitio de reportes

:::note Información
Si el dispositivo no puede abrir la dirección, el App muestra el mensaje `No se puede abrir este enlace`.
:::

## Errores Conocidos

No aplica para esta funcionalidad.

## QA — Pruebas

### Escenario 1: Enlace de firma en un campo de lectura

**Criterio de aceptación:** El consultor puede dejar un marcador de firma en `vrDefecto` y el App abre la página pública de firma.

**Precondiciones:** `mob_plantillaListaChequeo` con el marcador en un ítem de lectura; `urlSAMMReportes` y `tipoReportServices` configuradas; una orden de trabajo con esa lista de chequeo.

| Paso | Acción                                                     | Resultado esperado                                                                  |
| ---- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1    | Consultar `api/docs/listaServicio/{idOT}`                  | **`vrDefecto` del ítem de lectura trae la URL completa**, sin el marcador           |
| 2    | Abrir la lista de chequeo de la OT en el App 2.0           | El ítem se muestra como enlace navegable                                            |
| 3    | Tocar el enlace                                            | Se abre la página pública de firma del documento, sin pedir sesión                  |
| 4    | Firmar el documento                                        | La firma queda registrada en el documento                                           |

### Escenario 2: Destino según `tipoReportServices`

**Criterio de aceptación:** El enlace apunta al sitio de reportes correcto de cada cliente.

**Precondiciones:** Ambiente donde se puede cambiar `tipoReportServices`.

| Paso | Acción                                          | Resultado esperado                                                          |
| ---- | ----------------------------------------------- | --------------------------------------------------------------------------- |
| 1    | Dejar `tipoReportServices` en `1` y consultar la lista | **`vrDefecto` termina en `/servicios/reporte/rep_indicador.aspx?qry=...`** |
| 2    | Cambiar a `2` y consultar de nuevo               | **`vrDefecto` termina en `/firma?qry=...`** sobre `urlSAMMReportes`         |

### Escenario 3: Páginas externas y otros ítems no cambian

**Criterio de aceptación:** Los valores sin marcador se entregan sin cambios.

**Precondiciones:** Un ítem de lectura con `https://ejemplo.com` y un ítem de otro tipo con valor por defecto.

| Paso | Acción                                    | Resultado esperado                                                         |
| ---- | ----------------------------------------- | -------------------------------------------------------------------------- |
| 1    | Consultar `api/docs/listaServicio/{idOT}` | **Ambos valores llegan idénticos a los configurados**                      |
| 2    | Tocar el enlace externo en el App         | Se abre `https://ejemplo.com`                                              |

### Escenario 4: Marcador inválido

**Criterio de aceptación:** Un error de configuración no bloquea al técnico.

**Precondiciones:** Marcador correcto en un ítem de lectura, pero sin `urlSAMMReportes` ni `sitioSammWeb` en el `Web.config` de SAMM API.

| Paso | Acción                                       | Resultado esperado                                                    |
| ---- | -------------------------------------------- | --------------------------------------------------------------------- |
| 1    | Consultar `api/docs/listaServicio/{idOT}`    | **La lista se devuelve completa**; el ítem afectado llega sin enlace  |
| 2    | Abrir la lista de chequeo en el App          | El resto de ítems se muestra normalmente                              |
