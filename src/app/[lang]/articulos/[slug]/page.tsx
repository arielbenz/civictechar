import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kicker } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  ARTICULOS,
  articuloDate,
  articuloModified,
  findArticulo,
} from "@/lib/articulos";
import { getOgVersion, getProjects } from "@/lib/data";
import { HTML_LANG, i18n, isLang, lp } from "@/lib/i18n";
import {
  JsonLd,
  ORG_LD,
  PERSON_LD,
  SITE,
  SITE_NAME,
  ogImageUrl,
  pageMeta,
} from "@/lib/seo";
import { TEXTOS } from "../_textos";

// Como en los temas: `params` se espera fuera de <Suspense>, así un artículo que no existe da 404.
export const instant = false;

export async function generateStaticParams() {
  return ARTICULOS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/articulos/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const a = findArticulo(slug);
  if (!a) return {};
  const item = i18n(lang).t.articulos.items[a.slug];
  const meta = pageMeta({
    lang,
    title: item.title,
    description: item.description,
    path: `/articulos/${a.slug}`,
    ogVersion: await getOgVersion(),
  });
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: "article",
      publishedTime: a.published,
      modifiedTime: articuloModified(a),
    },
  };
}

/** Un artículo: el texto en su idioma, con los números y los ejemplos del directorio al día. */
export default async function Page({
  params,
}: PageProps<"/[lang]/articulos/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const a = findArticulo(slug);
  if (!a) notFound();
  const { t, href } = i18n(lang);
  const ta = t.articulos;
  const item = ta.items[a.slug];
  const Texto = TEXTOS[a.slug][lang];

  const projects = await getProjects();
  const tipos = new Map<(typeof projects)[number]["tipo"], number>();
  for (const p of projects) tipos.set(p.tipo, (tipos.get(p.tipo) ?? 0) + 1);
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  const examples = a.examples.flatMap((s) => bySlug.get(s) ?? []);

  const path = `/articulos/${a.slug}`;
  const url = `${SITE}${lp(lang, path)}`;
  const modified = articuloModified(a);

  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            ORG_LD,
            PERSON_LD,
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                [SITE_NAME, lp(lang, "/")],
                [ta.crumbs, lp(lang, "/articulos")],
                [item.title, lp(lang, path)],
              ].map(([name, p], i) => ({
                "@type": "ListItem",
                position: i + 1,
                name,
                item: `${SITE}${p}`,
              })),
            },
            {
              "@type": "Article",
              "@id": `${url}#articulo`,
              mainEntityOfPage: url,
              url,
              headline: item.title,
              description: item.description,
              inLanguage: HTML_LANG[lang],
              datePublished: a.published,
              dateModified: modified,
              image: `${SITE}${ogImageUrl(undefined, lang)}`,
              author: { "@id": PERSON_LD["@id"] },
              publisher: { "@id": ORG_LD["@id"] },
            },
          ],
        }}
      />
      <SiteHeader lang={lang} />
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
                href={href("/articulos")}
                className="inline-block py-1.5 text-muted no-underline"
              >
                {ta.crumbs}
              </Link>
            </li>
          </ol>
        </nav>

        <article className="mt-10">
          <header>
            <Kicker>{ta.kicker}</Kicker>
            <h1 className="max-w-[20ch] font-display text-[clamp(36px,5.5vw,60px)] leading-[1.02] font-bold tracking-[-0.04em]">
              {item.title}
            </h1>
            <p className="mt-6 text-[15px] text-muted">
              {ta.by}{" "}
              <Link
                href={lp(lang, "/quienes-somos")}
                className="font-semibold text-ink"
              >
                Ariel Benz
              </Link>
              {" · "}
              <time dateTime={a.published}>
                {ta.published(articuloDate(lang, a.published))}
              </time>
              {modified !== a.published && (
                <>
                  {" · "}
                  <time dateTime={modified}>
                    {ta.updated(articuloDate(lang, modified))}
                  </time>
                </>
              )}
            </p>
          </header>

          <div className="articulo mt-12">
            <Texto
              lang={lang}
              total={projects.length}
              alive={
                projects.filter(
                  (p) => p.status === "Activo" || p.status === "Prototipo",
                ).length
              }
              tipos={[...tipos].sort((x, y) => y[1] - x[1])}
              examples={examples}
            />
          </div>
        </article>

        <nav aria-labelledby="h-seguir" className="mt-20">
          <h2
            id="h-seguir"
            className="font-display text-2xl font-bold tracking-[-0.02em]"
          >
            {ta.keepExploring}
          </h2>
          <ul className="m-0 mt-5 flex list-none flex-wrap gap-2 p-0">
            {(
              [
                ["/#mapa", t.footer.theMap],
                ["/temas", t.temas.crumbs],
                ["/estadisticas", t.footer.stats],
                ["/articulos", ta.crumbs],
              ] as const
            ).map(([p, label]) => (
              <li key={p}>
                <Link
                  href={href(p)}
                  className="inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-sm font-medium no-underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
