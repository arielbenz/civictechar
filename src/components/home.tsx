import Link from "next/link";
import {
  getCurrentMonth,
  getOrganizations,
  getPortals,
  getPosts,
  getProjects,
} from "@/lib/data";
import { orgsByProject } from "@/lib/organizations";
import { bulkLoaded, isLocal, normalize } from "@/lib/types";
import { DEMO } from "@/lib/db";
import { PROVINCE_SHAPES } from "@/lib/geo";
import { SITE, provinceOgImage } from "@/lib/seo";
import { DATA_DOI } from "@/lib/directory-export";
import { type Lang, descOf, i18n, longMonthL } from "@/lib/i18n";
import { DescText } from "./desc-text";
import { CopyButton } from "./copy-button";
import { Explorer } from "./explorer";
import { HeroNational, HeroProvince } from "./hero";
import { cityDots } from "@/lib/cities";
import { NewsletterForm } from "./newsletter-form";
import { Buzz } from "./buzz";
import { ProvinceRace } from "./province-race";
import { DESAFIO_META, enMarcha } from "@/lib/desafio";
import { POPULATION } from "@/lib/population";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { ShareProvince } from "./share-province";

const API_SAMPLE = `GET ${SITE}/api/proyectos

[
  {
    "nombre": "Cota Cero",
    "provincia": "Santa Fe",
    "quien": "Vecinos",
    "tema": "Inundaciones",
    "estado": "Activo",
    "url": "https://cotacerosf.com"
  },
  …
]`;

