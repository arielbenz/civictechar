import { describe, expect, it } from "vitest";
import type { Suggestion } from "./ai-suggest";
import {
  ago,
  cycle,
  type Draft,
  editsFor,
  noticeMailto,
  withSuggestion,
} from "./moderation";

const draft = (over: Partial<Draft> = {}): Draft => ({
  entity: "project",
  id: "p1",
  title: "Mapa de Arbolado",
  url: "arboladocba.ar",
  description: "Mapa de los árboles de la ciudad.",
  description_en: "",
  province_id: "cordoba",
  city: "Córdoba",
  tema: "Ambiente",
  tipo: null,
  status: "Activo",
  repo_url: "",
  maker: "Ana Pérez",
  maker_url: "linkedin.com/in/anaperez",
  open_data: true,
  help_wanted: [],
  email: "ana@example.org",
  submitter_name: "Ana",
  role: "autor",
  created_at: "2026-12-01T12:00:00Z",
  dupOf: null,
  checked: false,
  organizations: [],
  ...over,
});

const suggestion = (over: Partial<Suggestion> = {}): Suggestion => ({
  resumen: "",
  actividad: "activo",
  evidencia: "",
  es_civictech: true,
  status: null,
  tipo: null,
  tema: "",
  province_id: "santa-fe",
  place: "Rosario",
  description: "Mapa colaborativo del arbolado de Rosario.",
  description_en: "",
  posible_repetido: null,
  avisos: [],
  ...over,
});

describe("editsFor", () => {
  it("un proyecto guarda el lugar como place y, sin tipo, queda como Vecinos", () => {
    expect(editsFor(draft())).toEqual({
      name: "Mapa de Arbolado",
      url: "arboladocba.ar",
      description: "Mapa de los árboles de la ciudad.",
      description_en: "",
      province_id: "cordoba",
      place: "Córdoba",
      tema: "Ambiente",
      tipo: "Vecinos",
      status: "Activo",
      repo_url: "",
      maker: "Ana Pérez",
      maker_url: "linkedin.com/in/anaperez",
      open_data: true,
      checked: false,
      organizations: [],
    });
  });

  it("un problema guarda solo sus campos", () => {
    expect(
      editsFor(draft({ entity: "problem", title: "Faltan rampas" })),
    ).toEqual({
      title: "Faltan rampas",
      description: "Mapa de los árboles de la ciudad.",
      province_id: "cordoba",
      city: "Córdoba",
      tema: "Ambiente",
    });
  });
});

describe("withSuggestion", () => {
  const fields = {
    description: "Vieja.",
    description_en: "Old.",
    province_id: "cordoba" as string | null,
    place: "Córdoba",
    tema: "Ambiente",
    tipo: "Vecinos" as const,
    status: "Activo" as const,
    otro: "se conserva",
  };

  it("reemplaza descripción y lugar, y conserva lo que la IA no supo", () => {
    expect(withSuggestion(fields, suggestion())).toEqual({
      ...fields,
      description: "Mapa colaborativo del arbolado de Rosario.",
      province_id: "santa-fe",
      place: "Rosario",
    });
  });

  it("usa lo que la IA sí supo", () => {
    const s = suggestion({
      description_en: "Rosario's tree map.",
      tema: "Datos",
      tipo: "Universidad",
      status: "Pausado",
      province_id: null,
    });
    expect(withSuggestion(fields, s)).toMatchObject({
      description_en: "Rosario's tree map.",
      tema: "Datos",
      tipo: "Universidad",
      status: "Pausado",
      province_id: null,
    });
  });
});

describe("cycle", () => {
  it("pasa al siguiente y al anterior, dando la vuelta", () => {
    const l = ["a", "b", "c"];
    expect(cycle(l, "c", 1)).toBe("a");
    expect(cycle(l, "a", -1)).toBe("c");
    expect(cycle(l, "b", 1)).toBe("c");
    expect(cycle([], "a", 1)).toBeUndefined();
  });
});

describe("ago", () => {
  const now = Date.parse("2026-12-08T12:00:00Z");
  it("dice cuánto pasó en palabras", () => {
    expect(ago("2026-12-08T11:59:30Z", now)).toBe("recién");
    expect(ago("2026-12-08T11:20:00Z", now)).toBe("hace 40 minutos");
    expect(ago("2026-12-08T11:00:00Z", now)).toBe("hace 1 hora");
    expect(ago("2026-12-07T12:00:00Z", now)).toBe("ayer");
    expect(ago("2026-12-03T12:00:00Z", now)).toBe("hace 5 días");
  });
});

describe("noticeMailto", () => {
  const where = "Córdoba";
  const site = "https://civictech.ar";

  it("al publicar, saluda por el nombre y manda el link del sitio", () => {
    const url = new URL(noticeMailto(draft(), "publicado", { where, site })!);
    expect(url.pathname).toBe("ana@example.org");
    expect(url.searchParams.get("subject")).toBe(
      "Ya está Mapa de Arbolado en civictech.ar",
    );
    expect(url.searchParams.get("body")).toBe(
      "¡Hola Ana! Ya publicamos Mapa de Arbolado en el mapa de Córdoba. Gracias por sumarlo.\n\nhttps://civictech.ar",
    );
  });

  it("al rechazar, cuenta el motivo", () => {
    const url = new URL(
      noticeMailto(draft({ submitter_name: null }), "rechazado", {
        note: "Ya está en el mapa",
        where,
        site,
      })!,
    );
    expect(url.searchParams.get("body")).toMatch(
      /^¡Hola! Gracias por sumar Mapa de Arbolado\. Por ahora no lo publicamos: Ya está en el mapa\./,
    );
  });

  it("sin mail de contacto no hay link", () => {
    expect(
      noticeMailto(draft({ email: null }), "publicado", { where, site }),
    ).toBeUndefined();
  });
});
