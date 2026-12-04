import Link from "next/link";
import { PROBLEMAS_ABIERTO } from "@/lib/flags";
import { type Lang, i18n } from "@/lib/i18n";
import { LogoMark, Wordmark } from "./brand";
import { LangSwitch } from "./lang-switch";
import { ThemeToggle } from "./theme-toggle";

type Active = "explorar" | "problemas" | "colaborar" | "sumar" | null;

export function SiteHeader({
  lang,
  active = null,
}: {
  lang: Lang;
  active?: Active;
}) {
  const { t, href } = i18n(lang);
  const nav = (
    path: string,
    label: React.ReactNode,
    key: Active,
    soon = false,
  ) => (
    <Link
      href={href(path)}
      aria-current={key && active === key ? "page" : undefined}
      className={`inline-flex items-center gap-1.5 no-underline ${key && active === key ? "font-semibold text-ink" : "text-muted"}`}
    >
      {label}
      {soon && <SoonTag label={t.header.soon} />}
    </Link>
  );
  return (
    <header className="border-b border-line-soft">
      <div className="mx-auto flex max-w-310 flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:gap-x-8 sm:px-8 sm:py-5.5">
        <Link
          href={href("/")}
          className="mr-auto flex items-center gap-2.5 font-display text-xl font-bold tracking-[-0.03em] no-underline"
        >
          <LogoMark live />
          <Wordmark />
        </Link>
        {/* En el celular los links bajan a una segunda fila; idioma, tema y "Sumá" quedan arriba. */}
        <nav
          aria-label={t.header.navLabel}
          className="order-last no-scrollbar flex w-full items-center gap-3.5 overflow-x-auto text-sm whitespace-nowrap min-[360px]:gap-4 sm:gap-5 md:order-0 md:w-auto md:gap-6 md:text-[15px]"
        >
          {nav("/#mapa", t.header.explore, "explorar")}
          {nav(
            "/problemas",
            // En el celular, la etiqueta corta: con la larga el menú no entra en una fila.
            <>
              <span className="sm:hidden">{t.header.problemsShort}</span>
              <span className="hidden sm:inline">{t.header.problems}</span>
            </>,
            "problemas",
            !PROBLEMAS_ABIERTO,
          )}
          {nav("/colaborar", t.header.collaborate, "colaborar")}
        </nav>
        <div className="flex items-center gap-3 md:gap-6">
          <LangSwitch className="rounded-full border border-line px-2.5 py-1 text-[13px] font-semibold text-muted" />
          <ThemeToggle label={t.header.theme} />
          {active !== "sumar" && (
            <Link
              href={href("/sumar")}
              className="btn btn-primary btn-sm md:min-h-12 md:px-4.5 md:text-[15px]"
            >
              <span className="sm:hidden">{t.common.sumarShort}</span>
              <span className="hidden sm:inline">{t.common.sumarCta}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

/** Etiqueta "Pronto" para las secciones que todavía no abrieron. */
export function SoonTag({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-soft px-1.5 py-0.5 text-[10px] font-semibold tracking-[0.02em] text-muted uppercase sm:px-2 sm:text-[11px]">
      {label}
    </span>
  );
}
