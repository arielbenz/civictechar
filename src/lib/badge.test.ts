import { describe, expect, it } from "vitest";
import { badgeSnippets, badgeSvg, isBadgeTheme } from "./badge";

describe("insignia", () => {
  it("el SVG trae el texto del idioma y es accesible", () => {
    const es = badgeSvg("es");
    expect(es).toContain('aria-label="Estamos en civictech.ar"');
    expect(es).toContain("<title>Estamos en civictech.ar</title>");
    expect(badgeSvg("en")).toContain("Listed on civictech.ar");
    expect(badgeSvg("es", "oscuro")).toContain('fill="#111827"');
  });

  it("los fragmentos enlazan a la ficha en el idioma elegido", () => {
    const es = badgeSnippets("https://civictech.ar", "es", "cota-cero");
    expect(es.html).toBe(
      '<a href="https://civictech.ar/proyecto/cota-cero"><img src="https://civictech.ar/insignia.svg?lang=es" alt="Estamos en civictech.ar" width="196" height="32"></a>',
    );
    const en = badgeSnippets(
      "https://civictech.ar",
      "en",
      "cota-cero",
      "oscuro",
    );
    expect(en.markdown).toBe(
      "[![Listed on civictech.ar](https://civictech.ar/insignia.svg?lang=en&tema=oscuro)](https://civictech.ar/en/proyecto/cota-cero)",
    );
  });

  it("solo acepta los temas conocidos", () => {
    expect(isBadgeTheme("oscuro")).toBe(true);
    expect(isBadgeTheme("rojo")).toBe(false);
  });
});
