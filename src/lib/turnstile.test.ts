import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { humanCheck } = await import("./turnstile");

describe("humanCheck", () => {
  beforeEach(() => {
    process.env.TURNSTILE_SECRET_KEY = "secreto";
  });
  afterEach(() => {
    delete process.env.TURNSTILE_SECRET_KEY;
    vi.unstubAllGlobals();
  });

  const respond = (body: unknown, ok = true) =>
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok, json: async () => body })),
    );

  it("ok cuando Cloudflare dice que sí", async () => {
    respond({ success: true });
    expect(await humanCheck("t")).toBe("ok");
  });

  it("robot cuando dice que no o no hay token", async () => {
    respond({ success: false });
    expect(await humanCheck("t")).toBe("robot");
    expect(await humanCheck("")).toBe("robot");
  });

  it("caido cuando no responde o da error", async () => {
    respond({}, false);
    expect(await humanCheck("t")).toBe("caido");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new DOMException("timeout", "TimeoutError");
      }),
    );
    expect(await humanCheck("t")).toBe("caido");
  });

  it("sin clave (local) deja pasar", async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    expect(await humanCheck("")).toBe("ok");
  });

  // Devuelve texto: un `if (!(await humanCheck(t)))` nunca frenaría a nadie. Hay que comparar con "ok".
  it("nunca devuelve un booleano", async () => {
    respond({ success: false });
    expect(typeof (await humanCheck("t"))).toBe("string");
  });
});
