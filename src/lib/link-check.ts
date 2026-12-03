/**
 * Lógica del robot semanal de links (src/app/api/cron/check-links/route.ts), separada para poder testearla.
 */

/** Respuestas que significan "el sitio existe pero rechaza al robot" (sitios de gobierno, protección antibots). */
const BLOCKED = new Set([401, 403, 429]);

/**
 * true: el sitio responde. false: está caído o no existe. null: no se puede saber (tardó demasiado).
 * 401/403/429 cuentan como vivo. Una demora en el último intento tampoco suma falla:
 * algunos sitios hacen esperar a los robots.
 */
export async function alive(
  url: string,
  fetchFn: typeof fetch = fetch,
): Promise<boolean | null> {
  let timedOut = false;
  for (const method of ["HEAD", "GET"] as const) {
    timedOut = false;
    try {
      const res = await fetchFn(url, {
        method,
        redirect: "follow",
        signal: AbortSignal.timeout(10_000),
        headers: {
          "User-Agent": "civictech.ar link checker (+https://civictech.ar)",
        },
      });
      if (res.status < 400 || BLOCKED.has(res.status)) return true;
      // Algunos servidores no aceptan HEAD: probamos con GET antes de dar el link por caído.
    } catch (e) {
      if (e instanceof Error && e.name === "TimeoutError") timedOut = true;
    }
  }
  return timedOut ? null : false;
}

/** Cuántas fallas seguidas pasan un proyecto a "Sin novedades". */
export const FAILURES_TO_FLAG = 3;

/**
 * Cómo queda un proyecto después de revisar su link: las fallas seguidas y si hay que pasarlo a
 * "Sin novedades". Un link caído no prueba que el proyecto haya terminado (puede haberse mudado),
 * así que no se lo pausa: queda en duda hasta que alguien lo confirme.
 * Si no se pudo saber (null), las fallas quedan como estaban. Solo se marcan los Activos y Prototipos.
 */
export function nextLinkState(
  ok: boolean | null,
  failures: number,
  status: string,
): { failures: number; flag: boolean } {
  const next = ok === null ? failures : ok ? 0 : failures + 1;
  const flag =
    ok === false &&
    next >= FAILURES_TO_FLAG &&
    (status === "Activo" || status === "Prototipo");
  return { failures: next, flag };
}
