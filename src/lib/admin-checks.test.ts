import { describe, expect, it } from "vitest";
import {
  hasLinkProblem,
  missingEnglish,
  monthLabel,
  needsReview,
  nextMonth,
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
