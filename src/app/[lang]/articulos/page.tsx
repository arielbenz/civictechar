import type { Metadata } from "next";
import Link from "next/link";
import { Kicker } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ARTICULOS, articuloDate } from "@/lib/articulos";
import { getOgVersion } from "@/lib/data";
import { i18n, isLang } from "@/lib/i18n";
import { JsonLd, breadcrumbLd, pageMeta } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/articulos">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = i18n(lang).t;
  return pageMeta({
    lang,
    title: t.meta.articulosTitle,
    description: t.meta.articulosDescription,
    path: "/articulos",
    ogVersion: await getOgVersion(),
  });
}

/** Los artículos, del más nuevo al más viejo. */
export default async function Page({ params }: PageProps<"/[lang]/articulos">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const { t, href } = i18n(lang);
  const ta = t.articulos;

  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [breadcrumbLd(lang, t.meta.articulosTitle, "/articulos")],
        }}
      />
      <SiteHeader lang={lang} />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{ta.kicker}</Kicker>
        <h1 className="max-w-[16ch] font-display text-[clamp(40px,6vw,64px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {ta.title}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {ta.intro}
        </p>

        <ul className="m-0 mt-16 grid list-none gap-5 p-0">
          {ARTICULOS.map((a) => {
            const item = ta.items[a.slug];
            return (
              <li key={a.slug}>
                <Link
                  href={href(`/articulos/${a.slug}`)}
                  className="card-hover flex flex-col gap-3 rounded-3xl border border-line p-8 no-underline"
                >
                  <time
                    dateTime={a.published}
                    className="text-[13px] font-semibold text-muted"
                  >
                    {articuloDate(lang, a.published)}
                  </time>
                  <span className="font-display text-[26px] leading-[1.15] font-bold tracking-[-0.02em] text-ink">
                    {item.title}
                  </span>
                  <span className="max-w-[70ch] text-[16px] leading-[1.6] text-muted">
                    {item.description}
                  </span>
                  <span className="link arrow-link mt-1 text-[15px] font-semibold">
                    {ta.read}{" "}
                    <span className="arrow" aria-hidden="true">
                      →
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
