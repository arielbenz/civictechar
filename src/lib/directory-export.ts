/**
 * El directorio como dato abierto: las filas que devuelven /api/proyectos (JSON) y
 * /api/proyectos.csv, y la copia mensual que publica .github/workflows/datos-mensuales.yml.
 */
import type { OrgLink } from "./organizations";
import type { Project, Province } from "./types";

export const DATA_LICENSE = "CC BY-NC-SA 4.0 - citar civictech.ar";

/** El DOI de concepto de Zenodo: apunta siempre a la última copia mensual del directorio. */
export const DATA_DOI = "https://doi.org/10.5281/zenodo.24990587";

export function directoryRows(
  projects: Project[],
  provinces: Province[],
  province?: string | null,
  /** Las organizaciones de cada proyecto, por slug (orgsByProject). */
  orgs: Record<string, OrgLink[]> = {},
) {
  const name = (id: string | null) =>
    id ? (provinces.find((p) => p.id === id)?.name ?? id) : null;
  return projects
    .filter((p) => !province || p.province_id === province)
    .map((p) => ({
      nombre: p.name,
      slug: p.slug,
      provincia: name(p.province_id),
      provincia_id: p.province_id,
      lugar: p.place,
      alcance_nacional: p.is_national,
      quien: p.tipo,
      hecho_por: p.maker,
      tema: p.tema,
      descripcion: p.description,
      descripcion_en: p.description_en,
      estado: p.status,
      revisado: p.reviewed_on,
      url: p.url,
      repositorio: p.repo_url,
      datos_abiertos: p.open_data,
      buscan_ayuda: p.help_wanted,
      // Al final, así las columnas de antes no cambian de lugar en el CSV.
      organizaciones: (orgs[p.slug] ?? []).map((o) => o.name),
    }));
}

export type DirectoryRow = ReturnType<typeof directoryRows>[number];

/** Las columnas del CSV, en el orden del JSON (el test chequea que sean las mismas). */
export const COLUMNS: (keyof DirectoryRow)[] = [
  "nombre",
  "slug",
  "provincia",
  "provincia_id",
  "lugar",
  "alcance_nacional",
  "quien",
  "hecho_por",
  "tema",
  "descripcion",
  "descripcion_en",
  "estado",
  "revisado",
  "url",
  "repositorio",
  "datos_abiertos",
  "buscan_ayuda",
  "organizaciones",
];

/** El tipo de cada columna, para la tabla de /datos (los textos salen del diccionario). */
export const COLUMN_TYPES: Record<
  keyof DirectoryRow,
  "texto" | "texto o null" | "sí/no" | "fecha o null" | "lista"
> = {
  nombre: "texto",
  slug: "texto",
  provincia: "texto o null",
  provincia_id: "texto o null",
  lugar: "texto o null",
  alcance_nacional: "sí/no",
  quien: "texto o null",
  hecho_por: "texto o null",
  tema: "texto o null",
  descripcion: "texto o null",
  descripcion_en: "texto o null",
  estado: "texto",
  revisado: "fecha o null",
  url: "texto o null",
  repositorio: "texto o null",
  datos_abiertos: "sí/no",
  buscan_ayuda: "lista",
  organizaciones: "lista",
};

/** Un valor como celda de CSV (RFC 4180): comillas si hace falta y "sí"/"no" para los booleanos. */
function cell(v: unknown) {
  let s =
    v === null || v === undefined
      ? ""
      : typeof v === "boolean"
        ? v
          ? "sí"
          : "no"
        : Array.isArray(v)
          ? v.join("; ")
          : String(v);
  // Una planilla toma como fórmula lo que empieza con = + - @: se antepone un apóstrofo.
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Las filas en CSV, con los mismos nombres de columna que el JSON. Arranca con la marca BOM
 * para que Excel lo abra en UTF-8 (si no, las tildes salen mal).
 */
export function toCsv(rows: DirectoryRow[]) {
  const lines = [
    COLUMNS.join(","),
    ...rows.map((r) => COLUMNS.map((c) => cell(r[c])).join(",")),
  ];
  return "﻿" + lines.join("\r\n") + "\r\n";
}
