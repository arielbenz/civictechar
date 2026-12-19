import type { Metadata } from "next";
import Link from "next/link";
import { Kicker } from "@/components/brand";
import { CountUp } from "@/components/count-up";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { GrowthChart } from "@/components/growth-chart";
import { StatsMap } from "@/components/stats-map";
import {
  getLinkHealth,
  getOgVersion,
  getProjects,
  getProvinces,
  getToday,
} from "@/lib/data";
import {
  HTML_LANG,
  estadoLabel,
  getDict,
  i18n,
  isLang,
  temaLabel,
  tipoLabel,
} from "@/lib/i18n";
import { JsonLd, breadcrumbLd, pageMeta } from "@/lib/seo";
import { DESAFIO_META, byRunning, provinceChallenge } from "@/lib/desafio";
import { growthSeries, projectStats } from "@/lib/stats";
import { ESTADOS } from "@/lib/types";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/estadisticas">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({
    lang,
    title: t.meta.estadisticasTitle,
    description: t.meta.estadisticasDescription,
    path: "/estadisticas",
    ogVersion: await getOgVersion(),
  });
}

const h2 =
  "mt-2 font-display text-[clamp(28px,4vw,36px)] leading-[1.05] font-bold tracking-[-0.03em]";
const kicker = "m-0 text-sm font-semibold text-muted";
// inline-block y no inline-flex: en un flex el subrayado del link también pasa a la flecha.
const arrowLink = "link arrow-link mt-3.5 inline-block";

/**
 * Barras horizontales: nombre, barra y número. El largo es el total, y la parte en color, los que
 * siguen en marcha; el texto dice los dos ("32 de 38").
 */
