import { describe, expect, it } from "vitest";
import { countryName, describeUserAgent } from "./user-agent";

describe("descripción del navegador", () => {
  it("reconoce los navegadores y sistemas comunes", () => {
    expect(
      describeUserAgent(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
      ),
    ).toBe("Chrome en Mac");
    expect(
      describeUserAgent(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
      ),
    ).toBe("Safari en iPhone");
    expect(
      describeUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0",
      ),
    ).toBe("Edge en Windows");
    expect(
      describeUserAgent(
        "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0",
      ),
    ).toBe("Firefox en Linux");
    expect(describeUserAgent(null)).toBe("Navegador desconocido");
  });

  it("traduce el país de Vercel y descarta valores raros", () => {
    expect(countryName("AR")).toBe("Argentina");
    expect(countryName("xx")).toBeNull();
    expect(countryName(null)).toBeNull();
  });
});
