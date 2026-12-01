import type { MetadataRoute } from "next";
import { getProjects, getProvinces } from "@/lib/data";
import { PROBLEMAS_ABIERTO } from "@/lib/flags";
import { lp } from "@/lib/i18n";
import { SITE } from "@/lib/seo";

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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [provinces, projects] = await Promise.all([
    getProvinces(),
    getProjects(),
  ]);
  return [
    ...both("/", { changeFrequency: "daily", priority: 1 }),
    ...(PROBLEMAS_ABIERTO
      ? both("/problemas", { changeFrequency: "daily", priority: 0.8 })
      : []),
    ...both("/proyecto-del-mes", { changeFrequency: "monthly", priority: 0.6 }),
    ...both("/sumar", { changeFrequency: "monthly", priority: 0.6 }),
    ...both("/colaborar", { changeFrequency: "yearly", priority: 0.5 }),
    ...both("/estadisticas", { changeFrequency: "weekly", priority: 0.6 }),
    ...both("/recursos", { changeFrequency: "monthly", priority: 0.5 }),
    ...both("/legales", { changeFrequency: "yearly", priority: 0.2 }),
    // Solo las provincias con proyectos: las vacías llevan noindex (ver provincia/[id]/page.tsx).
    ...provinces
      .filter((p) => projects.some((x) => x.province_id === p.id))
      .flatMap((p) =>
        both(`/provincia/${p.id}`, {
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
