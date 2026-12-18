import type { Metadata } from "next";
import Link from "next/link";
import { Kicker } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { DATA_DOI } from "@/lib/directory-export";
import { getOgVersion, getOrganizations, getProjects } from "@/lib/data";
import { estadoLabel, getDict, isLang, lp } from "@/lib/i18n";
import { withProjects } from "@/lib/organizations";
import { JsonLd, REPO_URL, breadcrumbLd, pageMeta } from "@/lib/seo";
import { ESTADOS, type Estado } from "@/lib/types";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/metodologia">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({
    lang,
    title: t.meta.metodologiaTitle,
    description: t.meta.metodologiaDescription,
    path: "/metodologia",
    ogVersion: await getOgVersion(),
  });
}

const linkCls = "link arrow-link inline-block text-[15px] font-semibold";

/** Cómo trabajamos: qué entra, de dónde salen los proyectos, cómo se revisan y se mantienen, los datos y quién lo hace. */
export default async function Page({
  params,
}: PageProps<"/[lang]/metodologia">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const t = getDict(lang);
  const m = t.metodologia;
  const href = (path: string) => lp(lang, path);
  const [projects, orgs] = await Promise.all([
    getProjects(),
    getOrganizations(),
  ]);
  const orgCount = withProjects(orgs, projects).length;

  // Links al pie de cada sección.
  const links: Record<
    string,
    { label: string; href: string; ext?: boolean }[]
  > = {
    "que-entra": [
      { label: m.links.sumar, href: href("/sumar") },
      { label: m.links.orgs, href: href("/organizaciones") },
    ],
    "de-donde": [{ label: m.links.sumar, href: href("/sumar") }],
    datos: [
      { label: m.links.datos, href: href("/datos") },
      { label: m.links.json, href: "/api/proyectos.json", ext: true },
      { label: m.links.csv, href: "/api/proyectos.csv", ext: true },
      { label: m.links.doi, href: DATA_DOI, ext: true },
      { label: m.links.legales, href: href("/legales") },
    ],
    quien: [
      { label: t.meta.quienesTitle, href: href("/quienes-somos") },
      { label: m.links.repo, href: REPO_URL, ext: true },
      { label: m.links.colaborar, href: href("/colaborar") },
    ],
  };

  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          ...breadcrumbLd(lang, t.meta.metodologiaTitle, "/metodologia"),
        }}
      />
      <SiteHeader lang={lang} />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{m.kicker}</Kicker>
        <h1 className="max-w-[16ch] font-display text-[clamp(40px,6vw,64px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {m.title}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {m.intro}
        </p>
        <p className="mt-4 text-[15px] font-semibold">
          {m.numbers(projects.length, orgCount)}
        </p>

        <nav aria-label={m.tocLabel} className="mt-12">
          <ol className="m-0 flex list-none flex-wrap gap-2 p-0">
            {m.sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-sm font-medium no-underline"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-16">
          {m.sections.map((s) => (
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
                {s.body.map((p) => (
                  <p key={p} className="mt-0 mb-4">
                    {p}
                  </p>
                ))}
                {s.list && (
                  <ol className="mt-0 mb-4 flex list-decimal flex-col gap-2 pl-6 marker:font-semibold marker:text-accent">
                    {s.list.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ol>
                )}
                {s.after && <p className="mt-0 mb-4">{s.after}</p>}
                {s.id === "estados" && (
                  <dl className="m-0 mt-2 grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
                    {(Object.keys(ESTADOS) as Estado[]).map((e) => (
                      <div key={e} className="contents">
                        <dt className="flex items-center gap-2 font-semibold text-ink">
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-full"
                            style={{ background: ESTADOS[e] }}
                          />
                          {estadoLabel(lang, e)}
                        </dt>
                        <dd className="m-0 text-muted">{m.estados[e]}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {links[s.id] && (
                  <p className="mt-2 mb-0 flex flex-wrap gap-x-6 gap-y-2">
                    {links[s.id].map((l) =>
                      l.ext ? (
                        <a key={l.label} href={l.href} className={linkCls}>
                          {l.label}{" "}
                          <span className="arrow arrow-out" aria-hidden="true">
                            ↗
                          </span>
                        </a>
                      ) : (
                        <Link key={l.label} href={l.href} className={linkCls}>
                          {l.label}{" "}
                          <span className="arrow" aria-hidden="true">
                            →
                          </span>
                        </Link>
                      ),
                    )}
                  </p>
                )}
              </div>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
