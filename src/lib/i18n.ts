import { en } from "./dict/en";
import { es } from "./dict/es";
import type { Estado, Project, Tipo } from "./types";

/**
 * Idiomas del sitio. El español va sin prefijo (civictech.ar/sumar) y el inglés bajo /en (civictech.ar/en/sumar).
 * Internamente todas las páginas viven en app/[lang]: el proxy reescribe las rutas sin prefijo a /es.
 */
export const LANGS = ["es", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "es";

export const isLang = (v: unknown): v is Lang => v === "es" || v === "en";

/** Atributo `lang` del <html> y locale de Open Graph. */
export const HTML_LANG: Record<Lang, string> = { es: "es-AR", en: "en" };
export const OG_LOCALE: Record<Lang, string> = { es: "es_AR", en: "en_US" };

export type Dict = typeof es;
const DICTS: Record<Lang, Dict> = { es, en };

export const getDict = (lang: Lang): Dict => DICTS[lang];

/**
 * Ruta en el idioma pedido: lp("en", "/sumar") → "/en/sumar", lp("en", "/#mapa") → "/en#mapa".
 * En español la deja igual.
 */
export function lp(lang: Lang, path: string): string {
  if (lang === DEFAULT_LANG) return path;
  if (path === "/") return "/en";
  if (path.startsWith("/#")) return `/en${path.slice(1)}`;
  return `/en${path}`;
}

/** La misma página en el otro idioma, a partir de la ruta sin prefijo. */
export const otherLang = (lang: Lang): Lang => (lang === "es" ? "en" : "es");

/** Todo lo que una página o componente del servidor necesita para hablar en un idioma. */
export function i18n(lang: Lang) {
  const t = getDict(lang);
  return { lang, t, href: (path: string) => lp(lang, path) };
}

// ───────── Valores que vienen de la base (en castellano) y se muestran traducidos ─────────

export const tipoLabel = (lang: Lang, v: Tipo | null) =>
  v ? (getDict(lang).data.tipos[v] ?? v) : getDict(lang).data.unclassified;

export const estadoLabel = (lang: Lang, v: Estado) =>
  getDict(lang).data.estados[v] ?? v;

/** Los temas son texto libre: se traducen los conocidos y el resto queda como está. */
export const temaLabel = (lang: Lang, v: string | null) =>
  v ? ((getDict(lang).data.temas as Record<string, string>)[v] ?? v) : "";

export const helpLabel = (lang: Lang, v: string) =>
  (getDict(lang).data.help as Record<string, string>)[v] ?? v;

/** '2026-11-01' → 'nov 2026' / 'Nov 2026' */
export function shortMonthL(lang: Lang, iso: string) {
  const [y, m] = iso.split("-");
  return `${getDict(lang).months.short[Number(m) - 1]} ${y}`;
}

/**
 * Proyectos cada 100 mil habitantes: un decimal ("0,4"), dos si es menor que 1 ("0,05") y "< 0,01" si
 * ni así llega. Con un solo decimal, Buenos Aires (8 proyectos, 17 millones) daba "0".
 */
export function formatRate(lang: Lang, x: number) {
  const nf = (max: number) =>
    new Intl.NumberFormat(lang === "en" ? "en" : "es-AR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: max,
    });
  if (x <= 0) return nf(1).format(0);
  if (x < 0.01) return `< ${nf(2).format(0.01)}`;
  return nf(x < 1 ? 2 : 1).format(x);
}

/** '2026-11-01' → 'noviembre 2026' / 'November 2026' */
export function longMonthL(lang: Lang, iso: string) {
  const [y, m] = iso.split("-");
  return `${getDict(lang).months.long[Number(m) - 1]} ${y}`;
}

/** "1 proyecto" / "3 proyectos" con las palabras del diccionario. */
export const countOf = (n: number, [one, many]: readonly [string, string]) =>
  n === 1 ? `1 ${one}` : `${n} ${many}`;

/**
 * La descripción del proyecto en el idioma de la página. En inglés, si todavía no está traducida,
 * vuelve la de castellano con `fallback: true` para marcarla "(ES)".
 */
export function descOf(
  lang: Lang,
  p: Pick<Project, "description" | "description_en">,
): { text: string | null; fallback: boolean } {
  if (lang === "en" && p.description_en)
    return { text: p.description_en, fallback: false };
  return {
    text: p.description,
    fallback: lang !== "es" && !!p.description,
  };
}
