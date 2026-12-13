import { normalize } from "./types";

/** Los filtros del explorador que viajan en la URL (para compartir una búsqueda o volver a ella). */
export type Filters = {
  q: string;
  /** Tema tal como está en la base ("Datos abiertos"), o "todos". */
  tema: string;
  /** Quién lo hace ("Vecinos", "Gobierno"…), o "Todos". */
  tipo: string;
  /** Un autor puntual (desde "Ver todos sus proyectos"), o "". */
  who: string;
  activos: boolean;
  codigo: boolean;
  ayuda: boolean;
};

export const EMPTY_FILTERS: Filters = {
  q: "",
  tema: "todos",
  tipo: "Todos",
  who: "",
  activos: false,
  codigo: false,
  ayuda: false,
};

const FLAGS = ["activos", "codigo", "ayuda"] as const;

/** "Vivienda-y-barrios", "vivienda y barrios" y "Vivienda y barrios" son el mismo valor. */
const loose = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[-_+]+/g, " ")
    .trim()
    .toLowerCase();

/** El valor conocido que coincide sin mirar mayúsculas, tildes ni guiones (un link escrito a mano). */
const pick = (value: string, known: string[]) =>
  known.find((k) => loose(k) === loose(value));

/** Lee los filtros de `location.search`. Los valores que no existen (un tema viejo) se ignoran. */
export function readFilters(
  search: string,
  known: { temas: string[]; tipos: string[] },
): Filters {
  const p = new URLSearchParams(search);
  const tema = p.get("tema") ?? "";
  const tipo = p.get("quien") ?? "";
  return {
    q: (p.get("q") ?? "").slice(0, 100),
    tema: (tema && pick(tema, known.temas)) || "todos",
    tipo: (tipo && pick(tipo, known.tipos)) || "Todos",
    who: (p.get("por") ?? "").slice(0, 200),
    activos: p.get("activos") === "1",
    codigo: p.get("codigo") === "1",
    ayuda: p.get("ayuda") === "1",
  };
}

/** Escribe los filtros en una URL (saca los que están en su valor por defecto). */
export function writeFilters(url: URL, f: Filters) {
  const set = (k: string, v: string | null) =>
    v ? url.searchParams.set(k, v) : url.searchParams.delete(k);
  set("q", f.q.trim() || null);
  set("tema", f.tema !== "todos" ? f.tema : null);
  set("quien", f.tipo !== "Todos" ? f.tipo : null);
  set("por", f.who || null);
  for (const k of FLAGS) set(k, f[k] ? "1" : null);
  return url;
}

/**
 * Búsqueda por palabras: cada palabra tiene que aparecer en algún dato del proyecto ("reclamos
 * rosario" encuentra los de reclamos en Rosario). Sin tildes ni mayúsculas.
 */
export function matchesQuery(text: string, query: string) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const hay = normalize(text);
  return words.every((w) => hay.includes(w));
}
