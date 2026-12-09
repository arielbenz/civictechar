import { describe, expect, it } from "vitest";
import {
  type Organization,
  checkOrg,
  groupByKind,
  orgSlug,
  orgsByProject,
  orgsOf,
  withProjects,
} from "./organizations";
import type { Project } from "./types";

const project = (slug: string, name = slug) =>
  ({ slug, name }) as unknown as Project;

const orgs: Organization[] = [
  {
    slug: "chequeado",
    name: "Chequeado",
    kind: "ONG",
    url: null,
    projects: ["tuits", "chequeo"],
  },
  { slug: "acij", name: "ACIJ", kind: "ONG", url: null, projects: ["caminos"] },
  {
    slug: "conicet",
    name: "CONICET",
    kind: "Universidad",
    url: null,
    projects: ["geovin", "despublicado"],
  },
  {
    slug: "vacia",
    name: "Vacía",
    kind: "Gobierno",
    url: null,
    projects: ["despublicado"],
  },
];
const published = [
  project("tuits", "Tuits borrados"),
  project("chequeo", "Chequeo Colectivo"),
  project("caminos", "Caminos de la Villa"),
  project("geovin", "GeoVin"),
];

describe("withProjects", () => {
  it("resuelve los proyectos publicados, en orden alfabético, y saca las organizaciones sin ninguno", () => {
    const r = withProjects(orgs, published);
    expect(r.map((o) => o.slug)).toEqual(["chequeado", "acij", "conicet"]);
    expect(r[0].projects.map((p) => p.name)).toEqual([
      "Chequeo Colectivo",
      "Tuits borrados",
    ]);
    expect(r[2].projects.map((p) => p.slug)).toEqual(["geovin"]);
  });
});

describe("orgsOf", () => {
  it("devuelve las organizaciones de un proyecto, en orden alfabético", () => {
    const two: Organization[] = [
      { ...orgs[0], projects: ["caminos"] },
      orgs[1],
    ];
    expect(orgsOf("caminos", two).map((o) => o.name)).toEqual([
      "ACIJ",
      "Chequeado",
    ]);
    expect(orgsOf("nada", orgs)).toEqual([]);
  });
});

describe("groupByKind", () => {
  it("agrupa en el orden de los tipos y pone primero las de más proyectos", () => {
    const g = groupByKind(withProjects(orgs, published));
    expect(g.map((x) => x.kind)).toEqual(["ONG", "Universidad"]);
    expect(g[0].orgs.map((o) => o.slug)).toEqual(["chequeado", "acij"]);
  });
});

describe("orgsByProject", () => {
  it("arma, por proyecto, sus organizaciones en orden alfabético", () => {
    const two: Organization[] = [
      { ...orgs[0], projects: ["caminos"] },
      orgs[1],
    ];
    expect(orgsByProject(two)).toEqual({
      caminos: [
        { slug: "acij", name: "ACIJ" },
        { slug: "chequeado", name: "Chequeado" },
      ],
    });
  });
});

describe("orgSlug y checkOrg", () => {
  it("arma el slug sin tildes ni signos", () => {
    expect(orgSlug("Fundación Vía Libre")).toBe("fundacion-via-libre");
    expect(orgSlug("R'lyeh Hacklab")).toBe("r-lyeh-hacklab");
  });

  const ok = { name: "Chequeado", kind: "ONG", url: "", description: "" };
  it("acepta una organización bien cargada, con o sin sitio", () => {
    expect(checkOrg(ok)).toBeNull();
    expect(checkOrg({ ...ok, url: "https://chequeado.com" })).toBeNull();
    // Sin protocolo se completa al guardar.
    expect(checkOrg({ ...ok, url: "chequeado.com" })).toBeNull();
  });

  it("rechaza nombre, tipo, sitio o descripción inválidos", () => {
    expect(checkOrg({ ...ok, name: " A " })).toMatch(/nombre/);
    expect(checkOrg({ ...ok, name: "¡¿!" })).toMatch(/letra/);
    expect(checkOrg({ ...ok, kind: "Empresa" })).toMatch(/tipo/);
    expect(checkOrg({ ...ok, url: "javascript:alert(1)" })).toMatch(/http/);
    expect(checkOrg({ ...ok, description: "x".repeat(281) })).toMatch(/280/);
  });
});
