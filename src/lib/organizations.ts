/**
 * Organizaciones: quién hace los proyectos, como entidad (migración 0033). Sin base ni React,
 * para poder testearlo. La carga está en data.ts (getOrganizations).
 */
import type { Project } from "./types";

export const ORG_KINDS = [
  "Gobierno",
  "ONG",
  "Universidad",
  "Emprendimiento",
  "Comunidad",
  "Espacio político",
  "Organismo internacional",
] as const;
export type OrgKind = (typeof ORG_KINDS)[number];

/** Como viene de la base: los proyectos, por slug. */
export type Organization = {
  slug: string;
  name: string;
  kind: OrgKind;
  url: string | null;
  projects: string[];
};

/** Una organización con sus proyectos publicados ya resueltos. */
export type OrgWithProjects = Omit<Organization, "projects"> & {
  projects: Project[];
};

/** Desde cuántos proyectos la página de una organización se indexa (con uno solo, es flaca). */
export const ORG_MIN_INDEX = 2;

/**
 * Resuelve los proyectos de cada organización entre los publicados y deja afuera las que no
 * tienen ninguno (por ejemplo, si se despublicó su único proyecto).
 */
export function withProjects(
  orgs: Organization[],
  projects: Project[],
): OrgWithProjects[] {
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  return orgs
    .map((o) => ({
      ...o,
      projects: o.projects
        .map((s) => bySlug.get(s))
        .filter((p): p is Project => !!p)
        .sort((a, b) => a.name.localeCompare(b.name, "es")),
    }))
    .filter((o) => o.projects.length > 0);
}

/** Las organizaciones de un proyecto, en orden alfabético. */
export const orgsOf = (slug: string, orgs: Organization[]) =>
  orgs
    .filter((o) => o.projects.includes(slug))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

/** Agrupadas por tipo, en el orden de ORG_KINDS; dentro de cada tipo, las de más proyectos primero. */
export function groupByKind(orgs: OrgWithProjects[]) {
  return ORG_KINDS.map((kind) => ({
    kind,
    orgs: orgs
      .filter((o) => o.kind === kind)
      .sort(
        (a, b) =>
          b.projects.length - a.projects.length ||
          a.name.localeCompare(b.name, "es"),
      ),
  })).filter((g) => g.orgs.length > 0);
}

/** Una organización, lo justo para enlazarla desde una tarjeta. */
export type OrgLink = { slug: string; name: string };

/**
 * Las organizaciones de cada proyecto, por slug del proyecto y en orden alfabético: lo que necesitan
 * las tarjetas del mapa para el "Por …" con links.
 */
export function orgsByProject(orgs: Organization[]) {
  const out: Record<string, OrgLink[]> = {};
  for (const o of [...orgs].sort((a, b) => a.name.localeCompare(b.name, "es")))
    for (const p of o.projects)
      (out[p] ??= []).push({ slug: o.slug, name: o.name });
  return out;
}
