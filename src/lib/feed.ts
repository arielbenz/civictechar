import { type Lang, lp } from "./i18n";

export type FeedItem = {
  slug: string;
  name: string;
  /** "Rosario, Santa Fe", ya en el idioma del feed. */
  where: string;
  description: string | null;
  /** Cuándo se publicó en el mapa (ISO). */
  published_at: string;
};

/** Cuántos proyectos trae el feed: los últimos publicados. */
export const FEED_SIZE = 30;

const xml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]!,
  );

const words = {
  es: {
    title: "civictech.ar · Proyectos nuevos",
    description:
      "Los últimos proyectos de tecnología cívica que se sumaron al mapa de la Argentina.",
  },
  en: {
    title: "civictech.ar · New projects",
    description:
      "The latest civic tech projects added to the map of Argentina.",
  },
} as const;

/**
 * El link del feed en cada idioma. `query` son los filtros ya armados ("tema=salud"), así el
 * link a sí mismo del feed filtrado es el mismo que pidió el lector.
 */
export const feedPath = (lang: Lang, query = "") => {
  const q = [lang === "en" ? "lang=en" : "", query].filter(Boolean).join("&");
  return q ? `/feed.xml?${q}` : "/feed.xml";
};

/** RSS 2.0 con los proyectos que se pasen, del más nuevo al más viejo. */
export function feedXml(
  items: FeedItem[],
  lang: Lang,
  site: string,
  /** Los filtros del pedido, para el link a sí mismo (ver feedPath). */
  query = "",
): string {
  const w = words[lang];
  const sorted = [...items]
    .sort((a, b) => b.published_at.localeCompare(a.published_at))
    .slice(0, FEED_SIZE);
  const date = (iso: string) => new Date(iso).toUTCString();
  const entries = sorted
    .map((p) => {
      const link = `${site}${lp(lang, `/proyecto/${p.slug}`)}`;
      const text = [p.where, p.description].filter(Boolean).join(" · ");
      return `    <item>
      <title>${xml(p.name)}</title>
      <link>${xml(link)}</link>
      <guid isPermaLink="true">${xml(link)}</guid>
      <pubDate>${date(p.published_at)}</pubDate>
      <description>${xml(text)}</description>
    </item>`;
    })
    .join("\n");
  const self = `${site}${feedPath(lang, query)}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(w.title)}</title>
    <link>${xml(`${site}${lp(lang, "/")}`)}</link>
    <description>${xml(w.description)}</description>
    <language>${lang === "en" ? "en" : "es-AR"}</language>
    <atom:link href="${xml(self)}" rel="self" type="application/rss+xml"/>
${sorted[0] ? `    <lastBuildDate>${date(sorted[0].published_at)}</lastBuildDate>\n` : ""}${entries}
  </channel>
</rss>
`;
}
