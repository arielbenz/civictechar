// Cruce con el Civic Tech Field Guide: baja sus fichas de la Argentina (activas e inactivas) de su API
// pública y las compara con los proyectos publicados y las organizaciones de la base. Escribe un informe
// en Markdown con lo que coincide, lo que hay que revisar a mano, lo que tienen ellos y falta acá (para la
// cobertura) y lo que hay acá y les falta a ellos (para mandarles).
//
// Uso: npm run cruce:field-guide                 (contra la base local, lee .env.local)
//      DATABASE_URL="<url de Neon>" npm run cruce:field-guide -- --out informe.md
//      npm run cruce:field-guide -- --json cruce.json   (además, el resultado completo en JSON)
//      npm run cruce:field-guide -- --sql enlaces.sql   (los links a cada registro, para una migración)
//
// Solo lee: no cambia nada en la base. La comparación está en src/lib/field-guide.ts (con tests).
// Necesita Node 22.18 o más nuevo, que carga TypeScript sin compilar.

import { writeFileSync } from "node:fs";
import postgres from "postgres";
import { crossReference } from "../src/lib/field-guide.ts";
import { databaseUrl } from "./env.mjs";

const GUIDE = "https://civictech.guide";
const SITE = "https://civictech.ar";

function arg(name) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
}

/** Todas las fichas de la Argentina del Field Guide, de a 100 (el máximo que da la API). */
async function fetchGuide() {
  const all = [];
  for (let offset = 0; ; offset += 100) {
    const url = `${GUIDE}/api/v1/projects/search?country=Argentina&status=all&limit=100&offset=${offset}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok)
      throw new Error(`El Field Guide respondió ${res.status} en ${url}`);
    const { data, meta } = await res.json();
    all.push(...data);
    if (!data.length || all.length >= meta.total) return all;
  }
}

async function fetchLocal() {
  const sql = postgres(databaseUrl(), { max: 1 });
  try {
    const projects = await sql`
      select slug, name, url, repo_url from projects
      where review = 'publicado' order by name`;
    const orgs =
      await sql`select slug, name, url from organizations order by name`;
    return [
      ...projects.map((p) => ({
        kind: "proyecto",
        slug: p.slug,
        name: p.name,
        urls: [p.url, p.repo_url],
      })),
      ...orgs.map((o) => ({
        kind: "organizacion",
        slug: o.slug,
        name: o.name,
        urls: [o.url],
      })),
    ];
  } finally {
    await sql.end();
  }
}

const guideLink = (g) => `[${g.title}](${GUIDE}/projects/${g.slug})`;
const localLink = (i) =>
  `[${i.name}](${SITE}/${i.kind === "proyecto" ? "proyecto" : "organizacion"}/${i.slug})`;
const cell = (s) =>
  String(s ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\n/g, " ");
const KIND = { proyecto: "proyecto", organizacion: "organización" };
const REASON = { url: "link", nombre: "nombre", dominio: "dominio" };

function report(r, guideTotal, localTotal, day) {
  const lines = [
    `# Cruce con el Civic Tech Field Guide (${day})`,
    "",
    `- Fichas de la Argentina en el Field Guide: ${guideTotal}`,
    `- Proyectos y organizaciones en civictech.ar: ${localTotal}`,
    `- Coinciden: ${r.matches.length}`,
    `- A revisar (solo comparten el dominio): ${r.maybe.length}`,
    `- Solo en el Field Guide: ${r.onlyGuide.length}`,
    `- Proyectos de civictech.ar que no están en el Field Guide: ${r.onlyLocal.length}`,
    "",
    "## Coinciden",
    "",
    "Para enlazar cada ficha con su registro en el Field Guide.",
    "",
    "| Field Guide | civictech.ar | Tipo | Por |",
    "| --- | --- | --- | --- |",
    ...r.matches.map(
      (m) =>
        `| ${guideLink(m.guide)} | ${localLink(m.local)} | ${KIND[m.local.kind]} | ${REASON[m.reason]} |`,
    ),
    "",
    "## A revisar",
    "",
    "Comparten el dominio, pero puede ser otra cosa (por ejemplo, un proyecto de una organización que ya está).",
    "",
    "| Field Guide | Link | Parecido a |",
    "| --- | --- | --- |",
    ...r.maybe.map(
      (m) =>
        `| ${guideLink(m.guide)} | ${cell(m.guide.url)} | ${localLink(m.local)} |`,
    ),
    "",
    "## Solo en el Field Guide",
    "",
    "Candidatas para la cobertura: hay que ver si cumplen las condiciones de /metodologia (muchas son organizaciones, eventos o guías, que no entran como proyecto).",
    "",
    "| Field Guide | Estado | Tipo | Lugar | Link |",
    "| --- | --- | --- | --- | --- |",
    ...r.onlyGuide.map(
      (g) =>
        `| ${guideLink(g)} | ${cell(g.status)} | ${cell((g.projectTypes ?? []).join(", "))} | ${cell(g.location?.city)} | ${cell(g.url)} |`,
    ),
    "",
    "## Solo en civictech.ar",
    "",
    "Proyectos publicados acá que no aparecen en el Field Guide: para mandarles.",
    "",
    "| Proyecto | Link |",
    "| --- | --- |",
    ...r.onlyLocal.map(
      (i) => `| ${localLink(i)} | ${cell(i.urls.find(Boolean))} |`,
    ),
    "",
  ];
  return lines.join("\n");
}

const [guide, local] = await Promise.all([fetchGuide(), fetchLocal()]);
const result = crossReference(guide, local);
const day = new Date().toISOString().slice(0, 10);
const md = report(result, guide.length, local.length, day);

const out = arg("--out");
if (out) {
  writeFileSync(out, md);
  console.error(`✓ Informe en ${out}`);
} else {
  process.stdout.write(md);
}
const json = arg("--json");
if (json) {
  writeFileSync(json, JSON.stringify({ day, ...result }, null, 2));
  console.error(`✓ JSON en ${json}`);
}

// Los links de cada ficha a su registro allá, como filas para una migración (ver 0043_enlace_field_guide.sql).
// Solo los proyectos que coinciden: revisalos antes de cargarlos, y la guarda no pisa lo que ya tiene link.
const sqlOut = arg("--sql");
if (sqlOut) {
  const esc = (t) => String(t).replace(/'/g, "''");
  const rows = result.matches
    .filter((m) => m.local.kind === "proyecto")
    .map(
      (m) =>
        `  ('${esc(m.local.slug)}', '${GUIDE}/projects/${esc(m.guide.slug)}') -- ${REASON[m.reason]}: ${cell(m.guide.title)}`,
    );
  const sql = [
    "update projects set field_guide_url = v.url",
    "  from (values",
    rows
      .map((r, i) => (i < rows.length - 1 ? r.replace(") --", "), --") : r))
      .join("\n"),
    "  ) as v(slug, url)",
    " where projects.slug = v.slug and projects.field_guide_url is null;",
    "",
  ].join("\n");
  writeFileSync(sqlOut, sql);
  console.error(`✓ SQL en ${sqlOut} (${rows.length} fichas)`);
}
