import Link from "next/link";
import { feedPath } from "@/lib/feed";
import { PROBLEMAS_ABIERTO } from "@/lib/flags";
import { PROVINCE_SHAPES } from "@/lib/geo";
import { type Lang, i18n } from "@/lib/i18n";
import { LogoMark } from "./brand";
import { FooterWordmark } from "./footer-wordmark";
import { LangSwitch } from "./lang-switch";
import { SoonTag } from "./site-header";

const PROVINCES = [...PROVINCE_SHAPES].sort((a, b) =>
  a.name.localeCompare(b.name, "es"),
);

export function SiteFooter({ lang }: { lang: Lang }) {
  const { t, href } = i18n(lang);
  const f = t.footer;
  return (
    <footer className="border-t border-line-soft bg-soft">
      <div className="mx-auto flex max-w-310 flex-wrap gap-x-20 gap-y-12 px-8 pt-24">
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4.5">
          <Link
            href={href("/")}
            className="inline-flex items-center gap-3 font-display text-2xl font-bold tracking-[-0.03em] text-ink no-underline"
          >
            <LogoMark size={44} />
            <span className="sr-only">{f.home}</span>
            <span aria-hidden="true">
              civictech
              <span className="mx-px inline-block size-1.75 rounded-full bg-dot align-middle" />
              ar
            </span>
          </Link>
          <p className="m-0 max-w-[38ch] text-base leading-[1.55] text-muted">
            {f.tagline}
          </p>
          <Link href={href("/sumar")} className="btn btn-primary self-start">
            {t.common.sumarCtaArrow}
          </Link>
        </div>
        <nav
          aria-label={f.explore}
          className="flex flex-[0_1_160px] flex-col gap-3 text-[15px]"
        >
          <span className="text-[13px] font-semibold text-muted">
            {f.explore}
          </span>
          <Link href={href("/#mapa")} className="no-underline">
            {f.theMap}
          </Link>
          <Link href={href("/#que-es")} className="no-underline">
            {f.whatGoesIn}
          </Link>
          <Link href={href("/metodologia")} className="no-underline">
            {t.meta.metodologiaTitle}
          </Link>
          <Link
            href={href("/problemas")}
            className="inline-flex items-center gap-1.5 no-underline"
          >
            {f.problems}
            {!PROBLEMAS_ABIERTO && <SoonTag label={t.header.soon} />}
          </Link>
          <Link href={href("/proyecto-del-mes")} className="no-underline">
            {f.archive}
          </Link>
          <Link href={href("/datos")} className="no-underline">
            {f.openApi}
          </Link>
          <a href={feedPath(lang)} className="no-underline">
            RSS
          </a>
          <Link href={href("/sumar")} className="no-underline">
            {t.common.sumarCta}
          </Link>
          <Link href={href("/colaborar")} className="no-underline">
            {t.header.collaborate}
          </Link>
          <Link href={href("/temas")} className="no-underline">
            {t.temas.crumbs}
          </Link>
          <Link href={href("/organizaciones")} className="no-underline">
            {t.orgs.crumbs}
          </Link>
          <Link href={href("/estadisticas")} className="no-underline">
            {f.stats}
          </Link>
          <Link href={href("/recursos")} className="no-underline">
            {f.resources}
          </Link>
          <Link href={href("/articulos")} className="no-underline">
            {f.articles}
          </Link>
        </nav>
        <div className="flex flex-[0_1_200px] flex-col gap-3 text-[15px]">
          <span className="text-[13px] font-semibold text-muted">
            {f.contact}
          </span>
          <a href="mailto:hola@civictech.ar" className="no-underline">
            hola@civictech.ar
          </a>
        </div>
        <div className="flex flex-[0_1_240px] flex-col gap-3 text-[15px]">
          <span className="text-[13px] font-semibold text-muted">
            {f.sources}
          </span>
          <a href="https://www.naturalearthdata.com" className="no-underline">
            {f.naturalEarth}
          </a>
          <a
            href="https://www.argentina.gob.ar/ciencia/sact/ciencia-ciudadana/mapeo-de-iniciativas"
            className="no-underline"
          >
            {f.citizenScience}
          </a>
          <a
            href="https://app.civictech.guide/place/argentina/r/recGOU66eUAwYGXhp"
            className="no-underline"
          >
            Civic Tech Field Guide
          </a>
          <span className="text-muted">{f.press}</span>
        </div>
      </div>
      <nav
        aria-label={f.provincesLabel}
        className="mx-auto max-w-310 px-8 pt-14"
      >
        <span className="text-[13px] font-semibold text-muted">
          {f.byProvince}
        </span>
        <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-[15px]">
          {PROVINCES.map((p) => (
            <li key={p.id}>
              <Link href={href(`/provincia/${p.id}`)} className="no-underline">
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mx-auto max-w-310 overflow-hidden px-8">
        <FooterWordmark />
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-310 flex-wrap justify-between gap-x-6 gap-y-2 px-8 py-5 text-sm text-muted">
          <span>
            {f.madeIn}{" "}
            <a
              href="https://www.linkedin.com/in/arielbenz/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-ink"
            >
              Ariel Benz
            </a>
            .
          </span>
          <nav
            aria-label={f.legalLabel}
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            <Link href={href("/legales#terminos")} className="no-underline">
              {f.terms}
            </Link>
            <Link href={href("/legales#privacidad")} className="no-underline">
              {f.privacy}
            </Link>
            <Link href={href("/legales#cookies")} className="no-underline">
              {f.cookies}
            </Link>
            <LangSwitch className="font-semibold" />
            <span>© 2026 civictech.ar</span>
          </nav>
        </div>
      </div>
    </footer>
  );
}
