/**
 * De dónde sacar el ícono de un proyecto cuando no hay uno cargado y el servicio de favicons de
 * Google no lo tiene: lo que declara el propio sitio (<link rel="icon">), su /favicon.ico y, para las
 * apps, el ícono publicado en la tienda. Lo usa /api/logo, desde el servidor.
 */

export type Icon = { body: ArrayBuffer; type: string };

type Deps = {
  fetchFn?: typeof fetch;
  /** true si el nombre resuelve a una dirección pública (ver publicHost en la ruta). */
  isPublic?: (host: string) => Promise<boolean>;
};

const MAX_HOPS = 4;
const MAX_HTML = 1_500_000;
const MAX_ICON = 1_000_000;
/** Cuántos candidatos de un mismo sitio se prueban antes de rendirse. */
const MAX_TRIES = 4;

/**
 * Solo sitios web comunes: http(s), puerto por defecto y un nombre con dominio. Nada de IPs,
 * localhost ni nombres internos: es el servidor el que va a pedir esta dirección.
 */
export function isWebUrl(url: URL) {
  const host = url.hostname;
  return (
    (url.protocol === "https:" || url.protocol === "http:") &&
    !url.port &&
    !url.username &&
    host.includes(".") &&
    !host.startsWith("[") &&
    !/^[\d.]+$/.test(host) &&
    !/\.(local|localhost|internal|lan|home|arpa)\.?$/i.test(host)
  );
}

/** Un GET que sigue las redirecciones a mano, así cada salto pasa por los mismos controles. */
async function safeGet(url: string, deps: Deps) {
  const fetchFn = deps.fetchFn ?? fetch;
  let cur = new URL(url);
  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    if (!isWebUrl(cur)) return null;
    if (deps.isPublic && !(await deps.isPublic(cur.hostname))) return null;
    const res = await fetchFn(cur, {
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
      headers: {
        // Muchos sitios le niegan el HTML a quien no parece un navegador.
        "user-agent":
          "Mozilla/5.0 (compatible; civictech.ar/1.0; +https://civictech.ar)",
        accept: "text/html,image/*;q=0.9,*/*;q=0.8",
      },
    });
    const next = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && next) {
      cur = new URL(next, cur);
      continue;
    }
    return res.ok ? { res, url: cur.href } : null;
  }
  return null;
}

/**
 * Lee el cuerpo hasta `max` bytes. Si se pasa, null; o, con `cut`, lo leído hasta ahí (de una página
 * enorme alcanza con el principio, que es donde están los íconos).
 */
async function readUpTo(res: Response, max: number, cut = false) {
  const reader = res.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max && !cut) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
    if (size > max) {
      await reader.cancel();
      break;
    }
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    all.set(c, at);
    at += c.byteLength;
  }
  return all.buffer;
}

const unescape = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** Un ícono incrustado en la propia página (data:image/…), en base64 o como texto. */
function dataImage(url: string): Icon | null {
  const m = url.match(/^data:(image\/[\w.+-]+)((?:;[^;,]*)*),([\s\S]*)$/i);
  if (!m || url.length > MAX_ICON) return null;
  const [, type, params, data] = m;
  // Sin base64 es texto, con algunos caracteres como %XX (un SVG escrito dentro del href).
  const body = /;base64/i.test(params)
    ? Buffer.from(data, "base64")
    : Buffer.from(data.replace(/(%[0-9a-f]{2})+/gi, unescape), "utf8");
  return body.byteLength
    ? { body: new Uint8Array(body).buffer, type: type.toLowerCase() }
    : null;
}

/** La imagen de esa dirección, o null si no es una imagen, está vacía o pesa demasiado. */
export async function fetchImage(
  url: string,
  deps: Deps = {},
): Promise<Icon | null> {
  try {
    if (url.startsWith("data:")) return dataImage(url);
    const got = await safeGet(url, deps);
    if (!got) return null;
    const type = got.res.headers.get("content-type") ?? "";
    if (!type.startsWith("image/")) return null;
    const body = await readUpTo(got.res, MAX_ICON);
    return body && body.byteLength > 0 ? { body, type } : null;
  } catch {
    return null;
  }
}

