"use server";

import { redirect } from "next/navigation";
import { monthLabel } from "@/lib/admin-checks";
import { currentAdmin } from "@/lib/auth";
import { getCurrentMonth } from "@/lib/data";
import { DEMO, db } from "@/lib/db";
import { EMAIL_ENABLED, sendEmail } from "@/lib/email";
import type { Lang } from "@/lib/i18n";
import { issueMail, oneClickUrl } from "@/lib/newsletter";
import { loadFeatured } from "./issue";
import { SITE } from "@/lib/site";

const INTRO_MAX = 1000;

const back = (msg: string): never =>
  redirect(`/admin/newsletter?msg=${encodeURIComponent(msg)}`);

async function guard() {
  if (DEMO) back("En modo demo no se mandan mails.");
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

const intros = (form: FormData) => {
  const get = (k: string) => String(form.get(k) ?? "").trim() || null;
  const es = get("intro_es");
  const en = get("intro_en");
  if ((es?.length ?? 0) > INTRO_MAX || (en?.length ?? 0) > INTRO_MAX)
    back(`La intro puede tener hasta ${INTRO_MAX} caracteres.`);
  return { es, en };
};

/** Manda las dos versiones del mail del mes solo a quien está en el panel, para revisarlas. */
export async function sendTest(form: FormData) {
  const admin = await guard();
  const month = await getCurrentMonth();
  const f = await loadFeatured(month);
  if (!f) back("Este mes no tiene proyecto del mes.");
  const intro = intros(form);
  let ok = 0;
  for (const lang of ["es", "en"] as Lang[]) {
    const m = issueMail(
      {
        month,
        project: f!.project,
        where: f!.where[lang],
        intro: intro[lang] ?? undefined,
      },
      lang,
      SITE,
      "prueba",
    );
    if (
      await sendEmail(admin.email, `[Prueba] ${m.subject}`, m.text, {
        html: m.html,
      })
    )
      ok++;
  }
  back(
    !EMAIL_ENABLED
      ? "Falta BREVO_API_KEY: los mails de prueba salieron en la terminal."
      : ok === 2
        ? `Listo: te mandamos las dos versiones a ${admin.email}.`
        : "No se pudo mandar la prueba: mirá los logs de Brevo.",
  );
}

type Pending = { email: string; lang: Lang; token: string };

/**
 * Manda el mail del mes a los suscriptores activos que todavía no lo recibieron. Antes de mandar
 * cada uno se anota en newsletter_deliveries (la clave primaria evita que dos envíos a la vez
 * lo dupliquen) y si el mail falla se borra, así un segundo intento lo vuelve a probar.
 */
export async function sendIssue(form: FormData) {
  const admin = await guard();
  if (!EMAIL_ENABLED) back("Falta BREVO_API_KEY: no se puede mandar.");
  const month = await getCurrentMonth();
  const f = await loadFeatured(month);
  if (!f) back("Este mes no tiene proyecto del mes.");
  const sql = db();

  const intro = intros(form);
  await sql`
    insert into newsletter_issues (month, project_id, intro_es, intro_en, sent_by)
    values (${month}::date, ${f!.project.id}::uuid, ${intro.es}, ${intro.en}, ${admin.email})
    on conflict (month) do nothing`;
  // Si ya había empezado, sigue con lo que se guardó la primera vez.
  const [issue] = await sql<
    { project_id: string; intro_es: string | null; intro_en: string | null }[]
  >`select project_id, intro_es, intro_en from newsletter_issues where month = ${month}::date`;
  if (issue.project_id !== f!.project.id)
    back(
      `El newsletter de ${monthLabel(month)} ya salió con otro proyecto: no se puede mandar dos veces.`,
    );

  const pending = await sql<Pending[]>`
    select s.email::text, s.lang, s.unsubscribe_token::text as token
    from newsletter_subscribers s
    where s.unsubscribed_at is null and s.confirmed_at is not null
      and not exists (select 1 from newsletter_deliveries d
                      where d.month = ${month}::date and d.email = s.email)
    order by s.created_at`;
  if (pending.length === 0) back("Ya les llegó a todos los suscriptores.");

  let sent = 0;
  let failed = 0;
  const one = async (s: Pending) => {
    const [claimed] = await sql`
      insert into newsletter_deliveries (month, email) values (${month}::date, ${s.email})
      on conflict do nothing returning email`;
    if (!claimed) return;
    const m = issueMail(
      {
        month,
        project: f!.project,
        where: f!.where[s.lang],
        intro: (s.lang === "en" ? issue.intro_en : issue.intro_es) ?? undefined,
      },
      s.lang,
      SITE,
      s.token,
    );
    const ok = await sendEmail(s.email, m.subject, m.text, {
      html: m.html,
      headers: {
        "List-Unsubscribe": `<${oneClickUrl(SITE, s.token)}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });
    if (ok) sent++;
    else {
      failed++;
      await sql`delete from newsletter_deliveries where month = ${month}::date and email = ${s.email}`;
    }
  };
  // De a 5 a la vez: alcanza y no satura la API.
  for (let i = 0; i < pending.length; i += 5)
    await Promise.all(pending.slice(i, i + 5).map(one));

  // El conteo queda en la edición: las filas de newsletter_deliveries se borran con quien se da de baja.
  if (sent > 0)
    await sql`update newsletter_issues set sent = sent + ${sent} where month = ${month}::date`;
  if (failed === 0)
    await sql`update newsletter_issues set finished_at = now() where month = ${month}::date`;
  if (sent > 0)
    await sql`
      insert into moderation_log (entity, entity_id, action, note, actor)
      values ('project', ${f!.project.id}::uuid, 'newsletter',
              ${`${monthLabel(month)} · ${sent} mails`}, ${admin.email})`;

  back(
    failed === 0
      ? `Listo: salió a ${sent} ${sent === 1 ? "persona" : "personas"}.`
      : `Salió a ${sent} y fallaron ${failed}. Volvé a apretar "Enviar" para reintentar solo esos (y mirá los logs de Brevo).`,
  );
}
