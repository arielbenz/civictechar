import "server-only";

/**
 * Verifica el token de Cloudflare Turnstile que manda el formulario (campo `cf-turnstile-response`).
 * Sin TURNSTILE_SECRET_KEY (local, demo) no se chequea.
 * - "ok": pasó.
 * - "robot": Cloudflare dijo que no (o no vino token).
 * - "caido": Cloudflare no respondió en 5 segundos o dio error. Antes el formulario quedaba colgado
 *   hasta que la función se cortaba; ahora la persona ve que puede probar de nuevo.
 */
export async function humanCheck(
  token: string,
): Promise<"ok" | "robot" | "caido"> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return "ok";
  if (!token) return "robot";
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({ secret, response: token }),
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!res.ok) return "caido";
    const json = (await res.json()) as { success: boolean };
    return json.success ? "ok" : "robot";
  } catch (e) {
    console.error("Turnstile:", e);
    return "caido";
  }
}
