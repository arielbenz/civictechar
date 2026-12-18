import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DescText } from "@/components/desc-text";
import { FixForm } from "@/components/fix-form";
import { LikeButton } from "@/components/like-button";
import { NewsletterForm } from "@/components/newsletter-form";
import { ShareButton } from "@/components/share-province";
import { BadgeBox } from "@/components/badge-box";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ProjectMark } from "@/components/project-mark";
import { ActionBar, StillRunningButton } from "@/components/project-actions";
import { ProvincePin } from "@/components/province-pin";
import { getOrganizations, getProjects } from "@/lib/data";
import { orgsOf } from "@/lib/organizations";
import { loadProject, placeOf, whereOf } from "@/lib/project";
import {
  JsonLd,
  PROJECT_OG_ALT,
  creatorLd,
  SITE,
  pageMeta,
  projectOgImage,
} from "@/lib/seo";
import { projectDescription, projectTitle } from "@/lib/seo-text";
import { temaSlug } from "@/lib/temas";
import {
  HTML_LANG,
  estadoLabel,
  descOf,
  getDict,
  helpLabel,
  isLang,
  type Lang,
  lp,
  shortMonthL,
  temaLabel,
  tipoLabel,
} from "@/lib/i18n";
import { ESTADOS, inProvince, statusDotRing, tipoVars } from "@/lib/types";

// Se espera `params` fuera de <Suspense> a propósito: así un slug que no existe devuelve un 404 de verdad (y no un
// 200 con el contenido de "no encontrado"), y los proyectos aprobados después se generan completos en la primera
// visita. A cambio, la navegación a esas fichas nuevas puede esperar al servidor, cosa que avisa la validación de dev.
export const instant = false;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/proyecto/[slug]">): Promise<Metadata> {
  const { slug, lang } = await params;
  if (!isLang(lang)) return {};
  const tr = getDict(lang);
  const data = await loadProject(slug);
  if (!data) return {};
  const { p, prov } = data;
  const country = tr.common.theArgentina;
  const where =
    p.is_national && !prov ? country : (placeOf(p) ?? prov?.name ?? country);
  const text = descOf(lang, p).text;
  const full = whereOf(p, prov?.name, country);
  const description = text
    ? projectDescription(lang, text, p.maker, full)
    : tr.project.metaFallback(p.name, full);
  const meta = pageMeta({
    lang,
    title: projectTitle(
      lang,
      p.name,
      p.tema ? temaLabel(lang, p.tema) : null,
      where,
    ),
    description,
    path: `/proyecto/${p.slug}`,
    ownImage: true,
  });
  // La imagen de opengraph-image.tsx, con `?v=` según los datos (ver projectOgVersion). Una `images`
  // explícita le gana a la del archivo; `twitter` se repite entero porque el de la página reemplaza al del layout.
  const image = projectOgImage(lang, p.slug, p, PROJECT_OG_ALT);
  return {
    ...meta,
    openGraph: { ...meta.openGraph, images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
    // Sin descripción la ficha es solo un nombre: no vale la pena que se indexe hasta que alguien la complete.
    ...(!p.description && { robots: { index: false, follow: true } }),
  };
}

