import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kicker } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getOrganizations, getProjects, getProvinces } from "@/lib/data";
import { HTML_LANG, descOf, estadoLabel, i18n, isLang, lp } from "@/lib/i18n";
import { ORG_MIN_INDEX, withProjects } from "@/lib/organizations";
import { whereOf } from "@/lib/project";
import { JsonLd, SITE, SITE_NAME, pageMeta } from "@/lib/seo";
import { DESC_MAX, clipSentences, fitTitle } from "@/lib/seo-text";
import { ESTADOS } from "@/lib/types";

// Como en la ficha y en los temas: `params` se espera fuera de <Suspense>, así una organización que no
// existe da 404 y una nueva se arma completa en la primera visita.
export const instant = false;

async function load(slug: string) {
  const [orgs, projects] = await Promise.all([
    getOrganizations(),
    getProjects(),
  ]);
  return withProjects(orgs, projects).find((o) => o.slug === slug);
}

export async function generateStaticParams() {
  const [orgs, projects] = await Promise.all([
    getOrganizations(),
    getProjects(),
  ]);
  return withProjects(orgs, projects).map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/organizacion/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const o = await load(slug);
  if (!o) return {};
  const { t } = i18n(lang);
  const intro = t.orgs.intro(o.name, o.projects.length);
  // La descripción de la organización está en castellano: en /en va el resumen en inglés. En
  // castellano, si es corta, se completa con el resumen (una línea sola desperdicia el resultado).
  const own = lang === "es" ? o.description?.trim() : null;
  const description = !own
    ? intro
    : own.length < 100 && `${own} ${intro}`.length <= DESC_MAX
      ? `${own} ${intro}`
      : clipSentences(own, DESC_MAX);
  return {
    ...pageMeta({
      lang,
      title: fitTitle([
        t.orgs.title(o.name),
        t.orgs.titleShort(o.name),
        o.name,
      ]),
      description,
      path: `/organizacion/${slug}`,
    }),
    // Con un solo proyecto la página es flaca: se puede visitar, pero no se indexa.
    ...(o.projects.length < ORG_MIN_INDEX && {
      robots: { index: false, follow: true },
    }),
  };
}

/** Una organización: qué es y todos sus proyectos en el mapa. */
export default async function Page({
  params,
}: PageProps<"/[lang]/organizacion/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const { t, href } = i18n(lang);
  const ot = t.orgs;
  const [o, provinces] = await Promise.all([load(slug), getProvinces()]);
  if (!o) notFound();
  const provName = new Map(provinces.map((p) => [p.id, p.name]));
  const url = `${SITE}${lp(lang, `/organizacion/${slug}`)}`;
  const alive = o.projects.filter(
    (p) => p.status === "Activo" || p.status === "Prototipo",
  ).length;
  const provs = new Set(o.projects.map((p) => p.province_id).filter(Boolean));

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
                [o.name, lp(lang, `/organizacion/${slug}`)],
              ].map(([name, path], i) => ({
                "@type": "ListItem",
                position: i + 1,
                name,
                item: `${SITE}${path}`,
              })),
            },
            {
              // Una página del directorio sobre la organización, no su perfil propio: CollectionPage con
              // la organización como tema y sus proyectos como lista de fichas.
              "@type": "CollectionPage",
              "@id": url,
              url,
              name: ot.title(o.name),
              inLanguage: HTML_LANG[lang],
              isPartOf: { "@id": `${SITE}/#web` },
              about: {
                "@type":
                  o.kind === "Gobierno"
                    ? "GovernmentOrganization"
                    : "Organization",
                "@id": `${url}#org`,
                name: o.name,
                ...(o.url && { url: o.url, sameAs: [o.url] }),
                ...(o.description && { description: o.description }),
              },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: o.projects.length,
                itemListElement: o.projects.map((p, i) => ({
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
      <SiteHeader lang={lang} active="organizaciones" />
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
                href={href("/organizaciones")}
                className="inline-block py-1.5 text-muted no-underline"
              >
                {ot.crumbs}
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li aria-current="page" className="text-ink">
              {o.name}
            </li>
          </ol>
        </nav>

        <div className="mt-10">
          <Kicker>{ot.kind[o.kind] ?? o.kind}</Kicker>
          <h1 className="max-w-[22ch] font-display text-[clamp(36px,5.5vw,60px)] leading-[1.02] font-bold tracking-[-0.04em]">
            {o.name}
          </h1>
          {/* La descripción, si alguien la cargó en el panel; si no, el texto general. */}
          <p className="mt-6 max-w-[62ch] text-[19px] leading-[1.65] text-muted">
            {o.description || ot.intro(o.name, o.projects.length)}
          </p>
          <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] font-semibold">
            <span>
              {t.temas.projectsIn(o.projects.length)} · {t.temas.aliveIn(alive)}
              {provs.size > 0 && ` · ${t.temas.provincesIn(provs.size)}`}
            </span>
            {o.url && (
              <a href={o.url} className="arrow-link">
                {ot.site}{" "}
                <span className="arrow arrow-out" aria-hidden="true">
                  ↗
                </span>
              </a>
            )}
          </p>
        </div>

        <h2 className="sr-only">{ot.projects}</h2>
        <ul className="m-0 mt-12 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-5 p-0">
          {o.projects.map((p) => {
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
                      ? t.temas.national
                      : whereOf(p, prov, t.common.theArgentina)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <section className="mt-20 flex flex-wrap items-center justify-between gap-6 rounded-4xl bg-soft px-[clamp(24px,4vw,56px)] py-10">
          <p className="m-0 max-w-[40ch] font-display text-2xl font-bold tracking-[-0.02em]">
            {ot.missing}
          </p>
          <Link href={href("/sumar")} className="btn btn-primary">
            {ot.missingCta}
          </Link>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
