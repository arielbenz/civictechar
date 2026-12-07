"use client";

import { scrubEvent } from "./posthog-scrub";

/**
 * PostHog (analítica de producto). Arranca solo si la persona acepta las cookies de analítica
 * (ver cookie-consent.tsx) y solo si está configurada la clave del proyecto.
 *
 * Los eventos van a /ingest, en nuestro dominio, y next.config.ts los reenvía a PostHog: así no hace
 * falta abrir la CSP a otro host y los bloqueadores lo cortan menos. No graba sesiones, no muestra
 * encuestas, no baja scripts extra de PostHog, y antes de mandar cada evento le saca los tokens
 * de las URLs y descarta lo del panel.
 */

export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY ?? "";

/** "us" o "eu", según dónde esté el proyecto en PostHog. */
export const POSTHOG_REGION =
  process.env.NEXT_PUBLIC_POSTHOG_REGION === "eu" ? "eu" : "us";

let instance: (typeof import("posthog-js"))["posthog"] | null = null;
let started = false;

export async function startPostHog() {
  if (started || !POSTHOG_KEY) return;
  started = true;
  const { posthog } = await import("posthog-js");
  instance = posthog;
  posthog.init(POSTHOG_KEY, {
    api_host: "/ingest",
    ui_host: `https://${POSTHOG_REGION}.posthog.com`,
    // Fija el comportamiento por defecto a esta fecha: una actualización de la librería no lo cambia.
    defaults: "2026-08-30",
    // El sitio navega sin recargar: cuenta una página vista en cada cambio de URL.
    capture_pageview: "history_change",
    person_profiles: "identified_only",
    disable_session_recording: true,
    disable_surveys: true,
    disable_external_dependency_loading: true,
    // Sin tokens de las URLs y sin nada del panel (ver posthog-scrub.ts).
    before_send: (e) => scrubEvent(e),
  });
}

/** Borra lo que PostHog guardó en el navegador, cuando alguien deja de aceptar la analítica. */
export function clearPostHog() {
  // Si ya arrancó, que deje de medir y de guardar: si no, vuelve a escribir antes de que se recargue.
  instance?.opt_out_capturing();
  instance?.set_config({ disable_persistence: true });
  try {
    for (const k of Object.keys(localStorage))
      if (k.startsWith("ph_") || k.startsWith("__ph"))
        localStorage.removeItem(k);
  } catch {
    // Sin storage no hay nada que borrar.
  }
  const host = location.hostname;
  const domains = ["", host, "." + host.split(".").slice(-2).join(".")];
  document.cookie.split(";").forEach((c) => {
    const name = c.split("=")[0].trim();
    if (name.startsWith("ph_") || name.startsWith("__ph"))
      domains.forEach((d) => {
        document.cookie = `${name}=; Max-Age=0; path=/${d ? "; domain=" + d : ""}`;
      });
  });
}
