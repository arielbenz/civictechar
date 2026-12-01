import { describe, expect, it } from "vitest";
import { SITE, breadcrumbLd, datasetLd, lastReviewed } from "./seo";
import type { Project } from "./types";

const p = (reviewed_on: string | null) => ({ reviewed_on }) as Project;

describe("datos estructurados", () => {
  it("lastReviewed: la revisión más reciente, o null si no hay", () => {
    expect(lastReviewed([p("2026-11-01"), p(null), p("2026-11-30")])).toBe(
      "2026-11-30",
    );
    expect(lastReviewed([p(null)])).toBeNull();
  });

  it("el Dataset lleva la fecha solo si hay alguna revisión", () => {
    expect(datasetLd([p("2026-11-30")]).dateModified).toBe("2026-11-30");
    expect("dateModified" in datasetLd([p(null)])).toBe(false);
  });

  it("breadcrumbLd arma las migas con la ruta en el idioma de la página", () => {
    const es = breadcrumbLd("es", "Recursos", "/recursos");
    const en = breadcrumbLd("en", "Resources", "/recursos");
    expect(es.itemListElement.map((i) => i.item)).toEqual([
      `${SITE}/`,
      `${SITE}/recursos`,
    ]);
    expect(en.itemListElement.map((i) => i.item)).toEqual([
      `${SITE}/en`,
      `${SITE}/en/recursos`,
    ]);
  });
});
