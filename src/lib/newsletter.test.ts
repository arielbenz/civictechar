import { describe, expect, it } from "vitest";
import {
  type Issue,
  issueHtml,
  issueMail,
  oneClickUrl,
  reminderMail,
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

describe("issueHtml", () => {
  it("usa la imagen de la ficha como cabecera y los links del idioma", () => {
    const html = issueHtml(base, "en", SITE, "tok");
    expect(html).toContain(
      `src="${SITE}/en/proyecto/mapa-rosario/opengraph-image"`,
    );
    expect(html).toContain(`href="${SITE}/en/proyecto/mapa-rosario"`);
    expect(html).toContain(`${SITE}/en/newsletter/baja?token=tok`);
    expect(html).toContain("See the project");
    expect(html).toContain('<html lang="en">');
  });

  it("escapa los textos que vienen de la base", () => {
    const issue = {
      ...base,
      intro: "<b>hola</b>\nchau",
      project: { ...base.project, name: 'A & B "<script>"' },
    };
    const html = issueHtml(issue, "es", SITE, "t");
    expect(html).not.toContain("<script>");
    expect(html).toContain("A &amp; B &quot;&lt;script&gt;&quot;");
    expect(html).toContain("&lt;b&gt;hola&lt;/b&gt;<br>chau");
  });

  it("no enlaza un sitio que no sea http(s)", () => {
    const issue = {
      ...base,
      project: { ...base.project, url: "javascript:alert(1)" },
    };
    const html = issueHtml(issue, "es", SITE, "t");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("Visitar el sitio");
  });

  it("muestra la ayuda que buscan solo si hay", () => {
    expect(issueHtml(base, "es", SITE, "t")).not.toContain("Buscan ayuda");
    const issue = {
      ...base,
      project: { ...base.project, help_wanted: ["Diseño"] },
    };
    expect(issueHtml(issue, "es", SITE, "t")).toContain("diseño");
  });

  it("issueMail trae las dos versiones", () => {
    const m = issueMail(base, "es", SITE, "t");
    expect(m.html).toContain("<!DOCTYPE html>");
    expect(m.text).not.toContain("<");
  });
});

describe("reminderMail", () => {
  const s = {
    month: "2026-12-01",
    featured: null,
    started: false,
    subscribers: 3,
  };

  it("pide elegir el proyecto del mes si falta", () => {
    const m = reminderMail(s, SITE)!;
    expect(m.subject).toBe("Falta elegir el proyecto del mes de diciembre");
    expect(m.text).toContain("Diciembre todavía no tiene");
    expect(m.text).toContain("hay 3 suscriptores esperando");
    expect(m.text).toContain(`${SITE}/admin/proyecto-del-mes`);
  });

  it("pide mandar el newsletter si ya hay proyecto y no salió", () => {
    const m = reminderMail({ ...s, featured: "Boti" }, SITE)!;
    expect(m.subject).toBe("Falta mandar el newsletter de diciembre");
    expect(m.text).toContain("es Boti");
  });

  it("no molesta si ya salió o si no hay a quién mandarle", () => {
    expect(
      reminderMail({ ...s, featured: "Boti", started: true }, SITE),
    ).toBeNull();
    expect(
      reminderMail({ ...s, featured: "Boti", subscribers: 0 }, SITE),
    ).toBeNull();
  });
});
