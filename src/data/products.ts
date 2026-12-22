// Catálogo de productos IDAE ↔ épicas de Jira ↔ notas de versión del blog.
//
// FUENTE ÚNICA para la página `/versiones` y la sección "Últimas versiones" de
// la página principal. Cada producto corresponde a una épica del proyecto Jira
// `SO` (https://softwaresamm.atlassian.net).
//
// Convención Jira: cada versión se nombra con un PREFIJO de producto seguido del
// número (ej. "SW 5.5.32.22" → Samm Web). El skill `jira-release-notes` usa el
// campo `prefix` para traducir prefijo → producto al crear cada nota.
//
// AL PUBLICAR UNA NOTA DE VERSIÓN: añade su release al inicio del array
// `releases` del producto correspondiente (más reciente primero). El `href` es
// el `slug` del post del blog, con la forma `/blog/<slug>`.

export type Release = {
  /** Número de versión sin prefijo, ej. "5.5.32.22". */
  version: string;
  /** Fecha de liberación en ISO (AAAA-MM-DD). */
  date: string;
  /** URL de la nota en el blog (slug del post), ej. "/blog/samm-web-v5-5-32-22". */
  href: string;
};

export type Product = {
  /** Slug del tag en `blog/tags.yml` (agrupa las novedades del producto). */
  slug: string;
  /** Nombre visible del producto. */
  label: string;
  /** Emoji identificador. */
  icon: string;
  /** Prefijo de la versión en Jira (proyecto SO). */
  prefix: string;
  /** Clave de la épica de Jira, si se conoce. */
  epic?: string;
  /** Ruta a la documentación del producto, si existe (evitar enlaces rotos). */
  docLink?: string;
  /** Releases del producto, más reciente primero. */
  releases: Release[];
};

/**
 * Catálogo completo. El orden define la presentación en `/versiones`.
 * Mantén `prefix` sincronizado con el nombre de las versiones en Jira.
 */
