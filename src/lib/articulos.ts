import { HTML_LANG, type Lang } from "./i18n";

/**
 * Los artículos (`/articulos/[slug]`): textos propios que explican el tema del sitio con los datos del
 * directorio. El título y la bajada van en el diccionario (`articulos.items`), y el texto en
 * `app/[lang]/articulos/_textos`, uno por idioma.
 */
export type Articulo = {
  slug: string;
  /** Fecha de publicación (AAAA-MM-DD). */
  published: string;
  /** Última revisión del texto, si cambió después de publicarse. */
  updated?: string;
  /** Fichas que el artículo muestra como ejemplo. Las que no estén en el directorio se saltean. */
  examples: string[];
};

/** Del más nuevo al más viejo. */
export const ARTICULOS = [
  {
    slug: "antes-de-hacer-tu-app",
    published: "2026-12-18",
    examples: [
      "decada-votada",
      "como-voto",
      "diputracker",
      "argentinadatos",
      "datacp",
    ],
  },
  {
    slug: "tecnologia-civica-argentina-2026",
    published: "2026-12-11",
    updated: "2026-12-18",
    examples: [],
  },
  {
    slug: "que-es-la-civic-tech",
    published: "2026-12-11",
    examples: [
      "cota-cero",
      "caminos-de-la-villa",
      "poblaciones",
      "argentinat",
      "boti",
    ],
  },
] as const satisfies readonly Articulo[];

export type ArticuloSlug = (typeof ARTICULOS)[number]["slug"];

export function findArticulo(slug: string) {
  return ARTICULOS.find((a) => a.slug === slug);
}

/** La fecha que cuenta como última modificación: la revisión, o la publicación si no hubo. */
export const articuloModified = (a: Articulo) => a.updated ?? a.published;

/** '2026-12-11' → '11 de diciembre de 2026' / 'December 11, 2026'. En UTC, para que no cambie el día. */
export function articuloDate(lang: Lang, iso: string) {
  return new Intl.DateTimeFormat(HTML_LANG[lang], {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}
