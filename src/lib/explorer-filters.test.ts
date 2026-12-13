import { describe, expect, it } from "vitest";
import {
  EMPTY_FILTERS,
  matchesQuery,
  readFilters,
  writeFilters,
} from "./explorer-filters";

const known = {
  temas: ["Reclamos", "Datos abiertos"],
  tipos: ["Vecinos", "Gobierno"],
};

describe("matchesQuery", () => {
  const text =
    "Rosario Reporta · Reclamos · Rosario, Santa Fe · Mapa de baches";
  it("todas las palabras, en cualquier orden, sin tildes", () => {
    expect(matchesQuery(text, "reclamos rosario")).toBe(true);
    expect(matchesQuery(text, "SANTA   fe baches")).toBe(true);
    expect(matchesQuery("Trámites", "tramites")).toBe(true);
  });
  it("si falta una palabra, no", () => {
    expect(matchesQuery(text, "reclamos córdoba")).toBe(false);
  });
  it("vacía coincide con todo", () => {
    expect(matchesQuery(text, "  ")).toBe(true);
  });
});

describe("filtros en la URL", () => {
  it("ida y vuelta", () => {
    const f = {
      ...EMPTY_FILTERS,
      q: "baches",
      tema: "Datos abiertos",
      tipo: "Vecinos",
      activos: true,
    };
    const url = writeFilters(new URL("https://civictech.ar/?pagina=2"), f);
    expect(url.search).toBe(
      "?pagina=2&q=baches&tema=Datos+abiertos&quien=Vecinos&activos=1",
    );
    expect(readFilters(url.search, known)).toEqual(f);
  });
  it("los valores por defecto no ensucian la URL", () => {
    expect(
      writeFilters(
        new URL("https://civictech.ar/?q=x&activos=1"),
        EMPTY_FILTERS,
      ).search,
    ).toBe("");
  });
  it("ignora temas o tipos que no existen", () => {
    const f = readFilters("?tema=Inexistente&quien=Marcianos&codigo=1", known);
    expect(f.tema).toBe("todos");
    expect(f.tipo).toBe("Todos");
    expect(f.codigo).toBe(true);
  });
  it("acepta el tema sin mayúsculas, tildes ni espacios (un link escrito a mano)", () => {
    expect(readFilters("?tema=reclamos", known).tema).toBe("Reclamos");
    expect(readFilters("?tema=datos-abiertos", known).tema).toBe(
      "Datos abiertos",
    );
    expect(readFilters("?tema=DATOS+ABIERTOS", known).tema).toBe(
      "Datos abiertos",
    );
    expect(readFilters("?quien=gobierno", known).tipo).toBe("Gobierno");
    expect(readFilters("?tema=Récl%C3%A1mos", known).tema).toBe("Reclamos");
  });
});
