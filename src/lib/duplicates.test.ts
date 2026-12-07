import { describe, expect, it } from "vitest";
import { findDuplicate, urlKey } from "./duplicates";

const list = [
  { slug: "cota-cero", name: "Cota Cero", url: "https://cotacerosf.com" },
  { slug: "boti", name: "Boti", url: "https://buenosaires.gob.ar/boti" },
  { slug: "sin-link", name: "Mapa sin link", url: null },
];

describe("urlKey", () => {
  it("ignora protocolo, www, mayúsculas y barra final", () => {
    expect(urlKey("HTTPS://www.CotaCeroSF.com/")).toBe("cotacerosf.com");
    expect(urlKey("cotacerosf.com")).toBe("cotacerosf.com");
    expect(urlKey("buenosaires.gob.ar/boti/")).toBe("buenosaires.gob.ar/boti");
  });
});

describe("findDuplicate", () => {
  it("encuentra por nombre, sin tildes ni signos", () => {
    expect(findDuplicate("cota cero!", "", list)?.slug).toBe("cota-cero");
  });
  it("encuentra por link aunque cambie el nombre", () => {
    expect(
      findDuplicate("Otro nombre", "www.cotacerosf.com/", list)?.slug,
    ).toBe("cota-cero");
  });
  it("no confunde un link de otra página del mismo sitio", () => {
    expect(findDuplicate("Algo", "buenosaires.gob.ar/otra", list)).toBeNull();
  });
  it("no avisa con textos muy cortos o vacíos", () => {
    expect(findDuplicate("bo", "", list)).toBeNull();
    expect(findDuplicate("", "", list)).toBeNull();
  });
});
