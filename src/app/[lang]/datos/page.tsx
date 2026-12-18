import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Kicker } from "@/components/brand";
import { CopyButton } from "@/components/copy-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getOgVersion, getProjects, getProvinces } from "@/lib/data";
import { COLUMNS, COLUMN_TYPES, DATA_DOI } from "@/lib/directory-export";
import { getDict, isLang, lp } from "@/lib/i18n";
import { TOOLS } from "@/lib/mcp";
import { JsonLd, REPO_URL, breadcrumbLd, datasetLd, pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/datos">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({
    lang,
    title: t.meta.datosTitle,
    description: t.meta.datosDescription,
    path: "/datos",
    ogVersion: await getOgVersion(),
  });
}

const linkCls = "link arrow-link inline-block text-[15px] font-semibold";
const codeCls =
  "m-0 overflow-x-auto rounded-2xl border border-line bg-soft p-5 font-mono text-[13px] leading-[1.7] text-ink";

/** Los ejemplos de código: el mismo código en los dos idiomas, solo cambia el título. */
const EXAMPLES = {
  curl: `curl -s "${SITE}/api/proyectos?provincia=santa-fe" \\
  | jq '.[] | select(.estado == "Activo") | .nombre'`,
  python: `import pandas as pd

df = pd.read_csv("${SITE}/api/proyectos.csv")
print(df["provincia"].value_counts())`,
  js: `const res = await fetch("${SITE}/api/proyectos");
const proyectos = await res.json();
for (const p of proyectos.filter((p) => p.buscan_ayuda.length > 0)) {
  console.log(\`\${p.nombre}: \${p.buscan_ayuda.join(", ")}\`);
}`,
} as const;

