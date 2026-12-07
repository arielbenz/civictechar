import { type NextRequest, NextResponse } from "next/server";

/**
 * 1. /admin: sin cookie de sesión, al login. La validación real la hace la página contra la base.
 * 2. Idiomas: las páginas viven en app/[lang]. El español va sin prefijo, así que /sumar se reescribe a /es/sumar
 *    (la URL que ve la persona no cambia). /en/... pasa tal cual, y /es/... redirige a la versión sin prefijo
 *    para que no haya dos URLs con el mismo contenido.
 * 3. /provincia/<id> con una provincia que no existe va a la página de "no encontrado", con 404 de verdad
 *    (con cacheComponents la página no puede devolver 404 una vez que empezó a mandar el HTML).
 */
const PROVINCES = new Set([
  "entre-rios",
  "salta",
  "jujuy",
  "formosa",
  "misiones",
  "chaco",
  "corrientes",
  "catamarca",
  "la-rioja",
  "san-juan",
  "mendoza",
  "neuquen",
  "chubut",
  "rio-negro",
  "santa-cruz",
  "tierra-del-fuego",
  "buenos-aires",
  "caba",
  "santa-fe",
  "tucuman",
  "santiago-del-estero",
  "san-luis",
  "la-pampa",
  "cordoba",
]);

/** /provincia/narnia → la ruta comodín de [lang], que responde 404. */
function unknownProvince(path: string) {
  const m = path.match(/^\/provincia\/([^/]+)\/?$/);
  if (!m) return false;
  try {
    return !PROVINCES.has(decodeURIComponent(m[1]));
  } catch {
    return true; // un % mal armado (/provincia/%E0): tampoco es una provincia
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /sumar/ → /sumar. Next lo hacía solo, pero next.config.ts lo apaga (skipTrailingSlashRedirect)
  // porque PostHog manda pedidos con barra final a /ingest; para las páginas lo hacemos acá.
  // Con URL común: nextUrl.clone() le vuelve a poner la barra al armar la dirección.
  if (pathname.length > 1 && pathname.endsWith("/")) {
    const url = new URL(request.url);
    url.pathname = pathname.replace(/\/+$/, "") || "/";
    return NextResponse.redirect(url, 308);
  }

  if (pathname.startsWith("/admin")) {
    if (!process.env.DATABASE_URL) return NextResponse.next(); // modo demo
    const isLogin = pathname.startsWith("/admin/login");
    if (!isLogin && !request.cookies.has("ct_admin")) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    if (unknownProvince(pathname.slice(3))) {
      const url = request.nextUrl.clone();
      url.pathname = "/en/no-encontrado";
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  // Las imágenes para compartir de /es/... son las que pone Next en og:image: no se redirigen
  // (WhatsApp y otros no siguen redirecciones al leer la imagen).
  if (pathname.startsWith("/es/") && pathname.endsWith("/opengraph-image"))
    return NextResponse.next();

  if (pathname === "/es" || pathname.startsWith("/es/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname = unknownProvince(pathname)
    ? "/es/no-encontrado"
    : `/es${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Todo menos la API, el login por mail, /ingest (PostHog, ver next.config.ts), los archivos de Next y los que tienen extensión (íconos, imágenes,
  // sitemap.xml, robots.txt) y las imágenes generadas para compartir.
  matcher: [
    "/((?!api|auth|ingest|_next|favicon.ico|icon|apple-icon|manifest|opengraph-image|.*\\..*).*)",
  ],
};
