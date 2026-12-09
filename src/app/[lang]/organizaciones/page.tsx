import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kicker } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getOrganizations, getProjects } from "@/lib/data";
import { i18n, isLang, lp } from "@/lib/i18n";
import { groupByKind, withProjects } from "@/lib/organizations";
import { JsonLd, SITE, SITE_NAME, pageMeta } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/organizaciones">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { t } = i18n(lang);
  return pageMeta({
    lang,
    title: t.orgs.indexTitle,
    description: t.orgs.indexText,
    path: "/organizaciones",
  });
}

/** El directorio de organizaciones, por tipo. */
export default async function Page({
  params,
}: PageProps<"/[lang]/organizaciones">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { t, href } = i18n(lang);
  const ot = t.orgs;
  const [orgs, projects] = await Promise.all([
    getOrganizations(),
    getProjects(),
  ]);
  const all = withProjects(orgs, projects);
  const groups = groupByKind(all);
  const url = `${SITE}${lp(lang, "/organizaciones")}`;

  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                [SITE_NAME, lp(lang, "/")],
                [ot.crumbs, lp(lang, "/organizaciones")],
              ].map(([name, path], i) => ({
                "@type": "ListItem",
                position: i + 1,
                name,
                item: `${SITE}${path}`,
              })),
            },
            {
              "@type": "CollectionPage",
              "@id": url,
              url,
              name: ot.indexH1,
              description: ot.indexText,
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: all.length,
                itemListElement: all.map((o, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: o.name,
                  url: `${SITE}${lp(lang, `/organizacion/${o.slug}`)}`,
                })),
              },
            },
          ],
        }}
      />
      <SiteHeader lang={lang} active="organizaciones" />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{ot.crumbs}</Kicker>
        <h1 className="max-w-[18ch] font-display text-[clamp(40px,6vw,64px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {ot.indexH1}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {ot.indexText}
        </p>
        <p className="mt-4 text-[15px] font-semibold">{ot.count(all.length)}</p>

        {groups.map((g) => (
          <section
            key={g.kind}
            aria-labelledby={`h-${g.kind}`}
            className="mt-16"
          >
            <h2
              id={`h-${g.kind}`}
              className="font-display text-2xl font-bold tracking-[-0.02em]"
            >
              {ot.kinds[g.kind] ?? g.kind}{" "}
              <span className="text-lg font-normal text-muted">
                {g.orgs.length}
              </span>
            </h2>
            <ul className="m-0 mt-5 flex list-none flex-wrap gap-2 p-0">
              {g.orgs.map((o) => (
                <li key={o.slug}>
                  <Link
                    href={href(`/organizacion/${o.slug}`)}
                    className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-sm font-medium no-underline"
                  >
                    {o.name}
                    <span className="font-normal text-muted">
                      {o.projects.length}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
