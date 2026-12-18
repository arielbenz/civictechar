import { COLUMNS, DATA_DOI } from "./directory-export";
import { feedPath } from "./feed";
import type { Metadata } from "next";
import { type Lang, OG_LOCALE, lp } from "./i18n";
import { SITE } from "./site";
import type { Project } from "./types";

export { SITE };

export const SITE_NAME = "civictech.ar";
export const HOME_DESCRIPTION =
  "Mapas, alertas, archivos y herramientas hechas por vecinos, organizaciones, universidades y gobiernos de toda la Argentina.";
/** El código del sitio (AGPL-3.0). */
export const REPO_URL = "https://github.com/arielbenz/civictechar";

export const DATA_LICENSE =
  "https://creativecommons.org/licenses/by-nc-sa/4.0/";

/**
 * Open Graph base. Next no combina `openGraph` entre layout y página: el de la página reemplaza al del layout.
 * Por eso cada página arma el suyo con `pageMeta`, que repite estos campos.
 */
const OG_BASE = {
  type: "website",
  locale: "es_AR",
  siteName: SITE_NAME,
} as const;

/**
 * Versión de la imagen principal (app/opengraph-image.tsx), que muestra los totales y el mapa por provincia.
 * X, WhatsApp, Slack y otros guardan la imagen según su dirección: si siempre es la misma, siguen mostrando
 * los números viejos. Con `?v=` la dirección cambia cada vez que cambian los conteos que se dibujan.
 */
export function ogVersion(projects: Pick<Project, "province_id">[]) {
  const counts: Record<string, number> = {};
  for (const p of projects)
    if (p.province_id) counts[p.province_id] = (counts[p.province_id] || 0) + 1;
  const key =
    projects.length +
    Object.keys(counts)
      .sort()
      .map((id) => `|${id}:${counts[id]}`)
      .join("");
  return `${projects.length}-${djb2(key)}`;
}

/** djb2: corto y estable, alcanza para distinguir versiones. */
function djb2(key: string) {
  let h = 5381;
  for (let i = 0; i < key.length; i++) h = (h * 33) ^ key.charCodeAt(i);
  return (h >>> 0).toString(36);
}

export const PROJECT_OG_ALT =
  "Ficha del proyecto en el mapa de la tecnología cívica argentina";

/** Lo que dibuja la imagen de una ficha ([lang]/proyecto/[slug]/opengraph-image.tsx). */
export type ProjectOgFields = Pick<
  Project,
  | "name"
  | "tipo"
  | "place"
  | "province_id"
  | "is_national"
  | "description"
  | "description_en"
  | "status"
  | "open_data"
  | "repo_url"
>;

/**
 * Versión de la imagen de una ficha. Next le pone a la imagen un hash del código, no de los datos: si se
 * corrige el nombre o el lugar, la dirección sigue igual y X muestra la imagen vieja. Con `?v=` cambia
 * cada vez que cambia algo de lo que se dibuja.
 */
export function projectOgVersion(p: ProjectOgFields) {
  return djb2(
    JSON.stringify([
      p.name,
      p.tipo,
      p.place,
      p.province_id,
      p.is_national,
      p.description,
      p.description_en,
      p.status,
      p.open_data,
      !!p.repo_url,
    ]),
  );
}

/** La imagen de una ficha, versionada, para `openGraph.images` y `twitter.images`. */
export function projectOgImage(
  lang: Lang,
  slug: string,
  p: ProjectOgFields,
  alt: string,
) {
  return {
    url: `/${lang}/proyecto/${slug}/opengraph-image?v=${projectOgVersion(p)}`,
    width: 1200,
    height: 630,
    alt,
    type: "image/png",
  };
}

/**
 * La imagen de una provincia ([lang]/provincia/[id]/opengraph-image.tsx), versionada con lo que dibuja:
 * cuántos proyectos tiene y cuántos están en marcha. Como en las fichas, Next le pone a la imagen un hash
 * del código y no de los datos, y X o WhatsApp seguirían mostrando los números viejos.
 */
