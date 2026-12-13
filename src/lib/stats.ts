import { POPULATION } from "./population";
import {
  type Estado,
  type Project,
  type Province,
  type Tipo,
  isLocal,
} from "./types";

/** Una provincia en el ranking: población en millones (Censo 2022). */
export type ProvinceStat = {
  id: string;
  name: string;
  count: number;
  pop: number;
};

export type Stats = {
  total: number;
  national: number;
  active: number;
  provinces: ProvinceStat[];
  /** Provincias sin ningún proyecto. */
  empty: ProvinceStat[];
  estados: [Estado, number][];
  tipos: [Tipo | null, number][];
  temas: [string, number][];
  withRepo: number;
  openData: number;
  noUrl: number;
};

const ESTADO_ORDER: Estado[] = [
  "Activo",
  "Prototipo",
  "Pausado",
  "Sin novedades",
  "Archivado",
  "Sin revisar",
];

/** Cuenta y ordena de mayor a menor (y por nombre si empatan). */
function tally<K>(keys: K[]): [K, number][] {
  const m = new Map<K, number>();
  for (const k of keys) m.set(k, (m.get(k) ?? 0) + 1);
  return [...m].sort(
    (a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), "es"),
  );
}

/**
 * Los números de /estadisticas, con el mismo criterio que el mapa y el ranking de la home: cada proyecto
 * local cuenta en su provincia; los nacionales no, aunque tengan base en una (ver isLocal).
 */
export function projectStats(
  projects: Project[],
  provinces: Province[],
): Stats {
  const local = projects.filter(isLocal);
  const byProv = tally(local.map((p) => p.province_id!));
  const count = new Map(byProv);
  const stats = provinces.map((p) => ({
    id: p.id,
    name: p.name,
    count: count.get(p.id) ?? 0,
    pop: POPULATION[p.id] ?? 0,
  }));
  const estados = new Map(tally(projects.map((p) => p.status)));
  return {
    total: projects.length,
    national: projects.filter((p) => p.is_national).length,
    active: estados.get("Activo") ?? 0,
    provinces: stats,
    empty: stats.filter((p) => p.count === 0),
    estados: ESTADO_ORDER.filter((e) => estados.has(e)).map((e) => [
      e,
      estados.get(e)!,
    ]),
    tipos: tally(projects.map((p) => p.tipo)),
    temas: tally(projects.flatMap((p) => (p.tema ? [p.tema] : []))),
    withRepo: projects.filter((p) => p.repo_url).length,
    openData: projects.filter((p) => p.open_data).length,
    noUrl: projects.filter((p) => !p.url).length,
  };
}

/** Proyectos cada 100 mil habitantes. */
export const per100k = (p: ProvinceStat) =>
  p.pop > 0 ? p.count / (p.pop * 10) : 0;