export default async function Page({
  params,
}: PageProps<"/[lang]/proyecto/[slug]">) {
  const { slug, lang } = await params;
  if (!isLang(lang)) notFound();
  const tr = getDict(lang);
  const pj = tr.project;
  const href = (path: string) => lp(lang, path);
  const [data, allOrgs] = await Promise.all([
    loadProject(slug),
    getOrganizations(),
  ]);
  if (!data) notFound();
  const { p, prov, projects } = data;
  const orgs = orgsOf(p.slug, allOrgs);
  const desc = descOf(lang, p);
  const where = whereOf(p, prov?.name, tr.common.theArgentina);
  const url = `${SITE}${href(`/proyecto/${p.slug}`)}`;
  const creator = creatorLd(lang, p.maker, p.tipo, orgs);

  // Otros proyectos de la misma provincia o, si es nacional, otros nacionales (el título dice
  // "de alcance nacional": antes se colaban locales del mismo tema). Primero los del mismo tema,
  // después los que siguen andando y los que tienen descripción.
  const alive = (x: (typeof projects)[number]) =>
    x.status === "Activo" || x.status === "Prototipo";
  const related = projects
    .filter(
      (x) =>
        x.id !== p.id && (prov ? x.province_id === prov.id : x.is_national),
    )
    .sort(
      (a, b) =>
        Number(!!p.tema && b.tema === p.tema) -
          Number(!!p.tema && a.tema === p.tema) ||
        Number(alive(b)) - Number(alive(a)) ||
        Number(!!b.description) - Number(!!a.description),
    )
    .slice(0, 6);
  // El mismo tema en otros lugares: lo que más se parece, fuera de la lista de la provincia.
  const sameTema = p.tema
    ? projects
        .filter(
          (x) =>
            x.id !== p.id &&
            x.tema === p.tema &&
            (prov ? x.province_id !== prov.id : !x.is_national),
        )
        .sort(
          (a, b) =>
            Number(alive(b)) - Number(alive(a)) ||
            Number(!!b.description) - Number(!!a.description),
        )
        .slice(0, 3)
    : [];
  const inProv = prov
    ? projects.filter((x) => inProvince(x, prov.id)).length
    : 0;
  // Pausado, Sin novedades o Archivado: el link puede no andar, se avisa antes del botón.
  const status = pj.statusNote[p.status];
  const note =
    status && (p.url ? `${status[0]}: ${status[1]}.` : `${status[0]}.`);

  // Lo que no está arriba: la provincia va en el mapa chico, el tipo y el estado en las etiquetas.
  const facts: [string, React.ReactNode][] = [
    ...(placeOf(p) && placeOf(p) !== prov?.name
      ? [[pj.place, placeOf(p)] as [string, React.ReactNode]]
      : []),
    ...(p.is_national
      ? [[pj.scope, pj.wholeCountry] as [string, React.ReactNode]]
      : []),
    ...(p.tema
      ? [
          [
            pj.tema,
            // Link a la página del tema: suma links internos a las páginas que apuntan a búsquedas generales.
            <Link
              key="tema"
              href={href(`/tema/${temaSlug(p.tema)}`)}
              className="underline decoration-line underline-offset-4"
            >
              {temaLabel(lang, p.tema)}
            </Link>,
          ] as [string, React.ReactNode],
        ]
      : []),
    ...(p.maker
      ? [
          [
            pj.maker,
            p.maker_url ? (
              <a
                key="maker"
                href={p.maker_url}
                className="underline decoration-line underline-offset-4"
              >
                {p.maker}
              </a>
            ) : (
              p.maker
            ),
          ] as [string, React.ReactNode],
        ]
      : []),
    // Las organizaciones, como links a su página: "Hecho por" queda como el crédito tal cual.
    ...(orgs.length > 0
      ? [
          [
            tr.orgs.label,
            <span key="orgs">
              {orgs.map((o, i) => (
                <span key={o.slug}>
                  {i > 0 && ", "}
                  <Link
                    href={href(`/organizacion/${o.slug}`)}
                    className="underline decoration-line underline-offset-4"
                  >
                    {o.name}
                  </Link>
                </span>
              ))}
            </span>,
          ] as [string, React.ReactNode],
        ]
      : []),
    [
      pj.lastCheck,
      p.reviewed_on ? shortMonthL(lang, p.reviewed_on) : pj.neverChecked,
    ],
    // Su registro en el directorio internacional del sector, cuando lo tiene (migración 0043).
    ...(p.field_guide_url
      ? [
          [
            pj.alsoOn,
            <a
              key="field-guide"
              href={p.field_guide_url}
              className="arrow-link underline decoration-line underline-offset-4"
            >
              Civic Tech Field Guide{" "}
              <span className="arrow arrow-out" aria-hidden="true">
                ↗
              </span>
            </a>,
          ] as [string, React.ReactNode],
        ]
      : []),
  ];

  const crumbs = [
    { name: "civictech.ar", item: `${SITE}${href("/")}` },
    ...(prov
      ? [{ name: prov.name, item: `${SITE}${href(`/provincia/${prov.id}`)}` }]
      : []),
    { name: p.name, item: url },
  ];

  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: crumbs.map((c, i) => ({
                "@type": "ListItem",
                position: i + 1,
                ...c,
              })),
            },
            {
              "@type": "WebPage",
              "@id": url,
              url,
              name: p.name,
              inLanguage: HTML_LANG[lang],
              isPartOf: { "@id": `${SITE}/#web` },
              // La fecha en que civictech.ar revisó la ficha es de la página, no del proyecto.
              ...(p.reviewed_on && { lastReviewed: p.reviewed_on }),
              mainEntity: {
                "@type": "CreativeWork",
                "@id": `${url}#proyecto`,
                name: p.name,
                ...(desc.text && { description: desc.text }),
                ...(p.url && { url: p.url }),
                ...(creator && { creator }),
                ...(p.tema && { keywords: [p.tema, pj.keyword] }),
                ...((p.repo_url || p.field_guide_url) && {
                  sameAs: [p.repo_url, p.field_guide_url].filter(Boolean),
                }),
                creativeWorkStatus: estadoLabel(lang, p.status),
                image: `${url}/opengraph-image`,
                spatialCoverage: {
                  "@type": "Place",
                  name: where,
                  address: {
                    "@type": "PostalAddress",
                    ...(prov && { addressRegion: prov.name }),
                    addressCountry: "AR",
                  },
                },
              },
            },
          ],
        }}
      />
      <SiteHeader lang={lang} />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-16 pb-32">
        <nav aria-label={pj.crumbsLabel} className="text-sm text-muted">
          <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 gap-y-1 p-0">
            <li>
              <Link
                href={href("/")}
                className="inline-block py-1.5 text-muted no-underline"
              >
                {pj.home}
              </Link>
            </li>
            {prov && (
              <li className="flex items-center gap-2">
                <span aria-hidden="true">›</span>
                <Link
                  href={href(`/provincia/${prov.id}`)}
                  className="inline-block py-1.5 text-muted no-underline"
                >
                  {prov.name}
                </Link>
              </li>
            )}
            <li className="flex items-center gap-2">
              <span aria-hidden="true">›</span>
              <span aria-current="page" className="text-ink">
                {p.name}
              </span>
            </li>
          </ol>
        </nav>

        <div className="mt-12 grid items-start gap-x-20 gap-y-10 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 lg:col-start-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="tipo-chip rounded-full px-2.5 py-1.25 text-xs font-semibold"
                style={tipoVars(p.tipo)}
              >
                {tipoLabel(lang, p.tipo)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.25 py-1 text-xs font-semibold text-body">
                <span
                  className={`size-1.75 rounded-full ${statusDotRing(p.status)}`}
                  style={{ background: ESTADOS[p.status] }}
                />
                {estadoLabel(lang, p.status)}
              </span>
              {p.repo_url && (
                <span className="rounded-full bg-soft px-2.25 py-1 text-xs font-semibold">
                  {tr.common.openSource}
                </span>
              )}
              {p.open_data && (
                <span className="rounded-full bg-soft px-2.25 py-1 text-xs font-semibold">
                  {tr.common.openData}
                </span>
              )}
              <span className="text-sm text-muted">
                {p.is_national && !p.province_id ? pj.wholeCountry : where}
              </span>
            </div>
            <div className="mt-5 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
              <ProjectMark p={p} size="lg" />
              <h1 className="max-w-[18ch] min-w-0 font-display text-[clamp(40px,6vw,60px)] leading-[0.98] font-bold tracking-[-0.04em]">
                {p.name}
              </h1>
            </div>
            <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
              {desc.text ? (
                <DescText d={desc} note={tr.common.inSpanish} />
              ) : (
                pj.noDescription
              )}
            </p>

            {note && (
              <div
                role="note"
                className="mt-8 flex max-w-[58ch] items-baseline gap-3 rounded-[18px] border border-line bg-soft px-5 py-4 text-[15px] leading-[1.6] text-body"
              >
                <span
                  aria-hidden="true"
                  className="size-2 flex-none translate-y-[-1px] rounded-full"
                  style={{ background: ESTADOS[p.status] }}
                />
                <p className="m-0">
                  {note} <StillRunningButton />
                </p>
              </div>
            )}

            {/* Siempre: "Me sirvió" y "Compartir" también van en las fichas sin link. */}
            <div
              id="acciones"
              className={`${note ? "mt-6" : "mt-9"} flex flex-wrap gap-3`}
            >
              {p.url && (
                <a
                  href={p.url}
                  className={`btn ${note ? "btn-outline" : "btn-primary"} arrow-link max-w-full py-3 whitespace-normal`}
                >
                  {tr.common.visitNamed(p.name)}{" "}
                  <span className="arrow arrow-out" aria-hidden="true">
                    ↗
                  </span>
                </a>
              )}
              {p.repo_url && (
                <a href={p.repo_url} className="btn btn-outline">
                  {pj.seeCode}
                </a>
              )}
              {/* Juntos, así en el celular quedan en una fila y no suman dos renglones más. */}
              <div className="flex gap-3">
                <LikeButton id={p.id} likes={p.likes} />
                <ShareButton
                  url={url}
                  title={p.name}
                  text={tr.share.projectText(p.name)}
                  label={tr.share.menuLabel(p.name)}
                  buttonClass="btn btn-quiet"
                  below
                />
              </div>
            </div>

            {p.help_wanted.length > 0 && (
              <div className="mt-10 max-w-[58ch] rounded-[18px] bg-accent-soft px-6 py-5 text-[15px] leading-[1.6]">
                <b className="font-semibold">{pj.helpWith}</b>{" "}
                {p.help_wanted.map((h) => helpLabel(lang, h)).join(", ")}.{" "}
                {p.url ? pj.helpViaSite : pj.helpViaUs}
              </div>
            )}
          </div>

          <aside className="w-full lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="rounded-3xl bg-soft p-7">
              <div className="flex items-center gap-5 border-b border-line pb-5">
                <ProvincePin
                  province={prov?.id ?? null}
                  label={
                    prov ? tr.sumar.mapLabel(prov.name) : tr.sumar.mapLabelAll
                  }
                  className="w-16 flex-none"
                  rest="fill-faint/30"
                />
                <div className="min-w-0">
                  <p className="m-0 font-display text-xl leading-[1.15] font-bold tracking-[-0.02em]">
                    {prov ? prov.name : pj.wholeCountry}
                  </p>
                  {prov && (
                    <Link
                      href={href(`/provincia/${prov.id}`)}
                      className="mt-1 inline-block text-sm"
                    >
                      {pj.inProvince(inProv)}
                    </Link>
                  )}
                </div>
              </div>
              <dl className="m-0">
                {facts.map(([k, v]) => (
                  <div
                    key={k}
                    className="flex justify-between gap-6 border-b border-line py-3.5 text-[15px] last:border-0 last:pb-0"
                  >
                    <dt className="flex-none text-muted">{k}</dt>
                    <dd className="m-0 text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>

          <div className="grid min-w-0 items-start gap-5 sm:grid-cols-2 lg:col-start-1">
            <FixForm slug={p.slug} />
            <BadgeBox lang={lang} slug={p.slug} />
          </div>
        </div>

        {sameTema.length > 0 && (
          <section aria-labelledby="h-tema" className="mt-24">
            <h2
              id="h-tema"
              className="font-display text-[32px] leading-[1.05] font-bold tracking-[-0.03em]"
            >
              {pj.moreTema(temaLabel(lang, p.tema))}
            </h2>
            <p className="mt-2 text-[17px] text-muted">{pj.moreTemaText}</p>
            <RelatedList items={sameTema} lang={lang} />
            <Link
              href={href(`/tema/${temaSlug(p.tema!)}`)}
              className="mt-6 inline-flex min-h-11 items-center text-[15px] font-semibold"
            >
              {pj.allTema(temaLabel(lang, p.tema))}
            </Link>
          </section>
        )}

        {related.length > 0 && (
          <section
            aria-labelledby="h-rel"
            className="mt-24 border-t border-line-soft pt-16"
          >
            <h2
              id="h-rel"
              className="font-display text-[32px] leading-[1.05] font-bold tracking-[-0.03em]"
            >
              {prov ? pj.moreIn(prov.name) : pj.moreNational}
            </h2>
            <RelatedList items={related} lang={lang} />
            {prov && (
              <Link
                href={href(`/provincia/${prov.id}`)}
                className="mt-6 inline-flex min-h-11 items-center text-[15px] font-semibold"
              >
                {pj.allIn(prov.name)}
              </Link>
            )}
          </section>
        )}

        {/* Casi todo el que llega desde Google entra por una ficha: el newsletter va acá también,
            al final, para no cortar el recorrido entre proyectos. */}
        <section aria-labelledby="h-news" className="mt-24">
          <div className="flex flex-wrap items-center justify-between gap-x-16 gap-y-8 rounded-4xl bg-soft px-[clamp(24px,4vw,56px)] py-12">
            <div className="min-w-0 flex-[1_1_380px]">
              <h2
                id="h-news"
                className="font-display text-[clamp(26px,3vw,32px)] leading-[1.1] font-bold tracking-[-0.03em]"
              >
                {pj.newsletterTitle}
              </h2>
              <p className="mt-3 max-w-[52ch] text-[17px] leading-[1.6] text-muted">
                {pj.newsletterText}
              </p>
            </div>
            <NewsletterForm />
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
      {/* Lugar para la barra fija del celular, así no tapa el final del pie. */}
      <div aria-hidden="true" className="h-20 sm:hidden" />
      <ActionBar
        watch="acciones"
        id={p.id}
        likes={p.likes}
        url={p.url}
        muted={!!note}
        share={{
          url,
          title: p.name,
          text: tr.share.projectText(p.name),
          label: tr.share.menuLabel(p.name),
        }}
      />
    </div>
  );
}

/** Tarjetas de otros proyectos, con su estado como en el mapa. */
function RelatedList({
  items,
  lang,
}: {
  items: Awaited<ReturnType<typeof getProjects>>;
  lang: Lang;
}) {
  const tr = getDict(lang);
  return (
    <ul className="m-0 mt-8 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-5 p-0">
      {items.map((r) => (
        <li key={r.id}>
          <Link
            href={lp(lang, `/proyecto/${r.slug}`)}
            className="card-hover flex h-full flex-col gap-2 rounded-3xl border border-line p-6 no-underline"
          >
            <span className="font-display text-lg leading-[1.2] font-bold text-ink">
              {r.name}
            </span>
            {r.description && (
              <span className="line-clamp-2 text-sm leading-[1.55] text-muted">
                <DescText d={descOf(lang, r)} note={tr.common.inSpanish} />
              </span>
            )}
            <span className="mt-auto flex flex-wrap items-center gap-x-1.5 pt-1 text-[13px] text-muted">
              <span
                aria-hidden="true"
                className="size-1.75 rounded-full"
                style={{ background: ESTADOS[r.status] }}
              />
              {[
                estadoLabel(lang, r.status),
                temaLabel(lang, r.tema),
                // "Alcance nacional" se guarda en castellano: en las dos lenguas sale del diccionario.
                r.is_national ? tr.project.wholeCountry : r.place,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
