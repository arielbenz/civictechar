import { describe, expect, it } from "vitest";
import {
  type GuideListing,
  type LocalItem,
  crossReference,
  nameVariants,
  normalizeName,
  normalizeUrl,
} from "./field-guide";

const guide = (over: Partial<GuideListing>): GuideListing => ({
  slug: "x",
  title: "X",
  url: null,
  repository_url: null,
  status: "active",
  ...over,
});

const project = (slug: string, name: string, ...urls: string[]): LocalItem => ({
  kind: "proyecto",
  slug,
  name,
  urls,
});

const org = (slug: string, name: string, url: string): LocalItem => ({
  kind: "organizacion",
  slug,
  name,
  urls: [url],
});

describe("normalizeUrl", () => {
  it("saca protocolo, www, #, index.html y la barra final", () => {
    expect(normalizeUrl("http://www.Chequeado.com/")).toBe("chequeado.com");
    expect(normalizeUrl("https://fopea.org/#")).toBe("fopea.org");
    expect(
      normalizeUrl("https://chequeado.com/tuitsborrados/index.html#/"),
    ).toBe("chequeado.com/tuitsborrados");
  });

  it("compara las copias de web.archive.org por el link original", () => {
    expect(
      normalizeUrl(
        "http://web.archive.org/web/20190504234820/https://yecas.com/",
      ),
    ).toBe("yecas.com");
  });

  it("acepta links sin protocolo y descarta lo que no es un link", () => {
    expect(normalizeUrl("cotacero.ar")).toBe("cotacero.ar");
    // En Google Play la app es el ?id=: dos apps distintas no son el mismo link.
    expect(
      normalizeUrl(
        "https://play.google.com/store/apps/details?id=ar.gob.coronavirus&hl=es",
      ),
    ).toBe("play.google.com/store/apps/details?id=ar.gob.coronavirus");
    expect(
      normalizeUrl(
        "https://play.google.com/store/apps/details?id=com.munidigital.municiudadano_cordoba",
      ),
    ).not.toBe(
      normalizeUrl(
        "https://play.google.com/store/apps/details?id=ar.gob.coronavirus",
      ),
    );
    expect(normalizeUrl("")).toBeNull();
    expect(normalizeUrl(null)).toBeNull();
    expect(normalizeUrl("no es un link")).toBeNull();
  });
});

describe("nombres", () => {
  it("normalizeName saca tildes, mayúsculas y signos", () => {
    expect(normalizeName("Fundación Vía Libre")).toBe("fundacion via libre");
  });

  it("nameVariants suma la sigla y el nombre sin ella", () => {
    expect(
      nameVariants("Asociación Civil por la Igualdad y la Justicia (ACIJ)"),
    ).toEqual(
      new Set([
        "asociacion civil por la igualdad y la justicia acij",
        "asociacion civil por la igualdad y la justicia",
        "acij",
      ]),
    );
  });
});

describe("crossReference", () => {
  const local = [
    project("cota-cero", "Cota Cero", "https://cotacero.ar"),
    project(
      "estandares",
      "Estándares de servicios digitales",
      "https://argob.github.io/estandares",
      "https://github.com/argob/estandares",
    ),
    project(
      "rosario-participa",
      "Rosario Participa",
      "https://participa.rosario.gob.ar",
    ),
    project("tuits", "Tuits borrados", "https://chequeado.com/tuitsborrados"),
    org("chequeado", "Chequeado", "https://chequeado.com"),
    org("acij", "ACIJ", "https://acij.org.ar"),
  ];

  it("cruza por link, también con el del repositorio", () => {
    const r = crossReference(
      [
        guide({ slug: "rp", url: "https://participa.rosario.gob.ar/" }),
        guide({ slug: "est", url: "https://github.com/argob/estandares" }),
      ],
      local,
    );
    expect(
      r.matches.map((m) => [m.guide.slug, m.local.slug, m.reason]),
    ).toEqual([
      ["rp", "rosario-participa", "url"],
      ["est", "estandares", "url"],
    ]);
  });

  it("cruza por nombre o por la sigla cuando el link es otro", () => {
    const r = crossReference(
      [
        guide({
          slug: "acij",
          title: "Asociación Civil por la Igualdad y la Justicia (ACIJ)",
          url: "https://www.acij.org.ar/nuevo",
        }),
      ],
      local,
    );
    expect(r.matches[0]).toMatchObject({
      local: { slug: "acij" },
      reason: "nombre",
    });
  });

  it("si solo comparten el dominio con la portada, queda para revisar", () => {
    const r = crossReference(
      [
        guide({
          slug: "colectivo",
          title: "Chequeo Colectivo",
          url: "https://chequeado.com/colectivo/",
        }),
      ],
      local,
    );
    expect(r.matches).toEqual([]);
    expect(r.maybe[0]).toMatchObject({
      local: { slug: "chequeado" },
      reason: "dominio",
    });
  });

  it("dos páginas internas del mismo sitio no son lo mismo", () => {
    const r = crossReference(
      [
        guide({
          slug: "precio",
          title: "A qué precio",
          url: "https://chequeado.com/aqueprecio/index-desktop.html",
        }),
      ],
      [
        project(
          "tuits",
          "Tuits borrados",
          "https://chequeado.com/tuitsborrados",
        ),
      ],
    );
    expect(r.maybe).toEqual([]);
    expect(r.onlyGuide.map((g) => g.slug)).toEqual(["precio"]);
  });

  it("compartir un dominio de muchos (GitHub, gob.ar) no cuenta", () => {
    const r = crossReference(
      [
        guide({
          slug: "otro",
          title: "Otro",
          url: "https://github.com/otra-org",
        }),
      ],
      [project("x", "X", "https://github.com")],
    );
    expect(r.maybe).toEqual([]);
    expect(r.onlyGuide).toHaveLength(1);
  });

  it("solo los proyectos sin cruce van a la lista para mandarles", () => {
    const r = crossReference(
      [guide({ slug: "cc", title: "Cota Cero", url: "https://cotacero.ar/" })],
      local,
    );
    expect(r.onlyLocal.map((i) => i.slug)).toEqual([
      "estandares",
      "rosario-participa",
      "tuits",
    ]);
  });
});
