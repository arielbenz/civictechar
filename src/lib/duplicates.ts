import { normalize } from "./types";

export type Existing = { slug: string; name: string; url: string | null };

/** "Cota Cero!" y "cota cero" son el mismo nombre. */
const nameKey = (s: string) =>
  normalize(s)
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** "https://www.cotacerosf.com/" y "cotacerosf.com" son el mismo link. */
export function urlKey(u: string) {
  const t = u.trim().toLowerCase();
  if (!t) return "";
  try {
    const url = new URL(/^https?:\/\//.test(t) ? t : `https://${t}`);
    return (url.hostname.replace(/^www\./, "") + url.pathname).replace(
      /\/+$/,
      "",
    );
  } catch {
    return t;
  }
}

/**
 * Si el proyecto que alguien está por sumar ya está en el mapa (mismo nombre o mismo link), cuál es.
 * Solo avisa: puede ser otro proyecto que se llama igual.
 */
export function findDuplicate(
  name: string,
  url: string,
  projects: Existing[],
): Existing | null {
  const n = nameKey(name);
  const u = urlKey(url);
  return (
    projects.find(
      (p) =>
        (n.length >= 3 && nameKey(p.name) === n) ||
        (u.length >= 4 && !!p.url && urlKey(p.url) === u),
    ) ?? null
  );
}
