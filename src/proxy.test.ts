import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "./proxy";

/** Qué hace el proxy con una ruta: reescribe (a dónde), redirige (a dónde y con qué código) o la deja pasar. */
function run(path: string, cookies = "") {
  const req = new NextRequest(`https://civictech.ar${path}`, {
    headers: cookies ? { cookie: cookies } : {},
  });
  const res = proxy(req);
  const rewrite = res.headers.get("x-middleware-rewrite");
  const location = res.headers.get("location");
  if (rewrite) return { rewrite: new URL(rewrite).pathname };
  if (location)
    return { redirect: new URL(location).pathname, status: res.status };
  return { next: true };
}

afterEach(() => vi.unstubAllEnvs());

describe("proxy: idiomas", () => {
  it("las rutas en castellano se reescriben a /es sin cambiar la URL", () => {
    expect(run("/")).toEqual({ rewrite: "/es" });
    expect(run("/sumar")).toEqual({ rewrite: "/es/sumar" });
    expect(run("/provincia/santa-fe")).toEqual({
      rewrite: "/es/provincia/santa-fe",
    });
  });

  it("/en pasa tal cual", () => {
    expect(run("/en")).toEqual({ next: true });
    expect(run("/en/sumar")).toEqual({ next: true });
  });

  it("/es/... redirige (308) a la versión sin prefijo", () => {
    expect(run("/es/sumar")).toEqual({ redirect: "/sumar", status: 308 });
    expect(run("/es")).toEqual({ redirect: "/", status: 308 });
  });

  it("las imágenes para compartir de /es/... no se redirigen", () => {
    expect(run("/es/provincia/jujuy/opengraph-image")).toEqual({
      next: true,
    });
  });
});

describe("proxy: provincias que no existen", () => {
  it("van a la página de no encontrado, en los dos idiomas", () => {
    expect(run("/provincia/narnia")).toEqual({ rewrite: "/es/no-encontrado" });
    expect(run("/en/provincia/narnia")).toEqual({
      rewrite: "/en/no-encontrado",
    });
  });

  it("un % mal armado tampoco es una provincia", () => {
    expect(run("/provincia/%E0")).toEqual({ rewrite: "/es/no-encontrado" });
  });
});

describe("proxy: panel", () => {
  it("sin base de datos (modo demo) /admin pasa sin login", () => {
    vi.stubEnv("DATABASE_URL", "");
    expect(run("/admin")).toEqual({ next: true });
  });

  it("con base y sin cookie de sesión, /admin manda al login", () => {
    vi.stubEnv("DATABASE_URL", "postgres://x");
    expect(run("/admin")).toMatchObject({ redirect: "/admin/login" });
    expect(run("/admin/login")).toEqual({ next: true });
  });

  it("con cookie de sesión pasa (la página valida la sesión contra la base)", () => {
    vi.stubEnv("DATABASE_URL", "postgres://x");
    expect(run("/admin", "ct_session=abc")).toEqual({ next: true });
  });
});