function Bars({
  rows,
  ofTotal,
}: {
  rows: [name: string, total: number, running: number][];
  /** " de 38": va después del número de los que siguen en marcha. */
  ofTotal: (n: number) => string;
}) {
  const max = rows[0]?.[1] || 1;
  return (
    <ul className="m-0 mt-7 flex list-none flex-col gap-0.5 p-0">
      {rows.map(([name, n, r], i) => (
        <li
          key={name}
          className="grid min-h-8 grid-cols-[minmax(0,160px)_1fr_64px] items-center gap-3 px-2 text-sm"
        >
          <span className="truncate">{name}</span>
          <span className="relative h-3" aria-hidden="true">
            <span
              className="bar-grow absolute inset-y-0 left-0 flex min-w-0.5 overflow-hidden rounded-r bg-line"
              style={
                {
                  width: `${(n / max) * 100}%`,
                  "--i": i,
                } as React.CSSProperties
              }
            >
              <span
                className="h-full bg-accent"
                style={{ width: `${(r / n) * 100}%` }}
              />
            </span>
          </span>
          <span className="text-right tabular-nums">
            <b className="font-semibold">{r}</b>
            <span className="text-faint">{ofTotal(n)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** La leyenda de las barras: qué es la parte en color y qué el resto. */
function BarsLegend({ running, rest }: { running: string; rest: string }) {
  return (
    <ul className="m-0 mt-9 flex list-none flex-wrap gap-x-8 gap-y-2 p-0 text-[15px] text-muted">
      <li className="inline-flex items-center gap-2">
        <span aria-hidden="true" className="h-3 w-5 rounded-sm bg-accent" />
        {running}
      </li>
      <li className="inline-flex items-center gap-2">
        <span aria-hidden="true" className="h-3 w-5 rounded-sm bg-line" />
        {rest}
      </li>
    </ul>
  );
}

/** Estadísticas abiertas: los números del directorio, por provincia, estado, quién y tema. */
export default async function Page({
  params,
}: PageProps<"/[lang]/estadisticas">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const { t, href } = i18n(lang);
  const s = t.stats;
  const [projects, provinces, links, today] = await Promise.all([
    getProjects(),
    getProvinces(),
    getLinkHealth(),
    getToday(),
  ]);
  const st = projectStats(projects, provinces);
  const growth = growthSeries(projects, today);
  const g0 = growth.points[0];
  const gN = growth.points[growth.points.length - 1];
  const shortDate = new Intl.DateTimeFormat(HTML_LANG[lang], {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const longDate = new Intl.DateTimeFormat(HTML_LANG[lang], {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const fmt = (iso: string, f: Intl.DateTimeFormat) =>
    f.format(new Date(`${iso}T00:00:00Z`));
  const share = (n: number, of: number) =>
    of ? Math.round((n / of) * 100) : 0;
  const withProv = st.provinces.filter((p) => p.count > 0).length;
  const pct = (n: number) => (st.total ? Math.round((n / st.total) * 100) : 0);
  const local = st.provinces.reduce((a, p) => a + p.count, 0);
  const [first, second] = [...st.provinces].sort((a, b) => b.count - a.count);
  const topPct =
    local && first && second
      ? Math.round(((first.count + second.count) / local) * 100)
      : 0;
  const challenge = provinceChallenge(projects, provinces).sort(byRunning);
  const reached = challenge.filter((r) => r.missing === 0).length;
  const temasShown = st.temas.slice(0, 10);
  const listFmt = new Intl.ListFormat(lang === "en" ? "en" : "es", {
    type: "conjunction",
  });

  const tiles: [React.ReactNode, string][] = [
    [<CountUp key="t" to={st.total} />, s.tileTotal],
    [
      <>
        <CountUp to={withProv} />
        <span className="text-faint"> / {provinces.length}</span>
      </>,
      s.tileProvinces,
    ],
    [
      <>
        <CountUp to={pct(st.active)} />%
      </>,
      s.tileActive(st.active, st.total),
    ],
    [<CountUp key="n" to={st.national} />, s.tileNational],
  ];

  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbLd(lang, t.meta.estadisticasTitle, "/estadisticas"),
          ],
        }}
      />
      <SiteHeader lang={lang} />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{s.kicker}</Kicker>
        <h1 className="max-w-[18ch] font-display text-[clamp(40px,6vw,64px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {s.title}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {s.intro}
        </p>
        <p className="mt-3.5 text-sm">
          <a href="/api/proyectos.json" className="link">
            {s.download}
          </a>{" "}
          <a href="/api/proyectos.csv" className="link">
            {s.downloadCsv}
          </a>
        </p>

        <dl className="m-0 mt-18 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {tiles.map(([n, label]) => (
            <div
              key={label}
              className="flex flex-col-reverse border-t-2 border-ink pt-4.5"
            >
              <dt className="mt-2.5 text-[15px] leading-[1.45] text-muted">
                {label}
              </dt>
              <dd className="m-0 font-display text-[clamp(48px,6vw,64px)] leading-none font-bold tracking-[-0.045em] tabular-nums">
                {n}
              </dd>
            </div>
          ))}
        </dl>

        {g0 && gN && growth.points.length > 1 && (
          <section id="crecimiento" className="mt-30 scroll-mt-24">
            <p className={kicker}>{s.growthKicker}</p>
            <h2 className={h2}>{s.growthTitle}</h2>
            <p className="mt-3 max-w-[60ch] text-[17px] leading-[1.6] text-muted">
              {s.growthText(fmt(g0.date, longDate))}
            </p>
            <p className="mt-6 mb-0 flex items-baseline gap-2.5">
              <b className="font-display text-[40px] leading-none tracking-[-0.03em] tabular-nums">
                +{growth.lastWeek}
              </b>
              <span className="text-[15px] text-muted">{s.growthLastWeek}</span>
            </p>
            <GrowthChart
              points={growth.points}
              label={s.growthLabel(
                g0.total,
                fmt(g0.date, longDate),
                gN.total,
                fmt(gN.date, longDate),
              )}
              formatDate={(d) => fmt(d, shortDate)}
            />
          </section>
        )}

        <section className="mt-30">
          <StatsMap
            rows={st.provinces}
            subTotal={
              topPct > 0 ? s.mapSubTotal(first.name, second.name, topPct) : null
            }
          />
        </section>

        <section id="desafio" className="mt-30 scroll-mt-24">
          <p className={kicker}>{s.challengeKicker}</p>
          <h2 className={h2}>{s.challengeTitle}</h2>
          <p className="mt-3 max-w-[60ch] text-[17px] leading-[1.6] text-muted">
            {s.challengeText(reached)}
          </p>
          <div className="mt-9 overflow-x-auto">
            <table className="w-full max-w-200 border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b border-line text-[13px] text-muted">
                  <th scope="col" className="py-2 pr-4 font-semibold">
                    {s.challengeProvince}
                  </th>
                  <th
                    scope="col"
                    className="py-2 pr-4 text-right font-semibold"
                  >
                    {s.challengeRunning}
                  </th>
                  <th
                    scope="col"
                    className="py-2 pr-4 text-right font-semibold"
                  >
                    {s.challengeTotal}
                  </th>
                  <th scope="col" className="py-2 font-semibold">
                    {s.challengeState}
                  </th>
                </tr>
              </thead>
              <tbody>
                {challenge.map((r) => (
                  <tr key={r.id} className="border-b border-line">
                    <th scope="row" className="py-2.5 pr-4 font-medium">
                      <Link href={href(`/provincia/${r.id}`)} className="link">
                        {r.name}
                      </Link>
                    </th>
                    <td className="py-2.5 pr-4 text-right font-semibold tabular-nums">
                      {r.running}
                    </td>
                    <td className="py-2.5 pr-4 text-right text-muted tabular-nums">
                      {r.total}
                    </td>
                    <td className="py-2.5">
                      {r.missing === 0 ? (
                        <span className="inline-flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-full"
                            style={{ background: ESTADOS.Activo }}
                          />
                          {s.challengeDone}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 text-muted">
                          <span
                            aria-hidden="true"
                            className="flex gap-0.5"
                            title={`${r.running}/${DESAFIO_META}`}
                          >
                            {Array.from({ length: DESAFIO_META }, (_, i) => (
                              <span
                                key={i}
                                className={`h-2 w-3 rounded-[2px] ${i < r.running ? "bg-accent" : "bg-line"}`}
                              />
                            ))}
                          </span>
                          {s.challengeMissing(r.missing)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {reached < challenge.length && (
            <Link href={href("/sumar")} className={arrowLink}>
              {s.challengeCta}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
          )}
        </section>

        <section className="mt-30">
          <p className={kicker}>{s.statusKicker}</p>
          <h2 className={h2}>{s.statusTitle}</h2>
          <p className="mt-3 max-w-[60ch] text-[17px] leading-[1.6] text-muted">
            {s.statusText}
          </p>
          <div
            aria-hidden="true"
            className="mt-9 flex h-7 gap-0.5 overflow-hidden rounded-md"
          >
            {st.estados.map(([e, n], i) => (
              <span
                key={e}
                className="bar-grow"
                style={
                  {
                    flex: `${n} 1 0`,
                    background: ESTADOS[e],
                    "--i": i,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
          <ul className="m-0 mt-4.5 flex list-none flex-wrap gap-x-8 gap-y-3 p-0 text-[15px]">
            {st.estados.map(([e, n]) => (
              <li key={e} className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-3 rounded-full"
                  style={{ background: ESTADOS[e] }}
                />
                {estadoLabel(lang, e)} <b className="tabular-nums">{n}</b>
                <span className="text-faint">({pct(n)}%)</span>
              </li>
            ))}
          </ul>
          <ul className="m-0 mt-12 grid list-none gap-5 p-0 sm:grid-cols-3">
            <Gap n={links.checked}>{s.linksChecked(links.withUrl)}</Gap>
            <Gap n={`${share(links.checked - links.failing, links.checked)}%`}>
              {s.linksOk}
            </Gap>
            <Gap n={links.failing}>{s.linksFailing}</Gap>
          </ul>
          <p className="mt-5 max-w-[60ch] text-sm leading-[1.6] text-faint">
            {links.lastChecked &&
              `${s.linksLast(fmt(links.lastChecked, longDate))} `}
            {s.statusHistory}
          </p>
        </section>

        <BarsLegend running={s.runningLegend} rest={s.restLegend} />
        <div className="mt-12 grid gap-16 min-[900px]:grid-cols-2">
          <section>
            <p className={kicker}>{s.whoKicker}</p>
            <h2 className={h2}>{s.whoTitle}</h2>
            <Bars
              ofTotal={s.ofTotal}
              rows={st.tipos.map(([k, n]) => [
                tipoLabel(lang, k),
                n,
                st.runningByTipo.get(k) ?? 0,
              ])}
            />
          </section>
          <section>
            <p className={kicker}>{s.temaKicker}</p>
            <h2 className={h2}>{s.temaTitle}</h2>
            <Bars
              ofTotal={s.ofTotal}
              rows={temasShown.map(([k, n]) => [
                temaLabel(lang, k),
                n,
                st.runningByTema.get(k) ?? 0,
              ])}
            />
            {st.temas.length > temasShown.length && (
              <p className="mt-3.5 ml-2 text-sm text-faint">
                {s.temaRest(st.temas.length - temasShown.length)}
              </p>
            )}
          </section>
        </div>

        <section id="apertura" className="mt-30 scroll-mt-24">
          <p className={kicker}>{s.openKicker}</p>
          <h2 className={h2}>{s.openTitle}</h2>
          <p className="mt-3 max-w-[60ch] text-[17px] leading-[1.6] text-muted">
            {s.openText}
          </p>
          <ul className="m-0 mt-9 grid list-none gap-5 p-0 sm:grid-cols-3">
            <Gap n={`${pct(st.openData)}%`}>
              {s.openData}
              <Link href={href("/recursos")} className={arrowLink}>
                {s.gapOpenCta}
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </Gap>
            <Gap n={`${pct(st.withRepo)}%`}>{s.openRepo}</Gap>
            <Gap n={st.fieldGuide}>{s.openFieldGuide}</Gap>
          </ul>
          <div className="mt-9 overflow-x-auto">
            <table className="w-full max-w-200 border-collapse text-left text-[15px]">
              <caption className="mb-3 text-left text-[15px] font-semibold">
                {s.openTableCaption}
              </caption>
              <thead>
                <tr className="border-b border-line text-[13px] text-muted">
                  <th scope="col" className="py-2 pr-4 font-semibold">
                    {s.openTableWho}
                  </th>
                  {[s.openTableTotal, s.openTableData, s.openTableRepo].map(
                    (h) => (
                      <th
                        key={h}
                        scope="col"
                        className="py-2 pr-4 text-right font-semibold"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {st.apertura.map((r) => (
                  <tr key={r.tipo ?? "-"} className="border-b border-line">
                    <th scope="row" className="py-2.5 pr-4 font-medium">
                      {tipoLabel(lang, r.tipo)}
                    </th>
                    <td className="py-2.5 pr-4 text-right text-muted tabular-nums">
                      {r.total}
                    </td>
                    <td className="py-2.5 pr-4 text-right tabular-nums">
                      <b className="font-semibold">{r.openData}</b>{" "}
                      <span className="text-faint">
                        ({share(r.openData, r.total)}%)
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-right tabular-nums">
                      <b className="font-semibold">{r.repo}</b>{" "}
                      <span className="text-faint">
                        ({share(r.repo, r.total)}%)
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-30">
          <p className={kicker}>{s.gapsKicker}</p>
          <h2 className={h2}>{s.gapsTitle}</h2>
          <ul className="m-0 mt-9 grid list-none gap-5 p-0 sm:grid-cols-2">
            <Gap n={st.empty.length}>
              {st.empty.length
                ? s.gapEmpty(
                    st.empty.length,
                    listFmt.format(st.empty.map((p) => p.name)),
                  )
                : s.gapEmptyNone}
              {st.empty.length > 0 && (
                <Link href={href("/sumar")} className={arrowLink}>
                  {s.gapEmptyCta}
                  <span className="arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              )}
            </Gap>
            <Gap n={st.noUrl}>{s.gapNoUrl}</Gap>
          </ul>
        </section>

        <p className="mt-24 max-w-[70ch] text-sm leading-[1.6] text-faint">
          {s.note}
        </p>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}

function Gap({
  n,
  children,
}: {
  n: number | string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-col rounded-3xl bg-soft p-6.5">
      <b className="font-display text-[40px] leading-none tracking-[-0.03em] tabular-nums">
        {n}
      </b>
      <p className="mt-2.5 mb-0 flex flex-col items-start text-[15px] leading-[1.55] text-body">
        {children}
      </p>
    </li>
  );
}
