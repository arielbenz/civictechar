import Link from "next/link";
import { LogoMark, Wordmark } from "@/components/brand";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";
import { signOut } from "./actions";

export type AdminSection =
  "inicio" | "moderacion" | "proyectos" | "destacado" | "reportes" | "posts";

const SECTIONS: { id: AdminSection; href: string; label: string }[] = [
  { id: "inicio", href: "/admin", label: "Inicio" },
  { id: "moderacion", href: "/admin/moderacion", label: "Moderación" },
  { id: "proyectos", href: "/admin/proyectos", label: "Proyectos publicados" },
  {
    id: "destacado",
    href: "/admin/proyecto-del-mes",
    label: "Proyecto del mes",
  },
  { id: "reportes", href: "/admin/reportes", label: "Avisos de fichas" },
  { id: "posts", href: "/admin/posts", label: "Posts de la home" },
];

/**
 * Marco de las páginas del panel: barra lateral con las secciones (arriba en el celular),
 * quién entró y el botón para salir. El panel es siempre claro, así que usa los colores fijos del header.
 */
export async function AdminShell({
  current,
  children,
}: {
  current: AdminSection;
  children: React.ReactNode;
}) {
  let name = "Modo demo";
  let reports = 0;
  if (!DEMO) {
    const [admin, [row]] = await Promise.all([
      currentAdmin(),
      db()<{ reports: number }[]>`
        select count(*)::int as reports from project_reports where state = 'pendiente'`,
    ]);
    name = admin?.name ?? "";
    reports = row?.reports ?? 0;
  }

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

          <nav
            aria-label="Secciones del panel"
            className="-mx-5 no-scrollbar overflow-x-auto px-5 lg:mx-0 lg:overflow-visible lg:px-0"
          >
            <ul className="m-0 flex list-none gap-1 p-0 lg:flex-col">
              {SECTIONS.map((s) => {
                const on = s.id === current;
                return (
                  <li key={s.id} className="flex-none">
                    <Link
                      href={s.href}
                      aria-current={on ? "page" : undefined}
                      className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold whitespace-nowrap no-underline ${
                        on
                          ? "bg-white text-ink hover:text-ink"
                          : "text-white/80 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {s.label}
                      {s.id === "reportes" && reports > 0 && (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs text-white">
                          {reports}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden flex-col gap-3 border-t border-white/12 px-2 pt-5 text-sm lg:mt-auto lg:flex">
            <span className="text-on-ink-muted">{name}</span>
            {!DEMO && (
              <form action={signOut}>
                <button className="btn btn-on-ink btn-sm">Salir</button>
              </form>
            )}
          </div>
        </aside>
      </div>

      <div className="min-w-0">
        {children}
        {/* En el celular, la sesión va al final de la página. */}
        <div className="flex items-center justify-between gap-3 border-t border-line px-8 py-5 text-sm text-muted lg:hidden">
          <span>{name}</span>
          {!DEMO && (
            <form action={signOut}>
              <button className="btn btn-ghost btn-sm">Salir</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
