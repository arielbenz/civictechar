import { describe, expect, it } from "vitest";
import {
  alive,
  checkLink,
  linkCameBack,
  movedTo,
  nextLinkState,
} from "./link-check";

/** Un fetch de mentira: cada llamada responde con lo que diga la lista, en orden (HEAD primero, después GET). */
function fakeFetch(
  ...answers: (number | "timeout" | "error" | [number, string])[]
) {
  const calls: string[] = [];
  const fn = (async (url: string, init?: RequestInit) => {
    calls.push(
      `${init?.method ?? "GET"} ${url}`.replace(/ https:\/\/x\.ar$/, ""),
    );
    const a = answers.shift();
    if (a === "timeout") throw new DOMException("timeout", "TimeoutError");
    if (a === "error") throw new TypeError("fetch failed");
    // [301, "https://otro.ar"]: una redirección.
    if (Array.isArray(a))
      return new Response(null, { status: a[0], headers: { location: a[1] } });
    return new Response(null, { status: a });
  }) as typeof fetch;
  return { fn, calls };
}

describe("alive: si un link responde", () => {
  it("200 con HEAD: vivo, sin probar GET", async () => {
    const f = fakeFetch(200);
    expect(await alive("https://x.ar", f.fn)).toBe(true);
    expect(f.calls).toEqual(["HEAD"]);
  });

  it("HEAD no aceptado pero GET sí: vivo", async () => {
    expect(await alive("https://x.ar", fakeFetch(405, 200).fn)).toBe(true);
  });

  it("401, 403 y 429 cuentan como vivo (el sitio rechaza al robot)", async () => {
    for (const s of [401, 403, 429])
      expect(await alive("https://x.ar", fakeFetch(s).fn)).toBe(true);
  });

  it("404 o 500 en los dos intentos: caído", async () => {
    expect(await alive("https://x.ar", fakeFetch(404, 404).fn)).toBe(false);
    expect(await alive("https://x.ar", fakeFetch(500, 500).fn)).toBe(false);
  });

  it("error de conexión (DNS, certificado): caído", async () => {
    expect(await alive("https://x.ar", fakeFetch("error", "error").fn)).toBe(
      false,
    );
  });

  it("si el último intento tarda demasiado: no se sabe", async () => {
    expect(
      await alive("https://x.ar", fakeFetch("timeout", "timeout").fn),
    ).toBeNull();
    expect(
      await alive("https://x.ar", fakeFetch(404, "timeout").fn),
    ).toBeNull();
  });

  it("HEAD tarda pero GET da 404: caído", async () => {
    expect(await alive("https://x.ar", fakeFetch("timeout", 404).fn)).toBe(
      false,
    );
  });
});

describe("nextLinkState: fallas seguidas y Sin novedades", () => {
  it("vivo reinicia las fallas", () => {
    expect(nextLinkState(true, 2, "Activo")).toEqual({
      failures: 0,
      flag: false,
    });
  });

  it("caído suma una falla", () => {
    expect(nextLinkState(false, 0, "Activo")).toEqual({
      failures: 1,
      flag: false,
    });
  });

  it("no se sabe: las fallas quedan igual", () => {
    expect(nextLinkState(null, 2, "Activo")).toEqual({
      failures: 2,
      flag: false,
    });
  });

  it("la tercera falla seguida pasa un Activo o un Prototipo a Sin novedades", () => {
    expect(nextLinkState(false, 2, "Activo").flag).toBe(true);
    expect(nextLinkState(false, 2, "Prototipo").flag).toBe(true);
  });

  it("no toca lo que ya está Archivado, Pausado o Sin novedades", () => {
    expect(nextLinkState(false, 5, "Archivado").flag).toBe(false);
    expect(nextLinkState(false, 5, "Pausado").flag).toBe(false);
    expect(nextLinkState(false, 5, "Sin novedades").flag).toBe(false);
  });
});

describe("checkLink: dónde termina el link", () => {
  it("sigue las redirecciones y devuelve la última dirección", async () => {
    const f = fakeFetch(
      [301, "https://spam.example/"],
      [301, "https://otro.example/descargas"],
      200,
    );
    expect(await checkLink("https://x.ar", f.fn)).toEqual({
      ok: true,
      finalUrl: "https://otro.example/descargas",
    });
    expect(f.calls).toEqual([
      "HEAD",
      "HEAD https://spam.example/",
      "HEAD https://otro.example/descargas",
    ]);
  });

  it("una redirección relativa se resuelve contra la dirección actual", async () => {
    const f = fakeFetch([308, "/es/"], 200);
    expect((await checkLink("https://x.ar", f.fn)).finalUrl).toBe(
      "https://x.ar/es/",
    );
  });

  it("no sigue redirecciones para siempre", async () => {
    const loop = Array.from(
      { length: 10 },
      () => [302, "https://x.ar/otra"] as [number, string],
    );
    const f = fakeFetch(...loop);
    expect(await checkLink("https://x.ar", f.fn)).toEqual({
      ok: true,
      finalUrl: "https://x.ar/otra",
    });
    expect(f.calls).toHaveLength(6);
  });

  it("caído: sin dirección final", async () => {
    expect(await checkLink("https://x.ar", fakeFetch(404, 404).fn)).toEqual({
      ok: false,
      finalUrl: null,
    });
  });
});

describe("movedTo: si el link ahora lleva a otro sitio", () => {
  it("otro dominio: avisa adónde", () => {
    expect(movedTo("https://democracyos.org", "https://snaptik.com.lc/")).toBe(
      "https://snaptik.com.lc/",
    );
  });
  it("https, www o otra página del mismo sitio no cuentan", () => {
    expect(movedTo("http://bioleft.org", "https://www.bioleft.org/es/")).toBe(
      null,
    );
    expect(movedTo("https://www.desconfio.org", "https://desconfio.org/")).toBe(
      null,
    );
  });
  it("sin dirección final (caído o sin saber), nada", () => {
    expect(movedTo("https://x.ar", null)).toBe(null);
  });
});

describe("linkCameBack", () => {
  it("avisa cuando vuelve a responder un link que venía fallando", () => {
    expect(linkCameBack(true, 3, "Sin novedades")).toBe(true);
    expect(linkCameBack(true, 7, "Sin novedades")).toBe(true);
  });
  it("no avisa si no estaba marcado por el robot o si no se pudo saber", () => {
    expect(linkCameBack(true, 0, "Sin novedades")).toBe(false);
    expect(linkCameBack(true, 3, "Activo")).toBe(false);
    expect(linkCameBack(null, 3, "Sin novedades")).toBe(false);
    expect(linkCameBack(false, 3, "Sin novedades")).toBe(false);
  });
});
