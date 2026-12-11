/**
 * Servidor MCP de civictech.ar (Model Context Protocol): para que un asistente de IA busque en el
 * directorio. Es de solo lectura, sin clave y sin sesión: cada pedido es un JSON-RPC por POST a /mcp y
 * la respuesta es JSON (el "Streamable HTTP" de MCP, sin streaming). La ruta está en app/mcp/route.ts;
 * acá están el protocolo y las herramientas, sin red ni base, para poder probarlos.
 *
 * Los datos son los mismos que los de /api/proyectos (directoryRows), con la misma licencia.
 */
import { DESAFIO_META, enMarcha } from "./desafio";
import { DATA_DOI, DATA_LICENSE, directoryRows } from "./directory-export";
import { type Organization, orgsByProject } from "./organizations";
import { type Estado, type Project, type Province, normalize } from "./types";

/** Las versiones del protocolo que entiende este servidor; la primera es la que propone. */
export const PROTOCOL_VERSIONS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
  "2024-11-05",
];

export type McpData = {
  projects: Project[];
  provinces: Province[];
  orgs: Organization[];
};

type Json = Record<string, unknown>;

export type RpcRequest = {
  jsonrpc?: unknown;
  id?: string | number | null;
  method?: unknown;
  params?: unknown;
};

export type RpcResponse = {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
};

/** Errores de JSON-RPC que usa el servidor. */
export const RPC = {
  parse: -32700,
  invalidRequest: -32600,
  methodNotFound: -32601,
  invalidParams: -32602,
} as const;

const MAX_LIMIT = 100;

const readOnly = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

/** Las herramientas, como las publica tools/list. */
export const TOOLS = [
  {
    name: "buscar_proyectos",
    title: "Buscar proyectos",
    description:
      "Busca en el directorio de tecnología cívica de la Argentina (mapas, alertas, apps, portales y bots hechos por vecinos, ONG, universidades y gobiernos). Todos los filtros son opcionales y se combinan. Devuelve el total y una página de proyectos con los mismos campos que la API de civictech.ar, más el link a la ficha. Los valores de quien, tema y estado están en castellano. Searches Argentina's civic tech directory; field names and values are in Spanish.",
    inputSchema: {
      type: "object",
      properties: {
        texto: {
          type: "string",
          description:
            "Palabras a buscar en el nombre, la descripción (en castellano y en inglés), quién lo hace, el lugar y las organizaciones. Sin tildes también encuentra.",
        },
        provincia: {
          type: "string",
          description:
            "Id o nombre de la provincia, por ejemplo santa-fe, Córdoba o caba (la herramienta provincias da la lista).",
        },
        tema: {
          type: "string",
          description:
            "Tema, por ejemplo Inundaciones, Transporte, Reclamos o Datos abiertos (la herramienta temas da la lista).",
        },
        estado: {
          type: "string",
          description:
            "Activo, Prototipo, Pausado, Sin novedades, Archivado o Sin revisar.",
        },
        quien: {
          type: "string",
          description:
            "Quién lo hace: Vecinos, Emprendimiento, ONG, Universidad, Ciencia ciudadana, Gobierno o Espacio político.",
        },
        en_marcha: {
          type: "boolean",
          description:
            "true: solo los proyectos que siguen andando (activos o en prototipo).",
        },
        nacional: {
          type: "boolean",
          description:
            "true: solo los de alcance nacional; false: solo los de una provincia o ciudad.",
        },
        busca_ayuda: {
          type: "boolean",
          description:
            "true: solo los que buscan ayuda (programación, diseño, datos, difusión…).",
        },
        limite: {
          type: "integer",
          minimum: 1,
          maximum: MAX_LIMIT,
          description: "Cuántos proyectos devolver (20 si no se dice).",
        },
        desde: {
          type: "integer",
          minimum: 0,
          description: "Desde qué resultado, para pedir la página siguiente.",
        },
      },
      additionalProperties: false,
    },
    annotations: readOnly,
  },
  {
    name: "ver_proyecto",
    title: "Ver un proyecto",
    description:
      "La ficha completa de un proyecto del directorio, por su slug (el que devuelve buscar_proyectos o el final del link civictech.ar/proyecto/[slug]).",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "El slug del proyecto." },
      },
      required: ["slug"],
      additionalProperties: false,
    },
    annotations: readOnly,
  },
  {
    name: "provincias",
    title: "Provincias",
    description: `Las 24 provincias con su id (el del filtro provincia), cuántos proyectos tiene cada una, cuántos están en marcha y cuántos le faltan para el desafío de las provincias (que cada una tenga al menos ${DESAFIO_META} en marcha).`,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: readOnly,
  },
  {
    name: "temas",
    title: "Temas",
    description:
      "Los temas del directorio (el problema que resuelve cada proyecto), con cuántos proyectos tiene cada uno. Son los valores del filtro tema.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: readOnly,
  },
  {
    name: "organizaciones",
    title: "Organizaciones",
    description:
      "Las organizaciones que hacen los proyectos (ONG, gobiernos, universidades, emprendimientos…), con su sitio, su página en civictech.ar y los slugs de sus proyectos. Se puede filtrar por texto.",
    inputSchema: {
      type: "object",
      properties: {
        texto: {
          type: "string",
          description: "Palabras a buscar en el nombre o la descripción.",
        },
      },
      additionalProperties: false,
    },
    annotations: readOnly,
  },
] as const;

