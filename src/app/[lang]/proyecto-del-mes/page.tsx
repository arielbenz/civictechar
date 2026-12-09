import type { Metadata } from "next";
import Link from "next/link";
import { Kicker } from "@/components/brand";
import { DescText } from "@/components/desc-text";
import { NewsletterForm } from "@/components/newsletter-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  getCurrentMonth,
  getOgVersion,
  getProjects,
  getProvinces,
} from "@/lib/data";
import {
  descOf,
  getDict,
  isLang,
  longMonthL,
  lp,
  temaLabel,
  tipoLabel,
} from "@/lib/i18n";
import { whereOf } from "@/lib/project";
import { JsonLd, SITE, breadcrumbLd, pageMeta } from "@/lib/seo";
import { TIPOS } from "@/lib/types";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/proyecto-del-mes">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({
    lang,
    title: t.meta.archivoTitle,
    description: t.meta.archivoDescription,
    path: "/proyecto-del-mes",
    ogVersion: await getOgVersion(),
  });
}

/** Archivo del proyecto del mes: todos los destacados hasta el mes actual, del más nuevo al más viejo. */
export default async function Page({
  params,
}: PageProps<"/[lang]/proyecto-del-mes">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const t = getDict(lang);
  const a = t.archivo;
  const [projects, provinces, month] = await Promise.all([
    getProjects(),
    getProvinces(),
    getCurrentMonth(),
  ]);
  const featured = projects
    .filter((p) => p.featured_month && p.featured_month.slice(0, 10) <= month)
    .sort((x, y) => y.featured_month!.localeCompare(x.featured_month!));
  const provName = (id: string | null) =>
    provinces.find((p) => p.id === id)?.name;

  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbLd(lang, t.meta.archivoTitle, "/proyecto-del-mes"),
            {
              "@type": "ItemList",
              name: t.meta.archivoTitle,
              itemListOrder: "https://schema.org/ItemListOrderDescending",
              numberOfItems: featured.length,
              itemListElement: featured.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: p.name,
                url: `${SITE}${lp(lang, `/proyecto/${p.slug}`)}`,
              })),
            },
          ],
        }}
      />
      <SiteHeader lang={lang} />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{a.kicker}</Kicker>
        <h1 className="max-w-[18ch] font-display text-[clamp(40px,6vw,60px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {a.title}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {a.intro}
        </p>

        {featured.length === 0 ? (
          <p className="mt-16 text-lg text-muted">{a.empty}</p>
        ) : (
          <ol className="m-0 mt-20 list-none p-0">
            {featured.map((p, i) => {
              const tp = p.tipo
                ? TIPOS[p.tipo]
                : { ink: "#374151", tint: "#f3f4f6" };
              const current =
                p.featured_month!.slice(0, 7) === month.slice(0, 7);
              return (
                <li
                  key={p.id}
                  className="reveal grid gap-x-16 gap-y-4 border-t border-line py-12 min-[900px]:grid-cols-[260px_1fr]"
                >
                  <div>
                    <p className="m-0 font-display text-[28px] leading-none font-bold tracking-[-0.03em] first-letter:uppercase">
                      {longMonthL(lang, p.featured_month!)}
                    </p>
                    {current && (
                      <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1.5 text-[13px] font-semibold text-accent">
                        <span className="size-2 rounded-full bg-accent" />
                        {a.current}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className="rounded-full px-2.5 py-1.25 text-xs font-semibold"
                        style={{ color: tp.ink, background: tp.tint }}
                      >
                        {tipoLabel(lang, p.tipo)}
                      </span>
                      <span className="text-sm text-muted">
                        {whereOf(
                          p,
                          provName(p.province_id),
                          t.common.theArgentina,
                        )}
                        {p.tema && ` · ${temaLabel(lang, p.tema)}`}
                      </span>
                    </div>
                    <h2
                      className={`mt-4 font-display leading-[1.05] font-bold tracking-[-0.03em] ${i === 0 ? "text-[44px]" : "text-[32px]"}`}
                    >
                      {p.name}
                    </h2>
                    {p.description && (
                      <p className="mt-3 max-w-[60ch] text-[17px] leading-[1.65] text-muted">
                        <DescText
                          d={descOf(lang, p)}
                          note={t.common.inSpanish}
                        />
                      </p>
                    )}
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        href={lp(lang, `/proyecto/${p.slug}`)}
                        className="btn btn-outline"
                      >
                        {a.seeProject}
                      </Link>
                      {p.url && (
                        <a href={p.url} className="btn btn-primary arrow-link">
                          {t.common.visitNamed(p.name)}{" "}
                          <span className="arrow arrow-out">↗</span>
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        <section className="mt-16 flex flex-wrap items-center justify-between gap-x-16 gap-y-8 rounded-4xl bg-soft px-[clamp(24px,4vw,56px)] py-12">
          <h2 className="max-w-[16ch] font-display text-[32px] leading-[1.05] font-bold tracking-[-0.03em]">
            {a.subscribeTitle}
          </h2>
          <NewsletterForm />
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
