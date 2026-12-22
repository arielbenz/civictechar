import { describe, expect, it } from "vitest";
import {
  fetchImage,
  iconCandidates,
  isWebUrl,
  siteIcon,
  storeIcon,
} from "./favicon";

/** Un fetch de mentira: cada dirección con su respuesta; lo demás, 404. */
const web = (pages: Record<string, () => Response>) =>
  (async (url: URL | string) =>
    pages[String(url)]?.() ??
    new Response("", { status: 404 })) as typeof fetch;
const png = () =>
  new Response("png", { headers: { "content-type": "image/png" } });
const html = (body: string) => () =>
  new Response(body, { headers: { "content-type": "text/html" } });
const text = (b: ArrayBuffer) => new TextDecoder().decode(b);

describe("isWebUrl", () => {
  it("acepta sitios comunes y rechaza direcciones internas", () => {
    expect(isWebUrl(new URL("https://ambient.ar/x"))).toBe(true);
    for (const u of [
      "http://localhost/",
      "http://127.0.0.1/",
      "http://[::1]/",
      "http://169.254.169.254/meta",
      "http://2130706433/",
      "http://db.internal/",
      "https://ejemplo.ar:8080/",
      "ftp://ejemplo.ar/",
      "https://usuario@ejemplo.ar/",
    ])
      expect(isWebUrl(new URL(u)), u).toBe(false);
  });
});

describe("iconCandidates", () => {
  it("primero los de buen tamaño y al final /favicon.ico", () => {
    expect(
      iconCandidates(
        `<link rel="shortcut icon" href="/chico.png" sizes="16x16">
         <link rel="mask-icon" href="/silueta.svg">
         <link rel='icon' href='img/grande.png' sizes='192x192'>
         <link href="/apple.png?v=1&amp;x=2" rel="apple-touch-icon">
         <link rel="stylesheet" href="/icon.css">`,
        "https://x.ar/app/",
      ),
    ).toEqual([
      "https://x.ar/apple.png?v=1&x=2",
      "https://x.ar/app/img/grande.png",
      "https://x.ar/chico.png",
      "https://x.ar/favicon.ico",
    ]);
  });
});

describe("fetchImage", () => {
  it("lee los íconos incrustados, con entidades, %XX y emojis", async () => {
    const [href] = iconCandidates(
      `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=&#x27;x&#x27;%3E🚣%3C/svg%3E">`,
      "https://x.ar/",
    );
    const icon = await fetchImage(href);
    expect(icon?.type).toBe("image/svg+xml");
    expect(text(icon!.body)).toBe("<svg xmlns='x'>🚣</svg>");
    const b64 = await fetchImage("data:image/png;base64,cG5n");
    expect(text(b64!.body)).toBe("png");
  });

  it("descarta lo que no es imagen y no sigue redirecciones hacia adentro", async () => {
    const fetchFn = web({
      "https://x.ar/a": html("<p>"),
      "https://x.ar/b": () =>
        new Response(null, {
          status: 302,
          headers: { location: "http://127.0.0.1/secreto" },
        }),
      "http://127.0.0.1/secreto": png,
    });
    expect(await fetchImage("https://x.ar/a", { fetchFn })).toBeNull();
    expect(await fetchImage("https://x.ar/b", { fetchFn })).toBeNull();
  });

  it("no pide nada si el nombre resuelve a una red interna", async () => {
    const fetchFn = web({ "https://x.ar/i.png": png });
    const isPublic = async () => false;
    expect(
      await fetchImage("https://x.ar/i.png", { fetchFn, isPublic }),
    ).toBeNull();
  });
});

describe("siteIcon", () => {
  it("usa el ícono que declara la página y saltea los rotos", async () => {
    const fetchFn = web({
      "https://x.ar/": html(
        `<link rel="apple-touch-icon" href="/roto.png"><link rel="icon" href="/ok.png">`,
      ),
      "https://x.ar/ok.png": png,
    });
    const icon = await siteIcon("https://x.ar/", { fetchFn });
    expect(text(icon!.body)).toBe("png");
  });

  it("no usa los íconos de una página que responde error", async () => {
    const fetchFn = web({
      "https://x.ar/": () =>
        new Response(`<link rel="icon" href="/ok.png">`, { status: 410 }),
      "https://x.ar/ok.png": png,
    });
    expect(await siteIcon("https://x.ar/", { fetchFn })).toBeNull();
  });
});

describe("storeIcon", () => {
  it("toma el og:image de Google Play", async () => {
    const url = "https://play.google.com/store/apps/details?id=ar.app";
    const fetchFn = web({
      [url]: html(`<meta property="og:image" content="https://img.ar/i">`),
      "https://img.ar/i": png,
    });
    expect(await storeIcon(url, { fetchFn })).not.toBeNull();
  });

  it("para Apple consulta la API de búsqueda", async () => {
    const fetchFn = web({
      "https://itunes.apple.com/lookup?id=123&country=ar": () =>
        Response.json({ results: [{ artworkUrl100: "https://img.ar/i" }] }),
      "https://img.ar/i": png,
    });
    const url = "https://apps.apple.com/ar/app/x/id123";
    expect(await storeIcon(url, { fetchFn })).not.toBeNull();
  });
});
