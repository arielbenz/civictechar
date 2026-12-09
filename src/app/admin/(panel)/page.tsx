import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  capitalize,
  hasLinkProblem,
  missingEnglish,
  monthLabel,
  needsReview,
  nextMonth,
  robotDays,
  robotLate,
  waitLabel,
} from "@/lib/admin-checks";
import { currentAdmin } from "@/lib/auth";
import { getCurrentMonth, getProjects, getProvinces } from "@/lib/data";
import { DEMO, db } from "@/lib/db";
import { ago } from "@/lib/moderation";

export const metadata: Metadata = {
  title: "Inicio",
  robots: { index: false },
};

type Row = {
  slug: string;
  name: string;
  province_id: string | null;
  reviewed_on: string | null;
  link_failures: number;
  link_moved_to: string | null;
  description_en: string | null;
  published_at: string | null;
  featured_month: string | null;
  likes: number;
};

/** Un mes de actividad: lo que entró y lo que se hizo. */
type Month = {
  month: string;
  sumados: number;
  publicados: number;
  rechazados: number;
  votos: number;
  avisos: number;
  altas: number;
};

/** Columnas de la tabla de actividad. */
const ACTIVITY: [Exclude<keyof Month, "month">, string][] = [
  ["sumados", "Proyectos sumados"],
  ["publicados", "Publicados"],
  ["rechazados", "Rechazados"],
  ["votos", "Votos"],
  ["avisos", "Avisos de fichas"],
  ["altas", "Altas al newsletter"],
];

type ErrorRow = {
  key: string;
  message: string;
  route: string;
  count: number;
  first_seen: string;
  last_seen: string;
};

type Health = {
  /** Último chequeo del robot de links. */
  robot: string | null;
  /** El envío pendiente más viejo. */
  oldest: string | null;
  /** Mediana entre que llega un envío del público y se decide, en horas (últimos 6 meses). */
  median_hours: number | null;
  decided: number;
  subscribers: number;
};

