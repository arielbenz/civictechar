import { describe, expect, it } from "vitest";
import { cityDots, placePoint, project } from "./cities";
import { PROVINCE_SHAPES } from "./geo";
import demo from "./demo-projects.json";

/** ¿El punto cae dentro de la forma? (ray casting sobre cada anillo del path). */
function inside([x, y]: [number, number], d: string) {
  let hit = false;
  for (const ring of d.split("M").filter(Boolean)) {
    const pts = [...ring.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [
      Number(m[1]),
      Number(m[2]),
    ]);
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[j];
      if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1)
        hit = !hit;
    }
  }
  return hit;
}

describe("cities", () => {
  it("la proyección coincide con el mapa (bordes de Jujuy y Santa Cruz)", () => {
    expect(Math.abs(project(-21.78, -67.18)[1] - 22.6)).toBeLessThan(1.5);
    expect(Math.abs(project(-52.38, -73.56)[0] - 8)).toBeLessThan(1.5);
  });

  it("cada proyecto con ciudad cae dentro de su provincia", () => {
    for (const p of demo) {
      const pt = placePoint(p);
      if (!pt || p.province_id === "caba") continue;
      const shape = PROVINCE_SHAPES.find((s) => s.id === p.province_id)!;
      expect(inside(pt, shape.d), `${p.name} (${p.place})`).toBe(true);
    }
  });

  it("saltea los nombres que son toda la provincia y los nacionales", () => {
    const base = { province_id: "entre-rios", is_national: false };
    expect(placePoint({ ...base, place: "Entre Ríos" })).toBeNull();
    expect(
      placePoint({
        ...base,
        province_id: "santa-fe",
        place: "Provincia de Santa Fe",
      }),
    ).toBeNull();
    expect(
      placePoint({
        place: "Santa Fe",
        province_id: "santa-fe",
        is_national: true,
      }),
    ).toBeNull();
    expect(
      placePoint({
        place: "Santa Fe",
        province_id: "santa-fe",
        is_national: false,
      }),
    ).not.toBeNull();
  });

  it("junta los lugares que caen en el mismo sitio", () => {
    const p = (place: string) => ({
      place,
      province_id: "santa-fe",
      is_national: false,
    });
    const dots = cityDots([
      p("Rosario"),
      p("Rosario y región"),
      p("Rosario"),
      p("Santa Fe"),
    ]);
    expect(dots.map((d) => [d.name, d.count])).toEqual([
      ["Santa Fe", 1],
      ["Rosario", 3],
    ]);
  });
});
