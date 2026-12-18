import { describe, expect, it } from "vitest";
import {
  SITE,
  breadcrumbLd,
  creatorLd,
  datasetLd,
  lastReviewed,
  ogImageUrl,
  ogVersion,
  pageMeta,
  projectOgImage,
  projectOgVersion,
  provinceOgImage,
} from "./seo";
import type { Project } from "./types";

describe("versión de la imagen Open Graph", () => {
  const prov = (...ids: (string | null)[]) =>
    ids.map((province_id) => ({ province_id }));

  it("empieza por el total y no depende del orden", () => {
    const v = ogVersion(prov("jujuy", "salta", null));
    expect(v).toMatch(/^3-[0-9a-z]+$/);
    expect(ogVersion(prov(null, "salta", "jujuy"))).toBe(v);
  });

  it("cambia si se mueve un proyecto de provincia aunque el total sea el mismo", () => {
    expect(ogVersion(prov("jujuy", "salta"))).not.toBe(
      ogVersion(prov("jujuy", "jujuy")),
    );
  });

  it("pageMeta usa la imagen versionada, salvo en páginas con imagen propia", () => {
    const images = (m: ReturnType<typeof pageMeta>) =>
      (m.openGraph as { images?: { url: string }[] }).images;
    expect(
      images(pageMeta({ description: "d", path: "/sumar", ogVersion: "84-x" })),
    ).toEqual([expect.objectContaining({ url: "/opengraph-image?v=84-x" })]);
    expect(
      images(pageMeta({ description: "d", path: "/p", ownImage: true })),
    ).toBeUndefined();
    expect(ogImageUrl()).toBe("/opengraph-image");
  });

  it("en inglés usa la imagen con los textos en inglés", () => {
    expect(ogImageUrl("84-x", "en")).toBe("/en/opengraph-image?v=84-x");
    expect(ogImageUrl("84-x", "es")).toBe("/opengraph-image?v=84-x");
    const images = pageMeta({
      lang: "en",
      description: "d",
      path: "/sumar",
      ogVersion: "84-x",
    }).openGraph as { images?: { url: string }[] };
    expect(images.images).toEqual([
      expect.objectContaining({ url: "/en/opengraph-image?v=84-x" }),
    ]);
  });
});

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

  it("el Dataset apunta a /datos y lleva el DOI", () => {
    const d = datasetLd([p("2026-11-30")]);
    expect(d.url).toBe(`${SITE}/datos`);
    expect(d.identifier).toMatch(/^https:\/\/doi\.org\/10\.5281\/zenodo\./);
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

describe("versión de la imagen de una ficha", () => {
  const ficha = {
    name: "¿Cuanto deben?",
    tipo: "Vecinos",
    place: "Alcance nacional",
    province_id: null,
    is_national: true,
    description: "Monitoreo del estado crediticio de funcionarios.",
    description_en: null,
    status: "Activo",
    open_data: false,
    repo_url: null,
  } as const;

  it("cambia si cambia algo que se dibuja", () => {
    const v = projectOgVersion(ficha);
    expect(projectOgVersion({ ...ficha })).toBe(v);
    expect(projectOgVersion({ ...ficha, name: "¿Cuánto deben?" })).not.toBe(v);
    expect(
      projectOgVersion({
        ...ficha,
        province_id: "santa-fe",
        is_national: false,
      }),
    ).not.toBe(v);
  });

  it("la imagen apunta a la de la ficha, en su idioma y con ?v=", () => {
    expect(projectOgImage("en", "cuanto-deben", ficha, "x").url).toBe(
      `/en/proyecto/cuanto-deben/opengraph-image?v=${projectOgVersion(ficha)}`,
    );
  });
});

describe("imagen de una provincia", () => {
  const url = (total: number, running: number, lang: "es" | "en" = "es") =>
    provinceOgImage(lang, "jujuy", { total, running }, "alt").url;

  it("va versionada en la ruta del idioma", () => {
    expect(url(3, 2)).toMatch(
      /^\/es\/provincia\/jujuy\/opengraph-image\?v=[0-9a-z]+$/,
    );
    expect(url(3, 2, "en")).toMatch(/^\/en\/provincia\/jujuy\//);
  });

  it("la versión cambia si cambia el total o los que están en marcha, y no si no", () => {
    expect(url(3, 2)).toBe(url(3, 2));
    expect(url(3, 2)).not.toBe(url(4, 2));
    expect(url(3, 2)).not.toBe(url(3, 3));
  });
});

describe("creatorLd", () => {
  it("usa las organizaciones con página si las hay", () => {
    expect(
      creatorLd("es", "ACIJ", "ONG", [{ slug: "acij", name: "ACIJ" }]),
    ).toEqual([
      {
        "@type": "Organization",
        name: "ACIJ",
        url: "https://civictech.ar/organizacion/acij",
      },
    ]);
  });
  it("una persona sola, si lo hacen vecinos", () => {
    expect(creatorLd("es", "Pablo Bella", "Vecinos", [])).toEqual({
      "@type": "Person",
      name: "Pablo Bella",
    });
  });
  it("un grupo de vecinos o varias personas van como organización", () => {
    for (const m of ["Vecinos de Bariloche", "Andy Tow, con Gonzalo Bellver"])
      expect(creatorLd("es", m, "Vecinos", [])).toMatchObject({
        "@type": "Organization",
      });
  });
  it("sin autor, nada", () => {
    expect(creatorLd("es", null, "Gobierno", [])).toBeUndefined();
  });
});
