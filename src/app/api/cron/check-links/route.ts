import { revalidateTag } from "next/cache";
import { DEMO, db } from "@/lib/db";
import { mails, REPORTS_TO, sendEmail } from "@/lib/email";
import {
  checkLink,
  linkCameBack,
  movedTo,
  nextLinkState,
} from "@/lib/link-check";

/**
 * Robot semanal (Vercel Cron, ver vercel.json): revisa que cada link responda.
 * Tres fallas seguidas → el proyecto pasa a "Sin novedades" hasta que alguien confirme si sigue vivo.
 * Si un link termina en otro sitio (mudanza o dominio vencido que ahora manda a spam), nos avisa
 * por mail una sola vez por destino: queda guardado en `link_moved_to`.
 * Si vuelve a responder el link de un proyecto que el robot había pasado a "Sin novedades", también
 * avisa, para reactivarlo a mano (el robot no lo reactiva solo: que responda no dice que siga vivo).
 * La lógica (qué cuenta como vivo, cuándo marcarlo y qué es "otro sitio") está en src/lib/link-check.ts.
 *
 * De paso borra los datos que ya cumplieron su plazo (purge_old_data, migración 0029): lo que
 * promete el texto legal en "Cuánto tiempo los guardamos".
 */
export const maxDuration = 300;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("No autorizado", { status: 401 });
  }
  if (DEMO) return Response.json({ demo: true });

  const sql = db();
  // Va primero: si los links tardan y se corta por tiempo, la limpieza ya se hizo.
  const [purged] = await sql<
    {
      purged_submissions: number;
      purged_report_emails: number;
      purged_sessions: number;
    }[]
  >`select * from purge_old_data()`;
  const rows = await sql<
    {
      id: string;
      slug: string;
      url: string;
      status: string;
      link_failures: number;
      link_moved_to: string | null;
    }[]
  >`
    select id, slug, url, status, link_failures, link_moved_to
    from projects where review = 'publicado' and url is not null`;

  let flagged = 0;
  let failing = 0;
  const moved: { slug: string; url: string; to: string }[] = [];
  const back: { slug: string; url: string }[] = [];
  for (const p of rows) {
    const { ok, finalUrl } = await checkLink(p.url);
    if (linkCameBack(ok, p.link_failures, p.status))
      back.push({ slug: p.slug, url: p.url });
    const { failures, flag } = nextLinkState(ok, p.link_failures, p.status);
    if (ok === false) failing++;
    if (flag) flagged++;
    // Si no se pudo saber, el destino guardado queda como estaba.
    const to = ok === null ? p.link_moved_to : movedTo(p.url, finalUrl);
    if (to && to !== p.link_moved_to)
      moved.push({ slug: p.slug, url: p.url, to });
    await sql`
      update projects set link_checked_at = now(), link_failures = ${failures},
        link_moved_to = ${to},
        status = case when ${flag} then 'Sin novedades'::project_status else status end
      where id = ${p.id}::uuid`;
  }
  if (flagged) revalidateTag("projects", "max");
  if (moved.length) {
    const m = mails.linksMoved(moved);
    await sendEmail(REPORTS_TO, m.subject, m.text);
  }
  if (back.length) {
    const m = mails.linksBack(back);
    await sendEmail(REPORTS_TO, m.subject, m.text);
  }
  return Response.json({
    checked: rows.length,
    failing,
    flagged,
    moved: moved.length,
    back: back.length,
    purged,
  });
}
