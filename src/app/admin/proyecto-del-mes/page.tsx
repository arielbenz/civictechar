import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { capitalize, monthLabel, nextMonth } from "@/lib/admin-checks";
import { currentAdmin } from "@/lib/auth";
import { getCurrentMonth, getProjects } from "@/lib/data";
import { DEMO, db } from "@/lib/db";
import { AdminShell } from "../admin-shell";
import { clearFeatured, setFeatured } from "./actions";

export const metadata: Metadata = {
  title: "Proyecto del mes",
  robots: { index: false },
};

type Row = {
  id: string;
  slug: string;
  name: string;
  place: string | null;
  featured_month: string | null;
};

async function Featured({
  searchParams,
}: PageProps<"/admin/proyecto-del-mes">) {
  const msg = (await searchParams).msg;
  let rows: Row[];
  if (DEMO) {
    rows = (await getProjects()).map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      place: p.place,
      featured_month: p.featured_month?.slice(0, 10) ?? null,
    }));
  } else {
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
      select id, slug, name, place, featured_month::text as featured_month
      from projects where review = 'publicado' order by name`;
  }

  const month = await getCurrentMonth();
  const next = nextMonth(month);
  const featured = rows
    .filter((r) => r.featured_month)
    .sort((a, b) => b.featured_month!.localeCompare(a.featured_month!));
  const of = (m: string) => featured.find((r) => r.featured_month === m);
  const current = of(month);
  // Lo que muestra el sitio: el del mes, o el último elegido antes.
  const shown = current ?? featured.find((r) => r.featured_month! < month);
  const upcoming = featured.filter((r) => r.featured_month! > month).reverse();
  const past = featured.filter((r) => r.featured_month! < month);
  const defaultMonth = (current ? next : month).slice(0, 7);

  return (
    <AdminShell current="destacado">
      <main className="mx-auto max-w-260 px-8 pt-12 pb-24">
        <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
          Proyecto del mes
        </h1>
        <p className="mt-2.5 text-base text-muted">
          Sale en la home y en /proyecto-del-mes. Si un mes no tiene uno
          elegido, el sitio sigue mostrando el último.
          {DEMO && " Modo demo: no se guarda nada."}
        </p>
        {msg && (
          <p
            role="status"
            className="mt-6 rounded-xl bg-accent-soft px-4 py-3 text-sm font-semibold text-accent"
          >
            {msg}
          </p>
        )}

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <section className="rounded-3xl bg-white p-7">
            <p className="m-0 text-sm font-semibold text-muted">
              {capitalize(monthLabel(month))}
            </p>
            {current ? (
              <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em]">
                <a href={`/proyecto/${current.slug}`} target="_blank">
                  {current.name}
                </a>
              </h2>
            ) : (
              <>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em]">
                  Sin elegir
                </h2>
                <p className="mt-1 mb-0 text-sm text-muted">
                  {shown
                    ? `El sitio sigue mostrando ${shown.name} (${monthLabel(shown.featured_month!)}).`
                    : "El sitio no muestra ninguno."}
                </p>
              </>
            )}
          </section>
          <section className="rounded-3xl bg-white p-7">
            <p className="m-0 text-sm font-semibold text-muted">
              {capitalize(monthLabel(next))}
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em]">
              {of(next)?.name ?? "Sin elegir"}
            </h2>
            {!of(next) && (
              <p className="mt-1 mb-0 text-sm text-muted">
                Elegilo antes de que empiece el mes.
              </p>
            )}
          </section>
        </div>

        <section className="mt-6 rounded-3xl bg-white p-7">
          <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
            Elegir un proyecto
          </h2>
          <form
            action={setFeatured}
            className="mt-4 grid items-end gap-4 md:grid-cols-[180px_minmax(0,1fr)_auto]"
          >
            <label className="flex flex-col gap-2 text-[15px] font-semibold">
              Mes
              <input
                type="month"
                name="month"
                defaultValue={defaultMonth}
                min={month.slice(0, 7)}
                required
                className="field min-h-12! rounded-xl!"
              />
            </label>
            <label className="flex flex-col gap-2 text-[15px] font-semibold">
              Proyecto
              <select
                name="project"
                required
                defaultValue=""
                className="field min-h-12! rounded-xl!"
              >
                <option value="" disabled>
                  Elegí uno de los {rows.length} publicados
                </option>
                {rows.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                    {r.place ? ` · ${r.place}` : ""}
                    {r.featured_month
                      ? ` (ya fue: ${monthLabel(r.featured_month)})`
                      : ""}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn btn-primary min-h-12">Asignar</button>
          </form>
          <p className="mt-3 mb-0 text-sm text-muted">
            Si el mes ya tenía uno, se reemplaza. Un proyecto tiene un solo mes:
            si elegís uno que ya fue, pasa al mes nuevo.
          </p>
        </section>

        {[
          ["Programados", upcoming],
          ["Anteriores", past],
        ].map(([title, list]) =>
          (list as Row[]).length === 0 ? null : (
            <section key={title as string} className="mt-6">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em]">
                {title as string}
              </h2>
              <ul className="mt-3 flex list-none flex-col gap-2 p-0">
                {(list as Row[]).map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-white px-5 py-3.5"
                  >
                    <span className="w-36 text-sm font-semibold text-muted">
                      {capitalize(monthLabel(r.featured_month!))}
                    </span>
                    <a
                      href={`/proyecto/${r.slug}`}
                      target="_blank"
                      className="font-semibold"
                    >
                      {r.name}
                    </a>
                    <form action={clearFeatured} className="ml-auto">
                      <input type="hidden" name="project" value={r.id} />
                      <button className="btn btn-ghost btn-sm">Quitar</button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          ),
        )}
      </main>
    </AdminShell>
  );
}

export default function Page(props: PageProps<"/admin/proyecto-del-mes">) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-soft text-muted">
          Cargando…
        </main>
      }
    >
      <Featured {...props} />
    </Suspense>
  );
}
