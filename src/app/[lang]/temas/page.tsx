import type { Metadata } from "next";
import Link from "next/link";
import { Kicker } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getOgVersion, getProjects } from "@/lib/data";
import { getDict, i18n, isLang, lp } from "@/lib/i18n";
import { JsonLd, SITE, breadcrumbLd, pageMeta } from "@/lib/seo";
import { temaCopy } from "@/lib/tema-meta";
import { TEMA_MIN_INDEX, groupByTema } from "@/lib/temas";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/temas">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang).temas;
  return pageMeta({
    lang,
    title: t.indexTitle,
    description: t.indexText,
    path: "/temas",
    ogVersion: await getOgVersion(),
  });
}

/** Índice de temas: primero los que tienen página propia, después el resto. */
export default async function Page({ params }: PageProps<"/[lang]/temas">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const { t, href } = i18n(lang);
  const tt = t.temas;
  const groups = groupByTema(await getProjects());
  const main = groups.filter((g) => g.projects.length >= TEMA_MIN_INDEX);
  const rest = groups.filter((g) => g.projects.length < TEMA_MIN_INDEX);

  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbLd(lang, tt.crumbs, "/temas"),
            {
              "@type": "ItemList",
              name: tt.indexTitle,
              numberOfItems: groups.length,
              itemListElement: groups.map((g, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: temaCopy(lang, g.tema).label,
                url: `${SITE}${lp(lang, `/tema/${g.slug}`)}`,
              })),
            },
          ],
        }}
      />
      <SiteHeader lang={lang} active="temas" />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{tt.crumbs}</Kicker>
        <h1 className="max-w-[15ch] font-display text-[clamp(40px,6vw,64px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {tt.indexH1}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {tt.indexText}
        </p>

        <ul className="m-0 mt-14 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-5 p-0">
          {main.map((g) => {
            const c = temaCopy(lang, g.tema);
            return (
              <li key={g.slug}>
                <Link
                  href={href(`/tema/${g.slug}`)}
                  className="card-hover flex h-full flex-col gap-2 rounded-3xl border border-line p-6 no-underline"
                >
                  <span className="font-display text-xl leading-[1.2] font-bold text-ink">
                    {c.label}
                  </span>
                  <span className="text-[15px] leading-normal text-muted">
                    {c.h1}
                  </span>
                  <span className="mt-auto pt-2 text-sm font-semibold text-ink">
                    {tt.projectsIn(g.projects.length)} · {tt.aliveIn(g.alive)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        {rest.length > 0 && (
          <ul className="m-0 mt-10 flex list-none flex-wrap gap-2 p-0">
            {rest.map((g) => (
              <li key={g.slug}>
                <Link
                  href={href(`/tema/${g.slug}`)}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-soft px-3.5 py-2 text-sm font-medium no-underline"
                >
                  {temaCopy(lang, g.tema).label}
                  <span className="font-normal text-muted">
                    {g.projects.length}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