async function Home() {
  // Fechas de hoy por pedido, no en el prerender.
  await connection();
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
  });
  const [provinces, month] = await Promise.all([
    getProvinces(),
    getCurrentMonth(),
  ]);

  let rows: Row[];
  let pending = { projects: 0, problems: 0, reports: 0 };
  let months: Month[] = [];
  let errors: ErrorRow[] = [];
  let health: Health = {
    robot: null,
    oldest: null,
    median_hours: null,
    decided: 0,
    subscribers: 0,
  };
  let recent: { slug: string; name: string; n: number }[] = [];
  if (DEMO) {
    rows = (await getProjects()).map((p) => ({
      slug: p.slug,
      name: p.name,
      province_id: p.province_id,
      reviewed_on: p.reviewed_on,
      link_failures: 0,
      link_moved_to: null,
      description_en: p.description_en,
      published_at: p.published_at ?? null,
      featured_month: p.featured_month?.slice(0, 10) ?? null,
      likes: p.likes,
    }));
  } else {
    const admin = await currentAdmin();
    if (!admin) {
      return (
        <main className="grid min-h-[60vh] place-items-center px-6">
          <Link href="/admin/login" className="font-semibold">
            Tu sesión venció: pedí un link nuevo
          </Link>
        </main>
      );
    }
    const sql = db();
    const [published, [counts], monthRows, errorRows, [h], recentRows] =
      await Promise.all([
        sql<Row[]>`
        select p.slug, p.name, p.province_id, p.reviewed_on::text as reviewed_on, p.link_failures,
               p.link_moved_to, p.description_en, p.published_at::text as published_at,
               p.featured_month::text as featured_month,
               (select count(*) from project_likes l where l.project_id = p.id)::int as likes
        from projects p where p.review = 'publicado'`,
        sql<{ projects: number; problems: number; reports: number }[]>`
        select (select count(*) from projects where review = 'pendiente')::int as projects,
               (select count(*) from problems where review = 'pendiente')::int as problems,
               (select count(*) from project_reports where state = 'pendiente')::int as reports`,
        sql<Month[]>`
        with m as (
          select generate_series(date_trunc('month', now()) - interval '5 months', date_trunc('month', now()), interval '1 month') as month
        )
        select to_char(m.month, 'YYYY-MM') as month,
               (select count(*) from project_submissions s where date_trunc('month', s.created_at) = m.month)::int as sumados,
               (select count(*) from moderation_log l where l.action = 'publicar' and date_trunc('month', l.created_at) = m.month)::int as publicados,
               (select count(*) from moderation_log l where l.action = 'rechazar' and date_trunc('month', l.created_at) = m.month)::int as rechazados,
               (select count(*) from project_likes v where date_trunc('month', v.created_at) = m.month)::int as votos,
               (select count(*) from project_reports r where date_trunc('month', r.created_at) = m.month)::int as avisos,
               -- Igual que en /admin/newsletter: las altas de quienes después se dieron de baja están en newsletter_unsubscribes.
               ((select count(*) from newsletter_subscribers s where date_trunc('month', s.created_at) = m.month)
                + (select count(*) from newsletter_unsubscribes u where date_trunc('month', u.subscribed_on) = m.month))::int as altas
        from m order by m.month`,
        sql<ErrorRow[]>`
        select key, message, route, count, first_seen::text, last_seen::text
        from error_alerts where last_seen > now() - interval '7 days'
        order by last_seen desc limit 20`,
        sql<Health[]>`
        with decided as (
          -- La primera decisión sobre cada proyecto que mandó el público (los que tienen inscripción).
          select p.created_at, min(l.created_at) as at
          from projects p
          join moderation_log l on l.entity = 'project' and l.entity_id = p.id
                               and l.action in ('publicar', 'rechazar')
          where p.created_at > now() - interval '6 months'
            and exists (select 1 from project_submissions s where s.project_id = p.id)
          group by p.id, p.created_at
        )
        select
          (select max(link_checked_at)::text from projects where review = 'publicado' and url is not null) as robot,
          (select min(created_at)::text from (
             select created_at from projects where review = 'pendiente'
             union all select created_at from problems where review = 'pendiente') x) as oldest,
          (select percentile_cont(0.5) within group (order by extract(epoch from at - created_at)) / 3600
             from decided)::float as median_hours,
          (select count(*) from decided)::int as decided,
          (select count(*) from newsletter_subscribers
            where confirmed_at is not null and unsubscribed_at is null)::int as subscribers`,
        sql<{ slug: string; name: string; n: number }[]>`
        select p.slug, p.name, count(*)::int as n
        from project_likes l join projects p on p.id = l.project_id
        where p.review = 'publicado' and l.created_at > now() - interval '30 days'
        group by p.id order by n desc, p.name limit 5`,
      ]);
    rows = published;
    pending = counts;
    months = monthRows;
    errors = errorRows;
    health = h;
    recent = recentRows;
  }

  const stale = rows.filter((r) => needsReview(r, today)).length;
  const links = rows.filter(hasLinkProblem).length;
  const noEn = rows.filter(missingEnglish).length;
  const withProjects = new Set(rows.map((r) => r.province_id).filter(Boolean));
  const empty = provinces.filter((p) => !withProjects.has(p.id));
  const next = nextMonth(month);
  const featuredNow = rows.find((r) => r.featured_month === month);
  const featuredNext = rows.find((r) => r.featured_month === next);
  const latest = [...rows]
    .filter((r) => r.published_at)
    .sort((a, b) => b.published_at!.localeCompare(a.published_at!))
    .slice(0, 5);
  const top = [...rows]
    .filter((r) => r.likes > 0)
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 5);

  const robotAge = robotDays(health.robot);
  const pendingTotal = pending.projects + pending.problems;

  const todo: {
    n: number | string;
    label: string;
    hint: string;
    href: string;
    alert: boolean;
  }[] = [
    {
      n: pendingTotal,
      label: "Envíos pendientes",
      hint:
        `${pending.projects} ${pending.projects === 1 ? "proyecto" : "proyectos"} · ${pending.problems} ${pending.problems === 1 ? "problema" : "problemas"}` +
        (pendingTotal > 0 && health.oldest
          ? `. El más viejo llegó ${ago(health.oldest)}.`
          : "") +
        (health.median_hours !== null
          ? ` Se decide en ${waitLabel(health.median_hours)} (mediana de ${health.decided} ${health.decided === 1 ? "envío" : "envíos"} en 6 meses).`
          : ""),
      href: "/admin/moderacion",
      alert: pendingTotal > 0,
    },
    {
      n: pending.reports,
      label: "Avisos de fichas",
      hint: "Lo que la gente avisa desde las fichas",
      href: "/admin/reportes",
      alert: pending.reports > 0,
    },
    {
      n: stale,
      label: "Fichas para revisar",
      hint: "Sin verificar hace más de 6 meses o con problemas de link",
      href: "/admin/proyectos?filtro=revisar",
      alert: stale > 0,
    },
    {
      n: links,
      label: "Links con problemas",
      hint: "Fallas o redirecciones que detectó el robot",
      href: "/admin/proyectos?filtro=links",
      alert: links > 0,
    },
    {
      n: noEn,
      label: "Sin descripción en inglés",
      hint: "En /en se ven en castellano con “(ES)”",
      href: "/admin/proyectos?filtro=sin-ingles",
      alert: noEn > 0,
    },
    {
      n: featuredNow ? "✓" : "—",
      label: "Proyecto del mes",
      hint: featuredNow
        ? `${featuredNow.name}. ${featuredNext ? `Para ${monthLabel(next)}: ${featuredNext.name}.` : `Falta elegir el de ${monthLabel(next)}.`}`
        : `Falta elegir el de ${monthLabel(month)}.`,
      href: "/admin/proyecto-del-mes",
      alert: !featuredNow || !featuredNext,
    },
    {
      n: DEMO ? "—" : robotLate(robotAge) ? "!" : "✓",
      label: "Robot de links",
      hint: DEMO
        ? "En modo demo no corre."
        : robotAge === null
          ? "Nunca corrió: revisá los Cron Jobs en Vercel."
          : robotLate(robotAge)
            ? `No corre hace ${robotAge} días: revisá los Cron Jobs en Vercel. Con él se frenan la limpieza de datos y los avisos de links.`
            : `Revisó los links ${robotAge === 0 ? "hoy" : robotAge === 1 ? "ayer" : `hace ${robotAge} días`}. Corre los lunes.`,
      href: "/admin/proyectos?filtro=links",
      alert: !DEMO && robotLate(robotAge),
    },
    {
      n: errors.length,
      label: "Errores del servidor",
      hint: "Distintos, en los últimos 7 días. También llegan por mail.",
      href: "#errores",
      alert: errors.length > 0,
    },
  ];

  return (
    <>
      <main className="mx-auto max-w-340 px-8 pt-12 pb-24">
        <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
          Inicio
        </h1>
        <p className="mt-2.5 text-base text-muted">
          Lo que necesita atención y cómo viene el mapa.
          {DEMO && " Modo demo: son los datos de ejemplo."}
        </p>

        <h2 className="mt-10 font-display text-xl font-bold tracking-[-0.02em]">
          Para hacer
        </h2>
        <ul className="mt-4 grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
          {todo.map((t) => (
            <li key={t.label}>
              <Link
                href={t.href}
                className={`card-hover flex h-full flex-col gap-1.5 rounded-3xl border-[1.5px] bg-white p-6 text-ink no-underline hover:text-ink ${
                  t.alert ? "border-accent" : "border-transparent"
                }`}
              >
                <span
                  className={`font-display text-[40px] leading-none font-bold tracking-[-0.03em] ${
                    t.alert ? "text-accent" : "text-faint"
                  }`}
                >
                  {t.n}
                </span>
                <span className="mt-1 text-base font-semibold">{t.label}</span>
                <span className="text-sm text-muted">{t.hint}</span>
              </Link>
            </li>
          ))}
        </ul>

        {errors.length > 0 && (
          <section id="errores" className="mt-12 scroll-mt-6">
            <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
              Errores del servidor
            </h2>
            <p className="mt-2 text-sm text-muted">
              Los de la última semana. El detalle está en los logs de Vercel:
              buscá por el mensaje o la ruta.
            </p>
            <ul className="mt-4 mb-0 flex list-none flex-col rounded-3xl bg-white px-6 py-2 text-[15px]">
              {errors.map((e) => (
                <li
                  key={e.key}
                  className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-line-soft py-3 last:border-0"
                >
                  <code className="min-w-0 flex-[1_1_320px] font-mono text-sm wrap-break-word">
                    {e.message}
                  </code>
                  <span className="text-sm text-muted">{e.route}</span>
                  <span className="ml-auto text-sm text-muted">
                    {e.count} {e.count === 1 ? "vez" : "veces"} desde el{" "}
                    {new Date(e.first_seen).toLocaleDateString("es-AR", {
                      day: "numeric",
                      month: "short",
                      timeZone: "America/Argentina/Buenos_Aires",
                    })}{" "}
                    · la última {ago(e.last_seen)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {months.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
              Actividad
            </h2>
            <div className="mt-4 overflow-x-auto rounded-3xl bg-white p-6">
              <table className="w-full min-w-140 border-collapse text-[15px]">
                <caption className="sr-only">
                  Actividad de los últimos 6 meses
                </caption>
                <thead>
                  <tr className="text-left text-sm text-muted">
                    <th scope="col" className="pb-2 font-semibold">
                      Mes
                    </th>
                    {ACTIVITY.map(([, label]) => (
                      <th
                        key={label}
                        scope="col"
                        className="pb-2 text-right font-semibold"
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {months.map((m) => (
                    <tr key={m.month} className="border-t border-line-soft">
                      <th scope="row" className="py-2 text-left font-normal">
                        {capitalize(monthLabel(m.month))}
                      </th>
                      {ACTIVITY.map(([k]) => (
                        <td
                          key={k}
                          className={`py-2 text-right tabular-nums ${m[k] ? "font-semibold" : "text-faint"}`}
                        >
                          {m[k]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <h2 className="mt-12 font-display text-xl font-bold tracking-[-0.02em]">
          El mapa
        </h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <section className="rounded-3xl bg-white p-6">
            <p className="m-0 font-display text-[40px] leading-none font-bold tracking-[-0.03em]">
              {rows.length}
            </p>
            <p className="mt-2 mb-0 font-semibold">proyectos publicados</p>
            <p className="mt-4 mb-0 font-display text-[40px] leading-none font-bold tracking-[-0.03em]">
              {withProjects.size}
              <span className="text-xl text-muted"> / {provinces.length}</span>
            </p>
            <p className="mt-2 mb-0 font-semibold">provincias con proyectos</p>
            {empty.length > 0 && (
              <p className="mt-3 mb-0 text-sm text-muted">
                Faltan:{" "}
                {empty.map((p, i) => (
                  <span key={p.id}>
                    {i > 0 && ", "}
                    <a href={`/provincia/${p.id}`} target="_blank">
                      {p.name}
                    </a>
                  </span>
                ))}
              </p>
            )}
            {!DEMO && (
              <>
                <p className="mt-4 mb-0 font-display text-[40px] leading-none font-bold tracking-[-0.03em]">
                  {health.subscribers}
                </p>
                <p className="mt-2 mb-0 font-semibold">
                  <Link href="/admin/newsletter">
                    suscriptores al newsletter
                  </Link>
                </p>
              </>
            )}
          </section>

          <section className="rounded-3xl bg-white p-6">
            <h3 className="m-0 text-base font-semibold">Últimas publicadas</h3>
            {latest.length === 0 && (
              <p className="mt-3 mb-0 text-sm text-muted">
                Sin fechas de publicación.
              </p>
            )}
            <ol className="mt-3 mb-0 flex list-none flex-col gap-2.5 p-0">
              {latest.map((r) => (
                <li
                  key={r.slug}
                  className="flex items-baseline justify-between gap-3"
                >
                  <a href={`/proyecto/${r.slug}`} target="_blank">
                    {r.name}
                  </a>
                  <span className="flex-none text-sm text-muted">
                    {new Date(r.published_at!).toLocaleDateString("es-AR", {
                      day: "numeric",
                      month: "short",
                      timeZone: "America/Argentina/Buenos_Aires",
                    })}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-3xl bg-white p-6">
            <h3 className="m-0 text-base font-semibold">Más votadas</h3>
            {!DEMO && (
              <>
                <h4 className="mt-3 mb-0 text-sm font-semibold text-muted">
                  Últimos 30 días
                </h4>
                <VoteList items={recent} empty="Nadie votó este mes." />
              </>
            )}
            <h4 className="mt-4 mb-0 text-sm font-semibold text-muted">
              Desde siempre
            </h4>
            <VoteList
              items={top.map((r) => ({
                slug: r.slug,
                name: r.name,
                n: r.likes,
              }))}
              empty="Todavía nadie votó."
            />
          </section>
        </div>
      </main>
    </>
  );
}

function VoteList({
  items,
  empty,
}: {
  items: { slug: string; name: string; n: number }[];
  empty: string;
}) {
  if (items.length === 0)
    return <p className="mt-2 mb-0 text-sm text-muted">{empty}</p>;
  return (
    <ol className="mt-2 mb-0 flex list-none flex-col gap-2.5 p-0">
      {items.map((r) => (
        <li key={r.slug} className="flex items-baseline justify-between gap-3">
          <a href={`/proyecto/${r.slug}`} target="_blank">
            {r.name}
          </a>
          <span className="flex-none text-sm text-muted">
            {r.n} {r.n === 1 ? "voto" : "votos"}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[60vh] place-items-center text-muted">
          Cargando el panel…
        </main>
      }
    >
      <Home />
    </Suspense>
  );
}
