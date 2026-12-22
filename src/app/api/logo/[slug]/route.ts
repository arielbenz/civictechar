import { lookup } from "node:dns/promises";
import { getProjects } from "@/lib/data";
import { fetchImage, siteIcon, storeIcon } from "@/lib/favicon";
import { isStoreUrl, logoSite } from "@/lib/logo";

/**
 * Logo de un proyecto: el que cargó el maker o, si no hay, el favicon de su sitio (primero el que
 * tiene Google y, si no, el que declara el propio sitio). Para las apps, el ícono de la tienda.
 * Se pide desde el servidor (el navegador de quien visita no le habla a terceros)
 * y se cachea una semana. Si no hay logo responde 204 (sin contenido) y la ficha muestra las iniciales:
 * con 404, cada logo faltante dejaba un error en la consola en cada vista filtrada. Se cachea un día.
 *
 * Los archivos son de terceros (pueden ser SVG), así que next.config.ts les pone a estas respuestas una
 * CSP que no deja ejecutar nada.
 */
const none = () =>
  new Response(null, {
    status: 204,
    headers: { "cache-control": "public, max-age=86400" },
  });

/** Que el nombre no resuelva a una dirección de red interna. */
const PRIVATE_IP =
  /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1?$|f[cd]|fe80|::ffff:)/i;

async function isPublic(host: string) {
  try {
    const all = await lookup(host, { all: true });
    return all.length > 0 && all.every((a) => !PRIVATE_IP.test(a.address));
  } catch {
    return false;
  }
}

export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/logo/[slug]">,
) {
  const { slug } = await ctx.params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  // Sin logo propio y con un link a una plataforma (GitHub, Telegram…): no hay ícono que sea del proyecto.
  const site = p && logoSite(p);
  if (!p || !site) return none();

  const deps = { isPublic };
  let icon = null;
  if (p.logo_url) icon = await fetchImage(p.logo_url, deps);
  else if (isStoreUrl(site)) icon = await storeIcon(site, deps);
  else {
    const host = new URL(site).hostname;
    // Google responde 404 (con un globo genérico) cuando no tiene el favicon: ahí se mira el sitio.
    icon =
      (await fetchImage(
        `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`,
        deps,
      )) ?? (await siteIcon(site, deps));
  }
  if (!icon) return none();

  return new Response(icon.body, {
    headers: {
      "content-type": icon.type,
      "cache-control": "public, max-age=604800, stale-while-revalidate=86400",
    },
  });
}
