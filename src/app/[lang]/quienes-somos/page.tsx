import type { Metadata } from "next";
import Link from "next/link";
import { Kicker } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getOgVersion } from "@/lib/data";
import { HTML_LANG, getDict, isLang, lp } from "@/lib/i18n";
import {
  JsonLd,
  ORG_LD,
  PERSON_LD,
  REPO_URL,
  SITE,
  breadcrumbLd,
  pageMeta,
} from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/quienes-somos">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({
    lang,
    title: t.meta.quienesTitle,
    description: t.meta.quienesDescription,
    path: "/quienes-somos",
    ogVersion: await getOgVersion(),
  });
}

const linkCls = "link arrow-link inline-block text-[15px] font-semibold";

/** Quién hace el sitio: la persona que lo mantiene, que es abierto y cómo escribirnos. */
export default async function Page({
  params,
}: PageProps<"/[lang]/quienes-somos">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const t = getDict(lang);
  const q = t.quienes;
  const href = (path: string) => lp(lang, path);
  const url = `${SITE}${href("/quienes-somos")}`;

  const sections: {
    id: string;
    title: string;
    body: React.ReactNode;
  }[] = [
    {
      id: "ariel-benz",
      title: "Ariel Benz",
      body: (
        <>
          <p className="mt-0 mb-1 text-[15px] font-semibold text-muted">
            {q.personRole}
          </p>
          {q.personText.map((p) => (
            <p key={p} className="mt-0 mb-4">
              {p}
            </p>
          ))}
          <p className="mt-2 mb-0 flex flex-wrap gap-x-6 gap-y-2">
            {[
              [q.linkedin, PERSON_LD.sameAs[0]],
              [q.github, PERSON_LD.sameAs[1]],
            ].map(([label, link]) => (
              <a key={link} href={link} className={linkCls}>
                {label}{" "}
                <span className="arrow arrow-out" aria-hidden="true">
                  ↗
                </span>
              </a>
            ))}
          </p>
        </>
      ),
    },
    {
      id: "abierto",
      title: q.openTitle,
      body: (
        <>
          <p className="mt-0 mb-4">{q.openText}</p>
          <p className="mt-2 mb-0 flex flex-wrap gap-x-6 gap-y-2">
            <Link href={href("/metodologia")} className={linkCls}>
              {q.links.metodologia}{" "}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
            <Link href={href("/datos")} className={linkCls}>
              {q.links.datos}{" "}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
            <a href={REPO_URL} className={linkCls}>
              {q.links.repo}{" "}
              <span className="arrow arrow-out" aria-hidden="true">
                ↗
              </span>
            </a>
          </p>
        </>
      ),
    },
    {
      id: "contacto",
      title: q.contactTitle,
      body: (
        <>
          <p className="mt-0 mb-4">{q.contactText}</p>
          <p className="mt-2 mb-0">
            <Link href={href("/colaborar")} className={linkCls}>
              {q.links.colaborar}{" "}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </p>
        </>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbLd(lang, t.meta.quienesTitle, "/quienes-somos"),
            {
              "@type": "AboutPage",
              "@id": url,
              url,
              name: t.meta.quienesTitle,
              inLanguage: HTML_LANG[lang],
              isPartOf: { "@id": `${SITE}/#web` },
              about: { "@id": ORG_LD["@id"] },
              mainEntity: { "@id": PERSON_LD["@id"] },
            },
            ORG_LD,
            PERSON_LD,
          ],
        }}
      />
      <SiteHeader lang={lang} />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{q.kicker}</Kicker>
        <h1 className="max-w-[16ch] font-display text-[clamp(40px,6vw,64px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {q.title}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {q.intro}
        </p>

        <div className="mt-16">
          {sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`h-${s.id}`}
              className="grid scroll-mt-24 gap-x-16 gap-y-4 border-t border-line py-12 lg:grid-cols-[300px_minmax(0,1fr)]"
            >
              <h2
                id={`h-${s.id}`}
                className="m-0 font-display text-[26px] leading-[1.15] font-bold tracking-[-0.02em]"
              >
                {s.title}
              </h2>
              <div className="max-w-[68ch] text-[17px] leading-[1.7] text-body">
                {s.body}
              </div>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
