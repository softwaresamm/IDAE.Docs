---
sidebar_position: 2
release_version: "0.1.0"
release_module: "SAMM NEXT"
---

# Despliegue de SAMM NEXT con Docker

Esta guía describe cómo desplegar SAMM NEXT (API .NET 10 y Web Next.js) con Docker Compose en el hosting de IDAE, usando la estructura del repo `IDAE..Container` (plantilla `apps/samm.yml` y carpetas `samm/test` y `samm/production`).

## Referencias

- [SO-2334: SAMM NEXT](https://softwaresamm.atlassian.net/browse/SO-2334)

## Información de Versiones

### Versión de Lanzamiento

:::info **v0.1.0**
:::

### Versiones Requeridas

| Aplicación     | Versión Mínima | Descripción                                    |
| -------------- | -------------- | ---------------------------------------------- |
| SAMM NEXT API  | >= 0.1.0       | Imagen `51.79.99.16:5000/samm-api`             |
| SAMM NEXT WEB  | >= 0.1.0       | Imagen `51.79.99.16:5000/samm-web`             |
| Docker Compose | >= 2.20        | Necesario para `include` en los compose        |

## Requisitos Previos

Antes de iniciar, asegúrese de tener:

- Docker y Docker Compose 2.20 o superior en el servidor.
- Acceso al registry privado `51.79.99.16:5000`.
- La base de datos SAMM del cliente accesible desde el servidor de contenedores.

:::important Importante
`.env.secrets` no se versiona. Cópielo desde `.env.secrets.example` y reemplace todos los `CHANGE_ME`.
:::

## Configuración

### Paso 1: Configurar el ambiente

En `IDAE..Container/samm/<test|production>/`:

- `client.env`: valores no secretos (tag de la Web `SAMM_WEB_TAG`, `SAMM_WEB_NEXT_PUBLIC_BASE_PATH`, `SAMM_WEB_AUTH_URL`, emisor y audiencia JWT, `SAMM_API_ENABLE_OPENAPI`, `SAMM_API_WEB_PUBLIC_URL`).
- `.env.secrets`: `SAMM_API_CONNECTIONSTRING`, `SAMM_API_JWT_SIGNINGKEY` (mínimo 32 caracteres) y `SAMM_WEB_AUTH_SECRET`.
- El tag de la API por defecto está en `versions/<env>.env` (`SAMM_API_TAG`).

### Paso 2: Compilar y publicar las imágenes

Con la skill `docker-deploy` (producto `SAMM`):

```powershell title="Compilar y publicar las imágenes de SAMM NEXT"
./deploy-images.ps1 -Action List -Product SAMM
./deploy-images.ps1 -Action BuildPush -Target samm/test -Yes
```

:::warning
Publicar sobrescribe los tags existentes en el registry: confirme el tag antes de ejecutar `Push`.
:::

### Paso 3: Levantar los contenedores

```bash title="Levantar SAMM NEXT en el servidor"
cd IDAE..Container/samm/test
docker compose up -d
```

La API escucha en el puerto interno `8080` y la Web en `3000`; la Web llama a la API por la red interna del compose (`API_URL`).

### Paso 4: Logo por empresa (volumen)

La API guarda el logo de cada empresa como un archivo (ver [Empresas](./platform/empresas.md)). La plantilla `apps/samm.yml` (en `IDAE..Container.Test` e `IDAE..Container.Production`) ya lo configura:

```yaml title="apps/samm.yml: carpeta y volumen del logo"
services:
  samm-api:
    environment:
      Branding__LogoPath: "/data/branding"
    volumes:
      - "samm-branding:/data/branding"

volumes:
  samm-branding:
    name: "${SAMM_ENV_NAME}.samm.branding"
```

- `Branding__LogoPath` apunta a `/data/branding`, que es el volumen con nombre `${SAMM_ENV_NAME}.samm.branding`. Sin volumen, los logos se pierden al volver a desplegar el contenedor.
- El navegador nunca lee esa carpeta: el logo lo entrega la API en `GET /api/companies/current/logo`, con sesión, y la Web solo lo pide a la API.
- Para respaldar los logos, incluya el volumen `<entorno>.samm.branding` en el respaldo del ambiente.

## Casos Especiales

:::note Comportamientos Predefinidos
Algunos valores se fijan al compilar y otros se leen al iniciar el contenedor.
:::

| Caso                         | Variable                          | Descripción                                                 |
| ---------------------------- | --------------------------------- | ----------------------------------------------------------- |
| Ruta pública de la Web       | `SAMM_WEB_NEXT_PUBLIC_BASE_PATH`  | Se fija al compilar la imagen; cambiarla exige recompilar.  |
| Conexión, llaves y secretos  | `.env.secrets`                    | Se leen al iniciar; basta `docker compose up -d`.           |
| Documentación de la API      | `SAMM_API_ENABLE_OPENAPI`         | `true` en test (`/scalar`), `false` en producción.          |
| URL pública para correos     | `SAMM_API_WEB_PUBLIC_URL`         | Se lee al iniciar; la API arma el enlace de recuperación de contraseña. Vacía = no se envía el correo. |

## Resultado Esperado

1. **Contenedores en ejecución**: `docker compose ps` muestra `samm-api` y `samm-web` en estado `running`.
2. **API conectada**: `/health/ready` de la API responde `200` desde la red del compose.
3. **Web**: `/api/health` de la Web responde `{"status":"ok"}` y la raíz redirige al inicio de sesión.

## Resolución de Problemas

### El contenedor de la API se reinicia continuamente

Verifique que:

- `SAMM_API_JWT_SIGNINGKEY` tiene al menos 32 caracteres.
- `SAMM_API_CONNECTIONSTRING` está definida en `.env.secrets`.
- `docker logs <entorno>.samm.api-container` no muestra otro error de arranque.

### `/health/ready` responde 503

Confirme que:

- El servidor de base de datos es accesible desde el contenedor (use `host.docker.internal` si el SQL Server está en el mismo host).

### La Web responde 401 en todas las llamadas a `/api/samm`

Revise que:

- La sesión no expiró (vuelva a iniciar sesión).
- `SAMM_WEB_AUTH_SECRET` no cambió desde que se inició la sesión.

## Errores Conocidos

- Aún no existe el gateway nginx de SAMM NEXT (`gateway/samm`): los puertos públicos y el dominio del hosting están pendientes de definir.