export const products: Product[] = [
  {
    slug: "samm-web",
    label: "SAMM Web",
    icon: "🖥️",
    prefix: "SW",
    epic: "SO-258",
    docLink: "/docs/category/sammnew",
    releases: [
      {
        version: "5.5.32.27",
        date: "2026-11-26",
        href: "/blog/samm-web-v5-5-32-27",
      },
      {
        version: "5.5.32.26",
        date: "2026-10-27",
        href: "/blog/samm-web-v5-5-32-26",
      },
      {
        version: "5.5.32.24",
        date: "2026-09-29",
        href: "/blog/samm-web-v5-5-32-24",
      },
      {
        version: "5.5.32.23",
        date: "2026-07-22",
        href: "/blog/samm-web-v5-5-32-23",
      },
      {
        version: "5.5.32.22",
        date: "2026-07-09",
        href: "/blog/samm-web-v5-5-32-22",
      },
      {
        version: "5.5.32.20",
        date: "2026-04-01",
        href: "/blog/samm-web-v5-5-32-20",
      },
      {
        version: "5.5.32.19",
        date: "2026-03-11",
        href: "/blog/samm-web-v5-5-32-19",
      },
      {
        version: "5.5.32.17",
        date: "2026-03-04",
        href: "/blog/samm-web-v5-5-32-17",
      },
    ],
  },
  {
    slug: "samm-new",
    label: "SammNew",
    icon: "🆕",
    prefix: "SN",
    releases: [
      {
        version: "7.1.28.0",
        date: "2026-12-16",
        href: "/blog/samm-new-v7-1-28-0",
      },
      {
        version: "7.1.25.0",
        date: "2026-11-18",
        href: "/blog/samm-new-v7-1-25-0",
      },
      {
        version: "7.1.22.2",
        date: "2026-10-23",
        href: "/blog/samm-new-v7-1-22-2",
      },
      {
        version: "7.1.17.1",
        date: "2026-09-29",
        href: "/blog/samm-new-v7-1-17-1",
      },
      {
        version: "7.1.17.0",
        date: "2026-09-18",
        href: "/blog/samm-new-v7-1-17-0",
      },
      {
        version: "7.1.14.2",
        date: "2026-08-05",
        href: "/blog/samm-new-v7-1-14-2",
      },
      {
        version: "7.1.14.0",
        date: "2026-07-27",
        href: "/blog/samm-new-v7-1-14-0",
      },
      {
        version: "7.1.13.1",
        date: "2026-07-07",
        href: "/blog/samm-new-v7-1-13-1",
      },
      {
        version: "7.1.12.0",
        date: "2026-05-28",
        href: "/blog/samm-new-v7-1-12-0",
      },
      {
        version: "7.1.11.4",
        date: "2026-05-06",
        href: "/blog/samm-new-v7-1-11-4",
      },
      {
        version: "7.1.11.2",
        date: "2026-04-01",
        href: "/blog/samm-new-v7-1-11-2",
      },
      {
        version: "7.1.10.13",
        date: "2026-02-25",
        href: "/blog/samm-new-v7-1-10-13",
      },
    ],
  },
  {
    slug: "samm-api",
    label: "SAMM API",
    icon: "🔌",
    prefix: "SA",
    releases: [
      {
        version: "1.2.38.0",
        date: "2026-12-16",
        href: "/blog/samm-api-v1-2-38-0",
      },
      {
        version: "1.2.35.3",
        date: "2026-11-18",
        href: "/blog/samm-api-v1-2-35-3",
      },
      {
        version: "1.2.34.5",
        date: "2026-10-23",
        href: "/blog/samm-api-v1-2-34-5",
      },
      {
        version: "1.2.33.2",
        date: "2026-09-29",
        href: "/blog/samm-api-v1-2-33-2",
      },
      {
        version: "1.2.33.1",
        date: "2026-09-18",
        href: "/blog/samm-api-v1-2-33-1",
      },
      {
        version: "1.2.31.0",
        date: "2026-08-10",
        href: "/blog/samm-api-v1-2-31-0",
      },
      {
        version: "1.2.30.2",
        date: "2026-08-05",
        href: "/blog/samm-api-v1-2-30-2",
      },
      {
        version: "1.2.30.1",
        date: "2026-07-27",
        href: "/blog/samm-api-v1-2-30-1",
      },
      {
        version: "1.2.27.0",
        date: "2026-06-08",
        href: "/blog/samm-api-v1-2-27-0",
      },
      {
        version: "1.2.25.0",
        date: "2026-05-13",
        href: "/blog/samm-api-v1-2-25-0",
      },
      {
        version: "1.2.24.0",
        date: "2026-05-06",
        href: "/blog/samm-api-v1-2-24-0",
      },
    ],
  },
  {
    slug: "samm-reporte",
    label: "SAMM Reporte",
    icon: "📄",
    prefix: "SR",
    releases: [
      {
        version: "6.0.0.19",
        date: "2026-12-16",
        href: "/blog/samm-reporte-v6-0-0-19",
      },
      {
        version: "6.0.0.18",
        date: "2026-11-26",
        href: "/blog/samm-reporte-v6-0-0-18",
      },
      {
        version: "6.0.0.16",
        date: "2026-11-20",
        href: "/blog/samm-reporte-v6-0-0-16",
      },
      {
        version: "6.0.0.11",
        date: "2026-03-25",
        href: "/blog/samm-reporte-v6-0-0-11",
      },
    ],
  },
  {
    slug: "samm-ai",
    label: "SAMMAI",
    icon: "🤖",
    prefix: "SAI",
    releases: [],
  },
  {
    slug: "app-tecnicos",
    label: "App Técnicos",
    icon: "📱",
    prefix: "APP",
    docLink: "/docs/app-tecnicos",
    releases: [
      {
        version: "2.3.10.2",
        date: "2026-12-17",
        href: "/blog/app-tecnicos-v2-3-10-2",
      },
      {
        version: "2.3.9.0",
        date: "2026-11-23",
        href: "/blog/app-tecnicos-v2-3-9-0",
      },
      {
        version: "2.3.8.0",
        date: "2026-11-09",
        href: "/blog/app-tecnicos-v2-3-8-0",
      },
      {
        version: "2.3.7.1",
        date: "2026-10-26",
        href: "/blog/app-tecnicos-v2-3-7-1",
      },
      {
        version: "2.3.6.3",
        date: "2026-09-18",
        href: "/blog/app-tecnicos-v2-3-6-3",
      },
      {
        version: "2.3.5.3",
        date: "2026-09-07",
        href: "/blog/app-tecnicos-v2-3-5-3",
      },
      {
        version: "2.3.4.6",
        date: "2026-08-24",
        href: "/blog/app-tecnicos-v2-3-4-6",
      },
      {
        version: "2.3.3.1",
        date: "2026-07-27",
        href: "/blog/app-tecnicos-v2-3-3-1",
      },
      {
        version: "2.3.2.2",
        date: "2026-07-09",
        href: "/blog/app-tecnicos-v2-3-2-2",
      },
      {
        version: "2.3.1.1",
        date: "2026-06-22",
        href: "/blog/app-tecnicos-v2-3-1-1",
      },
      {
        version: "2.3.0.11",
        date: "2026-05-13",
        href: "/blog/app-tecnicos-v2-3-0-11",
      },
      {
        version: "2.3.0.9",
        date: "2026-05-08",
        href: "/blog/app-tecnicos-v2-3-0-9",
      },
    ],
  },
  {
    slug: "app-ai",
    label: "App AI",
    icon: "📲",
    prefix: "APA",
    releases: [],
  },
  {
    slug: "febancol",
    label: "FEBANCOL / SAFE",
    icon: "🏦",
    prefix: "FEB",
    releases: [
      {
        version: "0.14.0",
        date: "2026-11-05",
        href: "/blog/febancol-v0-14-0",
      },
      {
        version: "0.13.0",
        date: "2026-10-14",
        href: "/blog/febancol-v0-13-0",
      },
      {
        version: "0.12.0",
        date: "2026-09-29",
        href: "/blog/febancol-v0-12-0",
      },
      {
        version: "0.11.0",
        date: "2026-09-22",
        href: "/blog/febancol-v0-11-0",
      },
      {
        version: "0.8.0",
        date: "2026-08-26",
        href: "/blog/febancol-v0-8-0",
      },
    ],
  },
  {
    slug: "vibrancy",
    label: "Vibrancy",
    icon: "📡",
    prefix: "VIB",
    releases: [],
  },
  {
    slug: "util-descarga",
    label: "Descarga Masiva",
    icon: "⬇️",
    prefix: "DM",
    releases: [
      {
        version: "1.1.2.0",
        date: "2026-11-04",
        href: "/blog/util-descarga-v1-1-2-0",
      },
      {
        version: "1.1.1.0",
        date: "2026-09-18",
        href: "/blog/util-descarga-v1-1-1-0",
      },
      {
        version: "0.2.1",
        date: "2026-08-12",
        href: "/blog/util-descarga-v0-2-1",
      },
      {
        version: "0.2.0",
        date: "2026-04-22",
        href: "/blog/util-descarga-v0-2-0",
      },
    ],
  },
  {
    slug: "util-reportes",
    label: "Utilitario Reportes",
    icon: "📊",
    prefix: "UTR",
    docLink: "/docs/util-reportes",
    releases: [
      {
        version: "0.6.4",
        date: "2026-12-16",
        href: "/blog/util-reportes-v0-6-4",
      },
      {
        version: "0.6.0",
        date: "2026-07-27",
        href: "/blog/util-reportes-v0-6-0",
      },
      {
        version: "0.3.1",
        date: "2026-02-25",
        href: "/blog/util-reportes-v0-3-1",
      },
    ],
  },
  {
    slug: "util-solicitudes",
    label: "Utilitario Solicitudes",
    icon: "📝",
    prefix: "UTS",
    releases: [
      {
        version: "0.7.7",
        date: "2026-12-22",
        href: "/blog/util-solicitudes-v0-7-7",
      },
    ],
  },
  {
    slug: "util-reporte-tecnico",
    label: "Utilitario Reporte Técnico",
    icon: "🛠️",
    prefix: "URT",
    releases: [
      {
        version: "4.6.0",
        date: "2026-12-16",
        href: "/blog/util-reporte-tecnico-v4-6-0",
      },
      {
        version: "4.4.0",
        date: "2026-10-07",
        href: "/blog/util-reporte-tecnico-v4-4-0",
      },
      {
        version: "4.3.1.0",
        date: "2026-09-18",
        href: "/blog/util-reporte-tecnico-v4-3-1-0",
      },
      {
        version: "3.3.0",
        date: "2026-08-05",
        href: "/blog/util-reporte-tecnico-v3-3-0",
      },
      {
        version: "3.1.0",
        date: "2026-07-10",
        href: "/blog/util-reporte-tecnico-v3-1-0",
      },
    ],
  },
  {
    slug: "util-certificados",
    label: "Utilitario Certificados",
    icon: "🎓",
    prefix: "UTC",
    releases: [
      {
        version: "0.5.0",
        date: "2026-08-10",
        href: "/blog/util-certificados-v0-5-0",
      },
      {
        version: "0.4.0",
        date: "2026-08-05",
        href: "/blog/util-certificados-v0-4-0",
      },
      {
        version: "0.3.0",
        date: "2026-07-27",
        href: "/blog/util-certificados-v0-3-0",
      },
    ],
  },
];

/** Formatea una fecha ISO (AAAA-MM-DD) a texto legible en es-CO. */
export function formatReleaseDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("es-CO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Productos que ya tienen al menos una versión publicada. */
export function productsWithReleases(): Product[] {
  return products.filter((p) => p.releases.length > 0);
}

/** Busca un producto por su prefijo de versión de Jira (ej. "SW"). */
export function productByPrefix(prefix: string): Product | undefined {
  const norm = prefix.trim().toUpperCase();
  return products.find((p) => p.prefix.toUpperCase() === norm);
}