export function provinceOgImage(
  lang: Lang,
  id: string,
  counts: { total: number; running: number },
  alt: string,
) {
  return {
    url: `/${lang}/provincia/${id}/opengraph-image?v=${djb2(`${counts.total}|${counts.running}`)}`,
    width: 1200,
    height: 630,
    alt,
    type: "image/png",
  };
}

/**
 * Dirección de la imagen principal; sin versión, la de siempre. En castellano es /opengraph-image (la de
 * siempre, que ya guardaron X y WhatsApp) y en inglés /en/opengraph-image, con los textos traducidos.
 */
export function ogImageUrl(version?: string, lang: Lang = "es") {
  const path = lang === "en" ? "/en/opengraph-image" : "/opengraph-image";
  return version ? `${path}?v=${version}` : path;
}

/**
 * Metadata de una página: título, descripción, canonical y Open Graph completo con su URL.
 * `og:title` y `og:description` los completa Next a partir de `title` y `description`.
 *
 * Al definir `openGraph`, la página pierde la imagen de app/opengraph-image.tsx, así que se la volvemos a poner,
 * con la versión de `getOgVersion()` (ver `ogVersion`).
 * Las páginas con su propio opengraph-image.tsx pasan `ownImage` para no taparla:
 * una `images` explícita le gana a la imagen por archivo.
 */
export function pageMeta({
  lang = "es",
  title,
  description,
  path,
  ownImage = false,
  ogVersion,
}: {
  lang?: Lang;
  /** Texto (lleva " · civictech.ar" del template) o `{ absolute }` (va tal cual, ver seo-text.ts). */
  title?: string | { absolute: string };
  description: string;
  /** Ruta sin prefijo de idioma: "/sumar". */
  path: string;
  ownImage?: boolean;
  /** De `getOgVersion()`. */
  ogVersion?: string;
}): Metadata {
  return {
    ...(title && { title }),
    description,
    // Cada página apunta a su versión en el otro idioma (hreflang) para que Google muestre la que corresponde.
    alternates: {
      canonical: lp(lang, path),
      languages: { "es-AR": path, en: lp("en", path), "x-default": path },
      types: { "application/rss+xml": feedPath(lang) },
    },
    openGraph: {
      ...OG_BASE,
      locale: OG_LOCALE[lang],
      url: lp(lang, path),
      ...(!ownImage && {
        images: [
          {
            url: ogImageUrl(ogVersion, lang),
            width: 1200,
            height: 630,
            alt: SITE_NAME,
          },
        ],
      }),
    },
  };
}

export const rootOpenGraph = OG_BASE;

/** Serializa JSON-LD sin dejar que un `<` del contenido cierre el `<script>`. */
export function jsonLd(data: object) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />
  );
}

// ───────────── Datos estructurados (schema.org) compartidos ─────────────

/** Quien hace y mantiene el sitio (ver /quienes-somos). Autor de los artículos. */
export const PERSON_LD = {
  "@type": "Person",
  "@id": `${SITE}/quienes-somos#ariel-benz`,
  name: "Ariel Benz",
  url: `${SITE}/quienes-somos`,
  homeLocation: { "@type": "Place", name: "Santa Fe, Argentina" },
  sameAs: [
    "https://www.linkedin.com/in/arielbenz/",
    "https://github.com/arielbenz",
  ],
};

/** La organización detrás del sitio. Las demás páginas la referencian por su @id. */
export const ORG_LD = {
  "@type": "Organization",
  "@id": `${SITE}/#org`,
  name: SITE_NAME,
  url: SITE,
  description:
    "Directorio abierto de proyectos de tecnología cívica de la Argentina, provincia por provincia.",
  areaServed: { "@type": "Country", name: "Argentina" },
  email: "hola@civictech.ar",
  // PNG de 180×180 que genera app/apple-icon.tsx (Google pide al menos 112×112).
  logo: `${SITE}/apple-icon`,
  founder: { "@id": PERSON_LD["@id"] },
  sameAs: [REPO_URL],
};