/** Cómo usar los datos abiertos del directorio: descargas, campos, ejemplos, licencia y cita. */
export default async function Page({ params }: PageProps<"/[lang]/datos">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const t = getDict(lang);
  const d = t.datos;
  const [projects, provinces] = await Promise.all([
    getProjects(),
    getProvinces(),
  ]);
  // El año de la cita es el de la revisión más nueva: new Date() no se puede usar al prerenderizar.
  const lastReview = projects.reduce(
    (max, p) => (p.reviewed_on && p.reviewed_on > max ? p.reviewed_on : max),
    "2026",
  );
  const year = Number(lastReview.slice(0, 4));
  const citation = d.licencia.cite(year, DATA_DOI);

  const downloads = [
    {
      title: d.descargar.json,
      text: d.descargar.jsonText,
      href: "/api/proyectos.json",
    },
    {
      title: d.descargar.csv,
      text: d.descargar.csvText,
      href: "/api/proyectos.csv",
    },
    { title: d.descargar.zenodo, text: d.descargar.zenodoText, href: DATA_DOI },
    {
      title: d.descargar.github,
      text: d.descargar.githubText,
      href: `${REPO_URL}/tree/datos`,
    },
  ];

  const sections: { id: keyof typeof d.sections; body: ReactNode }[] = [
    {
      id: "descargar",
      body: (
        <>
          <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
            {downloads.map((x) => (
              <li key={x.href} className="rounded-2xl border border-line p-5">
                <a href={x.href} className={linkCls}>
                  {x.title}{" "}
                  <span className="arrow arrow-out" aria-hidden="true">
                    ↗
                  </span>
                </a>
                <p className="mt-2 mb-0 text-[15px] leading-[1.6] text-muted">
                  {x.text}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-6 mb-3">{d.descargar.filtro}</p>
          <pre className={codeCls}>{`${SITE}/api/proyectos?provincia=santa-fe
${SITE}/api/proyectos.csv?tema=inundaciones&estado=activo
${SITE}/feed.xml?tema=transparencia`}</pre>
          <details className="mt-4">
            <summary className="cursor-pointer text-[15px] font-semibold">
              {d.descargar.ids}
            </summary>
            <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
              {provinces.map((p) => (
                <li key={p.id} className="text-[14px]">
                  <code className="rounded-md bg-soft px-1.5 py-0.5 font-mono text-[13px]">
                    {p.id}
                  </code>{" "}
                  <span className="text-muted">{p.name}</span>
                </li>
              ))}
            </ul>
          </details>
        </>
      ),
    },
    {
      id: "campos",
      body: (
        <>
          <p className="mt-0 mb-6">{d.campos.intro}</p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[15px] leading-[1.55]">
              <thead>
                <tr className="border-b border-line text-[13px] text-muted">
                  <th scope="col" className="py-2 pr-4 font-semibold">
                    {d.campos.field}
                  </th>
                  <th
                    scope="col"
                    className="hidden py-2 pr-4 font-semibold sm:table-cell"
                  >
                    {d.campos.type}
                  </th>
                  <th scope="col" className="py-2 font-semibold">
                    {d.campos.desc}
                  </th>
                </tr>
              </thead>
              <tbody>
                {COLUMNS.map((c) => (
                  <tr key={c} className="border-b border-line align-top">
                    <th scope="row" className="py-3 pr-4 font-normal">
                      <code className="font-mono text-[13px] font-semibold text-ink">
                        {c}
                      </code>
                      {/* En pantallas chicas, el tipo va abajo del campo y la tabla queda en dos columnas. */}
                      <span className="mt-1 block text-[13px] text-muted sm:hidden">
                        {d.campos.types[COLUMN_TYPES[c]]}
                      </span>
                    </th>
                    <td className="hidden py-3 pr-4 whitespace-nowrap text-muted sm:table-cell">
                      {d.campos.types[COLUMN_TYPES[c]]}
                    </td>
                    <td className="py-3 wrap-anywhere">{d.campos.rows[c]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 mb-0">
            <Link href={lp(lang, "/metodologia#estados")} className={linkCls}>
              {d.campos.estadosLink}{" "}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </p>
        </>
      ),
    },
    {
      id: "ejemplos",
      body: (
        <>
          <p className="mt-0 mb-6">{d.ejemplos.intro}</p>
          {(Object.keys(EXAMPLES) as (keyof typeof EXAMPLES)[]).map((k) => (
            <figure key={k} className="m-0 mb-8">
              <figcaption className="mb-3 text-[15px] font-semibold text-ink">
                {d.ejemplos[k]}
              </figcaption>
              <pre className={codeCls}>{EXAMPLES[k]}</pre>
            </figure>
          ))}
        </>
      ),
    },
    {
      id: "mcp",
      body: (
        <>
          <p className="mt-0 mb-6">{d.mcp.intro}</p>
          <p className="mt-0 mb-3 text-[15px] font-semibold text-ink">
            {d.mcp.claude}
          </p>
          <pre className={codeCls}>
            {`claude mcp add --transport http civictech-ar ${SITE}/mcp`}
          </pre>
          <p className="mt-6 mb-3 text-[15px] font-semibold text-ink">
            {d.mcp.other}
          </p>
          <pre className={codeCls}>{`${SITE}/mcp`}</pre>
          <p className="mt-6 mb-2">{d.mcp.tools}</p>
          <ul className="m-0 flex list-disc flex-col gap-1.5 pl-6 marker:text-accent">
            {TOOLS.map((tool) => (
              <li key={tool.name}>
                <code className="font-mono text-[13px] font-semibold text-ink">
                  {tool.name}
                </code>
                : {d.mcp.list[tool.name]}
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      id: "licencia",
      body: (
        <>
          {d.licencia.body.map((p) => (
            <p key={p} className="mt-0 mb-4">
              {p}
            </p>
          ))}
          <blockquote className="m-0 mt-2 rounded-2xl border border-line bg-soft p-5 text-[15px] leading-[1.6] wrap-anywhere text-ink">
            {citation}
          </blockquote>
          <p className="mt-0 mb-0 flex flex-wrap items-center gap-x-6 gap-y-2">
            <CopyButton
              text={citation}
              label={d.licencia.copy}
              className="mt-4"
            />
            <Link href={lp(lang, "/legales")} className={`${linkCls} mt-4`}>
              {d.licencia.legales}{" "}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </p>
        </>
      ),
    },
    {
      id: "contanos",
      body: (
        <>
          <p className="mt-0 mb-4">{d.contanos.body}</p>
          <a href="mailto:hola@civictech.ar" className={linkCls}>
            {d.contanos.cta}{" "}
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </a>
        </>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbLd(lang, t.meta.datosTitle, "/datos"),
            datasetLd(projects),
          ],
        }}
      />
      <SiteHeader lang={lang} active="datos" />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{d.kicker}</Kicker>
        <h1 className="max-w-[16ch] font-display text-[clamp(40px,6vw,64px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {d.title}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {d.intro}
        </p>
        <p className="mt-4 text-[15px] font-semibold">
          {d.numbers(projects.length)}
        </p>

        <nav aria-label={d.tocLabel} className="mt-12">
          <ol className="m-0 flex list-none flex-wrap gap-2 p-0">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-sm font-medium no-underline"
                >
                  {d.sections[s.id]}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-16">
          {sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`h-${s.id}`}
              className="grid scroll-mt-24 grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-4 border-t border-line py-12 lg:grid-cols-[300px_minmax(0,1fr)]"
            >
              <h2
                id={`h-${s.id}`}
                className="m-0 font-display text-[26px] leading-[1.15] font-bold tracking-[-0.02em]"
              >
                {d.sections[s.id]}
              </h2>
              <div className="max-w-[76ch] min-w-0 text-[17px] leading-[1.7] text-body">
                {s.body}
              </div>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
