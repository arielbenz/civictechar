import type { Lang } from "./i18n";

/**
 * Insignia "Estamos en civictech.ar" para que los proyectos la pongan en su sitio o README.
 * Es un SVG chico y sin fuentes externas: el texto usa la del sistema y `textLength` le fija el
 * ancho, así se ve igual en cualquier navegador.
 */

export const BADGE_TEXT: Record<Lang, string> = {
  es: "Estamos en civictech.ar",
  en: "Listed on civictech.ar",
};

export const BADGE_SIZE = { width: 196, height: 32 };

const THEMES = {
  claro: {
    bg: "#ffffff",
    border: "#e5e7eb",
    ink: "#111827",
    logoBg: "#111827",
    logoInk: "#ffffff",
    dot: "#1d4ed8",
  },
  oscuro: {
    bg: "#111827",
    border: "#111827",
    ink: "#ffffff",
    logoBg: "#ffffff",
    logoInk: "#111827",
    dot: "#5b93ff",
  },
} as const;
export type BadgeTheme = keyof typeof THEMES;

export const isBadgeTheme = (v: unknown): v is BadgeTheme =>
  v === "claro" || v === "oscuro";

export function badgeSvg(lang: Lang, theme: BadgeTheme = "claro") {
  const c = THEMES[theme];
  const { width: w, height: h } = BADGE_SIZE;
  const text = BADGE_TEXT[lang];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${text}">
<title>${text}</title>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="8" fill="${c.bg}" stroke="${c.border}"/>
<g transform="translate(7 6)">
<rect width="20" height="20" rx="6" fill="${c.logoBg}"/>
<path d="M7.3 6.7l-3.3 3.3 3.3 3.3M12.7 6.7l3.3 3.3-3.3 3.3" fill="none" stroke="${c.logoInk}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="10" cy="10" r="1.9" fill="${c.dot}"/>
</g>
<text x="35" y="20.5" fill="${c.ink}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="13" font-weight="600" textLength="${w - 35 - 10}" lengthAdjust="spacingAndGlyphs">${text}</text>
</svg>`;
}

/** Los fragmentos para copiar: HTML para un sitio y Markdown para un README. */
export function badgeSnippets(
  site: string,
  lang: Lang,
  slug: string,
  theme: BadgeTheme = "claro",
) {
  const page = `${site}${lang === "en" ? "/en" : ""}/proyecto/${slug}`;
  const img = `${site}/insignia.svg?lang=${lang}${theme === "oscuro" ? "&tema=oscuro" : ""}`;
  const alt = BADGE_TEXT[lang];
  return {
    html: `<a href="${page}"><img src="${img}" alt="${alt}" width="${BADGE_SIZE.width}" height="${BADGE_SIZE.height}"></a>`,
    markdown: `[![${alt}](${img})](${page})`,
    img,
  };
}
