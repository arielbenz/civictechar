import { describe, expect, it } from "vitest";
import { getDict } from "./i18n";
import {
  checkEmail,
  checkProblem,
  checkProject,
  checkReport,
  type ProjectInput,
} from "./validate";

const er = getDict("es").errors;
const en = getDict("en").errors;

const project: ProjectInput = {
  name: "Cota Cero",
  url: "https://cotacero.ar",
  description: "Traduce la altura del Paraná a un nivel de aviso para tu casa.",
  province_id: "santa-fe",
  place: "Santa Fe",
  tema: "Inundaciones",
  tipo: "Vecinos",
  status: "Activo",
  help_wanted: [],
  open_data: false,
  repo_url: "",
  maker: "",
  maker_url: "",
  role: "autor",
  submitter_name: "",
  email: "ana@example.org",
};

describe("checkProject", () => {
  it("acepta un proyecto completo", () => {
    expect(checkProject(project, er)).toBeNull();
  });

  it("junta todo lo que falta en un mensaje y marca esos campos", () => {
    const r = checkProject(
      { ...project, name: " ", url: "", email: "no-es-un-mail" },
      er,
    );
    expect(r?.fields).toEqual(["name", "url", "email"]);
    expect(r?.error).toBe(er.missing([er.fName, er.fLink, er.fEmail]));
  });

  it("la descripción, hasta 160 caracteres", () => {
    expect(
      checkProject({ ...project, description: "x".repeat(160) }, er),
    ).toBeNull();
    expect(
      checkProject({ ...project, description: "x".repeat(161) }, er),
    ).toEqual({ error: er.descLong, fields: ["description"] });
  });

  it("marca los links que no son http(s)", () => {
    expect(
      checkProject(
        {
          ...project,
          url: "javascript:alert(1)",
          repo_url: "ftp://x.org",
          maker_url: "data:text/html,hola",
        },
        er,
      ),
    ).toEqual({ error: er.badLink, fields: ["url", "repo_url", "maker_url"] });
  });

  it("rechaza tipos y pedidos de ayuda que no existen", () => {
    expect(
      checkProject({ ...project, tipo: "Otro" as ProjectInput["tipo"] }, er),
    ).toEqual({ error: er.pickWho });
    expect(checkProject({ ...project, help_wanted: ["Plata"] }, er)).toEqual({
      error: er.badHelp,
    });
  });

  it("los mensajes salen en el idioma de la página", () => {
    expect(checkProject({ ...project, name: "" }, en)?.error).toBe(
      en.missing([en.fName]),
    );
  });
});

describe("checkReport", () => {
  const report = {
    kind: "link" as const,
    message: "El link cambió",
    email: "",
    is_member: false,
  };
  it("acepta un aviso sin mail", () => {
    expect(checkReport(report, er)).toBeNull();
  });
  it("pide el tipo y un mensaje de 5 a 600 caracteres, sin contar espacios", () => {
    expect(checkReport({ ...report, kind: "" }, er)?.fields).toEqual(["kind"]);
    expect(checkReport({ ...report, message: "  hola  " }, er)).toEqual({
      error: er.reportMessage,
      fields: ["message"],
    });
    expect(
      checkReport({ ...report, message: "x".repeat(601) }, er)?.error,
    ).toBe(er.tooLong);
  });
  it("el mail es opcional, pero si viene tiene que ser válido", () => {
    expect(checkReport({ ...report, email: "nope" }, er)?.fields).toEqual([
      "email",
    ]);
    expect(checkReport({ ...report, email: " a@b.org " }, er)).toBeNull();
  });
});

describe("checkProblem", () => {
  it("mide sin los espacios de las puntas", () => {
    expect(
      checkProblem(
        { title: "  Colectivos  ", description: "  No pasa nunca.  " },
        er,
      ),
    ).toBeNull();
    expect(
      checkProblem(
        { title: `  ${"x".repeat(80)}  `, description: "Diez letras" },
        er,
      ),
    ).toBeNull();
    expect(
      checkProblem({ title: "x".repeat(81), description: "Diez letras" }, er),
    ).toEqual({ error: er.tooLong });
    expect(
      checkProblem({ title: "Hola", description: "Diez letras" }, er),
    ).toEqual({ error: er.tellUs });
  });
});

describe("checkEmail", () => {
  it("acepta con espacios alrededor, rechaza lo que no es un mail", () => {
    expect(checkEmail(" ana@example.org ", er)).toBeNull();
    expect(checkEmail("ana@", er)).toEqual({ error: er.email });
  });
});
