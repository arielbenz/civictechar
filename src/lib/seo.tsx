import type { Metadata } from "next";
import { type Lang, OG_LOCALE, lp } from "./i18n";

export const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://civictech.ar";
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
 * Metadata de una página: título, descripción, canonical y Open Graph completo con su URL.
 * `og:title` y `og:description` los completa Next a partir de `title` y `description`.
 *
 * Al definir `openGraph`, la página pierde la imagen de app/opengraph-image.tsx, así que se la volvemos a poner.
 * Las páginas con su propio opengraph-image.tsx pasan `ownImage` para no taparla:
 * una `images` explícita le gana a la imagen por archivo.
 */
export function pageMeta({
  lang = "es",
  title,
  description,
  path,
  ownImage = false,
}: {
  lang?: Lang;
  title?: string;
  description: string;
  /** Ruta sin prefijo de idioma: "/sumar". */
  path: string;
  ownImage?: boolean;
}): Metadata {
  return {
    ...(title && { title }),
    description,
    // Cada página apunta a su versión en el otro idioma (hreflang) para que Google muestre la que corresponde.
    alternates: {
      canonical: lp(lang, path),
      languages: { "es-AR": path, en: lp("en", path), "x-default": path },
    },
    openGraph: {
      ...OG_BASE,
      locale: OG_LOCALE[lang],
      url: lp(lang, path),
      ...(!ownImage && {
        images: [
          { url: "/opengraph-image", width: 1200, height: 630, alt: SITE_NAME },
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
