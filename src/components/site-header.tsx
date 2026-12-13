import Link from "next/link";
import { PROBLEMAS_ABIERTO } from "@/lib/flags";
import { type Lang, i18n } from "@/lib/i18n";
import { LogoMark, Wordmark } from "./brand";
import { LangSwitch } from "./lang-switch";
import { MobileMenu } from "./mobile-menu";
import { ThemeToggle } from "./theme-toggle";

type Active =
  | "explorar"
  | "organizaciones"
  | "temas"
  | "problemas"
  | "colaborar"
  | "datos"
  | "sumar"
  | null;

export function SiteHeader({
  lang,
  active = null,
}: {
  lang: Lang;
  active?: Active;
}) {
  const { t, href } = i18n(lang);
  const nav = (path: string, label: React.ReactNode, key: Active) => (
    <Link
      href={href(path)}
      aria-current={key && active === key ? "page" : undefined}
      className={`inline-flex items-center gap-1.5 no-underline ${key && active === key ? "font-semibold text-ink" : "text-muted"}`}
    >
      {label}
    </Link>
  );
  const sumar = active !== "sumar" && (
    <Link
      href={href("/sumar")}
      className="btn btn-inverse btn-sm md:min-h-12 md:px-4.5 md:text-[15px]"
    >
      <span className="sm:hidden">{t.common.sumarShort}</span>
      <span className="hidden sm:inline">{t.common.sumarCta}</span>
    </Link>
  );
  // En el menú del celular: links con alto de sobra para tocar.
  const menuItem = (path: string, label: React.ReactNode, key: Active) => (
    <Link
      href={href(path)}
      aria-current={key && active === key ? "page" : undefined}
      className={`flex min-h-12 items-center gap-2 rounded-xl px-3 text-base no-underline hover:bg-soft ${key && active === key ? "font-semibold text-ink" : "text-body"}`}
    >
      {label}
    </Link>
  );
  return (
    <header className="border-b border-line-soft">
      <div className="mx-auto flex max-w-310 items-center gap-x-3 px-5 py-3.5 sm:gap-x-8 sm:px-8 md:py-5.5">
        <Link
          href={href("/")}
          className="mr-auto flex items-center gap-2.5 font-display text-xl font-bold tracking-[-0.03em] no-underline"
        >
          <LogoMark live />
          <Wordmark />
        </Link>
        <nav
          aria-label={t.header.navLabel}
          className="hidden items-center gap-6 text-[15px] whitespace-nowrap md:flex"
        >
          {/* "Problemas" entra al menú recién cuando la sección abre: antes ocupaba un lugar con "Pronto". */}
          {nav("/#mapa", t.header.explore, "explorar")}
          {nav("/temas", t.temas.crumbs, "temas")}
          {nav("/organizaciones", t.orgs.crumbs, "organizaciones")}
          {PROBLEMAS_ABIERTO &&
            nav("/problemas", t.header.problems, "problemas")}
          {nav("/colaborar", t.header.collaborate, "colaborar")}
          {/* Los datos (CSV, API, cómo citar) a un clic: antes estaban recién al final de la home. */}
          {nav("/datos", t.header.data, "datos")}
        </nav>
        <div className="hidden items-center gap-6 md:flex">
          <LangSwitch className="rounded-full border border-line px-2.5 py-1 text-[13px] font-semibold text-muted" />
          <ThemeToggle label={t.header.theme} />
          {sumar}
        </div>
        {/* En el celular: una sola fila (logo, "Sumar" y el menú); antes eran tres y ocupaban 147 px. */}
        <div className="flex items-center gap-2.5 md:hidden">
          {sumar}
          <MobileMenu label={t.header.menu}>
            <nav aria-label={t.header.navLabel} className="flex flex-col">
              {menuItem("/#mapa", t.header.explore, "explorar")}
              {menuItem("/temas", t.temas.crumbs, "temas")}
              {menuItem("/organizaciones", t.orgs.crumbs, "organizaciones")}
              {PROBLEMAS_ABIERTO &&
                menuItem("/problemas", t.header.problems, "problemas")}
              {menuItem("/colaborar", t.header.collaborate, "colaborar")}
              {menuItem("/datos", t.header.data, "datos")}
            </nav>
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-line-soft px-3 pt-3 pb-1">
              <LangSwitch className="flex min-h-11 items-center rounded-full border border-line px-3.5 text-[13px] font-semibold text-muted" />
              <ThemeToggle label={t.header.theme} />
            </div>
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
