"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SECTIONS = [
  { href: "/admin", label: "Inicio" },
  { href: "/admin/moderacion", label: "Moderación" },
  { href: "/admin/proyectos", label: "Proyectos publicados" },
  { href: "/admin/organizaciones", label: "Organizaciones" },
  { href: "/admin/proyecto-del-mes", label: "Proyecto del mes" },
  { href: "/admin/reportes", label: "Avisos de fichas" },
  { href: "/admin/posts", label: "Posts de la home" },
  // Desde acá, separadas del resto: lo que se usa de vez en cuando.
  { href: "/admin/historial", label: "Historial", group: true },
  { href: "/admin/newsletter", label: "Newsletter" },
  { href: "/admin/admins", label: "Admins" },
] as const;

/**
 * Secciones del panel. Vive en el layout, así que no se vuelve a armar al navegar:
 * la sección activa sale de la URL. `badges` trae los contadores (se cargan aparte).
 */
export function AdminNav({
  badges,
}: {
  badges?: Partial<Record<(typeof SECTIONS)[number]["href"], React.ReactNode>>;
}) {
  const path = usePathname();
  const isOn = (href: string) =>
    href === "/admin" ? path === "/admin" : path.startsWith(href);
  return (
    <nav
      aria-label="Secciones del panel"
      className="-mx-5 no-scrollbar overflow-x-auto px-5 lg:mx-0 lg:overflow-visible lg:px-0"
    >
      <ul className="m-0 flex list-none gap-1 p-0 lg:flex-col">
        {SECTIONS.map((s) => {
          const on = isOn(s.href);
          return (
            <li
              key={s.href}
              className={`flex-none ${"group" in s ? "lg:mt-4 lg:border-t lg:border-white/12 lg:pt-4" : ""}`}
            >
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
                {badges?.[s.href]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
