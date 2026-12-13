import { describe, expect, it } from "vitest";
import { DESAFIO_META, byRunning, provinceChallenge } from "./desafio";
import type { Estado } from "./types";

const p = (
  province_id: string | null,
  status: Estado,
  is_national = false,
) => ({
  province_id,
  status,
  is_national,
});

const provinces = [
  { id: "jujuy", name: "Jujuy" },
  { id: "salta", name: "Salta" },
  { id: "chaco", name: "Chaco" },
];

describe("provinceChallenge", () => {
  const rows = provinceChallenge(
    [
      p("jujuy", "Activo"),
      p("jujuy", "Prototipo"),
      p("jujuy", "Archivado"),
      p("salta", "Activo"),
      p("salta", "Activo"),
      p("salta", "Activo"),
      p("salta", "Activo"),
      p("chaco", "Sin novedades"),
      p("chaco", "Pausado"),
      p(null, "Activo"),
    ],
    provinces,
  );
  const by = Object.fromEntries(rows.map((r) => [r.id, r]));

  it("la meta es 3 proyectos en marcha", () => {
    expect(DESAFIO_META).toBe(3);
  });

  it("cuenta como en marcha los activos y los prototipos, no los archivados", () => {
    expect(by.jujuy).toMatchObject({ running: 2, total: 3, missing: 1 });
  });

  it("los nacionales no suman en la provincia donde tienen base", () => {
    const [caba] = provinceChallenge(
      [p("caba", "Activo", true), p("caba", "Activo")],
      [{ id: "caba", name: "CABA" }],
    );
    expect(caba.running).toBe(1);
    expect(caba.total).toBe(1);
  });

  it("si ya llegó, no le falta ninguno", () => {
    expect(by.salta).toMatchObject({ running: 4, missing: 0 });
  });

  it("los pausados y los que no tienen novedades no cuentan", () => {
    expect(by.chaco).toMatchObject({ running: 0, total: 2, missing: 3 });
  });

  it("deja las provincias en el orden en que vienen; byRunning las ordena", () => {
    expect(rows.map((r) => r.id)).toEqual(["jujuy", "salta", "chaco"]);
    expect([...rows].sort(byRunning).map((r) => r.id)).toEqual([
      "salta",
      "jujuy",
      "chaco",
    ]);
  });
});
