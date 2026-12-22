/**
 * Cuando un proyecto no tiene logo propio, la ficha usa el favicon de su sitio. Pero si el link es
 * a una plataforma (GitHub, Google Play, Telegram, el Internet Archive…), ese ícono es de la
 * plataforma y no del proyecto: ahí van las iniciales.
 */
const PLATFORMS = [
  "github.com",
  "gitlab.com",
  "codeberg.org",
  "play.google.com",
  "apps.apple.com",
  "t.me",
  "telegram.me",
  "wa.me",
  "web.archive.org",
  "huggingface.co",
  "vimeo.com",
  "youtube.com",
  "youtu.be",
  "instagram.com",
  "facebook.com",
  "x.com",
  "twitter.com",
  "linkedin.com",
  "linktr.ee",
  "medium.com",
  "umap.openstreetmap.fr",
  "google.com",
  "docs.google.com",
  "sites.google.com",
  "drive.google.com",
];

/** true si el link es a una plataforma conocida (también sus subdominios, como www.). */
export function isPlatformUrl(url: string | null | undefined) {
  if (!url) return false;
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return PLATFORMS.some((p) => host === p || host.endsWith("." + p));
  } catch {
    return false;
  }
}

/** Las tiendas de apps: el link es de la plataforma, pero la página publica el ícono de la app. */
export function isStoreUrl(url: string | null | undefined) {
  if (!url) return false;
  try {
    const host = new URL(url).hostname;
    return host === "play.google.com" || host === "apps.apple.com";
  } catch {
    return false;
  }
}

/**
 * De dónde sale el logo: el que cargamos a mano, el sitio del proyecto o su página en la tienda de
 * apps; null si no hay ninguno.
 */
export function logoSite(p: { logo_url: string | null; url: string | null }) {
  if (p.logo_url) return p.logo_url;
  return p.url && (!isPlatformUrl(p.url) || isStoreUrl(p.url)) ? p.url : null;
}
