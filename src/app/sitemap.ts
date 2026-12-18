import type { MetadataRoute } from "next";
import { ARTICULOS, articuloModified } from "@/lib/articulos";
import { getOrganizations, getProjects, getProvinces } from "@/lib/data";
import { PROBLEMAS_ABIERTO } from "@/lib/flags";
import { lp } from "@/lib/i18n";
import { ORG_MIN_INDEX, withProjects } from "@/lib/organizations";
import { groupByTema, temaIndexable } from "@/lib/temas";
import type { Project } from "@/lib/types";
import { SITE, lastReviewed } from "@/lib/seo";

type Entry = MetadataRoute.Sitemap[number];

/**
 * Cada página en castellano y en inglés, y cada una avisa de la otra (hreflang). Sin `priority` ni
 * `changeFrequency`: Google los ignora; lo que usa es `lastModified`.
 */
function both(
  path: string,
  extra: Omit<Entry, "url" | "alternates"> = {},
): Entry[] {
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
    }),
    ...(PROBLEMAS_ABIERTO ? both("/problemas") : []),
    ...both("/proyecto-del-mes"),
    ...both("/sumar"),
    ...both("/colaborar"),
    ...both("/metodologia"),
    ...both("/quienes-somos"),
    ...both("/datos"),
    ...both("/estadisticas"),
    ...both("/recursos"),
    // Artículos: el índice cambia cuando sale uno nuevo, y cada uno cuando se revisa.
    ...both("/articulos", {
      lastModified: ARTICULOS[0].published,
    }),
    ...ARTICULOS.flatMap((a) =>
      both(`/articulos/${a.slug}`, {
        lastModified: articuloModified(a),
      }),
    ),
    // Temas: el índice y los que tienen suficientes proyectos (los demás llevan noindex).
    ...both("/temas"),
    ...groupByTema(projects)
      .filter(temaIndexable)
      .flatMap((g) =>
        both(`/tema/${g.slug}`, {
          ...touched(g.projects),
        }),
      ),
    // Organizaciones: el directorio y las que tienen más de un proyecto (las demás llevan noindex).
    ...both("/organizaciones"),
    ...withProjects(orgs, projects)
      .filter((o) => o.projects.length >= ORG_MIN_INDEX)
      .flatMap((o) =>
        both(`/organizacion/${o.slug}`, {
          ...touched(o.projects),
        }),
      ),
    ...both("/legales"),
    // Solo las provincias con proyectos: las vacías llevan noindex (ver provincia/[id]/page.tsx).
    ...provinces
      .filter((p) => projects.some((x) => x.province_id === p.id))
      .flatMap((p) =>
        both(`/provincia/${p.id}`, {
          ...touched(projects.filter((x) => x.province_id === p.id)),
        }),
      ),
    // Solo las fichas con descripción: las demás llevan noindex (ver proyecto/[slug]/page.tsx).
    ...projects
      .filter((p) => p.description)
      .flatMap((p) =>
        both(`/proyecto/${p.slug}`, {
          ...(p.reviewed_on && { lastModified: p.reviewed_on }),
        }),
      ),
  ];
}
