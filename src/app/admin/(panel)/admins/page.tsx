import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";
import { addAdmin, removeAdmin } from "./actions";

export const metadata: Metadata = {
  title: "Admins",
  robots: { index: false },
};

type Row = {
  email: string;
  name: string;
  created_at: string;
  last_login: string | null;
  sessions: number;
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "America/Argentina/Buenos_Aires",
  });

async function Admins({ searchParams }: PageProps<"/admin/admins">) {
  const msg = (await searchParams).msg;
  const me = await currentAdmin();
  if (!me)
    return (
      <main className="grid min-h-[60vh] place-items-center px-6">
        <Link href="/admin/login" className="font-semibold">
          Tu sesión venció: pedí un link nuevo
        </Link>
      </main>
    );

  const rows: Row[] = DEMO
    ? [
        {
          email: me.email,
          name: me.name,
          created_at: new Date(0).toISOString(),
          last_login: null,
          sessions: 0,
        },
      ]
    : await db()<Row[]>`
        select a.email::text, a.name, a.created_at::text,
               (select max(l.created_at)::text from admin_logins l where l.email = a.email) as last_login,
               (select count(*)::int from sessions s where s.email = a.email and s.expires_at > now()) as sessions
        from admins a order by a.created_at`;

  return (
    <main className="mx-auto max-w-260 px-8 pt-12 pb-24">
      <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
        Admins
      </h1>
      <p className="mt-2.5 text-base text-muted">
        Quiénes pueden entrar al panel. Entran con un link por mail, sin
        contraseña. Al sacar a alguien se cierran sus sesiones.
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

      <ul className="mt-8 flex list-none flex-col gap-2 p-0">
        {rows.map((r) => (
          <li
            key={r.email}
            className="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-2xl bg-white px-5 py-4"
          >
            <span className="font-semibold">{r.name}</span>
            <span className="text-muted">{r.email}</span>
            {r.email === me.email && (
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                Vos
              </span>
            )}
            <span className="text-sm text-muted">
              {r.last_login
                ? `Último ingreso: ${fmt(r.last_login)}`
                : "Todavía no entró"}
              {r.sessions > 0 &&
                ` · ${r.sessions} ${r.sessions === 1 ? "sesión abierta" : "sesiones abiertas"}`}
            </span>
            {r.email !== me.email && rows.length > 1 && (
              <form action={removeAdmin} className="ml-auto">
                <input type="hidden" name="email" value={r.email} />
                <button className="btn btn-ghost btn-sm">Sacar</button>
              </form>
            )}
          </li>
        ))}
      </ul>

      <section className="mt-6 rounded-3xl bg-white p-7">
        <h2 className="m-0 font-display text-xl font-bold tracking-[-0.02em]">
          Sumar un admin
        </h2>
        <form
          action={addAdmin}
          className="mt-4 grid items-end gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
        >
          <label className="flex flex-col gap-2 text-[15px] font-semibold">
            Nombre
            <input
              name="name"
              required
              maxLength={80}
              className="field min-h-12! rounded-xl!"
            />
          </label>
          <label className="flex flex-col gap-2 text-[15px] font-semibold">
            Email
            <input
              type="email"
              name="email"
              required
              className="field min-h-12! rounded-xl!"
            />
          </label>
          <button className="btn btn-primary min-h-12">Sumar</button>
        </form>
        <p className="mt-3 mb-0 text-sm text-muted">
          Le llega un mail con cómo entrar. Va a poder hacer todo lo que hacés
          vos, incluido sumar y sacar admins.
        </p>
      </section>
    </main>
  );
}

export default function Page(props: PageProps<"/admin/admins">) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[60vh] place-items-center text-muted">
          Cargando…
        </main>
      }
    >
      <Admins {...props} />
    </Suspense>
  );
}