const INSTRUCTIONS = `civictech.ar es el mapa de la tecnología cívica de la Argentina, provincia por provincia. Cada proyecto tiene quién lo hace, tema, estado (si sigue andando) y link; las fichas las revisa una persona antes de publicarlas. Para citar: "civictech.ar" con el link a la ficha. Licencia de los datos: ${DATA_LICENSE} (DOI de las copias mensuales: ${DATA_DOI}). Argentina's civic tech directory; data is in Spanish.`;

class ToolError extends Error {}

const str = (v: unknown, name: string) => {
  if (v === undefined || v === null || v === "") return undefined;
  if (typeof v !== "string")
    throw new ToolError(`${name} tiene que ser texto.`);
  return v.trim();
};

const bool = (v: unknown, name: string) => {
  if (v === undefined || v === null) return undefined;
  if (typeof v !== "boolean")
    throw new ToolError(`${name} tiene que ser true o false.`);
  return v;
};

const int = (v: unknown, name: string, min: number, max: number) => {
  if (v === undefined || v === null) return undefined;
  if (typeof v !== "number" || !Number.isInteger(v) || v < min || v > max)
    throw new ToolError(
      `${name} tiene que ser un número entero entre ${min} y ${max}.`,
    );
  return v;
};

const fold = (s: string | null | undefined) =>
  normalize(s)
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function ficha(site: string, slug: string) {
  return `${site}/proyecto/${slug}`;
}

function findProvince(provinces: Province[], q: string) {
  const f = fold(q);
  return provinces.find(
    (p) => p.id === q.toLowerCase() || fold(p.name) === f || fold(p.id) === f,
  );
}

function buscarProyectos(data: McpData, args: Json, site: string) {
  const texto = str(args.texto, "texto");
  const provincia = str(args.provincia, "provincia");
  const tema = str(args.tema, "tema");
  const estado = str(args.estado, "estado");
  const quien = str(args.quien, "quien");
  const running = bool(args.en_marcha, "en_marcha");
  const nacional = bool(args.nacional, "nacional");
  const ayuda = bool(args.busca_ayuda, "busca_ayuda");
  const limite = int(args.limite, "limite", 1, MAX_LIMIT) ?? 20;
  const desde = int(args.desde, "desde", 0, Number.MAX_SAFE_INTEGER) ?? 0;

  let prov: Province | undefined;
  if (provincia) {
    prov = findProvince(data.provinces, provincia);
    if (!prov)
      throw new ToolError(
        `No hay una provincia "${provincia}". Ids válidos: ${data.provinces.map((p) => p.id).join(", ")}.`,
      );
  }

  const words = texto ? fold(texto).split(" ").filter(Boolean) : [];
  const orgs = orgsByProject(data.orgs);
  const rows = directoryRows(data.projects, data.provinces, null, orgs);
  const bySlug = new Map(data.projects.map((p) => [p.slug, p]));

  const hits = rows.filter((r) => {
    const p = bySlug.get(r.slug)!;
    if (prov && r.provincia_id !== prov.id) return false;
    if (tema && fold(r.tema) !== fold(tema)) return false;
    if (estado && fold(r.estado) !== fold(estado)) return false;
    if (quien && fold(r.quien) !== fold(quien)) return false;
    if (running !== undefined && enMarcha(p.status as Estado) !== running)
      return false;
    if (nacional !== undefined && r.alcance_nacional !== nacional) return false;
    if (ayuda !== undefined && r.buscan_ayuda.length > 0 !== ayuda)
      return false;
    if (words.length) {
      const hay = fold(
        [
          r.nombre,
          r.descripcion,
          r.descripcion_en,
          r.hecho_por,
          r.lugar,
          r.provincia,
          r.tema,
          ...r.organizaciones,
        ].join(" "),
      );
      if (!words.every((w) => hay.includes(w))) return false;
    }
    return true;
  });

  return {
    total: hits.length,
    desde,
    proyectos: hits
      .slice(desde, desde + limite)
      .map((r) => ({ ...r, ficha: ficha(site, r.slug) })),
  };
}

