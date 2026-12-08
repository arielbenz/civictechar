import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { capitalize, monthLabel } from "@/lib/admin-checks";
import { currentAdmin } from "@/lib/auth";
import { getCurrentMonth } from "@/lib/data";
import { DEMO, db } from "@/lib/db";
import { issueMail } from "@/lib/newsletter";
import { sendIssue, sendTest } from "./actions";
import { loadFeatured } from "./issue";
import { SendForm } from "./send-form";
import { SITE } from "@/lib/site";

// El envío corre en la acción de esta página: le damos tiempo de sobra.
export const maxDuration = 300;

export const metadata: Metadata = {
  title: "Newsletter",
  robots: { index: false },
};

type Sub = {
  email: string;
  lang: string;
  created_at: string;
  unsubscribed_at: string | null;
  confirmed_at: string | null;
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "America/Argentina/Buenos_Aires",
  });

type IssueRow = {
  month: string;
  project: string;
  intro_es: string | null;
  intro_en: string | null;
  sent_by: string;
  finished_at: string | null;
  sent: number;
};

async function Newsletter({ searchParams }: PageProps<"/admin/newsletter">) {
  const { msg } = await searchParams;
  if (!(await currentAdmin()))
    return (
      <main className="grid min-h-[60vh] place-items-center px-6">
        <Link href="/admin/login" className="font-semibold">
          Tu sesión venció: pedí un link nuevo
        </Link>
      </main>
    );

  let subs: Sub[] = [];
  let months: { month: string; altas: number; bajas: number }[] = [];
  let issues: IssueRow[] = [];
  let pending = 0;
  let gone = 0;
  const month = await getCurrentMonth();
  const featured = DEMO ? null : await loadFeatured(month);
  if (!DEMO) {
    const sql = db();
    let left: { n: number }[];
    let unsubs: { n: number }[];
    [subs, months, issues, left, unsubs] = await Promise.all([
      sql<Sub[]>`
        select email::text, lang, created_at::text, unsubscribed_at::text, confirmed_at::text
        from newsletter_subscribers order by created_at desc`,
      sql<typeof months>`
        with m as (
          select generate_series(date_trunc('month', now()) - interval '5 months', date_trunc('month', now()), interval '1 month') as month
        )
        select to_char(m.month, 'YYYY-MM') as month,
               -- Quienes se dieron de baja ya no están en la lista: sus altas salen de newsletter_unsubscribes.
               ((select count(*) from newsletter_subscribers s where date_trunc('month', s.created_at) = m.month)
                + (select count(*) from newsletter_unsubscribes u where date_trunc('month', u.subscribed_on) = m.month))::int as altas,
               (select count(*) from newsletter_unsubscribes u where date_trunc('month', u.unsubscribed_on) = m.month)::int as bajas
        from m order by m.month`,
      sql<IssueRow[]>`
        select i.month::text, p.name as project, i.intro_es, i.intro_en, i.sent_by::text,
               i.finished_at::text,
               i.sent
        from newsletter_issues i join projects p on p.id = i.project_id
        order by i.month desc limit 12`,
      sql<{ n: number }[]>`
        select count(*)::int as n from newsletter_subscribers s
        where s.unsubscribed_at is null and s.confirmed_at is not null and not exists (
          select 1 from newsletter_deliveries d where d.month = ${month}::date and d.email = s.email)`,
      sql<
        { n: number }[]
      >`select count(*)::int as n from newsletter_unsubscribes`,
    ]);
    pending = left[0].n;
    gone = unsubs[0].n;
  }
  const active = subs.filter((s) => !s.unsubscribed_at && s.confirmed_at);
  const unconfirmed = subs.filter((s) => !s.unsubscribed_at && !s.confirmed_at);
  const current = issues.find((i) => i.month === month);
  const preview =
    featured &&
    (["es", "en"] as const).map((lang) => ({
      lang,
      ...issueMail(
        {
          month,
          project: featured.project,
          where: featured.where[lang],
          intro:
            (lang === "es" ? current?.intro_es : current?.intro_en) ??
            undefined,
        },
        lang,
        SITE,
        "TOKEN-DE-CADA-SUSCRIPTOR",
      ),
    }));
  const label = capitalize(monthLabel(month));
  const en = active.filter((s) => s.lang === "en").length;

  return (
    <main className="mx-auto max-w-260 px-8 pt-12 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
            Newsletter
          </h1>
          <p className="mt-2.5 text-base text-muted">
            Quiénes se suscribieron desde el sitio. Entran a la lista cuando
            confirman desde el mail que les llega; si no lo hacen en 30 días, se
            borran solos. Son datos personales: no los compartas y usalos solo
            para mandar el newsletter.
            {DEMO && " Modo demo: no hay suscriptores."}
          </p>
        </div>
        {active.length > 0 && (
          <a href="/admin/newsletter/csv" className="btn btn-primary" download>
            Descargar CSV de activos
          </a>
        )}
      </div>

      {msg && (
        <p
          role="status"
          className="mt-6 rounded-xl bg-accent-soft px-4 py-3 text-sm font-semibold text-accent"
        >
          {msg}
        </p>
      )}

      <section className="mt-8 rounded-3xl bg-white p-6">
        <h2 className="m-0 text-base font-semibold">Envío de {label}</h2>
        {DEMO ? (
          <p className="mt-2 mb-0 text-sm text-muted">
            Modo demo: no se mandan mails.
          </p>
        ) : !featured ? (
          <p className="mt-2 mb-0 text-sm text-muted">
            Este mes todavía no tiene proyecto del mes, y el newsletter es eso.{" "}
            <Link href="/admin/proyecto-del-mes" className="font-semibold">
              Elegilo
            </Link>{" "}
            y volvé.
          </p>
        ) : (
          <>
            <p className="mt-2 mb-0 text-sm text-muted">
              Sale un mail con la imagen de la ficha de{" "}
              <strong className="text-ink">{featured.project.name}</strong> a
              cada suscriptor, en su idioma y con su link de baja.{" "}
              {current
                ? current.finished_at
                  ? `Ya salió a ${current.sent} ${current.sent === 1 ? "persona" : "personas"}.`
                  : `Salió a ${current.sent}; faltan ${pending}.`
                : `Todavía no salió.`}
              {current?.finished_at && pending > 0
                ? ` Desde entonces se sumaron ${pending}: les podés mandar el de este mes.`
                : ""}
            </p>
            <SendForm
              sendTest={sendTest}
              sendIssue={sendIssue}
              pending={pending}
              month={label}
              intro={{
                es: current?.intro_es ?? "",
                en: current?.intro_en ?? "",
              }}
              locked={!!current}
            />
            <details className="mt-5">
              <summary className="cursor-pointer text-sm font-semibold">
                Ver cómo queda
              </summary>
              {preview!.map((m) => (
                <div key={m.lang} className="mt-4">
                  <p className="m-0 text-xs font-semibold text-muted uppercase">
                    {m.lang} · {m.subject}
                  </p>
                  <iframe
                    title={`Vista previa en ${m.lang}`}
                    sandbox=""
                    srcDoc={m.html}
                    className="mt-2 h-180 w-full rounded-2xl border border-line"
                  />
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm text-muted">
                      Versión de texto (para los programas que no muestran HTML)
                    </summary>
                    <pre className="mt-2 mb-0 rounded-2xl bg-soft p-4 font-sans text-sm whitespace-pre-wrap">
                      {m.text}
                    </pre>
                  </details>
                </div>
              ))}
              <p className="mt-3 mb-0 text-xs text-muted">
                La intro que escribas arriba aparece en la prueba, no en esta
                vista previa.
              </p>
            </details>
          </>
        )}
        {issues.filter((i) => i.month !== month).length > 0 && (
          <ul className="mt-5 mb-0 flex list-none flex-col border-t border-line-soft p-0 pt-3 text-sm">
            {issues
              .filter((i) => i.month !== month)
              .map((i) => (
                <li key={i.month} className="flex gap-3 py-1.5">
                  <span className="w-36 text-muted">
                    {capitalize(monthLabel(i.month))}
                  </span>
                  <span className="font-semibold">{i.project}</span>
                  <span className="ml-auto text-muted">
                    {i.sent} {i.sent === 1 ? "mail" : "mails"}
                  </span>
                </li>
              ))}
          </ul>
        )}
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [active.length, "suscriptores activos"],
          [en, "en inglés"],
          [unconfirmed.length, "sin confirmar"],
          // La baja borra el mail: de quienes se fueron solo queda la cuenta.
          [gone, "se dieron de baja"],
        ].map(([n, label]) => (
          <section key={label} className="rounded-3xl bg-white p-6">
            <p className="m-0 font-display text-[40px] leading-none font-bold tracking-[-0.03em]">
              {n}
            </p>
            <p className="mt-2 mb-0 font-semibold">{label}</p>
          </section>
        ))}
      </div>

      {months.length > 0 && (
        <section className="mt-6 rounded-3xl bg-white p-6">
          <h2 className="m-0 text-base font-semibold">Últimos 6 meses</h2>
          <ul className="mt-3 mb-0 grid list-none grid-cols-3 gap-3 p-0 sm:grid-cols-6">
            {months.map((m) => (
              <li key={m.month} className="rounded-2xl bg-soft p-3 text-sm">
                <span className="block text-muted">
                  {new Date(`${m.month}-15`).toLocaleDateString("es-AR", {
                    month: "short",
                    year: "2-digit",
                  })}
                </span>
                <span className="font-semibold">+{m.altas}</span>
                {m.bajas > 0 && (
                  <span className="text-muted"> · −{m.bajas}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-6 rounded-3xl bg-white p-6">
        <h2 className="m-0 text-base font-semibold">Todos</h2>
        {subs.length === 0 ? (
          <p className="mt-3 mb-0 text-sm text-muted">
            Todavía no se suscribió nadie.
          </p>
        ) : (
          <ul className="mt-3 mb-0 flex list-none flex-col p-0 text-[15px]">
            {subs.map((s) => (
              <li
                key={s.email}
                className="flex flex-wrap items-baseline gap-x-4 border-b border-line-soft py-2.5 last:border-0"
              >
                <span>{s.email}</span>
                <span className="text-xs font-semibold text-muted uppercase">
                  {s.lang}
                </span>
                <span className="ml-auto text-sm text-muted">
                  {!s.confirmed_at
                    ? `Sin confirmar desde el ${fmt(s.created_at)}`
                    : `Desde el ${fmt(s.created_at)}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default function Page(props: PageProps<"/admin/newsletter">) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[60vh] place-items-center text-muted">
          Cargando…
        </main>
      }
    >
      <Newsletter {...props} />
    </Suspense>
  );
}
