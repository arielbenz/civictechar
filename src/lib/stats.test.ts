import { describe, expect, it } from "vitest";
import { per100k, projectStats } from "./stats";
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
