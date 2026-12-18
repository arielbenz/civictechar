import { describe, expect, it } from "vitest";
import { growthSeries, per100k, projectStats } from "./stats";
import type { Project } from "./types";

const base: Project = {
  id: "1",
  slug: "a",
  name: "A",
  province_id: "santa-fe",
  place: null,
  is_national: false,
  tipo: "Vecinos",
  tema: "Reclamos",
  description: null,
  description_en: null,
  url: "https://a.ar",
  maker: null,
  logo_url: null,
  status: "Activo",
  reviewed_on: null,
  repo_url: null,
  open_data: false,
  help_wanted: [],
  featured_month: null,
  likes: 0,
};
const p = (o: Partial<Project>): Project => ({ ...base, ...o });

const provinces = [
  { id: "santa-fe", name: "Santa Fe" },
  { id: "la-rioja", name: "La Rioja" },
  { id: "caba", name: "Ciudad de Buenos Aires" },
];

describe("projectStats", () => {
  const s = projectStats(
    [
      p({ id: "1" }),
      p({ id: "2", status: "Pausado", tema: "Ambiente", url: null }),
      p({
        id: "3",
        province_id: "caba",
        is_national: true,
        tipo: "ONG",
        repo_url: "https://github.com/x/y",
        open_data: true,
      }),
    ],
    provinces,
  );

  it("cuenta por provincia como la home: los nacionales no suman, aunque tengan base en una", () => {
    expect(s.provinces.find((x) => x.id === "santa-fe")?.count).toBe(2);
    expect(s.provinces.find((x) => x.id === "caba")?.count).toBe(0);
    expect(s.national).toBe(1);
    expect(s.empty.map((x) => x.id).sort()).toEqual(["caba", "la-rioja"]);
  });

  it("un nacional sin provincia no suma en ninguna", () => {
    const t = projectStats(
      [p({ id: "9", is_national: true, province_id: null })],
      provinces,
    );
    expect(t.provinces.every((x) => x.count === 0)).toBe(true);
    expect(t.national).toBe(1);
  });

  it("ordena los estados como en el mapa y los temas de mayor a menor", () => {
    expect(s.estados).toEqual([
      ["Activo", 2],
      ["Pausado", 1],
    ]);
    expect(s.temas[0]).toEqual(["Reclamos", 2]);
    expect(s.tipos[0]).toEqual(["Vecinos", 2]);
  });

  it("cuenta código, datos abiertos y links que faltan", () => {
    expect(s.total).toBe(3);
    expect(s.active).toBe(2);
    expect(s.withRepo).toBe(1);
    expect(s.openData).toBe(1);
    expect(s.noUrl).toBe(1);
  });

  it("per100k usa la población en millones", () => {
    expect(per100k({ id: "x", name: "X", count: 3, pop: 0.3 })).toBe(1);
    expect(per100k({ id: "x", name: "X", count: 3, pop: 0 })).toBe(0);
  });
});

describe("en marcha y apertura", () => {
  const s = projectStats(
    [
      p({
        id: "1",
        open_data: true,
        field_guide_url: "https://civictech.guide/projects/a",
      }),
      p({ id: "2", status: "Prototipo", repo_url: "https://github.com/a/b" }),
      p({ id: "3", status: "Archivado", tipo: "ONG", open_data: true }),
      p({ id: "4", status: "Sin novedades", tipo: "ONG", tema: null }),
    ],
    provinces,
  );

  it("cuenta los que siguen en marcha, en total, por quién y por tema", () => {
    expect(s.running).toBe(2);
    expect(s.runningByTipo.get("Vecinos")).toBe(2);
    expect(s.runningByTipo.get("ONG")).toBeUndefined();
    expect(s.runningByTema.get("Reclamos")).toBe(2);
  });

  it("abre los datos abiertos y el código por quién lo hace", () => {
    expect(s.apertura).toEqual([
      { tipo: "ONG", total: 2, openData: 1, repo: 0 },
      { tipo: "Vecinos", total: 2, openData: 1, repo: 1 },
    ]);
    expect(s.fieldGuide).toBe(1);
  });
});

describe("growthSeries", () => {
  const at = (id: string, published_at: string | null) =>
    p({ id, published_at });

  it("acumula día por día hasta hoy y cuenta los de la última semana", () => {
    const g = growthSeries(
      [
        at("1", "2026-11-28T10:00:00Z"),
        at("2", "2026-11-28T12:00:00Z"),
        at("3", "2026-11-30T09:00:00Z"),
        at("4", "2026-12-05 18:00:00+00"),
        at("5", null),
      ],
      "2026-12-06",
    );
    expect(g.points[0]).toEqual({ date: "2026-11-28", total: 2 });
    expect(g.points[2]).toEqual({ date: "2026-11-30", total: 3 });
    expect(g.points.at(-1)).toEqual({ date: "2026-12-06", total: 4 });
    expect(g.points).toHaveLength(9);
    expect(g.lastWeek).toBe(2);
  });

  it("sin fechas de publicación viene vacía", () => {
    expect(growthSeries([at("1", null)], "2026-12-06")).toEqual({
      points: [],
      lastWeek: 0,
    });
  });

  it("con más de 120 días va por semana y termina en hoy", () => {
    const g = growthSeries([at("1", "2026-01-01T00:00:00Z")], "2026-12-06");
    expect(g.points[1].date).toBe("2026-01-08");
    expect(g.points.at(-1)).toEqual({ date: "2026-12-06", total: 1 });
  });
});
