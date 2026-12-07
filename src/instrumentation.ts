import type { Instrumentation } from "next";

/**
 * Errores del servidor (páginas, API, acciones): además de quedar en los logs de Vercel, les llega
 * un mail a los admins, como mucho uno por hora por cada error distinto (ver src/lib/error-alerts.ts).
 */
export const onRequestError: Instrumentation.onRequestError = async (
  err,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  try {
    const { reportServerError } = await import("./lib/error-alerts");
    await reportServerError(err, request, context);
  } catch (e) {
    console.error("No se pudo avisar del error:", e);
  }
};
