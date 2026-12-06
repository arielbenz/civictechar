import { describe, expect, it } from "vitest";
import {
  DESC_MAX,
  sanitizeSuggestion,
  suggestPrompt,
  suggestSchema,
} from "./ai-suggest";

const ids = ["chubut", "santa-fe"];
const base = {
  resumen: "Mapa vecinal de reclamos.",
  actividad: "activo",
  evidencia: "Reportes del 3/12/2026.",
  es_civictech: true,
  status: "Activo",
  tipo: "Vecinos",
  tema: "Reclamos",
  province_id: "chubut",
  place: "Comodoro Rivadavia",
  description: "Mapa donde vecinos marcan baches y luminarias.",
  description_en: "Map where residents flag potholes and street lights.",
  posible_repetido: null,
  avisos: [],
};

describe("asistente de moderación", () => {
  it("acepta una sugerencia válida tal cual", () => {
    expect(sanitizeSuggestion(base, ids)).toEqual(base);
  });

  it("descarta valores fuera de las listas", () => {
    const s = sanitizeSuggestion(
      {
        ...base,
        tipo: "Empresa",
        status: "Sin revisar",
        actividad: "otra",
        province_id: "narnia",
      },
      ids,
    )!;
    expect(s.tipo).toBeNull();
    expect(s.status).toBeNull();
    expect(s.actividad).toBe("no_se_pudo_ver");
    expect(s.province_id).toBeNull();
    expect(s.place).toBe("Alcance nacional");
  });

  it("avisa si la descripción se pasa del largo, sin cortarla", () => {
    const long = "a".repeat(DESC_MAX + 10);
    const s = sanitizeSuggestion({ ...base, description: long }, ids)!;
    expect(s.description).toBe(long);
    expect(s.avisos.at(-1)).toContain(String(DESC_MAX));
  });

  it("sin descripción o con basura devuelve null", () => {
    expect(sanitizeSuggestion({ ...base, description: " " }, ids)).toBeNull();
    expect(sanitizeSuggestion("hola", ids)).toBeNull();
    expect(sanitizeSuggestion(null, ids)).toBeNull();
  });

  it("el esquema limita las provincias a las del mapa y exige todos los campos", () => {
    const sc = suggestSchema(ids);
    expect(sc.required).toEqual(Object.keys(sc.properties));
    expect(sc.properties.province_id.anyOf[0]).toEqual({
      type: "string",
      enum: ids,
    });
  });

  it("el prompt no incluye datos de quien mandó el proyecto", () => {
    const p = suggestPrompt(
      {
        name: "Comodoro Reporta",
        url: "https://comodororeporta.com",
        description: "Mapa de reclamos",
        province_id: "chubut",
        place: "Comodoro",
        tipo: "Vecinos",
        tema: "Reclamos",
        repo_url: "",
      },
      {
        provinces: [{ id: "chubut", name: "Chubut" }],
        published: [{ name: "La Plata Reporta", url: null, place: "La Plata" }],
      },
    );
    expect(p).toContain("Comodoro, Chubut");
    expect(p).toContain("La Plata Reporta | - | La Plata");
    expect(p).not.toMatch(/@|email/i);
  });
});
