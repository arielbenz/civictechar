import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoMark, Wordmark } from "@/components/brand";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";
import { getDict } from "@/lib/i18n";
import { ESTADOS, type Estado, type ReportKind, shortMonth } from "@/lib/types";
import { resolveReport } from "./actions";

export const metadata: Metadata = {
  title: "Avisos de fichas",
  robots: { index: false },
};

type Row = {
  id: string;
  kind: ReportKind;
  message: string;
  email: string | null;
  is_member: boolean;
  created_at: string;
  slug: string;
  name: string;
  url: string | null;
  status: Estado;
  reviewed_on: string | null;
};

const DEMO_ROWS: Row[] = [
  {
    id: "d1",
    kind: "link",
    message: "Se mudaron a un dominio nuevo: ahora están en mapa.ejemplo.org.",
    email: "vecina@mail.com",
    is_member: true,
    created_at: new Date(Date.now() - 3 * 36e5).toISOString(),
    slug: "ejemplo",
    name: "Mapa de ejemplo",
    url: "https://ejemplo.org",
    status: "Sin novedades",
    reviewed_on: "2026-06-01",
  },
];

const KINDS = getDict("es").project.fix.kinds;

async function Reports({ searchParams }: PageProps<"/admin/reportes">) {
  const msg = (await searchParams).msg;
  let rows: Row[];
  if (DEMO) rows = DEMO_ROWS;
  else {
    if (!(await currentAdmin())) {
      return (
        <main className="grid min-h-screen place-items-center bg-soft px-6">
          <Link href="/admin/login" className="font-semibold">
            Tu sesión venció: pedí un link nuevo
          </Link>
        </main>
      );
    }
    rows = await db()<Row[]>`
      select r.id, r.kind, r.message, r.email::text as email, r.is_member, r.created_at,
             p.slug, p.name, p.url, p.status, p.reviewed_on::text as reviewed_on
      from project_reports r join projects p on p.id = r.project_id
      where r.state = 'pendiente' order by r.created_at`;
  }

  return (
    <div className="min-h-screen bg-soft text-ink">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-340 flex-wrap items-center gap-6 px-8 py-4">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 font-display text-[19px] font-bold tracking-[-0.03em] text-white no-underline hover:text-white"
          >
            <LogoMark size={28} inverted />
            <Wordmark />
          </Link>
          <span className="rounded-full bg-white/12 px-3 py-1.25 text-sm font-semibold">
            Avisos de fichas
          </span>
          <Link href="/admin" className="btn btn-on-ink btn-sm ml-auto">
            ← Volver a moderación
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-340 px-8 pt-12 pb-24">
        <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
          {rows.length === 0
            ? "Ningún aviso pendiente"
            : rows.length === 1
              ? "1 aviso pendiente"
              : `${rows.length} avisos pendientes`}
        </h1>
        <p className="mt-2.5 text-base text-muted">
          Lo que la gente avisa desde las fichas. Chequealo antes de cambiar
          algo: al resolverlo podés actualizar el estado y el link, y marcar la
          ficha como verificada hoy.
          {DEMO && " Modo demo: es un ejemplo y no se guarda nada."}
        </p>
        {msg && (
          <p
            role="status"
            className="mt-6 rounded-xl bg-accent-soft px-4 py-3 text-sm font-semibold text-accent"
          >
            {msg}
          </p>
        )}

        <ul className="mt-8 flex flex-col gap-4">
          {rows.map((r) => (
            <li
              key={r.id}
              className="grid gap-6 rounded-3xl bg-white p-7 lg:grid-cols-[minmax(0,1fr)_360px]"
            >
              <div className="min-w-0">
                <p className="m-0 text-sm text-muted">
                  {new Date(r.created_at).toLocaleString("es-AR", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                  {r.is_member && (
                    <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
                      Dice ser del proyecto
                    </span>
                  )}
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em]">
                  <a href={`/proyecto/${r.slug}`} target="_blank">
                    {r.name}
                  </a>
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Hoy: {r.status} ·{" "}
                  {r.reviewed_on
                    ? `verificado en ${shortMonth(r.reviewed_on)}`
                    : "nunca verificado"}
                  {r.url && (
                    <>
                      {" · "}
                      <a href={r.url} target="_blank" rel="noreferrer">
                        {r.url}
                      </a>
                    </>
                  )}
                </p>
                <p className="mt-4 text-sm font-semibold">{KINDS[r.kind]}</p>
                <p className="mt-1 text-[15px] leading-[1.6] whitespace-pre-line text-body">
                  {r.message}
                </p>
                {r.email && (
                  <a
                    href={`mailto:${r.email}?subject=${encodeURIComponent(`Sobre ${r.name} en civictech.ar`)}`}
                    className="mt-3 inline-block text-sm font-semibold"
                  >
                    Responder a {r.email} →
                  </a>
                )}
              </div>

              <form
                action={resolveReport}
                className="flex flex-col gap-3.5 rounded-2xl bg-soft p-5"
              >
                <input type="hidden" name="id" value={r.id} />
                <label className="label">
                  Estado
                  <select
                    name="status"
                    defaultValue={r.status}
                    className="field"
                  >
                    {(Object.keys(ESTADOS) as Estado[]).map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="label">
                  Link nuevo (opcional)
                  <input
                    name="url"
                    type="url"
                    placeholder="https://…"
                    className="field"
                  />
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-body">
                  <input
                    type="checkbox"
                    name="verified"
                    defaultChecked
                    className="size-4"
                  />
                  Lo chequeé: marcar verificado hoy
                </label>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    name="outcome"
                    value="resuelto"
                    className="btn btn-success btn-sm"
                  >
                    Resolver
                  </button>
                  <button
                    name="outcome"
                    value="descartado"
                    className="btn btn-ghost btn-sm"
                  >
                    Descartar
                  </button>
                </div>
              </form>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

export default function Page(props: PageProps<"/admin/reportes">) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-soft text-muted">
          Cargando…
        </main>
      }
    >
      <Reports {...props} />
    </Suspense>
  );
}
