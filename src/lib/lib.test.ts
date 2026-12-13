import { describe, expect, it } from "vitest";
import { en } from "./dict/en";
import { es } from "./dict/es";
import {
  countOf,
  descOf,
  formatRate,
  isLang,
  longMonthL,
  lp,
  otherLang,
} from "./i18n";
import { badLink, EMAIL_RE, normalize, shortMonth, UUID_RE } from "./types";

describe("lp: rutas por idioma", () => {
  it("en castellano deja la ruta igual", () => {
    expect(lp("es", "/sumar")).toBe("/sumar");
    expect(lp("es", "/")).toBe("/");
  });

  it("en inglés agrega /en", () => {
    expect(lp("en", "/sumar")).toBe("/en/sumar");
    expect(lp("en", "/")).toBe("/en");
    expect(lp("en", "/#mapa")).toBe("/en#mapa");
  });

  it("isLang y otherLang", () => {
    expect(isLang("es")).toBe(true);
    expect(isLang("fr")).toBe(false);
    expect(otherLang("es")).toBe("en");
    expect(otherLang("en")).toBe("es");
  });
});

describe("textos", () => {
  it("countOf", () => {
    const w = ["proyecto", "proyectos"] as const;
    expect(countOf(1, w)).toBe("1 proyecto");
    expect(countOf(0, w)).toBe("0 proyectos");
    expect(countOf(5, w)).toBe("5 proyectos");
  });

  it("UUID_RE", () => {
    expect(UUID_RE.test("11111111-2222-3333-4444-555555555555")).toBe(true);
    expect(UUID_RE.test("11111111-2222-3333-4444-55555555555")).toBe(false);
    expect(UUID_RE.test("x'; drop table projects;--")).toBe(false);
  });

  it("meses", () => {
    expect(shortMonth("2026-11-01")).toBe("nov 2026");
    expect(longMonthL("es", "2026-01-15")).toBe("enero 2026");
    expect(longMonthL("en", "2026-01-15")).toBe("January 2026");
  });

  it("normalize saca tildes y pasa a minúsculas", () => {
    expect(normalize("Córdoba")).toBe("cordoba");
    expect(normalize("TUCUMÁN")).toBe("tucuman");
    expect(normalize(null)).toBe("");
  });

  it("EMAIL_RE", () => {
    expect(EMAIL_RE.test("hola@civictech.ar")).toBe(true);
    expect(EMAIL_RE.test("hola@civictech")).toBe(false);
    expect(EMAIL_RE.test("hola civictech.ar")).toBe(false);
  });
});

describe("badLink: links que no se aceptan en los formularios", () => {
  it("rechaza protocolos que no son http(s)", () => {
    expect(badLink("javascript:alert(1)")).toBe(true);
    expect(badLink(" JavaScript:alert(1)")).toBe(true);
    expect(badLink("data:text/html,hola")).toBe(true);
    expect(badLink("ftp://x.ar")).toBe(true);
  });

  it("acepta http(s) y links sin protocolo", () => {
    expect(badLink("https://civictech.ar")).toBe(false);
    expect(badLink("HTTP://civictech.ar")).toBe(false);
    expect(badLink("civictech.ar/sumar")).toBe(false);
    expect(badLink("")).toBe(false);
  });
});

/** Recorre el diccionario y devuelve "ruta.de.la.clave" → texto. */
function flatten(o: unknown, prefix = ""): Record<string, unknown> {
  if (typeof o !== "object" || o === null) return { [prefix]: o };
  return Object.entries(o).reduce(
    (acc, [k, v]) => ({ ...acc, ...flatten(v, prefix ? `${prefix}.${k}` : k) }),
    {},
  );
}

describe("diccionarios", () => {
  // TypeScript ya controla que tengan las mismas claves; esto controla que no queden textos vacíos.
  it("ningún texto en inglés queda vacío si en castellano tiene contenido", () => {
    const esFlat = flatten(es);
    const enFlat = flatten(en);
    const vacios = Object.keys(esFlat).filter(
      (k) => esFlat[k] !== "" && enFlat[k] === "",
    );
    expect(vacios).toEqual([]);
  });
});

describe("descOf: descripción según el idioma", () => {
  const p = { description: "Mapa de baches", description_en: "Pothole map" };

  it("en castellano, siempre la original", () => {
    expect(descOf("es", p)).toEqual({
      text: "Mapa de baches",
      fallback: false,
    });
  });
  it("en inglés, la traducción", () => {
    expect(descOf("en", p)).toEqual({ text: "Pothole map", fallback: false });
  });
  it("en inglés sin traducción, la de castellano marcada", () => {
    expect(descOf("en", { ...p, description_en: null })).toEqual({
      text: "Mapa de baches",
      fallback: true,
    });
  });
  it("sin descripción no marca nada", () => {
    expect(descOf("en", { description: null, description_en: null })).toEqual({
      text: null,
      fallback: false,
    });
  });
});

describe("formatRate (proyectos cada 100 mil)", () => {
  it("un decimal desde 1, dos por debajo y nunca un 0 engañoso", () => {
    expect(formatRate("es", 2.34)).toBe("2,3");
    expect(formatRate("es", 0.43)).toBe("0,43");
    expect(formatRate("es", 0.046)).toBe("0,05");
    expect(formatRate("es", 0.004)).toBe("< 0,01");
    expect(formatRate("es", 0)).toBe("0,0");
    expect(formatRate("en", 0.43)).toBe("0.43");
  });
});
