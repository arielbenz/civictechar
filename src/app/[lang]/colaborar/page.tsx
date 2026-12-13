import type { Metadata } from "next";
import Link from "next/link";
import { Kicker } from "@/components/brand";
import { CopyButton } from "@/components/copy-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getOgVersion } from "@/lib/data";
import { getDict, isLang, lp } from "@/lib/i18n";
import { JsonLd, REPO_URL, SITE, breadcrumbLd, pageMeta } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/colaborar">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({
    lang,
    title: t.meta.colaborarTitle,
    description: t.meta.colaborarDescription,
    path: "/colaborar",
    ogVersion: await getOgVersion(),
  });
}

const ICONS = {
  // Pin con un "+": sumar un lugar al mapa.
  datos: (
    <>
      <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Z" />
      <path d="M12 7v5M9.5 9.5h5" />
    </>
  ),
  codigo: <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />,
  difundir: (
    <>
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4" />
    </>
  ),
};

function Card({
  icon,
  title,
  text,
  children,
}: {
  icon: keyof typeof ICONS;
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-col rounded-3xl border border-line bg-surface p-8">
      <span className="grid size-13 place-items-center rounded-2xl bg-accent-soft text-accent">
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {ICONS[icon]}
        </svg>
      </span>
      <h2 className="mt-6 font-display text-[26px] leading-[1.1] font-bold tracking-[-0.02em]">
        {title}
      </h2>
      <p className="mt-3 mb-0 text-base leading-[1.65] text-muted">{text}</p>
      <div className="mt-auto pt-6">{children}</div>
    </li>
  );
}

// inline-block y no inline-flex: en un flex el subrayado del link también pasa a la flecha.
const arrowLink = "link arrow-link inline-block";

/** Colaborar: las formas de darle una mano al sitio (datos, código y difusión). */
export default async function Page({ params }: PageProps<"/[lang]/colaborar">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const t = getDict(lang);
  const c = t.colaborar;

  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          ...breadcrumbLd(lang, t.meta.colaborarTitle, "/colaborar"),
        }}
      />
      <SiteHeader lang={lang} active="colaborar" />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{c.kicker}</Kicker>
        <h1 className="max-w-[16ch] font-display text-[clamp(40px,6vw,64px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {c.title}
        </h1>
        <p className="mt-6 max-w-[52ch] text-[19px] leading-[1.65] text-muted">
          {c.intro}
        </p>

        <ul className="m-0 mt-16 grid list-none gap-6 p-0 min-[900px]:grid-cols-3">
          <Card icon="datos" title={c.datosTitle} text={c.datosText}>
            <Link href={lp(lang, "/sumar")} className={arrowLink}>
              {c.datosCta}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </Card>
          <Card icon="codigo" title={c.codigoTitle} text={c.codigoText}>
            <a href={REPO_URL} className={arrowLink}>
              {c.codigoCta}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </a>
          </Card>
          <Card icon="difundir" title={c.difundirTitle} text={c.difundirText}>
            <CopyButton text={SITE} label={c.difundirCta} className="" />
          </Card>
        </ul>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