function verProyecto(data: McpData, args: Json, site: string) {
  const slug = str(args.slug, "slug");
  if (!slug) throw new ToolError("Falta el slug del proyecto.");
  const clean = slug.replace(/^.*\/proyecto\//, "").replace(/[/?#].*$/, "");
  const row = directoryRows(
    data.projects.filter((p) => p.slug === clean),
    data.provinces,
    null,
    orgsByProject(data.orgs),
  )[0];
  if (!row)
    throw new ToolError(
      `No hay un proyecto publicado con el slug "${clean}". Probá con buscar_proyectos.`,
    );
  return { ...row, ficha: ficha(site, row.slug) };
}

function provincias(data: McpData, site: string) {
  return {
    meta_del_desafio: DESAFIO_META,
    provincias: data.provinces.map((p) => {
      const here = data.projects.filter((x) => x.province_id === p.id);
      const running = here.filter((x) => enMarcha(x.status)).length;
      return {
        id: p.id,
        nombre: p.name,
        proyectos: here.length,
        en_marcha: running,
        faltan_para_el_desafio: Math.max(0, DESAFIO_META - running),
        pagina: `${site}/provincia/${p.id}`,
      };
    }),
    nacionales: data.projects.filter((p) => p.is_national).length,
  };
}

function temas(data: McpData) {
  const count = new Map<string, number>();
  for (const p of data.projects)
    if (p.tema) count.set(p.tema, (count.get(p.tema) ?? 0) + 1);
  return {
    temas: [...count]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"))
      .map(([tema, proyectos]) => ({ tema, proyectos })),
  };
}

function organizaciones(data: McpData, args: Json, site: string) {
  const texto = str(args.texto, "texto");
  const words = texto ? fold(texto).split(" ").filter(Boolean) : [];
  const published = new Set(data.projects.map((p) => p.slug));
  const list = data.orgs
    .map((o) => ({
      ...o,
      projects: o.projects.filter((s) => published.has(s)),
    }))
    .filter((o) => o.projects.length > 0)
    .filter((o) => {
      if (!words.length) return true;
      const hay = fold(`${o.name} ${o.description ?? ""}`);
      return words.every((w) => hay.includes(w));
    })
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
  return {
    total: list.length,
    organizaciones: list.map((o) => ({
      slug: o.slug,
      nombre: o.name,
      tipo: o.kind,
      sitio: o.url,
      descripcion: o.description ?? null,
      pagina: `${site}/organizacion/${o.slug}`,
      proyectos: o.projects,
    })),
  };
}

function callTool(name: unknown, args: Json, data: McpData, site: string) {
  switch (name) {
    case "buscar_proyectos":
      return buscarProyectos(data, args, site);
    case "ver_proyecto":
      return verProyecto(data, args, site);
    case "provincias":
      return provincias(data, site);
    case "temas":
      return temas(data);
    case "organizaciones":
      return organizaciones(data, args, site);
    default:
      return undefined;
  }
}

/**
 * Responde un mensaje JSON-RPC. Devuelve null si es una notificación (no lleva respuesta). `load` se
 * llama solo si hace falta leer el directorio (tools/call).
 */
export async function handleRpc(
  msg: RpcRequest,
  load: () => Promise<McpData>,
  site: string,
): Promise<RpcResponse | null> {
  const isNotification =
    msg &&
    typeof msg === "object" &&
    !("id" in msg) &&
    typeof msg.method === "string";
  if (isNotification) return null;

  const id =
    msg && typeof msg === "object" && "id" in msg ? (msg.id ?? null) : null;
  const ok = (result: unknown): RpcResponse => ({ jsonrpc: "2.0", id, result });
  const fail = (code: number, message: string): RpcResponse => ({
    jsonrpc: "2.0",
    id,
    error: { code, message },
  });

  if (
    !msg ||
    typeof msg !== "object" ||
    msg.jsonrpc !== "2.0" ||
    typeof msg.method !== "string"
  )
    return fail(RPC.invalidRequest, "Pedido JSON-RPC inválido.");

  const params = (
    msg.params && typeof msg.params === "object" ? msg.params : {}
  ) as Json;

  switch (msg.method) {
    case "initialize": {
      const asked = params.protocolVersion;
      return ok({
        protocolVersion:
          typeof asked === "string" && PROTOCOL_VERSIONS.includes(asked)
            ? asked
            : PROTOCOL_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: {
          name: "civictech-ar",
          title: "civictech.ar",
          version: "1.0.0",
          websiteUrl: site,
        },
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: TOOLS });
    case "tools/call": {
      const name = params.name;
      if (!TOOLS.some((t) => t.name === name))
        return fail(
          RPC.invalidParams,
          `No existe la herramienta "${String(name)}".`,
        );
      const args = (
        params.arguments && typeof params.arguments === "object"
          ? params.arguments
          : {}
      ) as Json;
      try {
        const result = callTool(name, args, await load(), site);
        return ok({
          content: [{ type: "text", text: JSON.stringify(result) }],
          structuredContent: result,
        });
      } catch (e) {
        // Un error de la herramienta (un filtro mal puesto) va como resultado, para que el modelo lo lea
        // y corrija; un error del servidor se propaga a la ruta.
        if (!(e instanceof ToolError)) throw e;
        return ok({
          content: [{ type: "text", text: e.message }],
          isError: true,
        });
      }
    }
    default:
      return fail(RPC.methodNotFound, `Método no soportado: ${msg.method}`);
  }
}
