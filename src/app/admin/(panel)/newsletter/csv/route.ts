import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";
import { unsubscribeUrl } from "@/lib/newsletter";
import { SITE } from "@/lib/site";

/** CSV con los suscriptores activos del newsletter. Solo para admins. */
export async function GET() {
  if (DEMO || !(await currentAdmin()))
    return new Response("No autorizado", { status: 401 });
  const rows = await db()<
    {
      email: string;
      lang: string;
      created_at: string;
      unsubscribe_token: string;
    }[]
  >`
    select email::text, lang, created_at::text, unsubscribe_token::text
    from newsletter_subscribers where unsubscribed_at is null and confirmed_at is not null order by created_at`;
  // Comillas dobles y escape estándar de CSV; "baja" es el link para darse de baja.
  const cell = (v: string) => `"${v.replaceAll('"', '""')}"`;
  const csv = [
    "email,idioma,desde,baja",
    ...rows.map((r) =>
      [
        r.email,
        r.lang,
        r.created_at.slice(0, 10),
        unsubscribeUrl(
          SITE,
          r.lang === "en" ? "en" : "es",
          r.unsubscribe_token,
        ),
      ]
        .map(cell)
        .join(","),
    ),
  ].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="newsletter-civictech-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
