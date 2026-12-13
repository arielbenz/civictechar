import { type Estado, type Project, inProvince } from "./types";

/**
 * El desafío de las provincias: que cada una tenga al menos 3 proyectos en marcha. Lo muestran la home
 * (al lado del ranking), /estadisticas (la tabla de las 24) y la página de cada provincia que no llega.
 */
export const DESAFIO_META = 3;

/**
 * Los estados que cuentan como "en marcha": el proyecto sigue andando. No cuentan los pausados, los que
 * no tienen novedades ni los archivados, aunque sigan en el mapa.
 */
export const EN_MARCHA: readonly Estado[] = ["Activo", "Prototipo"];

export const enMarcha = (status: Estado) => EN_MARCHA.includes(status);

export type DesafioRow = {
  id: string;
  name: string;
  /** Proyectos en marcha (los que cuentan para el desafío). */
  running: number;
  /** Todos los proyectos de la provincia, en cualquier estado. */
  total: number;
  /** Cuántos faltan para llegar a la meta (0 si ya llegó). */
  missing: number;
};

/**
 * Cómo está cada provincia en el desafío, en el orden en que vienen. Cuenta como en el ranking: cada
 * proyecto local en su provincia; los nacionales no, aunque tengan base en una (ver isLocal).
 */
export function provinceChallenge(
  projects: Pick<Project, "province_id" | "is_national" | "status">[],
  provinces: { id: string; name: string }[],
): DesafioRow[] {
  return provinces.map(({ id, name }) => {
    const here = projects.filter((p) => inProvince(p, id));
    const running = here.filter((p) => enMarcha(p.status)).length;
    return {
      id,
      name,
      running,
      total: here.length,
      missing: Math.max(0, DESAFIO_META - running),
    };
  });
}

/** Primero las que más proyectos en marcha tienen; si empatan, por nombre. */
export function byRunning(a: DesafioRow, b: DesafioRow) {
  return b.running - a.running || a.name.localeCompare(b.name, "es");
}
