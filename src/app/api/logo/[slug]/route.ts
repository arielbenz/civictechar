import { getProjects } from "@/lib/data";
import { logoSite } from "@/lib/logo";

/**
 * Logo de un proyecto: el que cargó el maker o, si no hay, el favicon de su sitio.
 * Se pide desde el servidor (el navegador de quien visita no le habla a terceros)
 * y se cachea una semana. Si no hay logo responde 204 (sin contenido) y la ficha muestra las iniciales:
 * con 404, cada logo faltante dejaba un error en la consola en cada vista filtrada. Se cachea un día.
 */
const none = () =>
  new Response(null, {
    status: 204,
    headers: { "cache-control": "public, max-age=86400" },
  });

export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/logo/[slug]">,
) {
  const { slug } = await ctx.params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  // Sin logo propio y con un link a una plataforma (GitHub, Play…): no hay ícono que sea del proyecto.
  const site = p && logoSite(p);
  if (!site) return none();

  let src = p?.logo_url ?? null;
  if (!src) {
    try {
      const host = new URL(site).hostname;
      src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;
    } catch {
      return none();
    }
  }

  try {
    const res = await fetch(src, { signal: AbortSignal.timeout(5000) });
    const type = res.headers.get("content-type") ?? "";
    // Google responde 404 (con un globo genérico) cuando el sitio no tiene favicon: acá es "sin logo".
    if (!res.ok || !type.startsWith("image/")) return none();
    return new Response(await res.arrayBuffer(), {
      headers: {
        "content-type": type,
        "cache-control": "public, max-age=604800, stale-while-revalidate=86400",
      },
    });
  } catch {
    return none();
  }
}
