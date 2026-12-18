import { TEMAS_VIEJOS } from "./temas-viejos";
import { normalize, type Project } from "./types";

/** Desde cuántos proyectos un tema tiene página indexable (con menos, es contenido flaco). */
export const TEMA_MIN_INDEX = 3;

/**
 * Si la página de un tema se indexa (y entra al sitemap): con pocos proyectos es flaca, y "Otro" es un
 * cajón de sastre que nadie busca. La misma regla para el sitemap y el noindex, así no se desfasan.
 */
export const temaIndexable = (g: { tema: string; projects: unknown[] }) =>
  g.projects.length >= TEMA_MIN_INDEX && g.tema !== "Otro";

/** "Datos abiertos" → "datos-abiertos". */
export const temaSlug = (tema: string) =>
  normalize(tema)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export type TemaGroup = {
  tema: string;
  slug: string;
  projects: Project[];
  /** Cuántos siguen andando (Activo o Prototipo). */
  alive: number;
  /** Las provincias donde hay proyectos de este tema, de más a menos. */
  provinces: { id: string; count: number }[];
};

const isAlive = (p: Project) =>
  p.status === "Activo" || p.status === "Prototipo";

/**
 * Los proyectos agrupados por tema, del tema con más proyectos al de menos. Dentro de cada uno,
 * primero los que siguen andando y los que tienen descripción.
 */
export function groupByTema(projects: Project[]): TemaGroup[] {
  const map = new Map<string, Project[]>();
  for (const p of projects)
    if (p.tema) map.set(p.tema, [...(map.get(p.tema) ?? []), p]);
  return [...map.entries()]
    .map(([tema, list]) => {
      const sorted = [...list].sort(
        (a, b) =>
          Number(isAlive(b)) - Number(isAlive(a)) ||
          Number(!!b.description) - Number(!!a.description) ||
          a.name.localeCompare(b.name, "es"),
      );
      const prov = new Map<string, number>();
      for (const p of list)
        if (p.province_id)
          prov.set(p.province_id, (prov.get(p.province_id) ?? 0) + 1);
      return {
        tema,
        slug: temaSlug(tema),
        projects: sorted,
        alive: list.filter(isAlive).length,
        provinces: [...prov.entries()]
          .map(([id, count]) => ({ id, count }))
          .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id)),
      };
    })
    .sort(
      (a, b) =>
        b.projects.length - a.projects.length ||
        a.tema.localeCompare(b.tema, "es"),
    );
}

/** El grupo de un slug, o undefined si ningún proyecto tiene ese tema. */
export const findTema = (projects: Project[], slug: string) =>
  groupByTema(projects).find((g) => g.slug === slug);

/** Las redirecciones de las páginas de los temas viejos a las del tema que los reemplazó (ver temas-viejos.ts). */
export const temaRedirects = () =>
  Object.entries(TEMAS_VIEJOS).flatMap(([viejo, nuevo]) =>
    ["", "/en"].map((pre) => ({
      source: `${pre}/tema/${temaSlug(viejo)}`,
      destination: `${pre}/tema/${temaSlug(nuevo)}`,
      permanent: true,
    })),
  );
