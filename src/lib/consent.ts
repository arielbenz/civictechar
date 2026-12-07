"use client";

import { useSyncExternalStore } from "react";
import { clearPostHog } from "./posthog";

/** Elección de cookies guardada en el navegador. Se vuelve a preguntar a los 6 meses. */
export type Choice = "todas" | "necesarias";
type Stored = { v: Choice; at: number };

const KEY = "ct_consent";
const MAX_AGE = 1000 * 60 * 60 * 24 * 182;
const listeners = new Set<() => void>();
let panelOpen = false;
let cached: { choice: Choice | null; open: boolean } | null = null;

function read(): Choice | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Stored;
    if (Date.now() - s.at > MAX_AGE) return null;
    return s.v === "todas" || s.v === "necesarias" ? s.v : null;
  } catch {
    return null;
  }
}

function emit() {
  cached = { choice: read(), open: panelOpen };
  listeners.forEach((l) => l());
}

/** Borra las cookies de Google Analytics cuando alguien deja de aceptarlas (las de PostHog, en posthog.ts). */
function clearAnalyticsCookies() {
  const host = location.hostname;
  const domains = ["", host, "." + host.split(".").slice(-2).join(".")];
  document.cookie.split(";").forEach((c) => {
    const name = c.split("=")[0].trim();
    if (name === "_ga" || name.startsWith("_ga_")) {
      domains.forEach((d) => {
        document.cookie = `${name}=; Max-Age=0; path=/${d ? "; domain=" + d : ""}`;
      });
    }
  });
}

export function saveChoice(v: Choice) {
  const prev = read();
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ v, at: Date.now() } satisfies Stored),
    );
  } catch {
    // Navegador sin storage: la elección dura lo que dura la pestaña.
  }
  panelOpen = false;
  if (prev === "todas" && v === "necesarias") {
    clearAnalyticsCookies();
    clearPostHog();
    // gtag y PostHog ya cargados no se pueden descargar: recargamos para que dejen de medir.
    location.reload();
    return;
  }
  emit();
}

/** Vuelve a mostrar el aviso (desde el footer o la página de cookies). */
export function reopenConsent() {
  panelOpen = true;
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY && emit();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

const SERVER = { choice: null, open: false, ready: false } as const;

/** `ready` es false en el servidor y en el primer render, para no mostrar el aviso de más. */
export function useConsent() {
  const snap = useSyncExternalStore(
    subscribe,
    () => (cached ??= { choice: read(), open: panelOpen }),
    () => SERVER,
  );
  return { ...snap, ready: snap !== SERVER };
}
