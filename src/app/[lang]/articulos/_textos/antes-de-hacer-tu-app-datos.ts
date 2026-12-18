/**
 * Los números de "Antes de hacer tu app", fijos: los del directorio al 18/12/2026, sacados de
 * /api/proyectos. Como en el informe, no se calculan en vivo: el texto los comenta uno por uno.
 */
export const ANTES_DE_HACER = {
  /** Fecha del corte (AAAA-MM-DD). */
  corte: "2026-12-18",
  total: 212,
  /** Activo o Prototipo. */
  vivos: 166,
  /** Fichas que dicen qué ayuda buscan (difusión, financiamiento, testeo, datos…). */
  buscanAyuda: 11,
  conCodigo: 14,
  /** Los temas con 6 proyectos o más: cuántos tienen y cuántos siguen andando (la etiqueta en inglés sale de temaLabel). */
  temas: [
    { tema: "Datos abiertos", total: 38, vivos: 32 },
    { tema: "Transparencia", total: 24, vivos: 20 },
    { tema: "Participación", total: 21, vivos: 14 },
    { tema: "Reclamos", total: 20, vivos: 17 },
    { tema: "Ambiente", total: 17, vivos: 11 },
    { tema: "Transporte", total: 12, vivos: 11 },
    { tema: "Biodiversidad", total: 10, vivos: 9 },
    { tema: "Patrimonio", total: 9, vivos: 9 },
    { tema: "Inundaciones", total: 8, vivos: 4 },
    { tema: "Seguridad", total: 7, vivos: 3 },
    { tema: "Animales", total: 6, vivos: 6 },
    { tema: "Desinformación", total: 6, vivos: 2 },
    { tema: "Trámites", total: 6, vivos: 5 },
    { tema: "Vivienda y barrios", total: 6, vivos: 3 },
  ],
} as const;

/** Porcentaje redondeado: pct(14, 21) → 67. */
export const pct = (n: number, of: number) => Math.round((100 * n) / of);
