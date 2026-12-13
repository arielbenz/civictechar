"use client";

import Link from "next/link";
import { useI18n } from "./i18n-provider";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { saveChoice, useConsent } from "@/lib/consent";

// Etiqueta de Google que da Analytics (contenedor GTM, es público): ya trae configurada la propiedad de GA4.
const GTM_ID = "GTM-MRW9PFPP";

export function Switch({
  on,
  onToggle,
  label,
}: {
  on: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={`flex h-7.5 w-13 flex-none cursor-pointer items-center rounded-full border-0 p-0.75 ${
        on ? "justify-end bg-accent" : "justify-start bg-[#c7cbd3]"
      }`}
    >
      <span className="size-6 rounded-full bg-white shadow-[0_1px_3px_rgba(17,24,39,.3)]" />
    </button>
  );
}

/** Aviso de cookies + Google Tag Manager (con GA4), que solo se carga si la persona acepta. */
export function CookieConsent() {
  const { choice, ready } = useConsent();
  const [config, setConfig] = useState(false);
  const [an, setAn] = useState(false);
  const show = ready && choice === null;
  const { t, href } = useI18n();
  const c = t.cookies;
  const bar = useRef<HTMLDivElement>(null);

  // Mientras el aviso está a la vista, la página le reserva su alto (--consent-h): el panel del mapa y
  // el hero se achican esa medida y el final de la página se puede leer. Antes tapaba el link de la
  // burbuja a 1280 × 720 y "Ver los recientes" en el celular.
  useEffect(() => {
    const el = bar.current;
    const root = document.documentElement;
    if (!show || !el) return;
    const ro = new ResizeObserver(() =>
      root.style.setProperty(
        "--consent-h",
        `${Math.ceil(window.innerHeight - el.getBoundingClientRect().top)}px`,
      ),
    );
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--consent-h");
    };
  }, [show]);

  return (
    <>
      {choice === "todas" && (
        <>
          {/* Tal cual el snippet de Analytics: estos contenedores arrancan con gtag('js'). */}
          <Script id="gtm" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`}
          </Script>
          <Script
            src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
            strategy="afterInteractive"
          />
        </>
      )}
      {show && (
        <div
          ref={bar}
          role="region"
          aria-label={c.region}
          // En el celular va más compacto y pegado abajo, para no tapar media pantalla. Desde md, una barra
          // baja de una sola fila: la tarjeta de 440 × 240 tapaba las cifras del hero y la burbuja del mapa.
          // Al elegir qué aceptar vuelve a ser tarjeta, porque las opciones no entran en una fila.
          className={`fixed inset-x-3 bottom-3 z-50 box-border max-h-[calc(100dvh-24px)] overflow-y-auto rounded-[18px] border border-line bg-surface p-4 shadow-[0_24px_48px_-20px_rgba(17,24,39,.35)] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[min(440px,calc(100vw-48px))] sm:rounded-[22px] sm:p-6 ${
            config
              ? ""
              : "md:right-6 md:flex md:w-auto md:items-center md:gap-6 md:py-4 md:pr-4"
          }`}
        >
          <div className={config ? "" : "md:min-w-0 md:flex-1"}>
            <p className="m-0 font-display text-[17px] font-bold tracking-[-0.02em] sm:text-xl">
              {c.title}
            </p>
            <p
              className={`mt-1.5 text-sm leading-[1.5] text-muted sm:mt-2 sm:text-[15px] sm:leading-[1.55] ${config ? "" : "md:mt-0.5"}`}
            >
              {c.text}{" "}
              <Link
                href={href("/legales#cookies")}
                className="text-ink underline"
              >
                {c.see}
              </Link>
            </p>
          </div>
          {config && (
            <div className="mt-4 border-t border-line-soft">
              <div className="flex items-center justify-between gap-4 border-b border-line-soft py-3.5">
                <div>
                  <p className="m-0 text-[15px] font-semibold">{c.necessary}</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {c.necessaryShort}
                  </p>
                </div>
                <span className="flex-none text-[13px] font-semibold text-muted">
                  {c.alwaysOn}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <p className="m-0 text-[15px] font-semibold">{c.analytics}</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {c.analyticsShort}
                  </p>
                </div>
                <Switch
                  on={an}
                  onToggle={() => setAn(!an)}
                  label={c.analyticsLabel}
                />
              </div>
            </div>
          )}
          <div
            className={`mt-3 grid grid-cols-2 gap-2.5 sm:mt-4.5 ${config ? "" : "md:mt-0 md:w-80 md:flex-none"}`}
          >
            <button
              type="button"
              onClick={() => saveChoice("necesarias")}
              className="btn btn-outline btn-sm px-0 sm:min-h-12 sm:text-[15px]"
            >
              {c.onlyNecessary}
            </button>
            <button
              type="button"
              onClick={() => saveChoice("todas")}
              className="btn btn-primary btn-sm px-0 sm:min-h-12 sm:text-[15px]"
            >
              {c.acceptAll}
            </button>
          </div>
          <button
            type="button"
            onClick={() =>
              config ? saveChoice(an ? "todas" : "necesarias") : setConfig(true)
            }
            className={`link-quiet mt-1.5 cursor-pointer border-0 bg-transparent px-0 py-1.5 text-sm font-medium decoration-current sm:mt-3 ${config ? "" : "md:mt-0 md:flex-none"}`}
          >
            {config ? c.save : c.choose}
          </button>
        </div>
      )}
    </>
  );
}
