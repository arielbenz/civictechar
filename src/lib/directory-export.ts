/**
 * El directorio como dato abierto: las filas que devuelven /api/proyectos (JSON) y
 * /api/proyectos.csv, y la copia mensual que publica .github/workflows/datos-mensuales.yml.
 */
import type { OrgLink } from "./organizations";
import type { Project, Province } from "./types";

export const DATA_LICENSE = "CC BY-NC-SA 4.0 - citar civictech.ar";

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
