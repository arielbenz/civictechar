import { badgeSvg, isBadgeTheme } from "@/lib/badge";

/**
 * /insignia.svg?lang=es|en&tema=claro|oscuro — la insignia "Estamos en civictech.ar".
 * La usan los proyectos en sus sitios: se cachea un día en el navegador y una semana en la CDN.
 */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const lang = q.get("lang") === "en" ? "en" : "es";
  const tema = q.get("tema");
  return new Response(badgeSvg(lang, isBadgeTheme(tema) ? tema : "claro"), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
      // Que se pueda mostrar desde cualquier sitio.
      "Cross-Origin-Resource-Policy": "cross-origin",
    },
  });
}