/** Fecha de la última revisión de un proyecto: sirve como "última actualización" del directorio. */
export function lastReviewed(projects: Project[]) {
  return projects.reduce<string | null>(
    (max, p) =>
      p.reviewed_on && (!max || p.reviewed_on > max) ? p.reviewed_on : max,
    null,
  );
}

/**
 * El directorio como Dataset (Google Dataset Search). Va solo en /datos, la página que explica cómo
 * usarlo: repetido en la home y en /estadisticas eran tres copias del mismo dataset.
 */
export function datasetLd(projects: Project[]) {
  const modified = lastReviewed(projects);
  return {
    "@type": "Dataset",
    "@id": `${SITE}/datos#dataset`,
    name: "Directorio de tecnología cívica de la Argentina",
    description: `Listado abierto de ${projects.length} proyectos de tecnología cívica de la Argentina, provincia por provincia: mapas, alertas, archivos y herramientas hechas por vecinos, organizaciones, universidades y gobiernos. Incluye provincia, lugar, tema, quién lo hace, estado y link de cada proyecto.`,
    url: `${SITE}/datos`,
    // El DOI de Zenodo: apunta siempre a la última copia mensual.
    identifier: DATA_DOI,
    sameAs: DATA_DOI,
    includedInDataCatalog: {
      "@type": "DataCatalog",
      name: "Zenodo",
      url: "https://zenodo.org",
    },
    license: DATA_LICENSE,
    isAccessibleForFree: true,
    inLanguage: "es-AR",
    // La organización entera y no solo su @id: en /estadisticas no está declarada aparte, y Google
    // marcaba "Invalid object type for field creator".
    creator: ORG_LD,
    ...(modified && { dateModified: modified }),
    keywords: [
      "tecnología cívica",
      "civic tech",
      "Argentina",
      "datos abiertos",
      "gobierno abierto",
    ],
    // Las columnas de /api/proyectos, tal cual: así no se desfasan.
    variableMeasured: COLUMNS,
    spatialCoverage: { "@type": "Place", name: "Argentina" },
    distribution: [
      {
        "@type": "DataDownload",
        name: "Directorio en JSON",
        encodingFormat: "application/json",
        contentUrl: `${SITE}/api/proyectos`,
      },
      {
        "@type": "DataDownload",
        name: "Directorio en CSV",
        encodingFormat: "text/csv",
        contentUrl: `${SITE}/api/proyectos.csv`,
      },
    ],
  };
}

/** Migas de pan de una página que cuelga de la home: civictech.ar → la página. */
export function breadcrumbLd(lang: Lang, name: string, path: string) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: SITE_NAME,
        item: `${SITE}${lp(lang, "/")}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name,
        item: `${SITE}${lp(lang, path)}`,
      },
    ],
  };
}

/**
 * Quién hizo un proyecto, para el JSON-LD de la ficha. Si tiene organizaciones con página, esas. Si no,
 * el autor en texto: una persona cuando lo hacen vecinos y el nombre es de alguien solo ("Pablo Bella"),
 * y una organización en los demás casos ("Vecinos de Bariloche", "Andy Tow, con …", "Municipalidad de…").
 */
export function creatorLd(
  lang: Lang,
  maker: string | null,
  tipo: string | null,
  orgs: { slug: string; name: string }[],
) {
  if (orgs.length > 0)
    return orgs.map((o) => ({
      "@type": "Organization",
      name: o.name,
      url: `${SITE}${lp(lang, `/organizacion/${o.slug}`)}`,
    }));
  if (!maker) return undefined;
  const group = /,| y | con |vecin|equipo|comunidad|grupo|colaborador/i.test(
    maker,
  );
  return {
    "@type": tipo === "Vecinos" && !group ? "Person" : "Organization",
    name: maker,
  };
}
