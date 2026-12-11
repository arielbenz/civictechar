import type { Tipo } from "@/lib/types";

/**
 * Los números del informe 2026, fijos: los del directorio al 11/12/2026, sacados de /api/proyectos.
 * No se calculan en vivo a propósito: un informe se cita, y lo que se cita no puede cambiar.
 * Los números al día están en /estadisticas.
 */
export const INFORME_2026 = {
  /** Fecha del corte (AAAA-MM-DD). */
  corte: "2026-12-11",
  total: 160,
  organizaciones: 105,
  /** Activo o Prototipo. */
  vivos: 120,
  archivados: 25,
  /** Jurisdicciones (23 provincias y CABA) con al menos un proyecto. */
  jurisdicciones: 24,
  nacionales: 48,
  datosAbiertos: 50,
  conCodigo: 14,
  buscanAyuda: 9,
  /** Quién lo hace: proyectos y cuántos siguen andando, de más a menos. */
  quien: [
    { tipo: "Gobierno", total: 66, vivos: 59 },
    { tipo: "ONG", total: 31, vivos: 14 },
    { tipo: "Vecinos", total: 28, vivos: 21 },
    { tipo: "Ciencia ciudadana", total: 11, vivos: 7 },
    { tipo: "Universidad", total: 11, vivos: 9 },
    { tipo: "Emprendimiento", total: 7, vivos: 7 },
    { tipo: "Espacio político", total: 6, vivos: 3 },
  ] satisfies { tipo: Tipo; total: number; vivos: number }[],
  /** De los proyectos de gobiernos, cuántos son de datos abiertos y cuántos publican su código. */
  gobiernoDatosAbiertos: 26,
  gobiernoConCodigo: 1,
  /** Temas con más proyectos. */
  temas: [
    { tema: "Datos abiertos", slug: "datos-abiertos", total: 33 },
    { tema: "Participación", slug: "participacion", total: 17 },
    { tema: "Reclamos", slug: "reclamos", total: 17 },
    { tema: "Transparencia", slug: "transparencia", total: 13 },
    { tema: "Ambiente", slug: "ambiente", total: 11 },
    { tema: "Transporte", slug: "transporte", total: 10 },
  ],
  /** Provincias con más proyectos (cada uno cuenta en su provincia, también los nacionales con base en una). */
  masProyectos: [
    { id: "caba", total: 19 },
    { id: "santa-fe", total: 17 },
    { id: "buenos-aires", total: 8 },
  ],
  /** Proyectos cada 100 mil habitantes (Censo 2022): las de arriba y las de abajo del ranking. */
  porHabitanteArriba: [
    { id: "tierra-del-fuego", total: 3, cada100mil: 1.62 },
    { id: "la-pampa", total: 5, cada100mil: 1.39 },
    { id: "caba", total: 19, cada100mil: 0.61 },
  ],
  porHabitanteAbajo: [
    { id: "chaco", total: 2, cada100mil: 0.18 },
    { id: "cordoba", total: 5, cada100mil: 0.13 },
    { id: "buenos-aires", total: 8, cada100mil: 0.05 },
  ],
} as const;

/** Porcentaje redondeado: pct(66, 160) → 41. */
export const pct = (n: number, of: number) => Math.round((100 * n) / of);
