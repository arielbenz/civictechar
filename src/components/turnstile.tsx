"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "./i18n-provider";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, string>) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/**
 * Anti-spam de Cloudflare. Si no hay clave configurada no muestra nada.
 * Va dentro del <form>: el widget agrega el campo `cf-turnstile-response`.
 * El script de Cloudflare se carga recién cuando la persona toca el formulario: así no pesa (ni deja
 * errores en la consola) en las páginas donde nadie lo usa. Al mandar, `turnstileToken` espera el token.
 * Con `interaction-only` verifica sin mostrarse y solo aparece cuando Cloudflare
 * necesita que la persona haga algo (por ejemplo, tildar la casilla).
 * Mientras no se ve, queda fuera del flujo (`absolute`) para no sumar un hueco
 * entre los campos del formulario.
 */
export function Turnstile() {
  const { lang } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const [shown, setShown] = useState(false);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setShown(el.offsetHeight > 0));
    ro.observe(el);
    // Se carga con el primer foco o toque en el formulario (pointerdown: Safari no enfoca los botones).
    const form = el.closest("form");
    const go = () => setLoad(true);
    form?.addEventListener("focusin", go, { once: true });
    form?.addEventListener("pointerdown", go, { once: true });
    return () => {
      ro.disconnect();
      form?.removeEventListener("focusin", go);
      form?.removeEventListener("pointerdown", go);
    };
  }, []);

  // Si el formulario se desmonta (por ejemplo, después de mandarlo), se saca el widget.
  useEffect(
    () => () => {
      if (widget.current) window.turnstile?.remove(widget.current);
    },
    [],
  );

  // Render explícito: con el automático, un formulario que aparece después de cargado el script
  // (el aviso de cambio de una ficha) se quedaba sin widget.
  const renderWidget = () => {
    if (!ref.current || widget.current || !window.turnstile || !SITE_KEY)
      return;
    widget.current = window.turnstile.render(ref.current, {
      sitekey: SITE_KEY,
      language: lang,
      appearance: "interaction-only",
    });
  };

  if (!SITE_KEY) return null;
  return (
    <>
      {load && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onReady={renderWidget}
        />
      )}
      <div ref={ref} className={shown ? "" : "absolute"} />
    </>
  );
}

/**
 * El token del widget. Si todavía no llegó (el script carga recién al tocar el formulario),
 * espera hasta 8 segundos. Sin clave configurada no hay widget y devuelve "".
 */
export async function turnstileToken(form: HTMLFormElement, wait = 8000) {
  const read = () =>
    (new FormData(form).get("cf-turnstile-response") as string | null) ?? "";
  if (!SITE_KEY) return "";
  for (let t = 0; !read() && t < wait; t += 200)
    await new Promise((r) => setTimeout(r, 200));
  return read();
}
