import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import {
  SUGGEST_SYSTEM,
  type SuggestContext,
  type SuggestInput,
  type Suggestion,
  TRANSLATE_SYSTEM,
  sanitizeSuggestion,
  suggestPrompt,
  suggestSchema,
} from "./ai-suggest";

/** La IA del panel de moderación se activa con ANTHROPIC_API_KEY. Sin la clave, el panel funciona como siempre. */
export const AI_ENABLED = Boolean(process.env.ANTHROPIC_API_KEY);

const MODEL = "claude-opus-5-5";
// Si el modelo rechaza un pedido por sus filtros de seguridad, el servidor lo reintenta con otro modelo.
const FALLBACK: Pick<
  Anthropic.Beta.MessageCreateParamsNonStreaming,
  "betas" | "fallbacks"
> = {
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default",
};

let client: Anthropic | null = null;
const anthropic = () => (client ??= new Anthropic());

const textOf = (content: Anthropic.Beta.BetaContentBlock[]) =>
  content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();

/**
 * Traduce al inglés una descripción. Devuelve null si falla: la ficha se publica igual
 * y la página en inglés muestra la de castellano con "(ES)".
 */
export async function translateDescription(es: string): Promise<string | null> {
  if (!AI_ENABLED || !es.trim()) return null;
  try {
    const r = await anthropic().beta.messages.create({
      ...FALLBACK,
      model: MODEL,
      max_tokens: 2000,
      output_config: { effort: "low" },
      system: TRANSLATE_SYSTEM,
      messages: [{ role: "user", content: es.trim() }],
    });
    if (r.stop_reason !== "end_turn") return null;
    return textOf(r.content) || null;
  } catch (e) {
    console.error("translateDescription", e);
    return null;
  }
}

export type SuggestResult =
  { ok: true; suggestion: Suggestion } | { ok: false; error: string };

/**
 * Lee el sitio del proyecto y propone la ficha: qué es, si sigue activo, clasificación,
 * descripción en castellano e inglés y posibles repetidos. No guarda nada: lo decide quien modera.
 */
export async function suggestProject(
  input: SuggestInput,
  ctx: SuggestContext,
): Promise<SuggestResult> {
  if (!AI_ENABLED)
    return {
      ok: false,
      error: "La IA no está configurada (ANTHROPIC_API_KEY).",
    };
  const ids = ctx.provinces.map((p) => p.id);
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    { role: "user", content: suggestPrompt(input, ctx) },
  ];
  try {
    let r: Anthropic.Beta.BetaMessage | null = null;
    // Con herramientas del servidor (web_fetch) un turno largo puede quedar en pausa: se retoma reenviándolo.
    for (let i = 0; i < 4; i++) {
      r = await anthropic().beta.messages.create({
        ...FALLBACK,
        model: MODEL,
        max_tokens: 16000,
        output_config: {
          effort: "medium",
          format: { type: "json_schema", schema: suggestSchema(ids) },
        },
        system: SUGGEST_SYSTEM,
        tools: [{ type: "web_fetch_20260209", name: "web_fetch", max_uses: 4 }],
        messages,
      });
      if (r.stop_reason !== "pause_turn") break;
      messages.push({ role: "assistant", content: r.content });
    }
    if (!r || r.stop_reason === "pause_turn")
      return {
        ok: false,
        error: "El análisis tardó demasiado. Probá de nuevo.",
      };
    if (r.stop_reason === "refusal")
      return { ok: false, error: "El modelo no quiso analizar este proyecto." };
    if (r.stop_reason === "max_tokens")
      return {
        ok: false,
        error: "La respuesta quedó cortada. Probá de nuevo.",
      };
    const suggestion = sanitizeSuggestion(JSON.parse(textOf(r.content)), ids);
    if (!suggestion)
      return {
        ok: false,
        error: "La respuesta del modelo no sirvió. Probá de nuevo.",
      };
    return { ok: true, suggestion };
  } catch (e) {
    console.error("suggestProject", e);
    if (e instanceof Anthropic.RateLimitError)
      return {
        ok: false,
        error: "Demasiados pedidos seguidos. Esperá un minuto.",
      };
    if (e instanceof Anthropic.AuthenticationError)
      return { ok: false, error: "La clave de la API no es válida." };
    if (e instanceof Anthropic.APIError)
      return {
        ok: false,
        error: `Falló la API (${e.status ?? "sin respuesta"}).`,
      };
    return { ok: false, error: "No se pudo analizar. Probá de nuevo." };
  }
}
