import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";
import { republish } from "./actions";

export const metadata: Metadata = {
  title: "Historial",
  robots: { index: false },
};

const PAGE = 100;

type Row = {
  id: string;
  entity_id: string;
  entity: "project" | "problem";
  action: string;
  note: string | null;
  actor: string | null;
  at: string;
  title: string | null;
  slug: string | null;
  review: string | null;
};

const ACTION_STYLE: Record<string, string> = {
  publicar: "bg-[#dcfce7] text-[#14532d]",
  "volver a publicar": "bg-[#dcfce7] text-[#14532d]",
  rechazar: "bg-[#fee2e2] text-[#7f1d1d]",
  "sacar del mapa": "bg-[#fee2e2] text-[#7f1d1d]",
};

const one = (v: string | string[] | undefined) =>
  typeof v === "string" ? v.trim() : "";

async function History({ searchParams }: PageProps<"/admin/historial">) {
  const sp = await searchParams;
  const entity = ["project", "problem"].includes(one(sp.que))
    ? one(sp.que)
    : "";
  const action = one(sp.accion).slice(0, 40);
  const actor = one(sp.quien).slice(0, 120);
  const q = one(sp.q).slice(0, 80);
  const page = Math.max(0, Number(one(sp.pagina)) || 0);
  const msg = one(sp.msg);

  if (!(await currentAdmin()))
    return (
      <main className="grid min-h-[60vh] place-items-center px-6">
        <Link href="/admin/login" className="font-semibold">
          Tu sesión venció: pedí un link nuevo
        </Link>
      </main>
    );

  let rows: Row[] = [];
  let actions: string[] = [];
  let actors: string[] = [];
  if (!DEMO) {
    const sql = db();
    const where = sql`
      where (${entity} = '' or l.entity = ${entity})
        and (${action} = '' or l.action = ${action})
        and (${actor} = '' or l.actor = ${actor})
        and (${q} = '' or coalesce(p.name, pb.title) ilike ${"%" + q + "%"})`;
    const [r, a, b] = await Promise.all([
      sql<Row[]>`
        select l.id::text, l.entity_id::text, l.entity, l.action, l.note, l.actor::text as actor, l.created_at::text as at,
               coalesce(p.name, pb.title) as title, p.slug, p.review::text as review
        from moderation_log l
        left join projects p on l.entity = 'project' and p.id = l.entity_id
        left join problems pb on l.entity = 'problem' and pb.id = l.entity_id
        ${where}
        order by l.created_at desc limit ${PAGE + 1} offset ${page * PAGE}`,
      sql<
        { action: string }[]
      >`select distinct action from moderation_log order by action`,
      sql<
        { actor: string }[]
      >`select distinct actor::text as actor from moderation_log where actor is not null order by actor`,
    ]);
    rows = r;
    actions = a.map((x) => x.action);
    actors = b.map((x) => x.actor);
  }
  const more = rows.length > PAGE;
  const shown = rows.slice(0, PAGE);
  const qs = (p: number) =>
    "?" +
    new URLSearchParams({
      ...(entity && { que: entity }),
      ...(action && { accion: action }),
      ...(actor && { quien: actor }),
      ...(q && { q }),
      pagina: String(p),
    }).toString();

  const sel = "field min-h-11! rounded-xl! py-2!";
  return (
    <main className="mx-auto max-w-340 px-8 pt-12 pb-24">
      <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
        Historial
      </h1>
      <p className="mt-2.5 text-base text-muted">
        Todo lo que se hizo desde el panel: publicar, rechazar, editar, sacar
        del mapa, avisos y proyecto del mes.
        {DEMO && " Modo demo: no hay historial."}
      </p>
      {msg && (
        <p
          role="status"
          className="mt-6 rounded-xl bg-accent-soft px-4 py-3 text-sm font-semibold text-accent"
        >
          {msg}
        </p>
      )}

      <Form
        action="/admin/historial"
        className="mt-8 grid gap-3 rounded-3xl bg-white p-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_170px_200px_220px_auto]"
      >
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar por proyecto o problema"
          aria-label="Buscar"
          className={sel}
        />
        <select
          name="que"
          defaultValue={entity}
          aria-label="Qué"
          className={sel}
        >
          <option value="">Proyectos y problemas</option>
          <option value="project">Proyectos</option>
          <option value="problem">Problemas</option>
        </select>
        <select
          name="accion"
          defaultValue={action}
          aria-label="Acción"
          className={sel}
        >
          <option value="">Todas las acciones</option>
          {actions.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <select
          name="quien"
          defaultValue={actor}
          aria-label="Quién"
          className={sel}
        >
          <option value="">Todos los admins</option>
          {actors.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <button className="btn btn-primary min-h-11">Filtrar</button>
      </Form>

      <div className="mt-6 overflow-x-auto rounded-3xl bg-white">
        <table className="w-full border-collapse text-left text-[15px]">
          <thead className="text-sm text-muted">
            <tr className="border-b border-line">
              <th className="px-5 py-3.5 font-semibold">Cuándo</th>
              <th className="px-5 py-3.5 font-semibold">Acción</th>
              <th className="px-5 py-3.5 font-semibold">Qué</th>
              <th className="px-5 py-3.5 font-semibold">Nota</th>
              <th className="px-5 py-3.5 font-semibold">Quién</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className="border-b border-line-soft align-top">
                <td className="px-5 py-3.5 whitespace-nowrap text-muted">
                  {new Date(r.at).toLocaleString("es-AR", {
                    dateStyle: "short",
                    timeStyle: "short",
                    timeZone: "America/Argentina/Buenos_Aires",
                  })}
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${ACTION_STYLE[r.action] ?? "bg-soft text-body"}`}
                  >
                    {r.action}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  {r.slug && r.review === "publicado" ? (
                    <a href={`/proyecto/${r.slug}`} target="_blank">
                      {r.title}
                    </a>
                  ) : (
                    (r.title ?? "(borrado)")
                  )}
                  <span className="block text-xs text-muted">
                    {r.entity === "project" ? "Proyecto" : "Problema"}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-muted">
                  {r.note}
                  {r.action === "sacar del mapa" &&
                    r.review === "rechazado" && (
                      <form action={republish} className="mt-1.5">
                        <input type="hidden" name="id" value={r.entity_id} />
                        <button className="btn btn-ghost btn-sm px-0!">
                          Volver a publicar
                        </button>
                      </form>
                    )}
                </td>
                <td className="px-5 py-3.5 text-sm text-muted">{r.actor}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && (
          <p className="px-5 py-8 text-center text-muted">
            No hay movimientos con esos filtros.
          </p>
        )}
      </div>

      <div className="mt-6 flex gap-3">
        {page > 0 && (
          <Link
            href={`/admin/historial${qs(page - 1)}`}
            className="btn btn-ghost"
          >
            ← Más nuevos
          </Link>
        )}
        {more && (
          <Link
            href={`/admin/historial${qs(page + 1)}`}
            className="btn btn-ghost ml-auto"
          >
            Más viejos →
          </Link>
        )}
      </div>
    </main>
  );
}

export default function Page(props: PageProps<"/admin/historial">) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[60vh] place-items-center text-muted">
          Cargando…
        </main>
      }
    >
      <History {...props} />
    </Suspense>
  );
}
