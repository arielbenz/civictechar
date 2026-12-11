import type { MetadataRoute } from "next";
import { ARTICULOS, articuloModified } from "@/lib/articulos";
import { getOrganizations, getProjects, getProvinces } from "@/lib/data";
import { PROBLEMAS_ABIERTO } from "@/lib/flags";
import { lp } from "@/lib/i18n";
import { ORG_MIN_INDEX, withProjects } from "@/lib/organizations";
import { TEMA_MIN_INDEX, groupByTema } from "@/lib/temas";
import type { Project } from "@/lib/types";
import { SITE, lastReviewed } from "@/lib/seo";

type Entry = MetadataRoute.Sitemap[number];

/** Cada página en castellano y en inglés, y cada una avisa de la otra (hreflang). */
function both(path: string, extra: Omit<Entry, "url" | "alternates">): Entry[] {
  const languages = {
    "es-AR": `${SITE}${path === "/" ? "" : path}`,
    en: `${SITE}${lp("en", path)}`,
  };
  return [
    { url: languages["es-AR"] || SITE, alternates: { languages }, ...extra },
    { url: languages.en, alternates: { languages }, ...extra },
  ];
}

/** `lastModified` con la revisión más reciente de esos proyectos (nada, si ninguno tiene fecha). */
function touched(list: Project[]): Pick<Entry, "lastModified"> {
  const d = lastReviewed(list);
  return d ? { lastModified: d } : {};
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [provinces, projects, orgs] = await Promise.all([
    getProvinces(),
    getProjects(),
    getOrganizations(),
  ]);
  return [
    // La fecha es la de la revisión más reciente: le dice a Google cuándo vale la pena volver.
    ...both("/", {
      ...touched(projects),
      changeFrequency: "daily",
      priority: 1,
    }),
    ...(PROBLEMAS_ABIERTO
      ? both("/problemas", { changeFrequency: "daily", priority: 0.8 })
      : []),
    ...both("/proyecto-del-mes", { changeFrequency: "monthly", priority: 0.6 }),
    ...both("/sumar", { changeFrequency: "monthly", priority: 0.6 }),
    ...both("/colaborar", { changeFrequency: "yearly", priority: 0.5 }),
    ...both("/metodologia", { changeFrequency: "monthly", priority: 0.5 }),
    ...both("/datos", { changeFrequency: "monthly", priority: 0.6 }),
    ...both("/estadisticas", { changeFrequency: "weekly", priority: 0.6 }),
    ...both("/recursos", { changeFrequency: "monthly", priority: 0.5 }),
    // Artículos: el índice cambia cuando sale uno nuevo, y cada uno cuando se revisa.
    ...both("/articulos", {
      lastModified: ARTICULOS[0].published,
      changeFrequency: "monthly",
      priority: 0.6,
    }),
    ...ARTICULOS.flatMap((a) =>
      both(`/articulos/${a.slug}`, {
        lastModified: articuloModified(a),
        changeFrequency: "yearly",
        priority: 0.7,
      }),
    ),
    // Temas: el índice y los que tienen suficientes proyectos (los demás llevan noindex).
    ...both("/temas", { changeFrequency: "weekly", priority: 0.6 }),
    ...groupByTema(projects)
      .filter((g) => g.projects.length >= TEMA_MIN_INDEX)
      .flatMap((g) =>
        both(`/tema/${g.slug}`, {
          ...touched(g.projects),
          changeFrequency: "weekly",
          priority: 0.7,
        }),
      ),
    // Organizaciones: el directorio y las que tienen más de un proyecto (las demás llevan noindex).
    ...both("/organizaciones", { changeFrequency: "weekly", priority: 0.6 }),
    ...withProjects(orgs, projects)
      .filter((o) => o.projects.length >= ORG_MIN_INDEX)
      .flatMap((o) =>
        both(`/organizacion/${o.slug}`, {
          ...touched(o.projects),
          changeFrequency: "weekly",
          priority: 0.6,
        }),
      ),
    ...both("/legales", { changeFrequency: "yearly", priority: 0.2 }),
    // Solo las provincias con proyectos: las vacías llevan noindex (ver provincia/[id]/page.tsx).
    ...provinces
      .filter((p) => projects.some((x) => x.province_id === p.id))
      .flatMap((p) =>
        both(`/provincia/${p.id}`, {
          ...touched(projects.filter((x) => x.province_id === p.id)),
          changeFrequency: "weekly",
          priority: 0.7,
        }),
      ),
    // Solo las fichas con descripción: las demás llevan noindex (ver proyecto/[slug]/page.tsx).
    ...projects
      .filter((p) => p.description)
      .flatMap((p) =>
        both(`/proyecto/${p.slug}`, {
          ...(p.reviewed_on && { lastModified: p.reviewed_on }),
          changeFrequency: "monthly",
          priority: 0.6,
        }),
      ),
  ];
}
