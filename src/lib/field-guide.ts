/**
 * Cruce del directorio con el Civic Tech Field Guide (civictech.guide), para la cobertura y para mandarles
 * lo que les falta. Lo usa scripts/cruce-field-guide.mjs; acá está solo la comparación, sin red ni base,
 * para poder probarla. Sin imports: Node la carga directo desde el script.
 */

/** Una ficha del Field Guide, con los campos de /api/v1/projects/search que usa el cruce. */
export type GuideListing = {
  slug: string;
  title: string;
  url: string | null;
  repository_url: string | null;
  status: string;
  projectTypes?: string[];
  location?: { city?: string | null } | null;
};

/** Un proyecto o una organización de civictech.ar. */
export type LocalItem = {
  kind: "proyecto" | "organizacion";
  slug: string;
  name: string;
  urls: (string | null)[];
};

export type MatchReason = "url" | "nombre" | "dominio";

export type CrossResult = {
  /** Coinciden por link o por nombre: el mismo proyecto u organización. */
  matches: { guide: GuideListing; local: LocalItem; reason: MatchReason }[];
  /** Solo comparten el dominio: puede ser lo mismo o no, hay que mirarlas. */
  maybe: { guide: GuideListing; local: LocalItem; reason: MatchReason }[];
  /** Están en el Field Guide y no acá: candidatas para la cobertura. */
  onlyGuide: GuideListing[];
  /** Proyectos de acá que no están en el Field Guide: para mandarles. */
  onlyLocal: LocalItem[];
};

/**
 * Dominios que alojan cosas de muchos: compartirlos no dice nada. Tampoco los sitios de gobierno, donde
 * cada área tiene su página bajo el mismo dominio.
 */
const SHARED_HOSTS = new Set([
  "github.com",
  "gitlab.com",
  "play.google.com",
  "apps.apple.com",
  "argentina.gob.ar",
  "buenosaires.gob.ar",
  "facebook.com",
  "instagram.com",
  "x.com",
  "twitter.com",
  "linkedin.com",
  "youtube.com",
  "medium.com",
  "sites.google.com",
  "docs.google.com",
  "drive.google.com",
]);

/**
 * Un link comparable: sin protocolo, sin www, sin #, sin index.html y sin barra final, en minúsculas.
 * Las copias de web.archive.org se comparan por el link original. Devuelve null si no es un link.
 */
export function normalizeUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let s = raw.trim();
  const archived = s.match(/web\.archive\.org\/web\/[^/]+\/(.+)$/i);
  if (archived) s = archived[1];
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase().replace(/^www\./, "");
  // El puerto de las copias archivadas (garagelab.cc:80) no cambia de qué sitio se trata.
  const path = decodeURIComponent(u.pathname)
    .toLowerCase()
    .replace(/\/index\.(html?|php)$/, "")
    .replace(/\/+$/, "");
  // En las tiendas de apps la app está en el parámetro (?id=…): sin él, todas las apps son el mismo link.
  const app = APP_STORE_IDS[host] && u.searchParams.get(APP_STORE_IDS[host]);
  return (
    host + path + (app ? `?${APP_STORE_IDS[host]}=${app.toLowerCase()}` : "")
  );
}

/** Dónde lleva el identificador de la app cada tienda. */
const APP_STORE_IDS: Record<string, string> = { "play.google.com": "id" };

/** El dominio de un link normalizado. */
export function hostOf(normalized: string) {
  return normalized.split("/")[0];
}

/** Un nombre comparable: sin tildes, en minúsculas, solo letras y números separados por un espacio. */
export function normalizeName(name: string) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Los nombres con los que puede aparecer una ficha del Field Guide: el título, y si termina en una sigla
 * entre paréntesis ("Fundación Directorio Legislativo (FDL)"), también la sigla y el nombre sin ella.
 */
export function nameVariants(title: string) {
  const out = new Set([normalizeName(title)]);
  const m = title.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (m) {
    out.add(normalizeName(m[1]));
    out.add(normalizeName(m[2]));
  }
  out.delete("");
  return out;
}

/**
 * Cruza las fichas del Field Guide con los proyectos y organizaciones de acá. Para cada ficha busca, en
 * orden: el mismo link (con el del repositorio también), el mismo nombre, y por último el mismo dominio
 * cuando uno de los dos links es la portada del sitio (eso queda como "a revisar").
 */
export function crossReference(
  guide: GuideListing[],
  local: LocalItem[],
): CrossResult {
  const byUrl = new Map<string, LocalItem>();
  const byName = new Map<string, LocalItem>();
  const byHost = new Map<string, { item: LocalItem; root: boolean }[]>();
  for (const item of local) {
    byName.set(
      normalizeName(item.name),
      byName.get(normalizeName(item.name)) ?? item,
    );
    for (const raw of item.urls) {
      const n = normalizeUrl(raw);
      if (!n) continue;
      if (!byUrl.has(n)) byUrl.set(n, item);
      const host = hostOf(n);
      if (SHARED_HOSTS.has(host)) continue;
      byHost.set(host, [
        ...(byHost.get(host) ?? []),
        { item, root: !n.includes("/") },
      ]);
    }
  }

  const result: CrossResult = {
    matches: [],
    maybe: [],
    onlyGuide: [],
    onlyLocal: [],
  };
  const matchedLocal = new Set<LocalItem>();

  for (const g of guide) {
    const urls = [g.url, g.repository_url]
      .map(normalizeUrl)
      .filter((u): u is string => !!u);

    const urlHit = urls.map((u) => byUrl.get(u)).find(Boolean);
    if (urlHit) {
      result.matches.push({ guide: g, local: urlHit, reason: "url" });
      matchedLocal.add(urlHit);
      continue;
    }

    const nameHit = [...nameVariants(g.title)]
      .map((n) => byName.get(n))
      .find(Boolean);
    if (nameHit) {
      result.matches.push({ guide: g, local: nameHit, reason: "nombre" });
      matchedLocal.add(nameHit);
      continue;
    }

    // Mismo dominio: solo si uno de los dos links es la portada (chequeado.com y chequeado.com/colectivo
    // pueden ser la organización y su proyecto; dos páginas internas del mismo sitio, casi nunca).
    const hostHit = urls
      .flatMap((u) =>
        (byHost.get(hostOf(u)) ?? []).filter((h) => h.root || !u.includes("/")),
      )
      .map((h) => h.item)[0];
    if (hostHit) {
      result.maybe.push({ guide: g, local: hostHit, reason: "dominio" });
      continue;
    }

    result.onlyGuide.push(g);
  }

  // Lo que "a revisar" encontró no cuenta como cruzado: todavía no se sabe si es lo mismo.
  result.onlyLocal = local.filter(
    (item) => item.kind === "proyecto" && !matchedLocal.has(item),
  );
  return result;
}
