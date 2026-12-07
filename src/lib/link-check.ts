/**
 * Lógica del robot semanal de links (src/app/api/cron/check-links/route.ts), separada para poder testearla.
 */

/** Respuestas que significan "el sitio existe pero rechaza al robot" (sitios de gobierno, protección antibots). */
const BLOCKED = new Set([401, 403, 429]);

/** Hasta cuántas redirecciones se siguen. */
const MAX_HOPS = 5;

/** Resultado de revisar un link: si responde y dónde terminó después de las redirecciones. */
export type LinkCheck = { ok: boolean | null; finalUrl: string | null };

/**
 * ok true: el sitio responde. false: está caído o no existe (también con el certificado vencido, que
 * hace fallar la conexión). null: no se puede saber (tardó demasiado).
 * 401/403/429 cuentan como vivo. Una demora en el último intento tampoco suma falla:
 * algunos sitios hacen esperar a los robots.
 * Las redirecciones se siguen a mano para saber dónde termina el link (`finalUrl`): un dominio
 * vencido puede quedar en manos de otro y redirigir a cualquier lado, aunque responda 200.
 */
export async function checkLink(
  url: string,
  fetchFn: typeof fetch = fetch,
): Promise<LinkCheck> {
  let timedOut = false;
  for (const method of ["HEAD", "GET"] as const) {
    timedOut = false;
    try {
      let cur = url;
      let res: Response;
      for (let hop = 0; ; hop++) {
        res = await fetchFn(cur, {
          method,
          redirect: "manual",
          signal: AbortSignal.timeout(10_000),
          headers: {
            "User-Agent": "civictech.ar link checker (+https://civictech.ar)",
          },
        });
        const loc = res.headers.get("location");
        if (res.status < 300 || res.status >= 400 || !loc || hop >= MAX_HOPS)
          break;
        cur = new URL(loc, cur).href;
      }
      if (res.status < 400 || BLOCKED.has(res.status))
        return { ok: true, finalUrl: cur };
      // Algunos servidores no aceptan HEAD: probamos con GET antes de dar el link por caído.
    } catch (e) {
      if (e instanceof Error && e.name === "TimeoutError") timedOut = true;
    }
  }
  return { ok: timedOut ? null : false, finalUrl: null };
}

/** Solo si responde (ver `checkLink`). */
export async function alive(
  url: string,
  fetchFn: typeof fetch = fetch,
): Promise<boolean | null> {
  return (await checkLink(url, fetchFn)).ok;
}

/** El sitio de un link, sin "www.": "https://www.bioleft.org/es/" → "bioleft.org". */
const site = (url: string) => new URL(url).hostname.replace(/^www\./, "");

/**
 * Si el link termina en otro sitio, adónde. Puede ser una mudanza legítima (la universidad pasó
 * el proyecto a un dominio propio) o un dominio vencido que ahora manda a spam: lo decide una persona.
 * Cambiar de http a https, sumar "www." o ir a otra página del mismo sitio no cuenta.
 */
export function movedTo(url: string, finalUrl: string | null): string | null {
  if (!finalUrl) return null;
  return site(finalUrl) === site(url) ? null : finalUrl;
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

/**
 * El link de un proyecto que el robot pasó a "Sin novedades" (venía fallando) volvió a responder:
 * avisamos para que alguien confirme si sigue y lo reactive a mano. Pasa una sola vez, porque al
 * responder las fallas vuelven a cero.
 */
export const linkCameBack = (
  ok: boolean | null,
  prevFailures: number,
  status: string,
) =>
  ok === true && prevFailures >= FAILURES_TO_FLAG && status === "Sin novedades";
