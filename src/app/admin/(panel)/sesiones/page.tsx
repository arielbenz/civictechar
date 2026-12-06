import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  currentAdmin,
  currentSessionHash,
  listSessions,
  type SessionInfo,
} from "@/lib/auth";
import { DEMO, db } from "@/lib/db";
import { countryName, describeUserAgent } from "@/lib/user-agent";
import { closeOtherSessions, closeSession } from "../../actions";

export const metadata: Metadata = {
  title: "Sesiones",
  robots: { index: false },
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Argentina/Buenos_Aires",
  });

const where = (ua: string | null, country: string | null) =>
  describeUserAgent(ua) +
  (countryName(country) ? ` · ${countryName(country)}` : "");

async function Sessions({ searchParams }: PageProps<"/admin/sesiones">) {
  const msg = (await searchParams).msg;
  const admin = await currentAdmin();
  if (!admin)
    return (
      <main className="grid min-h-[60vh] place-items-center px-6">
        <Link href="/admin/login" className="font-semibold">
          Tu sesión venció: pedí un link nuevo
        </Link>
      </main>
    );

  let sessions: SessionInfo[] = [];
  let logins: {
    created_at: string;
    user_agent: string | null;
    country: string | null;
  }[] = [];
  const mine = await currentSessionHash();
  if (!DEMO) {
    [sessions, logins] = await Promise.all([
      listSessions(admin.email),
      db()<typeof logins>`
        select created_at::text, user_agent, country from admin_logins
        where email = ${admin.email} order by created_at desc limit 15`,
    ]);
  }
  const others = sessions.filter((s) => s.id_hash !== mine).length;

  return (
    <main className="mx-auto max-w-260 px-8 pt-12 pb-24">
      <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
        Sesiones
      </h1>
      <p className="mt-2.5 text-base text-muted">
        Dónde está abierta tu cuenta. Una sesión se cierra sola a los 7 días sin
        uso, y a los 30 como máximo. Si ves una que no reconocés, cerrala.
        {DEMO && " Modo demo: no hay sesiones reales."}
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="m-0 font-display text-xl font-bold tracking-[-0.02em]">
            Abiertas ({sessions.length})
          </h2>
          {others > 0 && (
            <form action={closeOtherSessions}>
              <button className="btn btn-danger-outline btn-sm">
                Cerrar las otras {others}
              </button>
            </form>
          )}
        </div>
        <ul className="mt-4 mb-0 flex list-none flex-col gap-2 p-0">
          {sessions.map((s) => (
            <li
              key={s.id_hash}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-soft px-5 py-3.5"
            >
              <span className="font-semibold">
                {where(s.user_agent, s.country)}
              </span>
              {s.id_hash === mine && (
                <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                  Este navegador
                </span>
              )}
              <span className="text-sm text-muted">
                Abierta el {fmt(s.created_at)} · último uso{" "}
                {fmt(s.last_seen_at)}
              </span>
              {s.id_hash !== mine && (
                <form action={closeSession} className="ml-auto">
                  <input type="hidden" name="id" value={s.id_hash} />
                  <button className="btn btn-ghost btn-sm">Cerrar</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-3xl bg-white p-7">
        <h2 className="m-0 font-display text-xl font-bold tracking-[-0.02em]">
          Últimos ingresos
        </h2>
        {logins.length === 0 ? (
          <p className="mt-3 mb-0 text-sm text-muted">
            Todavía no hay ingresos registrados.
          </p>
        ) : (
          <ul className="mt-3 mb-0 flex list-none flex-col gap-2 p-0 text-[15px]">
            {logins.map((l) => (
              <li key={l.created_at} className="flex flex-wrap gap-x-4">
                <span className="w-48 text-muted">{fmt(l.created_at)}</span>
                <span>{where(l.user_agent, l.country)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default function Page(props: PageProps<"/admin/sesiones">) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[60vh] place-items-center text-muted">
          Cargando…
        </main>
      }
    >
      <Sessions {...props} />
    </Suspense>
  );
}
