import Link from "next/link";
import { Suspense } from "react";
import { LogoMark, Wordmark } from "@/components/brand";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";
import { signOut } from "../actions";
import { AdminNav } from "./admin-nav";

/**
 * Marco de las secciones del panel. Como es un layout, se mantiene al navegar entre secciones:
 * solo cambia el contenido. La barra es estática y carga al instante; quién entró y el contador
 * de avisos leen la sesión y la base, así que van en su propio Suspense.
 */
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-screen bg-soft text-ink lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <div className="bg-ink">
        <aside className="flex flex-col gap-4 px-5 py-4 text-white lg:sticky lg:top-0 lg:h-screen lg:gap-8 lg:py-7">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-2 font-display text-[19px] font-bold tracking-[-0.03em] text-white no-underline hover:text-white"
          >
            <LogoMark size={28} inverted />
            <Wordmark />
          </Link>
          <AdminNav
            badges={{
              "/admin/reportes": (
                <Suspense fallback={null}>
                  <ReportsBadge />
                </Suspense>
              ),
            }}
          />
          <div className="hidden flex-col gap-3 border-t border-white/12 px-2 pt-5 text-sm lg:mt-auto lg:flex">
            <Suspense fallback={<span className="text-on-ink-muted">…</span>}>
              <Session button="btn-on-ink" />
            </Suspense>
          </div>
        </aside>
      </div>

      <div className="min-w-0">
        {children}
        {/* En el celular, la sesión va al final de la página. */}
        <div className="flex items-center justify-between gap-3 border-t border-line px-8 py-5 text-sm text-muted lg:hidden">
          <Suspense fallback={null}>
            <Session button="btn-ghost" />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

/** Avisos de fichas sin resolver. */
async function ReportsBadge() {
  if (DEMO) return null;
  const [{ reports }] = await db()<{ reports: number }[]>`
    select count(*)::int as reports from project_reports where state = 'pendiente'`;
  if (!reports) return null;
  return (
    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs text-white">
      {reports}
    </span>
  );
}

/** Quién entró y el botón para salir. */
async function Session({ button }: { button: string }) {
  if (DEMO) return <span className="text-on-ink-muted">Modo demo</span>;
  const admin = await currentAdmin();
  if (!admin) return null;
  return (
    <>
      <span className={button === "btn-on-ink" ? "text-on-ink-muted" : ""}>
        {admin.name}
      </span>
      <Link
        href="/admin/sesiones"
        className={
          button === "btn-on-ink"
            ? "text-white/80 no-underline hover:text-white"
            : "font-semibold"
        }
      >
        Sesiones
      </Link>
      <form action={signOut}>
        <button className={`btn ${button} btn-sm`}>Salir</button>
      </form>
    </>
  );
}
