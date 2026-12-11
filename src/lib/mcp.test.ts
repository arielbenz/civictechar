import { describe, expect, it, vi } from "vitest";
import { en } from "./dict/en";
import { es } from "./dict/es";
import { type McpData, PROTOCOL_VERSIONS, RPC, TOOLS, handleRpc } from "./mcp";
import type { Project } from "./types";

const SITE = "https://civictech.ar";

const project = (over: Partial<Project>): Project => ({
  id: over.slug ?? "x",
  slug: "x",
  name: "X",
  province_id: "santa-fe",
  place: "Santa Fe",
  is_national: false,
  tipo: "Vecinos",
  tema: "Inundaciones",
  description: "Descripción.",
  description_en: null,
  url: "https://ejemplo.org",
  maker: null,
  logo_url: null,
  status: "Activo",
  reviewed_on: "2026-12-01",
  repo_url: null,
  open_data: false,
  help_wanted: [],
  featured_month: null,
  likes: 0,
  ...over,
});

const data: McpData = {
  provinces: [
    { id: "santa-fe", name: "Santa Fe" },
    { id: "cordoba", name: "Córdoba" },
  ],
  projects: [
    project({
      slug: "cota-cero",
      name: "Cota Cero",
      description: "Traduce la altura del Paraná a un nivel de aviso.",
      help_wanted: ["Datos"],
    }),
    project({
      slug: "rosario-participa",
      name: "Rosario Participa",
      place: "Rosario",
      tipo: "Gobierno",
      tema: "Participación",
    }),
    project({
      slug: "mapa-viejo",
      name: "Mapa viejo",
      province_id: "cordoba",
      place: "Córdoba",
      tema: "Transporte",
      status: "Archivado",
    }),
    project({
      slug: "nacional",
      name: "Algo nacional",
      province_id: null,
      place: null,
      is_national: true,
      tema: "Transparencia",
    }),
  ],
  orgs: [
    {
      slug: "muni-rosario",
      name: "Municipalidad de Rosario",
      kind: "Gobierno",
      url: "https://rosario.gob.ar",
      description: "El gobierno de la ciudad.",
      projects: ["rosario-participa", "no-publicado"],
    },
    {
      slug: "sin-proyectos",
      name: "Sin proyectos",
      kind: "ONG",
      url: null,
      projects: ["no-publicado"],
    },
  ],
};

const load = vi.fn(async () => data);

const rpc = (method: string, params?: unknown, id: number | string = 1) =>
  handleRpc({ jsonrpc: "2.0", id, method, params }, load, SITE);

/** Llama a una herramienta y devuelve el resultado estructurado (o el texto, si es un error). */
async function call(name: string, args: Record<string, unknown> = {}) {
  const res = await rpc("tools/call", { name, arguments: args });
  const r = res!.result as {
    structuredContent?: Record<string, unknown>;
    content: { text: string }[];
    isError?: boolean;
  };
  return r.isError ? { error: r.content[0].text } : r.structuredContent!;
}

describe("protocolo", () => {
  it("initialize acepta la versión del cliente si la conoce y si no propone la última", async () => {
    const a = await rpc("initialize", { protocolVersion: "2025-06-18" });
    expect(a!.result).toMatchObject({
      protocolVersion: "2025-06-18",
      capabilities: { tools: {} },
      serverInfo: { name: "civictech-ar" },
    });
    const b = await rpc("initialize", { protocolVersion: "1999-01-01" });
    expect(b!.result).toMatchObject({ protocolVersion: PROTOCOL_VERSIONS[0] });
  });

  it("las notificaciones no llevan respuesta", async () => {
    expect(
      await handleRpc(
        { jsonrpc: "2.0", method: "notifications/initialized" },
        load,
        SITE,
      ),
    ).toBeNull();
  });

  it("ping responde vacío y devuelve el mismo id", async () => {
    expect(await rpc("ping", undefined, "abc")).toEqual({
      jsonrpc: "2.0",
      id: "abc",
      result: {},
    });
  });

  it("tools/list publica las herramientas, todas de solo lectura", async () => {
    const res = await rpc("tools/list");
    const tools = (res!.result as { tools: typeof TOOLS }).tools;
    expect(tools.map((t) => t.name)).toEqual([
      "buscar_proyectos",
      "ver_proyecto",
      "provincias",
      "temas",
      "organizaciones",
    ]);
    for (const t of tools) expect(t.annotations.readOnlyHint).toBe(true);
  });

  it("errores de JSON-RPC: método desconocido, pedido inválido, herramienta que no existe", async () => {
    expect((await rpc("resources/list"))!.error!.code).toBe(RPC.methodNotFound);
    expect(
      (await handleRpc({ id: 1, method: "ping" }, load, SITE))!.error!.code,
    ).toBe(RPC.invalidRequest);
    expect(
      (await rpc("tools/call", { name: "borrar_todo" }))!.error!.code,
    ).toBe(RPC.invalidParams);
  });

  it("solo lee el directorio cuando se llama a una herramienta", async () => {
    load.mockClear();
    await rpc("initialize", {});
    await rpc("tools/list");
    expect(load).not.toHaveBeenCalled();
    await call("temas");
    expect(load).toHaveBeenCalledTimes(1);
  });
});

