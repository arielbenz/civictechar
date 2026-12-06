import { describe, expect, it } from "vitest";
import {
  type Issue,
  issueMail,
  oneClickUrl,
  unsubscribeUrl,
} from "./newsletter";

const SITE = "https://civictech.ar";
const base: Issue = {
  month: "2026-12-01",
  where: "Rosario, Santa Fe",
  project: {
    slug: "mapa-rosario",
    name: "Mapa de Rosario",
    description: "Un mapa de la ciudad.",
    description_en: null,
    url: "https://example.org",
    maker: "Juan",
    help_wanted: [],
  },
};

describe("issueMail", () => {
  it("arma el mail en castellano con la ficha y la baja", () => {
    const m = issueMail(base, "es", SITE, "tok");
    expect(m.subject).toBe("Proyecto del mes de diciembre: Mapa de Rosario");
    expect(m.text).toContain("de Rosario, Santa Fe.");
    expect(m.text).toContain("Un mapa de la ciudad.");
    expect(m.text).toContain("Lo hace: Juan");
    expect(m.text).toContain(`${SITE}/proyecto/mapa-rosario`);
    expect(m.text).toContain(`${SITE}/newsletter/baja?token=tok`);
    expect(m.text).not.toContain("Buscan ayuda");
  });

  it("en inglés usa las rutas /en y marca la descripción sin traducir", () => {
    const m = issueMail(base, "en", SITE, "tok");
    expect(m.subject).toBe(
      "Project of the month for December: Mapa de Rosario",
    );
    expect(m.text).toContain("Un mapa de la ciudad. (in Spanish)");
    expect(m.text).toContain(`${SITE}/en/proyecto/mapa-rosario`);
    expect(m.text).toContain(`${SITE}/en/newsletter/baja?token=tok`);
  });

  it("usa la descripción en inglés si está", () => {
    const issue = {
      ...base,
      project: { ...base.project, description_en: "A city map." },
    };
    const m = issueMail(issue, "en", SITE, "tok");
    expect(m.text).toContain("A city map.");
    expect(m.text).not.toContain("(in Spanish)");
  });

  it("suma la ayuda que buscan, traducida, y la intro arriba de todo", () => {
    const issue = {
      ...base,
      intro: "  Un saludo de fin de año.  ",
      project: { ...base.project, help_wanted: ["Programación", "Datos"] },
    };
    const es = issueMail(issue, "es", SITE, "t");
    expect(es.text.startsWith("Un saludo de fin de año.\n")).toBe(true);
    expect(es.text).toContain("Buscan ayuda con: programación, datos.");
    const en = issueMail(issue, "en", SITE, "t");
    expect(en.text).toContain("help with: programming, data.");
  });

  it("no deja líneas vacías de datos que faltan", () => {
    const issue = {
      ...base,
      project: { ...base.project, maker: null, url: null, description: null },
    };
    const m = issueMail(issue, "es", SITE, "t");
    expect(m.text).not.toContain("Lo hace");
    expect(m.text).not.toContain("Sitio:");
    expect(m.text).not.toContain("\n\n\n");
  });
});

describe("links de baja", () => {
  it("escapa el token", () => {
    expect(unsubscribeUrl(SITE, "es", "a b")).toBe(
      `${SITE}/newsletter/baja?token=a%20b`,
    );
    expect(oneClickUrl(SITE, "x")).toBe(`${SITE}/api/newsletter/baja?token=x`);
  });
});
