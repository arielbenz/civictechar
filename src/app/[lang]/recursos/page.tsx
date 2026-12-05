import type { Metadata } from "next";
import { Kicker } from "@/components/brand";
import { type ResourceGroup, ResourceList } from "@/components/resource-list";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getOgVersion, getPortals, getProvinces } from "@/lib/data";
import { getDict, i18n, isLang } from "@/lib/i18n";
import { JsonLd, SITE, breadcrumbLd, pageMeta } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/recursos">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({
    lang,
    title: t.meta.recursosTitle,
    description: t.meta.recursosDescription,
    path: "/recursos",
    ogVersion: await getOgVersion(),
  });
}

/** Recursos: charlas, datos abiertos (con los portales provinciales de la base), guías y comunidad. */
export default async function Page({ params }: PageProps<"/[lang]/recursos">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const { t } = i18n(lang);
  const r = t.recursos;
  const [portals, provinces] = await Promise.all([
    getPortals(),
    getProvinces(),
  ]);
  const provName = new Map(provinces.map((p) => [p.id, p.name]));

  const groups: ResourceGroup[] = [
    {
      key: "data",
      title: r.data,
      sub: r.dataSub,
      items: [
        ...r.dataItems,
        // Los portales de datos abiertos de cada provincia o ciudad que cargamos en la base.
        ...portals.flatMap((p) => {
          const prov = provName.get(p.province_id) ?? p.province_id;
          return p.url
            ? [{ t: p.name, d: r.portalText(prov), tag: prov, url: p.url }]
            : [];
        }),
        { ...r.apiItem, url: "/api/proyectos.json" },
      ],
    },
    { key: "guides", title: r.guides, sub: r.guidesSub, items: r.guideItems },
    {
      key: "community",
      title: r.community,
      sub: r.communitySub,
      items: r.communityItems,
    },
  ];

  const all = [...r.videoItems, ...groups.flatMap((g) => g.items)];
  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbLd(lang, t.meta.recursosTitle, "/recursos"),
            {
              "@type": "ItemList",
              name: t.meta.recursosTitle,
              numberOfItems: all.length,
              itemListElement: all.map((it, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: it.t,
                url: it.url.startsWith("/") ? `${SITE}${it.url}` : it.url,
              })),
            },
          ],
        }}
      />
      <SiteHeader lang={lang} />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{r.kicker}</Kicker>
        <h1 className="max-w-[15ch] font-display text-[clamp(40px,6vw,64px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {r.title}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {r.intro}
        </p>

        <ResourceList videos={r.videoItems} groups={groups} />

        <section className="mt-28 flex flex-wrap items-center justify-between gap-x-12 gap-y-6 rounded-4xl bg-ink px-[clamp(24px,4vw,56px)] py-12 text-on-ink">
          <div className="max-w-140">
            <h2 className="m-0 font-display text-4xl leading-[1.05] font-bold tracking-[-0.03em]">
              {r.suggestTitle}
            </h2>
            <p className="mt-3.5 mb-0 text-[17px] leading-[1.6] text-on-ink-muted">
              {r.suggestText}
            </p>
          </div>
          <a
            href={`mailto:hola@civictech.ar?subject=${encodeURIComponent(r.suggestSubject)}`}
            className="btn btn-accent"
          >
            {r.suggestCta}
          </a>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
