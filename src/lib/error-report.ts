/**
 * Lo que no depende de la base para los avisos de errores del servidor (ver instrumentation.ts):
 * cómo se agrupan los errores y qué dice el mail.
 */

/** Cuánto esperamos antes de volver a avisar del mismo error. */
export const ALERT_EVERY_MINUTES = 60;

export type ErrorInfo = {
  message: string;
  digest?: string;
  /** La ruta del archivo, por ejemplo /[lang]/proyecto/[slug]. */
  route: string;
  /** render, route, action o proxy. */
  kind: string;
  method: string;
  /** El path pedido, sin parámetros. */
  path: string;
};

/** Saca de un path los parámetros (pueden traer tokens) y el fragmento. */
export const cleanPath = (path: string) => path.split(/[?#]/)[0] || "/";

/**
 * Agrupa errores iguales aunque cambien los números, ids o tokens del mensaje: "Timeout after 5012ms"
 * y "Timeout after 4980ms" en la misma ruta son el mismo aviso.
 */
export function errorKey(message: string, route: string) {
  const norm = message
    .replace(
      /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
      "<id>",
    )
    .replace(/\d+/g, "<n>")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
  return `${route} :: ${norm}`;
}

/**
 * Los "errores" que usa Next para controlar el flujo (redirect, notFound…) no son fallas: no se avisan.
 */
export const isControlFlow = (message: string, digest?: string) =>
  /^NEXT_(REDIRECT|NOT_FOUND|HTTP_ERROR_FALLBACK)/.test(digest ?? "") ||
  /^NEXT_(REDIRECT|NOT_FOUND|HTTP_ERROR_FALLBACK)/.test(message) ||
  digest === "DYNAMIC_SERVER_USAGE";

const KIND: Record<string, string> = {
  render: "al armar una página",
  route: "en una ruta de la API",
  action: "en una acción (formulario o panel)",
  proxy: "en el proxy",
};

/** El mail para los admins. `count` es cuántas veces pasó desde el último aviso. */
export function errorMail(e: ErrorInfo, count: number, site: string) {
  const where = KIND[e.kind] ?? e.kind;
  return {
    subject: `Error en civictech.ar: ${e.message.slice(0, 80)}`,
    text: `Hubo un error ${where}${count > 1 ? ` (${count} veces desde el último aviso)` : ""}.\n\n${e.message}\n\nRuta: ${e.route}\nPedido: ${e.method} ${e.path}${e.digest ? `\nDigest: ${e.digest} (buscalo en los logs de Vercel)` : ""}\n\nSi sigue pasando, no te vamos a avisar de nuevo por este mismo error hasta dentro de una hora.\n\n—\ncivictech.ar\n${site}`,
  };
}
