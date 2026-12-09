import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { currentAdmin } from "@/lib/auth";
import { getOrganizations } from "@/lib/data";
import { DEMO, db } from "@/lib/db";
import { ORG_KINDS } from "@/lib/organizations";
import { addOrg, deleteOrg, updateOrg } from "./actions";

export const metadata: Metadata = {
  title: "Organizaciones",
  robots: { index: false },
};

type Row = {
  slug: string;
  name: string;
  kind: string;
  url: string | null;
  description: string | null;
  /** Proyectos vinculados, publicados o no. */
  projects: number;
};

const inputCls = "field min-h-11! rounded-xl!";

/** Los campos de una organización, iguales para sumar y para editar. */
function Fields({ o }: { o?: Row }) {
  return (
    <>
      <label className="flex flex-col gap-2 text-[15px] font-semibold">
        Nombre
        <input
          name="name"
          required
          maxLength={120}
          defaultValue={o?.name}
          className={inputCls}
        />
      </label>
      <label className="flex flex-col gap-2 text-[15px] font-semibold">
        Tipo
        <select
          name="kind"
          required
          defaultValue={o?.kind ?? ""}
          className={inputCls}
        >
          <option value="" disabled>
            Elegí
          </option>
          {ORG_KINDS.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-2 text-[15px] font-semibold">
        Sitio
        <input
          name="url"
          defaultValue={o?.url ?? ""}
          placeholder="https://…"
          className={inputCls}
        />
      </label>
      <label className="col-span-full flex flex-col gap-2 text-[15px] font-semibold">
        Descripción{" "}
        <span className="font-normal text-muted">
          (opcional, hasta 280 caracteres: qué hace, en una o dos frases)
        </span>
        <textarea
          name="description"
          maxLength={280}
          rows={2}
          defaultValue={o?.description ?? ""}
          className="field rounded-xl!"
        />
      </label>
    </>
  );
}

async function Organizations({
  searchParams,
}: PageProps<"/admin/organizaciones">) {
  const msg = (await searchParams).msg;
  if (!DEMO && !(await currentAdmin()))
    return (
      <main className="grid min-h-[60vh] place-items-center px-6">
        <Link href="/admin/login" className="font-semibold">
          Tu sesión venció: pedí un link nuevo
        </Link>
      </main>
    );

  const rows: Row[] = DEMO
    ? (await getOrganizations()).map((o) => ({
        slug: o.slug,
        name: o.name,
        kind: o.kind,
        url: o.url,
        description: o.description ?? null,
        projects: o.projects.length,
      }))
    : await db()<Row[]>`
        select o.slug, o.name, o.kind, o.url, o.description,
               (select count(*)::int from project_organizations po where po.organization_id = o.id) as projects
        from organizations o order by o.name`;
  const empty = rows.filter((r) => r.projects === 0).length;

  return (
    <main className="mx-auto max-w-260 px-8 pt-12 pb-24">
      <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
        Organizaciones
      </h1>
      <p className="mt-2.5 text-base text-muted">
        Quiénes hacen los proyectos, con página propia en el sitio. Se suman a
        cada proyecto al moderarlo o desde Proyectos publicados. {rows.length}{" "}
        en total
        {empty > 0 &&
          `, ${empty} sin proyectos (no se ven en el sitio hasta que tengan uno)`}
        .{DEMO && " Modo demo: no se guarda nada."}
      </p>
      {msg && (
        <p
          role="status"
          className="mt-6 rounded-xl bg-accent-soft px-4 py-3 text-sm font-semibold text-accent"
        >
          {msg}
        </p>
      )}

      <section className="mt-8 rounded-3xl bg-white p-7">
        <h2 className="m-0 font-display text-xl font-bold tracking-[-0.02em]">
          Sumar una organización
        </h2>
        <form
          action={addOrg}
          className="mt-4 grid items-end gap-4 md:grid-cols-3"
        >
          <Fields />
          <button className="btn btn-primary col-span-full justify-self-start">
            Sumar
          </button>
        </form>
        <p className="mt-3 mb-0 text-sm text-muted">
          La dirección de su página sale del nombre y no cambia después. Las
          personas no llevan organización: para ellas alcanza con «Hecho por».
        </p>
      </section>

      <ul className="mt-6 flex list-none flex-col gap-2 p-0">
        {rows.map((r) => (
          <li
            key={r.slug}
            id={`org-${r.slug}`}
            className="scroll-mt-6 rounded-2xl bg-white px-5 py-4"
          >
            <details>
              <summary className="flex cursor-pointer list-none flex-wrap items-baseline gap-x-4 gap-y-1 [&::-webkit-details-marker]:hidden">
                <span className="font-semibold">{r.name}</span>
                <span className="text-sm text-muted">{r.kind}</span>
                <span className="text-sm text-muted">
                  {r.projects === 0
                    ? "Sin proyectos"
                    : r.projects === 1
                      ? "1 proyecto"
                      : `${r.projects} proyectos`}
                </span>
                {!r.url && (
                  <span className="text-sm text-muted">· sin sitio</span>
                )}
                {!r.description && (
                  <span className="text-sm text-muted">· sin descripción</span>
                )}
                <span className="ml-auto text-sm font-semibold">Editar</span>
              </summary>
              <form
                action={updateOrg}
                className="mt-4 grid items-end gap-4 md:grid-cols-3"
              >
                <input type="hidden" name="slug" value={r.slug} />
                <Fields o={r} />
                <div className="col-span-full flex flex-wrap items-center gap-3">
                  <button className="btn btn-primary btn-sm">Guardar</button>
                  {r.projects > 0 && (
                    <a
                      href={`/organizacion/${r.slug}`}
                      target="_blank"
                      className="text-sm font-semibold"
                    >
                      Ver su página ↗
                    </a>
                  )}
                </div>
              </form>
              {r.projects === 0 && (
                <form action={deleteOrg} className="mt-3">
                  <input type="hidden" name="slug" value={r.slug} />
                  <button className="btn btn-ghost btn-sm">Borrar</button>
                </form>
              )}
            </details>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default function Page(props: PageProps<"/admin/organizaciones">) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[60vh] place-items-center text-muted">
          Cargando…
        </main>
      }
    >
      <Organizations {...props} />
    </Suspense>
  );
}
