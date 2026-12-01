import "server-only";

/**
 * Verifica el token de Cloudflare Turnstile que manda el formulario (campo `cf-turnstile-response`).
 * Sin TURNSTILE_SECRET_KEY (local, demo) no se chequea y siempre da true.
 */
export async function humanCheck(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
    },
  );
  const json = (await res.json()) as { success: boolean };
  return json.success;
}
