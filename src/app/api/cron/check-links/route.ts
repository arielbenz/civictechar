import { revalidateTag } from "next/cache";
import { DEMO, db } from "@/lib/db";
import { alive, nextLinkState } from "@/lib/link-check";

/**
 * Robot semanal (Vercel Cron, ver vercel.json): revisa que cada link responda.
 * Tres fallas seguidas → el proyecto pasa a "Pausado" hasta que alguien confirme que sigue vivo.
 * La lógica (qué cuenta como vivo y cuándo pausar) está en src/lib/link-check.ts.
 */
export const maxDuration = 300;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("No autorizado", { status: 401 });
  }
  if (DEMO) return Response.json({ demo: true });

  const sql = db();
  const rows = await sql<
    { id: string; url: string; status: string; link_failures: number }[]
  >`
    select id, url, status, link_failures from projects where review = 'publicado' and url is not null`;

  let paused = 0;
  let failing = 0;
  for (const p of rows) {
    const ok = await alive(p.url);
    const { failures, pause } = nextLinkState(ok, p.link_failures, p.status);
    if (ok === false) failing++;
    if (pause) paused++;
    await sql`
      update projects set link_checked_at = now(), link_failures = ${failures},
        status = case when ${pause} then 'Pausado'::project_status else status end
      where id = ${p.id}::uuid`;
  }
  if (paused) revalidateTag("projects", "max");
  return Response.json({ checked: rows.length, failing, paused });
}
