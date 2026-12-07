import { describe, expect, it } from "vitest";
import { scrubEvent, scrubUrl } from "./posthog-scrub";

describe("scrubUrl", () => {
  it("oculta el token y deja el resto", () => {
    expect(scrubUrl("https://civictech.ar/newsletter/baja?token=abc-123")).toBe(
      "https://civictech.ar/newsletter/baja?token=[oculto]",
    );
    expect(scrubUrl("/en/newsletter/confirmar?x=1&token=abc#top")).toBe(
      "/en/newsletter/confirmar?x=1&token=[oculto]#top",
    );
    expect(scrubUrl("https://civictech.ar/sumar")).toBe(
      "https://civictech.ar/sumar",
    );
  });
});

describe("scrubEvent", () => {
  const url = "https://civictech.ar/newsletter/baja?token=secreto";

  it("limpia las URLs en properties, $set y $set_once", () => {
    const e = scrubEvent({
      event: "$pageview",
      properties: { $current_url: url, $pathname: "/newsletter/baja", n: 3 },
      $set: { $current_url: url },
      $set_once: { $initial_current_url: url },
    })!;
    expect(JSON.stringify(e)).not.toContain("secreto");
    expect(e.properties.n).toBe(3);
    expect(e.event).toBe("$pageview");
  });

  it("descarta los eventos del panel", () => {
    expect(
      scrubEvent({ properties: { $pathname: "/admin/newsletter" } }),
    ).toBeNull();
    expect(
      scrubEvent({
        properties: { $current_url: "https://civictech.ar/admin" },
      }),
    ).toBeNull();
    expect(
      scrubEvent({ properties: { $pathname: "/administracion-publica" } }),
    ).not.toBeNull();
  });
});
