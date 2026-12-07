/**
 * Limpia cada evento antes de mandarlo a PostHog:
 * - Saca los tokens de las URLs (las páginas de confirmación y baja del newsletter llevan el token
 *   de cada suscriptor en `?token=`, y PostHog manda la URL entera en varias propiedades).
 * - Descarta lo que pase en /admin: el panel no se mide.
 */

type Props = Record<string, unknown>;
type Event = { properties: Props; $set?: Props; $set_once?: Props };

const TOKEN_RE = /([?&](?:token|confirm_token)=)[^&#\s]*/gi;

/** "…/baja?token=abc&x=1" → "…/baja?token=[oculto]&x=1" */
export const scrubUrl = (s: string) => s.replace(TOKEN_RE, "$1[oculto]");

const scrubProps = (p: Props | undefined) => {
  if (!p) return p;
  const out: Props = {};
  for (const [k, v] of Object.entries(p))
    out[k] = typeof v === "string" ? scrubUrl(v) : v;
  return out;
};

const isAdmin = (p: Props) => {
  const path = p.$pathname;
  if (typeof path === "string") return /^\/admin(\/|$)/.test(path);
  const url = p.$current_url;
  if (typeof url !== "string") return false;
  try {
    return /^\/admin(\/|$)/.test(new URL(url).pathname);
  } catch {
    return false;
  }
};

export function scrubEvent<T extends Event>(e: T): T | null {
  if (isAdmin(e.properties)) return null;
  return {
    ...e,
    properties: scrubProps(e.properties)!,
    ...(e.$set && { $set: scrubProps(e.$set) }),
    ...(e.$set_once && { $set_once: scrubProps(e.$set_once) }),
  };
}
