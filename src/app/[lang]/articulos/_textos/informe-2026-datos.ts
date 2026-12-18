import type { Tipo } from "@/lib/types";

/**
 * Los números del informe 2026, fijos: los del directorio al 18/12/2026 (la primera versión, del 11/12, tenía 160 proyectos), sacados de /api/proyectos.
 * No se calculan en vivo a propósito: un informe se cita, y lo que se cita no puede cambiar.
 * Los números al día están en /estadisticas.
 */
export const INFORME_2026 = {
  /** Fecha del corte (AAAA-MM-DD). */
  corte: "2026-12-18",
  total: 211,
  organizaciones: 121,
  /** Activo o Prototipo. */
  vivos: 165,
  archivados: 25,
  /** Todavía sin revisar por nadie (el resto se revisó entre noviembre y diciembre de 2026). */
  sinRevisar: 2,
  /** Jurisdicciones (23 provincias y CABA) con al menos un proyecto. */
  jurisdicciones: 24,
  nacionales: 71,
  datosAbiertos: 75,
  conCodigo: 14,
  buscanAyuda: 10,
  /** Quién lo hace: proyectos y cuántos siguen andando, de más a menos. */
  quien: [
    { tipo: "Gobierno", total: 76, vivos: 68 },
    { tipo: "Vecinos", total: 45, vivos: 36 },
    { tipo: "ONG", total: 39, vivos: 21 },
    { tipo: "Ciencia ciudadana", total: 21, vivos: 16 },
    { tipo: "Universidad", total: 13, vivos: 10 },
    { tipo: "Emprendimiento", total: 9, vivos: 9 },
    { tipo: "Espacio político", total: 8, vivos: 5 },
  ] satisfies { tipo: Tipo; total: number; vivos: number }[],
  /** De los proyectos de gobiernos, cuántos son de datos abiertos y cuántos publican su código. */
  gobiernoDatosAbiertos: 30,
  gobiernoConCodigo: 1,
  /** Temas con más proyectos. */
  temas: [
    { tema: "Datos abiertos", slug: "datos-abiertos", total: 38 },
    { tema: "Transparencia", slug: "transparencia", total: 24 },
    { tema: "Participación", slug: "participacion", total: 21 },
    { tema: "Reclamos", slug: "reclamos", total: 20 },
    { tema: "Ambiente", slug: "ambiente", total: 17 },
    { tema: "Transporte", slug: "transporte", total: 12 },
  ],
  /** Provincias con más proyectos (cada uno cuenta en su provincia, también los nacionales con base en una). */
  masProyectos: [
    { id: "caba", total: 21 },
    { id: "santa-fe", total: 17 },
    { id: "buenos-aires", total: 16 },
  ],
  /** Proyectos cada 100 mil habitantes (Censo 2022): las de arriba y las de abajo del ranking. */
  porHabitanteArriba: [
    { id: "tierra-del-fuego", total: 3, cada100mil: 1.62 },
    { id: "la-pampa", total: 5, cada100mil: 1.39 },
    { id: "catamarca", total: 4, cada100mil: 0.93 },
  ],
  porHabitanteAbajo: [
    { id: "salta", total: 3, cada100mil: 0.21 },
    { id: "cordoba", total: 6, cada100mil: 0.16 },
    { id: "buenos-aires", total: 16, cada100mil: 0.09 },
  ],
  /** La CABA, que tiene más proyectos que ninguna, y su puesto en el ranking por habitante (de 24). */
  capital: { id: "caba", total: 21, cada100mil: 0.67, puesto: 5 },
} as const;

/** Los números de quien lo hace: quien("ONG") → { tipo, total, vivos }. */
export const quien = (tipo: Tipo) =>
  INFORME_2026.quien.find((q) => q.tipo === tipo)!;

/** Porcentaje redondeado: pct(66, 160) → 41. */
export const pct = (n: number, of: number) => Math.round((100 * n) / of);
