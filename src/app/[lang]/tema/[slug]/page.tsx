import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kicker } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getProjects, getProvinces } from "@/lib/data";
import { descOf, estadoLabel, i18n, isLang, lp } from "@/lib/i18n";
import { whereOf } from "@/lib/project";
import { JsonLd, SITE, SITE_NAME, pageMeta } from "@/lib/seo";
import { clipWords } from "@/lib/seo-text";
import { temaCopy } from "@/lib/tema-meta";
import { ARTICULOS } from "@/lib/articulos";
import { findTema, groupByTema, temaIndexable } from "@/lib/temas";
import { ESTADOS } from "@/lib/types";

// Como en la ficha: `params` se espera fuera de <Suspense>, así un tema que no existe da 404 (en Vercel,
// desde el primer pedido) y un tema nuevo se arma completo en la primera visita.
export const instant = false;

/** Todos los temas que tienen algún proyecto (los nuevos se arman la primera vez que alguien entra). */
export async function generateStaticParams() {
  return groupByTema(await getProjects()).map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/tema/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const g = findTema(await getProjects(), slug);
  if (!g) return {};
  const c = temaCopy(lang, g.tema);
  return {
    ...pageMeta({
      lang,
      title: c.title,
      description: clipWords(c.intro, 155),
      path: `/tema/${slug}`,
    }),
    // Con pocos proyectos la página es flaca: se puede visitar, pero no se indexa.
    ...(!temaIndexable(g) && {
      robots: { index: false, follow: true },
    }),
  };
}

/** Un tema: texto propio y sus proyectos, con las provincias donde están. */
export default async function Page({
  params,
}: PageProps<"/[lang]/tema/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const { t, href } = i18n(lang);
  const tt = t.temas;
  const [projects, provinces] = await Promise.all([
    getProjects(),
    getProvinces(),
  ]);
  const g = findTema(projects, slug);
  if (!g) notFound();
  const c = temaCopy(lang, g.tema);
  const provName = new Map(provinces.map((p) => [p.id, p.name]));
  const url = `${SITE}${lp(lang, `/tema/${slug}`)}`;
  const others = groupByTema(projects)
    .filter((o) => o.slug !== slug && temaIndexable(o))
    .slice(0, 8);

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
                [tt.crumbs, lp(lang, "/temas")],
                [c.label, lp(lang, `/tema/${slug}`)],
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
              name: c.h1,
              description: c.intro,
              about: c.label,
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: g.projects.length,
                itemListElement: g.projects.map((p, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: p.name,
                  url: `${SITE}${lp(lang, `/proyecto/${p.slug}`)}`,
                })),
              },
            },
          ],
        }}
      />
      <SiteHeader lang={lang} active="temas" />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-16 pb-32">
        <nav aria-label={t.project.crumbsLabel} className="text-sm text-muted">
          <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 gap-y-1 p-0">
            <li>
              <Link
                href={href("/")}
                className="inline-block py-1.5 text-muted no-underline"
              >
                {t.project.home}
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li>
              <Link
                href={href("/temas")}
                className="inline-block py-1.5 text-muted no-underline"
              >
                {tt.crumbs}
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li aria-current="page" className="text-ink">
              {c.label}
            </li>
          </ol>
        </nav>

        <div className="mt-10">
          <Kicker>{c.label}</Kicker>
          <h1 className="max-w-[20ch] font-display text-[clamp(36px,5.5vw,60px)] leading-[1.02] font-bold tracking-[-0.04em]">
            {c.h1}
          </h1>
          <p className="mt-6 max-w-[62ch] text-[19px] leading-[1.65] text-muted">
            {c.intro}
          </p>
          <p className="mt-5 text-[15px] font-semibold">
            {tt.projectsIn(g.projects.length)} · {tt.aliveIn(g.alive)}
            {g.provinces.length > 0 &&
              ` · ${tt.provincesIn(g.provinces.length)}`}
          </p>
        </div>

        <ul className="m-0 mt-12 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-5 p-0">
          {g.projects.map((p) => {
            const prov = p.province_id
              ? provName.get(p.province_id)
              : undefined;
            const d = descOf(lang, p).text;
            return (
              <li key={p.id}>
                <Link
                  href={href(`/proyecto/${p.slug}`)}
                  className="card-hover flex h-full flex-col gap-2 rounded-3xl border border-line p-6 no-underline"
                >
                  <span className="font-display text-lg leading-[1.2] font-bold text-ink">
                    {p.name}
                  </span>
                  {d && (
                    <span className="text-[15px] leading-normal text-muted">
                      {d}
                    </span>
                  )}
                  <span className="mt-auto flex items-center gap-2 pt-2 text-sm text-muted">
                    <span
                      className="size-2 flex-none rounded-full"
                      style={{ background: ESTADOS[p.status] }}
                      aria-hidden="true"
                    />
                    {estadoLabel(lang, p.status)} ·{" "}
                    {p.is_national && !prov
                      ? tt.national
                      : whereOf(p, prov, t.common.theArgentina)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        {g.provinces.length > 0 && (
          <section aria-labelledby="h-prov" className="mt-20">
            <h2
              id="h-prov"
              className="font-display text-2xl font-bold tracking-[-0.02em]"
            >
              {tt.byProvince}
            </h2>
            <ul className="m-0 mt-5 flex list-none flex-wrap gap-2 p-0">
              {g.provinces.map((pr) => (
                <li key={pr.id}>
                  <Link
                    href={href(`/provincia/${pr.id}`)}
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-soft px-3.5 py-2 text-sm font-medium no-underline"
                  >
                    {provName.get(pr.id) ?? pr.id}
                    <span className="font-normal text-muted">{pr.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-20 flex flex-wrap items-center justify-between gap-6 rounded-4xl bg-soft px-[clamp(24px,4vw,56px)] py-10">
          <p className="m-0 font-display text-2xl font-bold tracking-[-0.02em]">
            {tt.missing}
          </p>
          <Link href={href("/sumar")} className="btn btn-primary">
            {tt.missingCta}
          </Link>
        </section>

        {others.length > 0 && (
          <section aria-labelledby="h-otros" className="mt-20">
            <h2
              id="h-otros"
              className="font-display text-2xl font-bold tracking-[-0.02em]"
            >
              {tt.otherTemas}
            </h2>
            <ul className="m-0 mt-5 flex list-none flex-wrap gap-2 p-0">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link
                    href={href(`/tema/${o.slug}`)}
                    className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-sm font-medium no-underline"
                  >
                    {temaCopy(lang, o.tema).label}
                    <span className="font-normal text-muted">
                      {o.projects.length}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Los artículos explican el tema de fondo: sin estos links, solo los encontraba quien entraba al índice. */}
        <p className="mt-16 text-[15px] text-muted">
          {t.articulos.alsoRead}:{" "}
          {ARTICULOS.map((a, i) => (
            <span key={a.slug}>
              {i > 0 && " · "}
              <Link href={href(`/articulos/${a.slug}`)} className="link">
                {t.articulos.items[a.slug].title}
              </Link>
            </span>
          ))}
        </p>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
