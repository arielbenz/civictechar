import { describe, expect, it } from "vitest";
import { FEED_SIZE, type FeedItem, feedPath, feedXml } from "./feed";

const SITE = "https://civictech.ar";
const item = (n: number, extra: Partial<FeedItem> = {}): FeedItem => ({
  slug: `p${n}`,
  name: `Proyecto ${n}`,
  where: "Rosario, Santa Fe",
  description: "Un mapa.",
  published_at: `2026-11-${String(n).padStart(2, "0")}T12:00:00Z`,
  ...extra,
});

describe("feedXml", () => {
  it("ordena del más nuevo al más viejo y usa los links del idioma", () => {
    const x = feedXml([item(1), item(3), item(2)], "en", SITE);
    const titles = [...x.matchAll(/<title>Proyecto (\d)<\/title>/g)].map(
      (m) => m[1],
    );
    expect(titles).toEqual(["3", "2", "1"]);
    expect(x).toContain(`<link>${SITE}/en/proyecto/p3</link>`);
    expect(x).toContain(`href="${SITE}/feed.xml?lang=en"`);
    expect(x).toContain("<language>en</language>");
    expect(x).toContain("<pubDate>Tue, 03 Nov 2026 12:00:00 GMT</pubDate>");
  });

  it("escapa los textos", () => {
    const x = feedXml(
      [item(1, { name: "A & <B>", description: 'Dice "hola"' })],
      "es",
      SITE,
    );
    expect(x).toContain("<title>A &amp; &lt;B&gt;</title>");
    expect(x).toContain("Rosario, Santa Fe · Dice &quot;hola&quot;");
    expect(x).not.toContain("<B>");
  });

  it(`trae como mucho ${FEED_SIZE}`, () => {
    const many = Array.from({ length: 40 }, (_, i) =>
      item(1, { slug: `s${i}` }),
    );
    expect(feedXml(many, "es", SITE).match(/<item>/g)).toHaveLength(FEED_SIZE);
  });

  it("funciona sin proyectos", () => {
    const x = feedXml([], "es", SITE);
    expect(x).toContain("<channel>");
    expect(x).not.toContain("<item>");
  });
});

describe("feedPath", () => {
  it("castellano sin parámetro, inglés con lang=en", () => {
    expect(feedPath("es")).toBe("/feed.xml");
    expect(feedPath("en")).toBe("/feed.xml?lang=en");
  });
});

describe("feedPath", () => {
  it("suma los filtros al link, con y sin idioma", () => {
    expect(feedPath("es")).toBe("/feed.xml");
    expect(feedPath("en")).toBe("/feed.xml?lang=en");
    expect(feedPath("es", "tema=salud")).toBe("/feed.xml?tema=salud");
    expect(feedPath("en", "tema=salud")).toBe("/feed.xml?lang=en&tema=salud");
    expect(feedXml([], "es", SITE, "tema=salud")).toContain(
      `href="${SITE}/feed.xml?tema=salud"`,
    );
  });
});
