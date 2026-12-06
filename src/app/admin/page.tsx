import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  hasLinkProblem,
  missingEnglish,
  monthLabel,
  needsReview,
  nextMonth,
} from "@/lib/admin-checks";
import { currentAdmin } from "@/lib/auth";
import { getCurrentMonth, getProjects, getProvinces } from "@/lib/data";
import { DEMO, db } from "@/lib/db";
import { AdminShell } from "./admin-shell";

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
        <main className="grid min-h-screen place-items-center bg-soft px-6">
          <Link href="/admin/login" className="font-semibold">
            Tu sesión venció: pedí un link nuevo
          </Link>
        </main>
      );
    }
    const sql = db();
    const [published, [counts]] = await Promise.all([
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
    ]);
    rows = published;
    pending = counts;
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

  const todo: {
    n: number | string;
    label: string;
    hint: string;
    href: string;
    alert: boolean;
  }[] = [
    {
      n: pending.projects + pending.problems,
      label: "Envíos pendientes",
      hint: `${pending.projects} proyectos · ${pending.problems} problemas`,
      href: "/admin/moderacion",
      alert: pending.projects + pending.problems > 0,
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
      href: "/admin/proyectos?filtro=revisar",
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
  ];

  return (
    <AdminShell current="inicio">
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
            {top.length === 0 ? (
              <p className="mt-3 mb-0 text-sm text-muted">
                Todavía nadie votó.
              </p>
            ) : (
              <ol className="mt-3 mb-0 flex list-none flex-col gap-2.5 p-0">
                {top.map((r) => (
                  <li
                    key={r.slug}
                    className="flex items-baseline justify-between gap-3"
                  >
                    <a href={`/proyecto/${r.slug}`} target="_blank">
                      {r.name}
                    </a>
                    <span className="flex-none text-sm text-muted">
                      {r.likes} {r.likes === 1 ? "voto" : "votos"}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </main>
    </AdminShell>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-soft text-muted">
          Cargando el panel…
        </main>
      }
    >
      <Home />
    </Suspense>
  );
}
