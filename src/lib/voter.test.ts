import { describe, expect, it } from "vitest";
import { shownCount } from "./voter";

describe("shownCount: el voto no vuelve atrás con la caché vieja", () => {
  const saved = (n: number): [number, number] => [n, 0];

  it("sin conteo guardado, manda el del servidor", () => {
    expect(shownCount(4, true, undefined)).toBe(4);
  });
  it("votó y la página todavía trae el número de antes", () => {
    expect(shownCount(0, true, saved(1))).toBe(1);
  });
  it("votó y la caché ya lo incluye: no lo cuenta dos veces", () => {
    expect(shownCount(1, true, saved(1))).toBe(1);
  });
  it("votó y después votaron otros: sube con el servidor", () => {
    expect(shownCount(3, true, saved(1))).toBe(3);
  });
  it("sacó el voto y la página todavía lo trae", () => {
    expect(shownCount(1, false, saved(0))).toBe(0);
  });
});
