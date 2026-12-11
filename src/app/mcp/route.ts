import { getOrganizations, getProjects, getProvinces } from "@/lib/data";
import { type RpcRequest, RPC, handleRpc } from "@/lib/mcp";
import { SITE } from "@/lib/site";

/**
 * Servidor MCP de civictech.ar: POST /mcp con un mensaje JSON-RPC, respuesta en JSON (ver lib/mcp.ts).
 * Público, de solo lectura y sin sesión, como la API. Para sumarlo a un cliente:
 *   claude mcp add --transport http civictech-ar https://civictech.ar/mcp
 */

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id",
};

/** Un mensaje JSON-RPC de este servidor no llega ni cerca: más que esto, no se lee. */
const MAX_BODY = 64 * 1024;

const load = async () => {
  const [projects, provinces, orgs] = await Promise.all([
    getProjects(),
    getProvinces(),
    getOrganizations(),
  ]);
  return { projects, provinces, orgs };
};

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: CORS });

const rpcError = (code: number, message: string, status = 400) =>
  json({ jsonrpc: "2.0", id: null, error: { code, message } }, status);

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > MAX_BODY)
    return rpcError(RPC.invalidRequest, "El pedido es demasiado grande.", 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return rpcError(RPC.parse, "El cuerpo no es JSON válido.");
  }

  // Las versiones viejas del protocolo mandan varios mensajes juntos en una lista.
  const batch = Array.isArray(body);
  const messages = (batch ? body : [body]) as RpcRequest[];
  if (!messages.length)
    return rpcError(RPC.invalidRequest, "La lista de mensajes está vacía.");

  const responses = (
    await Promise.all(messages.map((m) => handleRpc(m, load, SITE)))
  ).filter((r) => r !== null);

  // Solo notificaciones: se aceptan sin cuerpo.
  if (!responses.length)
    return new Response(null, { status: 202, headers: CORS });
  return json(batch ? responses : responses[0]);
}

/** Este servidor no abre un canal para mandar mensajes por su cuenta: solo responde a POST. */
export function GET() {
  return new Response("El servidor MCP de civictech.ar responde por POST.", {
    status: 405,
    headers: { ...CORS, Allow: "POST, OPTIONS" },
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