const attr = (tag: string, name: string) => {
  const m = tag.match(
    new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"),
  );
  return (m?.[1] ?? m?.[2] ?? m?.[3])
    ?.replace(/&#x([0-9a-f]+);/gi, (_, h) =>
      String.fromCodePoint(parseInt(h, 16)),
    )
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .trim();
};

/**
 * Los íconos que declara una página, del más conveniente al menos: primero los de buen tamaño
 * (apple-touch-icon, o 64 px o más), después el resto y al final /favicon.ico, aunque no se declare.
 * El mask-icon de Safari queda afuera: es una silueta de un solo color.
 */
export function iconCandidates(html: string, pageUrl: string): string[] {
  const found: { href: string; score: number }[] = [];
  const base = html.match(/<base\s[^>]*>/i)?.[0];
  const root = new URL((base && attr(base, "href")) || pageUrl, pageUrl);
  for (const [tag] of html.matchAll(/<link\s[^>]*>/gi)) {
    const rel = attr(tag, "rel")?.toLowerCase().split(/\s+/) ?? [];
    const apple = rel.some((r) => r.startsWith("apple-touch-icon"));
    if (!apple && !rel.includes("icon")) continue;
    const href = attr(tag, "href");
    if (!href) continue;
    const size = Number(attr(tag, "sizes")?.split(/x/i)[0]) || 0;
    const svg = /\.svg(\?|$)|^data:image\/svg/i.test(href);
    const score = apple ? 3 : size >= 64 || svg ? 2 : 1;
    try {
      // Un data: va tal cual: pasarlo por URL le cambiaría el contenido.
      found.push({
        href: href.startsWith("data:") ? href : new URL(href, root).href,
        score,
      });
    } catch {
      // Un href roto no invalida los demás.
    }
  }
  const list = found.sort((a, b) => b.score - a.score).map((f) => f.href);
  list.push(new URL("/favicon.ico", pageUrl).href);
  return [...new Set(list)];
}

/** El ícono del sitio de un proyecto, mirando su página. */
export async function siteIcon(
  url: string,
  deps: Deps = {},
): Promise<Icon | null> {
  let candidates: string[];
  try {
    const got = await safeGet(url, deps);
    const html = got && (await readUpTo(got.res, MAX_HTML, true));
    candidates =
      got && html
        ? iconCandidates(new TextDecoder().decode(html), got.url)
        : [new URL("/favicon.ico", url).href];
  } catch {
    return null;
  }
  for (const c of candidates.slice(0, MAX_TRIES)) {
    const icon = await fetchImage(c, deps);
    if (icon) return icon;
  }
  return null;
}

/**
 * El ícono de una app, desde su página en la tienda: Google Play lo publica como og:image y Apple lo da
 * por su API de búsqueda. null si el link no es de una tienda o la app ya no está.
 */
export async function storeIcon(
  url: string,
  deps: Deps = {},
): Promise<Icon | null> {
  try {
    const u = new URL(url);
    if (u.hostname === "play.google.com" && u.searchParams.get("id")) {
      const got = await safeGet(url, deps);
      const html = got && (await readUpTo(got.res, MAX_HTML));
      if (!html) return null;
      const tag = new TextDecoder()
        .decode(html)
        .match(/<meta\s[^>]*property="og:image"[^>]*>/i)?.[0];
      const image = tag && attr(tag, "content");
      return image ? fetchImage(image, deps) : null;
    }
    const id =
      u.hostname === "apps.apple.com" && u.pathname.match(/\/id(\d+)/)?.[1];
    if (id) {
      const got = await safeGet(
        `https://itunes.apple.com/lookup?id=${id}&country=ar`,
        deps,
      );
      if (!got) return null;
      const data = (await got.res.json()) as {
        results?: { artworkUrl100?: string }[];
      };
      const image = data.results?.[0]?.artworkUrl100;
      return image ? fetchImage(image, deps) : null;
    }
    return null;
  } catch {
    return null;
  }
}
