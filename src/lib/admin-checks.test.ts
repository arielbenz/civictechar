import { describe, expect, it } from "vitest";
import {
  hasLinkProblem,
  missingEnglish,
  monthLabel,
  needsReview,
  nextMonth,
  robotDays,
  robotLate,
  waitLabel,
} from "./admin-checks";

const ok = { reviewed_on: "2026-11-01", link_failures: 0, link_moved_to: null };

describe("chequeos del admin", () => {
  it("una ficha verificada hace poco y sin problemas no necesita revisión", () => {
    expect(needsReview(ok, "2026-12-06")).toBe(false);
  });

  it("necesita revisión si nunca se verificó, si pasaron más de 6 meses o si falla el link", () => {
    expect(needsReview({ ...ok, reviewed_on: null }, "2026-12-06")).toBe(true);
    expect(
      needsReview({ ...ok, reviewed_on: "2026-05-01" }, "2026-12-06"),
    ).toBe(true);
    expect(needsReview({ ...ok, link_failures: 1 }, "2026-12-06")).toBe(true);
    expect(
      needsReview({ ...ok, link_moved_to: "https://otro.com" }, "2026-12-06"),
    ).toBe(true);
    expect(hasLinkProblem(ok)).toBe(false);
  });

  it("detecta las fichas sin inglés", () => {
    expect(missingEnglish({ description_en: null })).toBe(true);
    expect(missingEnglish({ description_en: "  " })).toBe(true);
    expect(missingEnglish({ description_en: "Map" })).toBe(false);
  });

  it("meses: nombre en castellano y el siguiente, con cambio de año", () => {
    expect(monthLabel("2027-01-01")).toBe("enero de 2027");
    expect(nextMonth("2026-12-01")).toBe("2027-01-01");
    expect(nextMonth("2026-03-01")).toBe("2026-04-01");
  });
});

describe("robot de links", () => {
  const now = Date.parse("2026-12-08T12:00:00Z");

  it("cuenta los días desde el último chequeo", () => {
    expect(robotDays("2026-12-07T06:17:00Z", now)).toBe(1);
    expect(robotDays(null, now)).toBeNull();
  });

  it("está atrasado si se saltó una corrida o nunca corrió", () => {
    // Corre los lunes: una semana justa, o un día más por el horario, todavía está bien.
    expect(robotLate(robotDays("2026-12-01T06:17:00Z", now))).toBe(false);
    expect(robotLate(8)).toBe(false);
    expect(robotLate(9)).toBe(true);
    expect(robotLate(null)).toBe(true);
  });
});

describe("waitLabel", () => {
  it("dice el tiempo en horas o días", () => {
    expect(waitLabel(0.4)).toBe("menos de una hora");
    expect(waitLabel(1.2)).toBe("1 hora");
    expect(waitLabel(20)).toBe("20 horas");
    expect(waitLabel(50)).toBe("2 días");
  });
});
