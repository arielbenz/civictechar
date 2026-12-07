import { getProjects } from "@/lib/data";
import { logoSite } from "@/lib/logo";

/**
 * Logo de un proyecto: el que cargó el maker o, si no hay, el favicon de su sitio.
 * Se pide desde el servidor (el navegador de quien visita no le habla a terceros)
 * y se cachea una semana. Si no hay logo responde 404 y la ficha muestra las iniciales.
 */
export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/logo/[slug]">,
) {
  const { slug } = await ctx.params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  // Sin logo propio y con un link a una plataforma (GitHub, Play…): no hay ícono que sea del proyecto.
  const site = p && logoSite(p);
  if (!site) return new Response(null, { status: 404 });

  let src = p?.logo_url ?? null;
  if (!src) {
    try {
      const host = new URL(site).hostname;
      src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;
    } catch {
      return new Response(null, { status: 404 });
    }
  }

  try {
    const res = await fetch(src, { signal: AbortSignal.timeout(5000) });
    const type = res.headers.get("content-type") ?? "";
    // Google responde 404 (con un globo genérico) cuando el sitio no tiene favicon.
    if (!res.ok || !type.startsWith("image/"))
      return new Response(null, { status: 404 });
    return new Response(await res.arrayBuffer(), {
      headers: {
        "content-type": type,
        "cache-control": "public, max-age=604800, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
