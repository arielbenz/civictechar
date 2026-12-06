import { DEMO, db } from "@/lib/db";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Baja en un clic (RFC 8058): Gmail y otros mandan un POST acá cuando la persona aprieta
 * "Desuscribirse" al lado del remitente. El link está en el encabezado List-Unsubscribe del newsletter.
 */
export async function POST(req: Request) {
  const token = new URL(req.url).searchParams.get("token") ?? "";
  if (!UUID_RE.test(token)) return new Response(null, { status: 400 });
  if (!DEMO) await db()`select unsubscribe_newsletter(${token}::uuid)`;
  return new Response(null, { status: 200 });
}

/** Si alguien abre el link en el navegador, lo mandamos a la página de baja, que pide confirmar. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") ?? "";
  return Response.redirect(
    new URL(`/newsletter/baja?token=${encodeURIComponent(token)}`, url),
    303,
  );
}
