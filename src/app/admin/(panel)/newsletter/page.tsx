import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Newsletter",
  robots: { index: false },
};

type Sub = {
  email: string;
  lang: string;
  created_at: string;
  unsubscribed_at: string | null;
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "America/Argentina/Buenos_Aires",
  });

async function Newsletter() {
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
  if (!DEMO) {
    const sql = db();
    [subs, months] = await Promise.all([
      sql<Sub[]>`
        select email::text, lang, created_at::text, unsubscribed_at::text
        from newsletter_subscribers order by created_at desc`,
      sql<typeof months>`
        with m as (
          select generate_series(date_trunc('month', now()) - interval '5 months', date_trunc('month', now()), interval '1 month') as month
        )
        select to_char(m.month, 'YYYY-MM') as month,
               (select count(*) from newsletter_subscribers s where date_trunc('month', s.created_at) = m.month)::int as altas,
               (select count(*) from newsletter_subscribers s where date_trunc('month', s.unsubscribed_at) = m.month)::int as bajas
        from m order by m.month`,
    ]);
  }
  const active = subs.filter((s) => !s.unsubscribed_at);
  const en = active.filter((s) => s.lang === "en").length;

  return (
    <main className="mx-auto max-w-260 px-8 pt-12 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
            Newsletter
          </h1>
          <p className="mt-2.5 text-base text-muted">
            Quiénes se suscribieron desde el sitio. Son datos personales: no los
            compartas y usalos solo para mandar el newsletter.
            {DEMO && " Modo demo: no hay suscriptores."}
          </p>
        </div>
        {active.length > 0 && (
          <a href="/admin/newsletter/csv" className="btn btn-primary" download>
            Descargar CSV de activos
          </a>
        )}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          [active.length, "suscriptores activos"],
          [en, "en inglés"],
          [subs.length - active.length, "se dieron de baja"],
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
                <span
                  className={s.unsubscribed_at ? "text-faint line-through" : ""}
                >
                  {s.email}
                </span>
                <span className="text-xs font-semibold text-muted uppercase">
                  {s.lang}
                </span>
                <span className="ml-auto text-sm text-muted">
                  {s.unsubscribed_at
                    ? `Baja el ${fmt(s.unsubscribed_at)}`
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

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[60vh] place-items-center text-muted">
          Cargando…
        </main>
      }
    >
      <Newsletter />
    </Suspense>
  );
}
