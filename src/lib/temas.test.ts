import { describe, expect, it } from "vitest";
import {
  findTema,
  groupByTema,
  temaIndexable,
  temaRedirects,
  temaSlug,
} from "./temas";
import { TEMAS_VIEJOS } from "./temas-viejos";
import { TEMAS, type Project } from "./types";

const p = (o: Partial<Project>): Project =>
  ({
    id: o.slug ?? "x",
    slug: "x",
    name: "X",
    province_id: null,
    place: null,
    is_national: false,
    tipo: null,
    tema: null,
    description: null,
    description_en: null,
    url: null,
    maker: null,
    logo_url: null,
    status: "Activo",
    reviewed_on: null,
    repo_url: null,
    open_data: false,
    help_wanted: [],
    featured_month: null,
    likes: 0,
    ...o,
  }) as Project;

describe("temaSlug", () => {
  it("sin tildes, en minúsculas y con guiones", () => {
    expect(temaSlug("Datos abiertos")).toBe("datos-abiertos");
    expect(temaSlug("Trámites")).toBe("tramites");
    expect(temaSlug("Economía del conocimiento")).toBe(
      "economia-del-conocimiento",
    );
  });
});

describe("groupByTema", () => {
  const list = [
    p({
      slug: "a",
      name: "B",
      tema: "Reclamos",
      province_id: "santa-fe",
      status: "Archivado",
    }),
    p({
      slug: "b",
      name: "A",
      tema: "Reclamos",
      province_id: "santa-fe",
      description: "x",
    }),
    p({ slug: "c", name: "C", tema: "Reclamos", province_id: "cordoba" }),
    p({ slug: "d", name: "D", tema: "Trámites" }),
    p({ slug: "e", name: "E", tema: null }),
  ];
  const groups = groupByTema(list);

  it("ordena los temas por cantidad y deja afuera los que no tienen tema", () => {
    expect(groups.map((g) => g.tema)).toEqual(["Reclamos", "Trámites"]);
  });
  it("dentro del tema, primero los activos con descripción", () => {
    expect(groups[0].projects.map((x) => x.slug)).toEqual(["b", "c", "a"]);
    expect(groups[0].alive).toBe(2);
  });
  it("cuenta las provincias de más a menos", () => {
    expect(groups[0].provinces).toEqual([
      { id: "santa-fe", count: 2 },
      { id: "cordoba", count: 1 },
    ]);
  });
  it("findTema por slug", () => {
    expect(findTema(list, "tramites")?.tema).toBe("Trámites");
    expect(findTema(list, "no-existe")).toBeUndefined();
  });
});

describe("temas viejos", () => {
  it("cada uno lleva a un tema que existe, y ninguno sigue siendo un tema", () => {
    for (const [viejo, nuevo] of Object.entries(TEMAS_VIEJOS)) {
      expect(TEMAS).toContain(nuevo);
      expect(TEMAS).not.toContain(viejo);
    }
  });

  it("redirige en los dos idiomas", () => {
    const r = temaRedirects();
    expect(r).toHaveLength(Object.keys(TEMAS_VIEJOS).length * 2);
    expect(r).toContainEqual({
      source: "/tema/reciclaje",
      destination: "/tema/ambiente",
      permanent: true,
    });
    expect(r).toContainEqual({
      source: "/en/tema/economia-del-conocimiento",
      destination: "/en/tema/trabajo",
      permanent: true,
    });
  });
});

describe("temaIndexable", () => {
  it("pide 3 proyectos y deja afuera Otro", () => {
    const three = [{}, {}, {}];
    expect(temaIndexable({ tema: "Salud", projects: three })).toBe(true);
    expect(temaIndexable({ tema: "Salud", projects: [{}, {}] })).toBe(false);
    expect(temaIndexable({ tema: "Otro", projects: [...three, {}] })).toBe(
      false,
    );
  });
});
