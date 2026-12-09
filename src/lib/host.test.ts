import { describe, expect, it } from "vitest";
import { displayHost } from "./host";

describe("displayHost", () => {
  it("muestra el dominio sin www, protocolo ni camino", () => {
    expect(displayHost("https://www.cotacero.ar/mapa?x=1")).toBe("cotacero.ar");
    expect(displayHost("http://datos.parana.gob.ar")).toBe(
      "datos.parana.gob.ar",
    );
  });

  it("de una copia de web.archive.org muestra el sitio original", () => {
    expect(
      displayHost(
        "https://web.archive.org/web/20231209011600/https://quieromisdatos.adc.org.ar/",
      ),
    ).toBe("quieromisdatos.adc.org.ar");
  });

  it("sin link o con un link roto devuelve null", () => {
    expect(displayHost(null)).toBeNull();
    expect(displayHost("no es un link")).toBeNull();
  });
});
