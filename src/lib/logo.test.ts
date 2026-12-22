import { describe, expect, it } from "vitest";
import { isPlatformUrl, logoSite } from "./logo";

describe("isPlatformUrl", () => {
  it("reconoce plataformas y sus subdominios", () => {
    expect(isPlatformUrl("https://github.com/AcaSeDona/AcaSeDona")).toBe(true);
    expect(
      isPlatformUrl("https://play.google.com/store/apps/details?id=x"),
    ).toBe(true);
    expect(isPlatformUrl("https://www.google.com/maps/d/viewer?mid=1")).toBe(
      true,
    );
    expect(isPlatformUrl("https://t.me/alerta")).toBe(true);
    expect(
      isPlatformUrl("https://web.archive.org/web/2023/https://x.org/"),
    ).toBe(true);
  });
  it("no confunde sitios propios", () => {
    expect(isPlatformUrl("https://cotacerosf.com")).toBe(false);
    expect(isPlatformUrl("https://notgithub.com")).toBe(false);
    expect(isPlatformUrl("https://data.buenosaires.gob.ar")).toBe(false);
    expect(isPlatformUrl(null)).toBe(false);
    expect(isPlatformUrl("no es un link")).toBe(false);
  });
});

describe("logoSite", () => {
  it("prefiere el logo cargado, después el sitio propio", () => {
    expect(
      logoSite({
        logo_url: "https://x.org/l.png",
        url: "https://github.com/a",
      }),
    ).toBe("https://x.org/l.png");
    expect(logoSite({ logo_url: null, url: "https://cotacerosf.com" })).toBe(
      "https://cotacerosf.com",
    );
    expect(
      logoSite({ logo_url: null, url: "https://github.com/a/b" }),
    ).toBeNull();
    expect(logoSite({ logo_url: null, url: null })).toBeNull();
    // Las tiendas son plataformas, pero publican el ícono de la app.
    const play = "https://play.google.com/store/apps/details?id=x";
    expect(logoSite({ logo_url: null, url: play })).toBe(play);
  });
});
