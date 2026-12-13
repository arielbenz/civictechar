import type { Metadata } from "next";
import Link from "next/link";
import { Kicker } from "@/components/brand";
import { CountUp } from "@/components/count-up";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StatsMap } from "@/components/stats-map";
import { getOgVersion, getProjects, getProvinces } from "@/lib/data";
import {
  estadoLabel,
  getDict,
  i18n,
  isLang,
  temaLabel,
  tipoLabel,
} from "@/lib/i18n";
import { JsonLd, breadcrumbLd, datasetLd, pageMeta } from "@/lib/seo";
import { DESAFIO_META, byRunning, provinceChallenge } from "@/lib/desafio";
import { projectStats } from "@/lib/stats";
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

/** Barras horizontales de una sola serie: nombre, barra y número. */
function Bars({ rows }: { rows: [string, number][] }) {
  const max = rows[0]?.[1] || 1;
  return (
    <ul className="m-0 mt-7 flex list-none flex-col gap-0.5 p-0">
      {rows.map(([name, n], i) => (
        <li
          key={name}
          className="grid min-h-8 grid-cols-[minmax(0,160px)_1fr_40px] items-center gap-3 px-2 text-sm"
        >
          <span className="truncate">{name}</span>
          <span className="relative h-3" aria-hidden="true">
            <span
              className="bar-grow absolute inset-y-0 left-0 min-w-0.5 rounded-r bg-accent"
              style={
                {
                  width: `${(n / max) * 100}%`,
                  "--i": i,
                } as React.CSSProperties
              }
            />
          </span>
          <span className="text-right font-semibold tabular-nums">{n}</span>
        </li>
      ))}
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
  const [projects, provinces] = await Promise.all([
    getProjects(),
    getProvinces(),
  ]);
  const st = projectStats(projects, provinces);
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
            datasetLd(projects),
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
        </section>

        <div className="mt-30 grid gap-16 min-[900px]:grid-cols-2">
          <section>
            <p className={kicker}>{s.whoKicker}</p>
            <h2 className={h2}>{s.whoTitle}</h2>
            <Bars rows={st.tipos.map(([k, n]) => [tipoLabel(lang, k), n])} />
          </section>
          <section>
            <p className={kicker}>{s.temaKicker}</p>
            <h2 className={h2}>{s.temaTitle}</h2>
            <Bars rows={temasShown.map(([k, n]) => [temaLabel(lang, k), n])} />
            {st.temas.length > temasShown.length && (
              <p className="mt-3.5 ml-2 text-sm text-faint">
                {s.temaRest(st.temas.length - temasShown.length)}
              </p>
            )}
          </section>
        </div>

        <section className="mt-30">
          <p className={kicker}>{s.gapsKicker}</p>
          <h2 className={h2}>{s.gapsTitle}</h2>
          <ul className="m-0 mt-9 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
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
            <Gap n={st.withRepo}>{s.gapRepo}</Gap>
            <Gap n={st.openData}>
              {s.gapOpen}
              <Link href={href("/recursos")} className={arrowLink}>
                {s.gapOpenCta}
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </Link>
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

function Gap({ n, children }: { n: number; children: React.ReactNode }) {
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
