import { describe, expect, it } from "vitest";
import { en } from "./dict/en";
import { es } from "./dict/es";
import {
  COLUMNS,
  COLUMN_TYPES,
  type DirectoryFilter,
  directoryRows,
  filterQuery,
  readDirectoryFilter,
  toCsv,
} from "./directory-export";
import type { Project } from "./types";

const project = (over: Partial<Project> = {}): Project => ({
  id: "1",
  slug: "cota-cero",
  name: "Cota Cero",
  province_id: "santa-fe",
  place: "Santa Fe",
  is_national: false,
  tipo: "Vecinos",
  tema: "Inundaciones",
  description: "Traduce la altura del Paraná a un nivel de aviso.",
  description_en: null,
  url: "https://cotacero.ar",
  maker: "Un vecino",
  logo_url: null,
  status: "Activo",
  reviewed_on: "2026-11-01",
  repo_url: null,
  open_data: true,
  help_wanted: ["Datos", "Difusión"],
  featured_month: null,
  likes: 3,
  ...over,
});

const provinces = [{ id: "santa-fe", name: "Santa Fe" }];

describe("directoryRows", () => {
  it("usa el nombre de la provincia y filtra por provincia", () => {
    const rows = directoryRows(
      [project(), project({ slug: "otro", province_id: "chaco" })],
      provinces,
      { provincia: "santa-fe" },
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ provincia: "Santa Fe", slug: "cota-cero" });
  });

  it("filtra por tema y estado, con o sin tildes, mayúsculas y guiones", () => {
    const projects = [
      project(),
      project({ slug: "b", tema: "Datos abiertos", status: "Sin revisar" }),
      project({ slug: "c", tema: null }),
    ];
    const slugs = (f: DirectoryFilter) =>
      directoryRows(projects, provinces, f).map((r) => r.slug);
    expect(slugs({ tema: "datos-abiertos" })).toEqual(["b"]);
    expect(slugs({ tema: "Datos Abiertos" })).toEqual(["b"]);
    expect(slugs({ estado: "sin-revisar" })).toEqual(["b"]);
    expect(slugs({ tema: "inundaciones", estado: "activo" })).toEqual([
      "cota-cero",
    ]);
    expect(slugs({ tema: "inundaciones", provincia: "chaco" })).toEqual([]);
    expect(slugs({})).toEqual(["cota-cero", "b", "c"]);
  });

  it("las columnas del CSV son las del JSON, en el mismo orden", () => {
    expect(COLUMNS).toEqual(
      Object.keys(directoryRows([project()], provinces)[0]),
    );
  });
});

describe("toCsv", () => {
  const lines = (csv: string) => csv.replace(/^﻿/, "").split("\r\n");

  it("arranca con la marca BOM y el encabezado, aunque no haya filas", () => {
    const csv = toCsv([]);
    expect(csv.startsWith("﻿")).toBe(true);
    expect(lines(csv)[0]).toBe(COLUMNS.join(","));
  });

  it("suma las organizaciones de cada proyecto al final, unidas con ;", () => {
    const rows = directoryRows(
      [project()],
      provinces,
      {},
      {
        "cota-cero": [
          { slug: "a", name: "Org A" },
          { slug: "b", name: "Org B" },
        ],
      },
    );
    expect(rows[0].organizaciones).toEqual(["Org A", "Org B"]);
    const [, row] = lines(toCsv(rows));
    expect(row.endsWith(",Org A; Org B")).toBe(true);
    expect(directoryRows([project()], provinces)[0].organizaciones).toEqual([]);
  });

  it("escribe sí/no, une listas y deja vacíos los null", () => {
    const [, row] = lines(toCsv(directoryRows([project()], provinces)));
    expect(row).toContain(",no,");
    expect(row).toContain(",sí,Datos; Difusión");
    expect(row).toContain("Un vecino,Inundaciones");
  });

  it("pone entre comillas lo que tiene comas, comillas o saltos de línea", () => {
    const [, row] = lines(
      toCsv(
        directoryRows(
          [project({ description: 'Mapa "colaborativo", con\nfotos' })],
          provinces,
        ),
      ),
    );
    expect(row).toContain('"Mapa ""colaborativo"", con\nfotos"');
  });

  it("evita que una planilla tome un valor como fórmula", () => {
    const [, row] = lines(
      toCsv(directoryRows([project({ name: "=HYPERLINK(1)" })], provinces)),
    );
    expect(row.startsWith("'=HYPERLINK(1),")).toBe(true);
  });
});

describe("la tabla de campos de /datos", () => {
  it("describe cada columna, y solo esas, en los dos idiomas", () => {
    for (const dict of [es, en]) {
      expect(Object.keys(dict.datos.campos.rows).sort()).toEqual(
        [...COLUMNS].sort(),
      );
    }
  });

  it("tiene el nombre de cada tipo en los dos idiomas", () => {
    for (const dict of [es, en]) {
      for (const type of Object.values(COLUMN_TYPES)) {
        expect(dict.datos.campos.types[type]).toBeTruthy();
      }
    }
  });
});

describe("readDirectoryFilter y filterQuery", () => {
  it("lee los filtros de la URL, deja afuera los vacíos y los vuelve a armar", () => {
    const f = readDirectoryFilter(
      new URL("https://x/api/proyectos?tema=Datos%20abiertos&estado=&lang=en"),
    );
    expect(f).toEqual({ tema: "Datos abiertos" });
    expect(filterQuery(f)).toBe("tema=Datos+abiertos");
    expect(filterQuery({})).toBe("");
  });
});
