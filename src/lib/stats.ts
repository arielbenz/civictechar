import { enMarcha } from "./desafio";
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
  /** Cuántos siguen en marcha (Activo o Prototipo), en total, por quién lo hace y por tema. */
  running: number;
  runningByTipo: Map<Tipo | null, number>;
  runningByTema: Map<string, number>;
  /** Cuántos tienen su registro en el Civic Tech Field Guide. */
  fieldGuide: number;
  /** Apertura por quién lo hace: cuántos son, cuántos publican datos abiertos y cuántos su código. */
  apertura: {
    tipo: Tipo | null;
    total: number;
    openData: number;
    repo: number;
  }[];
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
    running: projects.filter((p) => enMarcha(p.status)).length,
    runningByTipo: new Map(
      tally(projects.filter((p) => enMarcha(p.status)).map((p) => p.tipo)),
    ),
    runningByTema: new Map(
      tally(
        projects.flatMap((p) => (p.tema && enMarcha(p.status) ? [p.tema] : [])),
      ),
    ),
    fieldGuide: projects.filter((p) => p.field_guide_url).length,
    apertura: tally(projects.map((p) => p.tipo)).map(([tipo, total]) => {
      const mine = projects.filter((p) => p.tipo === tipo);
      return {
        tipo,
        total,
        openData: mine.filter((p) => p.open_data).length,
        repo: mine.filter((p) => p.repo_url).length,
      };
    }),
  };
}

/** Un punto de la curva de crecimiento: el día y cuántos proyectos había publicados al terminar ese día. */
export type GrowthPoint = { date: string; total: number };

/**
 * Cómo creció el directorio: cuántos proyectos publicados había al final de cada día, desde el primero
 * hasta `today` (AAAA-MM-DD, en UTC). Los que no tienen fecha de publicación (los datos de demo) no
 * cuentan; si no hay ninguno, la curva viene vacía. Con más de 120 días va por semana, así no se llena
 * de puntos.
 */
export function growthSeries(projects: Project[], today: string) {
  const days = projects
    .flatMap((p) => (p.published_at ? [p.published_at.slice(0, 10)] : []))
    .sort();
  if (!days.length) return { points: [] as GrowthPoint[], lastWeek: 0 };
  const dayMs = 86_400_000;
  const toMs = (d: string) => Date.parse(`${d}T00:00:00Z`);
  const start = toMs(days[0]);
  const end = Math.max(toMs(today), toMs(days[days.length - 1]));
  const step = (end - start) / dayMs > 120 ? 7 : 1;
  const points: GrowthPoint[] = [];
  let i = 0;
  for (let t = start; ; t += step * dayMs) {
    const last = t >= end;
    const date = new Date(last ? end : t).toISOString().slice(0, 10);
    while (i < days.length && days[i] <= date) i++;
    points.push({ date, total: i });
    if (last) break;
  }
  const weekAgo = new Date(end - 7 * dayMs).toISOString().slice(0, 10);
  return {
    points,
    /** Cuántos se publicaron en los últimos 7 días. */
    lastWeek: days.filter((d) => d > weekAgo).length,
  };
}

/** Proyectos cada 100 mil habitantes. */
export const per100k = (p: ProvinceStat) =>
  p.pop > 0 ? p.count / (p.pop * 10) : 0;