describe("buscar_proyectos", () => {
  it("sin filtros trae todo, con el link a la ficha", async () => {
    const r = await call("buscar_proyectos");
    expect(r.total).toBe(4);
    expect((r.proyectos as { ficha: string }[])[0].ficha).toMatch(
      /^https:\/\/civictech\.ar\/proyecto\//,
    );
  });

  it("busca texto sin importar tildes ni mayúsculas, también en las organizaciones", async () => {
    const slugs = async (texto: string) =>
      (
        (await call("buscar_proyectos", { texto })).proyectos as {
          slug: string;
        }[]
      ).map((p) => p.slug);
    expect(await slugs("PARANA")).toEqual(["cota-cero"]);
    expect(await slugs("municipalidad rosario")).toEqual(["rosario-participa"]);
  });

  it("la provincia va por id o por nombre, con o sin tilde", async () => {
    for (const provincia of ["cordoba", "Córdoba", "CORDOBA"]) {
      const r = await call("buscar_proyectos", { provincia });
      expect(r.total).toBe(1);
    }
  });

  it("una provincia que no existe es un error que lista las válidas", async () => {
    const r = await call("buscar_proyectos", { provincia: "Narnia" });
    expect(r.error).toContain("santa-fe, cordoba");
  });

  it("combina filtros: en marcha, nacional, busca ayuda, tema y quién", async () => {
    expect((await call("buscar_proyectos", { en_marcha: false })).total).toBe(
      1,
    );
    expect((await call("buscar_proyectos", { nacional: true })).total).toBe(1);
    expect((await call("buscar_proyectos", { busca_ayuda: true })).total).toBe(
      1,
    );
    expect(
      (
        await call("buscar_proyectos", {
          tema: "participacion",
          quien: "gobierno",
        })
      ).total,
    ).toBe(1);
  });

  it("pagina con limite y desde", async () => {
    const r = await call("buscar_proyectos", { limite: 2, desde: 3 });
    expect(r.total).toBe(4);
    expect(r.proyectos).toHaveLength(1);
  });

  it("valida los tipos de los argumentos", async () => {
    expect((await call("buscar_proyectos", { limite: 500 })).error).toMatch(
      /limite/,
    );
    expect((await call("buscar_proyectos", { en_marcha: "sí" })).error).toMatch(
      /en_marcha/,
    );
  });
});

describe("las otras herramientas", () => {
  it("ver_proyecto acepta el slug o el link a la ficha", async () => {
    expect(await call("ver_proyecto", { slug: "cota-cero" })).toMatchObject({
      nombre: "Cota Cero",
      buscan_ayuda: ["Datos"],
    });
    expect(
      await call("ver_proyecto", {
        slug: "https://civictech.ar/proyecto/cota-cero?x=1",
      }),
    ).toMatchObject({ slug: "cota-cero" });
    expect((await call("ver_proyecto", { slug: "no-existe" })).error).toMatch(
      /buscar_proyectos/,
    );
  });

  it("provincias cuenta los proyectos en marcha y cuántos faltan para el desafío", async () => {
    const r = await call("provincias");
    expect(r.provincias).toEqual([
      expect.objectContaining({
        id: "santa-fe",
        proyectos: 2,
        en_marcha: 2,
        faltan_para_el_desafio: 1,
      }),
      expect.objectContaining({
        id: "cordoba",
        proyectos: 1,
        en_marcha: 0,
        faltan_para_el_desafio: 3,
      }),
    ]);
    expect(r.nacionales).toBe(1);
  });

  it("temas cuenta por tema, de mayor a menor", async () => {
    const r = await call("temas");
    expect((r.temas as { tema: string }[]).map((t) => t.tema)).toEqual([
      "Inundaciones",
      "Participación",
      "Transparencia",
      "Transporte",
    ]);
  });

  it("organizaciones: solo las que tienen proyectos publicados, y solo esos proyectos", async () => {
    const r = await call("organizaciones");
    expect(r.organizaciones).toEqual([
      expect.objectContaining({
        slug: "muni-rosario",
        proyectos: ["rosario-participa"],
        pagina: "https://civictech.ar/organizacion/muni-rosario",
      }),
    ]);
    expect((await call("organizaciones", { texto: "ciudad" })).total).toBe(1);
    expect((await call("organizaciones", { texto: "ong" })).total).toBe(0);
  });
});

describe("la sección de /datos", () => {
  it("describe cada herramienta, y solo esas, en los dos idiomas", () => {
    for (const dict of [es, en])
      expect(Object.keys(dict.datos.mcp.list).sort()).toEqual(
        TOOLS.map((t) => t.name).sort(),
      );
  });
});
