"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "./i18n-provider";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/**
 * Anti-spam de Cloudflare. Si no hay clave configurada no muestra nada.
 * Va dentro del <form>: el widget agrega el campo `cf-turnstile-response`.
 * Con `interaction-only` verifica sin mostrarse y solo aparece cuando Cloudflare
 * necesita que la persona haga algo (por ejemplo, tildar la casilla).
 * Mientras no se ve, queda fuera del flujo (`absolute`) para no sumar un hueco
 * entre los campos del formulario.
 */
export function Turnstile() {
  const { lang } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setShown(el.offsetHeight > 0));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!SITE_KEY) return null;
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        async
        defer
      />
      <div
        ref={ref}
        className={shown ? "cf-turnstile" : "cf-turnstile absolute"}
        data-sitekey={SITE_KEY}
        data-language={lang}
        data-appearance="interaction-only"
      />
    </>
  );
}

export function turnstileToken(form: HTMLFormElement) {
  return (
    (new FormData(form).get("cf-turnstile-response") as string | null) ?? ""
  );
}
