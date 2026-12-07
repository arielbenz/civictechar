import { describe, expect, it } from "vitest";
import { PROVINCE_SHAPES } from "./geo";
import { PROVINCE_IDS } from "./province-ids";

describe("PROVINCE_IDS", () => {
  it("son los mismos ids que las formas del mapa", () => {
    expect([...PROVINCE_IDS].sort()).toEqual(
      PROVINCE_SHAPES.map((p) => p.id).sort(),
    );
    expect(PROVINCE_IDS.size).toBe(24);
  });
});