/** Home completa. La usan `/` y `/provincia/[id]` (con la provincia ya elegida). */
export async function Home({
  lang,
  initialProvince,
}: {
  lang: Lang;
  initialProvince?: string;
}) {
  const { t, href } = i18n(lang);
  const [projects, portals, month, posts, orgs] = await Promise.all([
    getProjects(),
    getPortals(),
    getCurrentMonth(),
    getPosts(),
    getOrganizations(),
  ]);
  // Los locales: con provincia y sin los nacionales (ver isLocal).
  const located = projects.filter(isLocal);
  const nationalCount = projects.filter((p) => p.is_national).length;
  const raceRows = PROVINCE_SHAPES.map((s) => ({
    id: s.id,
    name: s.id === "caba" ? "CABA" : s.name,
    count: located.filter((p) => p.province_id === s.id).length,
    running: located.filter((p) => p.province_id === s.id && enMarcha(p.status))
      .length,
    pop: POPULATION[s.id] ?? 1,
  }));
  // El destacado del mes actual o, si no hay, el último anterior. Los meses futuros esperan su turno.
  const featured = projects
    .filter((p) => p.featured_month && p.featured_month.slice(0, 10) <= month)
    .sort((a, b) => b.featured_month!.localeCompare(a.featured_month!))[0];
  const featuredDesc = featured && descOf(lang, featured);
  // La revisión más reciente del directorio, para "Revisado al…" junto a los datos. Es una fecha
  // (AAAA-MM-DD): se formatea en UTC para que no corra un día por la zona horaria.
  const newest = projects.reduce(
    (max, p) => (p.reviewed_on && p.reviewed_on > max ? p.reviewed_on : max),
    "",
  );
  // La cita, como en /datos: el año es el de la revisión más nueva (new Date() no se puede al prerenderizar).
  const citation = t.datos.licencia.cite(
    Number((newest || "2026").slice(0, 4)),
    DATA_DOI,
  );
  const lastReview = newest
    ? new Intl.DateTimeFormat(lang === "en" ? "en" : "es-AR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${newest.slice(0, 10)}T12:00:00Z`))
    : "";
  const prov = initialProvince
    ? PROVINCE_SHAPES.find((p) => p.id === initialProvince)
    : undefined;
  const inProv = prov
    ? located.filter((p) => p.province_id === prov.id).length
    : 0;
  // Puesto de la provincia entre las 24: por cantidad y cada 100 mil habitantes (empates comparten puesto).
  const per = (r: (typeof raceRows)[number]) => r.count / r.pop;
  const me = prov && raceRows.find((r) => r.id === prov.id);
  const rank = me ? 1 + raceRows.filter((r) => r.count > me.count).length : 0;
  const rankCap =
    me && me.count > 0
      ? 1 + raceRows.filter((r) => per(r) > per(me)).length
      : null;
  const provinceName = (id: string | null) =>
    id === "caba"
      ? "CABA"
      : (PROVINCE_SHAPES.find((s) => s.id === id)?.name ?? "");
  // Los últimos publicados, para "Recién sumado" (los datos de demo no tienen fecha y no lo muestran).
  // Sin las cargas en bloque (ver bulkLoaded): la misma regla que el orden "Recientes" del explorador.
  const isBulk = bulkLoaded(projects);
  const fresh = projects
    .filter((p) => !isBulk(p))
    .sort((a, b) => b.published_at!.localeCompare(a.published_at!))
    .slice(0, 5)
    .map((p) => ({
      name: p.name,
      // La ciudad con su provincia ("Olta, La Rioja"): sola, "Olta" no le dice nada a nadie de afuera.
      // Las partes que el nombre ya dice se omiten: "SITU Santa Cruz · Santa Cruz" repetía el lugar.
      place: p.is_national
        ? t.project.wholeCountry
        : [p.place, provinceName(p.province_id)]
            .filter(
              (x, i, a): x is string =>
                !!x &&
                (i === 0 || normalize(x) !== normalize(a[0] ?? "")) &&
                !normalize(p.name).includes(normalize(x)),
            )
            .join(", "),
      href: href(`/proyecto/${p.slug}`),
    }));

  return (
    <div className="min-h-screen bg-surface text-ink">
      <SiteHeader lang={lang} />

      <main id="contenido">
        {prov ? (
          <HeroProvince
            lang={lang}
            id={prov.id}
            rank={rank}
            rankCap={rankCap}
            running={me?.running ?? 0}
            image={
              provinceOgImage(
                lang,
                prov.id,
                { total: inProv, running: me?.running ?? 0 },
                "",
              ).url
            }
            missing={Math.max(0, DESAFIO_META - (me?.running ?? 0))}
            cities={
              prov.id === "caba"
                ? []
                : cityDots(located.filter((p) => p.province_id === prov.id))
            }
            name={prov.name}
            count={inProv}
            share={
              <ShareProvince id={prov.id} name={prov.name} count={inProv} />
            }
          />
        ) : (
          <HeroNational
            lang={lang}
            total={projects.length}
            national={nationalCount}
            running={projects.filter((p) => enMarcha(p.status)).length}
            fresh={fresh}
            counts={projects
              .filter(isLocal)
              .reduce<Record<string, number>>(
                (m, p) => (
                  (m[p.province_id!] = (m[p.province_id!] ?? 0) + 1),
                  m
                ),
                {},
              )}
          />
        )}

        <Explorer
          projects={projects}
          portals={portals}
          orgs={orgsByProject(orgs)}
          initialProvince={initialProvince}
        />
        {/* Un link compartido con una provincia, un proyecto o un filtro va directo al mapa antes de
            pintarse: si no, se veía el hero entero y después saltaba (parecía que el link no andaba).
            Corre apenas el navegador lee el explorador; el explorador lo repite después, por las dudas.
            "instant" porque el sitio tiene scroll suave: animado, se veía pasar el hero igual. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){if(location.hash)return;if(!/[?&](provincia|proyecto|tema|quien|por|q|activos|codigo|ayuda|orden)=/.test(location.search))return;var m=document.getElementById("mapa");if(m)m.scrollIntoView({behavior:"instant"});})()`,
          }}
        />

        <ProvinceRace rows={raceRows} />

        {featured && featuredDesc && (
          <section
            aria-label={t.home.featuredLabel}
            className="mx-auto max-w-310 px-5 pb-22 sm:px-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-16 gap-y-10 rounded-4xl bg-soft px-[clamp(24px,4vw,56px)] py-12">
              <div className="min-w-0 flex-[1_1_420px]">
                <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-[13px] font-semibold text-ink">
                  <span className="size-2 rounded-full bg-accent" />
                  {/* Si el de este mes todavía no está, se muestra el último y se dice así, sin el mes (un
                      "noviembre" en diciembre se leía como algo abandonado). */}
                  {featured.featured_month!.slice(0, 7) < month.slice(0, 7)
                    ? t.home.featuredLast
                    : `${t.home.featuredLabel} · ${longMonthL(lang, featured.featured_month!)}`}
                </p>
                {/* El nombre lleva a la ficha, donde están el estado y la verificación: el botón principal
                    sale del sitio. */}
                <h2 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
                  <Link
                    href={href(`/proyecto/${featured.slug}`)}
                    className="text-ink no-underline hover:underline"
                  >
                    {featured.name}
                  </Link>
                </h2>
                <p className="mt-3.5 max-w-[52ch] text-[17px] leading-[1.65] text-muted">
                  <DescText d={featuredDesc} note={t.common.inSpanish} />
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {featured.url && (
                    <a
                      href={featured.url}
                      className="btn btn-primary arrow-link"
                    >
                      {t.common.visitNamed(featured.name)}{" "}
                      <span className="arrow arrow-out" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  )}
                  <Link
                    href={href("/proyecto-del-mes")}
                    className="btn btn-outline arrow-link"
                  >
                    {t.home.featuredArchive}{" "}
                    <span className="arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </div>
              </div>
              <NewsletterForm />
            </div>
          </section>
        )}

        <Buzz lang={lang} posts={posts} demo={DEMO} />

        <section id="que-es" className="border-y border-line-soft bg-soft">
          <div className="mx-auto grid max-w-310 grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-x-14 gap-y-6 px-5 py-16 sm:gap-y-10 sm:px-8 sm:py-28">
            <h2 className="col-span-full font-display text-[40px] font-bold tracking-[-0.03em]">
              {t.home.whatTitle}
            </h2>
            {t.home.what.map(([title, d]) => (
              <div key={title}>
                <h3 className="mb-2 font-display text-xl font-bold">{title}</h3>
                {/* En el celular, solo los títulos (con el link a la metodología): la página medía 14.000 px. */}
                <p className="m-0 text-[15px] leading-[1.55] text-muted max-sm:hidden">
                  {d}
                </p>
              </div>
            ))}
            <Link
              href={href("/metodologia")}
              className="link arrow-link col-span-full inline-block justify-self-start text-[15px] font-semibold"
            >
              {t.home.howWeWork}{" "}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
        </section>

        <section
          id="api"
          className="mx-auto max-w-310 scroll-mt-6 px-5 py-30 sm:px-8"
        >
          <div className="flex flex-wrap items-start gap-x-16 gap-y-10">
            <div className="min-w-0 flex-[1_1_360px]">
              <p className="mb-3 text-sm font-medium text-muted">
                {t.home.apiKicker}
              </p>
              <h2 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
                {t.home.apiTitle}
              </h2>
              <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.65] text-muted">
                {t.home.apiText}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <CopyButton
                  text={`${SITE}/api/proyectos`}
                  label={t.home.apiCopy}
                  className=""
                />
                {/* El CSV a la par: es lo que más usa quien investiga o escribe una nota. */}
                <a href="/api/proyectos.csv" className="btn btn-outline">
                  {t.home.apiCsv}
                </a>
                <Link
                  href={href("/datos")}
                  className="link arrow-link inline-flex min-h-11 items-center text-[15px]"
                >
                  {t.home.apiDocs}
                  <span className="arrow ml-[0.3em]" aria-hidden="true">
                    →
                  </span>
                </Link>
              </div>
              {/* Lo que necesita quien cita, a la vista: la cita lista para copiar, el DOI y hasta cuándo
                  está revisado. Antes era una línea gris y chica. */}
              <div className="mt-7 max-w-[60ch] rounded-2xl border border-line p-5">
                <p className="m-0 text-sm font-semibold text-ink">
                  {t.home.apiCite}
                </p>
                <p className="mt-2 mb-0 text-sm leading-[1.6] text-body">
                  {citation}
                </p>
                <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <CopyButton
                    text={citation}
                    label={t.datos.licencia.copy}
                    className="btn-sm"
                  />
                  <a href={DATA_DOI} className="link text-sm">
                    {t.home.apiDoi}
                  </a>
                  {lastReview && (
                    <span className="text-sm text-muted">
                      {t.home.apiReviewed(lastReview)}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <pre className="m-0 min-w-0 flex-[1_1_520px] overflow-x-auto rounded-3xl bg-inverse p-7 font-mono text-[13px] leading-[1.7] text-on-inverse">
              {API_SAMPLE}
            </pre>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
    </div>
  );
}
