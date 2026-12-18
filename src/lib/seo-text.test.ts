import { describe, expect, it } from "vitest";
import {
  BRAND,
  DESC_MAX,
  TITLE_MAX,
  clipWords,
  fitTitle,
  clipSentences,
  projectDescription,
  projectTitle,
  provinceDescription,
  provinceTitle,
} from "./seo-text";

const full = (t: string | { absolute: string }) =>
  typeof t === "string" ? t + BRAND : t.absolute;

describe("fitTitle", () => {
  it("usa el primero que entra con la marca", () => {
    expect(fitTitle(["corto", "otro"])).toBe("corto");
  });
  it("sin marca si ninguno entra con ella", () => {
    const long = "x".repeat(50);
    expect(fitTitle([long])).toEqual({ absolute: long });
  });
  it("recorta el último si nada entra", () => {
    const t = fitTitle(["palabra ".repeat(20)]);
    expect(full(t).length).toBeLessThanOrEqual(TITLE_MAX);
    expect(full(t).endsWith("…")).toBe(true);
  });
});

describe("projectTitle", () => {
  it("nombre, tema y lugar, con CABA corto", () => {
    expect(
      projectTitle("es", "Boti", "Trámites", "Ciudad de Buenos Aires"),
    ).toBe("Boti · Trámites en CABA");
    expect(
      projectTitle(
        "en",
        "Boti",
        "Government services",
        "Ciudad de Buenos Aires",
      ),
    ).toBe("Boti · Government services in CABA");
  });
  it("nunca pasa de 60 con la marca incluida", () => {
    const cases: [string, string | null, string][] = [
      [
        "Calidad del aire en escuelas porteñas",
        "Ambiente",
        "Ciudad de Buenos Aires",
      ],
      [
        "Mapa Abierto de la Villa 31",
        "Barrios populares",
        "Barrio Padre Mugica",
      ],
      ["Mapa de Transparencia del Estado", "Transparencia", "la Argentina"],
      [
        "Un nombre larguísimo que no entra de ninguna manera en un título",
        null,
        "Rosario",
      ],
    ];
    for (const [n, t, w] of cases)
      expect(full(projectTitle("es", n, t, w)).length).toBeLessThanOrEqual(
        TITLE_MAX,
      );
  });
  it("prefiere sacar la marca antes que el tema y el lugar", () => {
    expect(
      projectTitle(
        "es",
        "Mapa de entrerrianos desaparecidos",
        "Memoria",
        "Entre Ríos",
      ),
    ).toEqual({
      absolute: "Mapa de entrerrianos desaparecidos · Memoria en Entre Ríos",
    });
  });
});

const plainTitle = (...a: Parameters<typeof projectTitle>) => {
  const t = projectTitle(...a);
  return typeof t === "string" ? t : t.absolute;
};

describe("projectTitle sin repetir", () => {
  it("no repite el lugar si el nombre ya lo dice", () => {
    expect(
      plainTitle(
        "es",
        "Desiertos de noticias en la Argentina",
        "Desinformación",
        "la Argentina",
      ),
    ).toBe("Desiertos de noticias en la Argentina · Desinformación");
    expect(
      plainTitle("es", "Presupuesto participativo de Posadas", null, "Posadas"),
    ).toBe("Presupuesto participativo de Posadas");
    expect(
      plainTitle(
        "es",
        "Portal de Datos Justicia Argentina",
        "Transparencia",
        "la Argentina",
      ),
    ).toBe("Portal de Datos Justicia Argentina · Transparencia");
  });
  it('saca "Provincia de" y el tema Otro', () => {
    expect(
      plainTitle(
        "es",
        "Foro de Ideas",
        "Participación",
        "Provincia de Tucumán",
      ),
    ).toBe("Foro de Ideas · Participación en Tucumán");
    expect(plainTitle("es", "Remo litoral", "Otro", "Rosario")).toBe(
      "Remo litoral en Rosario",
    );
    expect(plainTitle("en", "Remo litoral", "Other", "Rosario")).toBe(
      "Remo litoral in Rosario",
    );
  });
});

describe("projectDescription", () => {
  it("completa las descripciones cortas con quién y dónde", () => {
    expect(
      projectDescription(
        "es",
        "El chatbot de la Ciudad de Buenos Aires.",
        "Gobierno de la Ciudad",
        "CABA",
      ),
    ).toBe(
      "El chatbot de la Ciudad de Buenos Aires. Lo hace Gobierno de la Ciudad, en CABA.",
    );
    expect(projectDescription("en", "A city chatbot", null, "CABA")).toBe(
      "A city chatbot. A civic tech project in CABA.",
    );
  });
  it("deja las largas como están (recortadas si hace falta)", () => {
    const long = "palabra ".repeat(30).trim();
    const d = projectDescription("es", long, "X", "Y");
    expect(d.length).toBeLessThanOrEqual(DESC_MAX);
    expect(d).not.toContain("Lo hace");
  });
});

describe("provincias", () => {
  it("título con la cantidad, sin pasarse", () => {
    expect(provinceTitle("es", "Córdoba", 4)).toBe(
      "Tecnología cívica en Córdoba: 4 proyectos",
    );
    expect(provinceTitle("en", "Chaco", 1)).toBe(
      "Civic tech in Chaco: 1 project",
    );
    expect(
      full(provinceTitle("es", "Ciudad de Buenos Aires", 17)).length,
    ).toBeLessThanOrEqual(TITLE_MAX);
  });
  it("descripción con proyectos por nombre", () => {
    expect(
      provinceDescription("es", "Santa Fe", [
        "Cota Cero",
        "Reporty",
        "Tiny Santa Fe",
        "Otro",
      ]),
    ).toBe(
      "4 proyectos de tecnología cívica en Santa Fe, como Cota Cero, Reporty y Tiny Santa Fe.",
    );
    expect(provinceDescription("en", "Chaco", ["Uno"])).toContain(
      "1 civic tech project in Chaco: Uno.",
    );
    expect(
      provinceDescription("es", "X", []).startsWith("Todavía no hay"),
    ).toBe(true);
  });
  it("las descripciones no pasan de 155", () => {
    const names = [
      "Un proyecto con un nombre largo",
      "Otro proyecto con nombre largo",
      "Y un tercero bastante largo",
    ];
    expect(
      provinceDescription("es", "Ciudad de Buenos Aires", names).length,
    ).toBeLessThanOrEqual(DESC_MAX);
  });
});

describe("clipWords", () => {
  it("corta en palabra entera", () => {
    expect(clipWords("hola mundo cruel", 12)).toBe("hola mundo…");
  });
});

describe("clipSentences", () => {
  it("corta en la última oración que entra", () => {
    const t =
      "Mapa de la obra pública nacional con proyectos, montos y avance por territorio. Se actualiza a diario y tiene un formulario para proponer obras nuevas.";
    expect(clipSentences(t, 120)).toBe(
      "Mapa de la obra pública nacional con proyectos, montos y avance por territorio.",
    );
  });
  it("si la primera oración no entra, corta por palabra", () => {
    const t = "Una sola oración muy larga ".repeat(10).trim() + ".";
    const out = clipSentences(t, 100);
    expect(out.endsWith("…")).toBe(true);
    expect(out.length).toBeLessThanOrEqual(100);
  });
});
