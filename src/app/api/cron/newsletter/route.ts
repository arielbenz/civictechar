import { getCurrentMonth } from "@/lib/data";
import { DEMO, db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { reminderMail } from "@/lib/newsletter";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/**
 * Robot del newsletter (Vercel Cron, ver vercel.json: días 1, 5 y 10 de cada mes):
 * - Si falta elegir el proyecto del mes o mandar el newsletter, les avisa a los admins.
 * - Borra los mails que se suscribieron y no confirmaron en 30 días.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("No autorizado", { status: 401 });
  }
  if (DEMO) return Response.json({ demo: true });

  const sql = db();
  const removed = await sql`
    delete from newsletter_subscribers
    where confirmed_at is null and created_at < now() - interval '30 days'
    returning email`;

  const month = await getCurrentMonth();
  const [[featured], [issue], [{ n }], admins] = await Promise.all([
    sql<{ name: string }[]>`
      select name from projects where featured_month = ${month}::date and review = 'publicado'`,
    sql`select 1 from newsletter_issues where month = ${month}::date`,
    sql<{ n: number }[]>`
      select count(*)::int as n from newsletter_subscribers
      where unsubscribed_at is null and confirmed_at is not null`,
    sql<{ email: string }[]>`select email::text from admins`,
  ]);
  const m = reminderMail(
    {
      month,
      featured: featured?.name ?? null,
      started: !!issue,
      subscribers: n,
    },
    SITE,
  );
  if (m) for (const a of admins) await sendEmail(a.email, m.subject, m.text);

  return Response.json({
    unconfirmedRemoved: removed.length,
    reminder: m?.subject ?? null,
  });
}
