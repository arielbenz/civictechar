import { describe, expect, it } from "vitest";
import { cleanPath, errorKey, errorMail, isControlFlow } from "./error-report";

describe("errorKey", () => {
  it("agrupa errores que solo cambian en números o ids", () => {
    expect(errorKey("Timeout after 5012ms", "/api/x")).toBe(
      errorKey("Timeout after 4980ms", "/api/x"),
    );
    expect(
      errorKey("No existe 11111111-2222-3333-4444-555555555555", "/a"),
    ).toBe(errorKey("No existe aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee", "/a"));
  });
  it("separa el mismo mensaje en rutas distintas", () => {
    expect(errorKey("boom", "/a")).not.toBe(errorKey("boom", "/b"));
  });
});

describe("cleanPath", () => {
  it("saca los parámetros y el fragmento", () => {
    expect(cleanPath("/newsletter/baja?token=abc")).toBe("/newsletter/baja");
    expect(cleanPath("/sumar#form")).toBe("/sumar");
    expect(cleanPath("?x=1")).toBe("/");
  });
});

describe("isControlFlow", () => {
  it("ignora redirect y notFound de Next", () => {
    expect(isControlFlow("NEXT_REDIRECT;replace;/admin;307;")).toBe(true);
    expect(isControlFlow("x", "NEXT_HTTP_ERROR_FALLBACK;404")).toBe(true);
    expect(isControlFlow("x", "DYNAMIC_SERVER_USAGE")).toBe(true);
    expect(isControlFlow("connect ECONNREFUSED", "12345")).toBe(false);
  });
});

describe("errorMail", () => {
  it("dice dónde pasó, cuántas veces y el digest", () => {
    const m = errorMail(
      {
        message: "connect ECONNREFUSED",
        digest: "999",
        route: "/[lang]/sumar",
        kind: "action",
        method: "POST",
        path: "/sumar",
      },
      4,
      "https://civictech.ar",
    );
    expect(m.subject).toBe("Error en civictech.ar: connect ECONNREFUSED");
    expect(m.text).toContain("en una acción (formulario o panel) (4 veces");
    expect(m.text).toContain("Pedido: POST /sumar");
    expect(m.text).toContain("Digest: 999");
  });
});
