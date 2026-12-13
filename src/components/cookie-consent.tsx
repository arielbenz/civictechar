"use client";

import Link from "next/link";
import { useI18n } from "./i18n-provider";
import Script from "next/script";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { saveChoice, useConsent } from "@/lib/consent";

// Etiqueta de Google que da Analytics (contenedor GTM, es público): ya trae configurada la propiedad de GA4.
const GTM_ID = "GTM-MRW9PFPP";

/**
 * Analytics mide solo en el dominio de producción. En local (localhost) y en los previews de Vercel,
 * aceptar las cookies cargaba el mismo contenedor y las visitas de prueba caían en el GA4 de
 * producción. El aviso se muestra igual en todos lados, para poder probarlo.
 */
const PROD_HOSTS = ["civictech.ar", "www.civictech.ar"];
const noop = () => () => {};
const useOnProdHost = () =>
  useSyncExternalStore(
    noop,
    () => PROD_HOSTS.includes(location.hostname),
    () => false,
  );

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
        // Apagado en el gris de los campos (bg-field): 3:1 o más contra el fondo y contra la perilla
        // blanca en los dos modos (el #c7cbd3 fijo daba 1,6:1; bg-faint, 2,98:1 en oscuro).
        on ? "justify-end bg-accent" : "justify-start bg-field"
      }`}
    >
      <span className="size-6 rounded-full bg-white shadow-[0_1px_3px_rgba(17,24,39,.3)]" />
    </button>
  );
}

/** Aviso de cookies + Google Tag Manager (con GA4), que solo se carga si la persona acepta. */
export function CookieConsent() {
  const { choice, ready } = useConsent();
  const onProd = useOnProdHost();
  const [config, setConfig] = useState(false);
  const [an, setAn] = useState(false);
  const show = ready && choice === null;
  const { t, href } = useI18n();
  const c = t.cookies;
  const bar = useRef<HTMLDivElement>(null);

  // Al elegir, el aviso desaparece: si el foco estaba adentro, pasa al contenido de la página (si no,
  // volvía al principio del documento y el teclado arrancaba de cero).
  const choose = (v: Parameters<typeof saveChoice>[0]) => {
    const inside = bar.current?.contains(document.activeElement);
    saveChoice(v);
    if (!inside) return;
    const main = document.getElementById("contenido");
    if (!main) return;
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    main.focus({ preventScroll: true });
  };

  // Mientras el aviso está a la vista, la página le reserva su alto (--consent-h): el panel del mapa se
  // achica esa medida, el final de la página se puede leer y el navegador no deja el foco debajo del
  // aviso (scroll-padding-bottom). El hero no se achica: al aparecer el aviso, su contenido saltaba.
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
    // Si el foco cae debajo del aviso, la página se corre lo justo (WCAG 2.4.11). scroll-padding no
    // alcanza cuando el elemento ya está dentro de la ventana: a 1440 × 900, "Ver los recientes"
    // quedaba tapado.
    const onFocus = (ev: FocusEvent) => {
      const t = ev.target as HTMLElement | null;
      if (!t || el.contains(t) || !t.getBoundingClientRect) return;
      const limit = el.getBoundingClientRect().top - 8;
      const bottom = t.getBoundingClientRect().bottom;
      if (bottom > limit)
        window.scrollBy({ top: bottom - limit, behavior: "instant" });
    };
    document.addEventListener("focusin", onFocus);
    return () => {
      ro.disconnect();
      document.removeEventListener("focusin", onFocus);
      root.style.removeProperty("--consent-h");
    };
  }, [show]);

  return (
    <>
      {choice === "todas" && onProd && (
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
          data-consent=""
          role="region"
          aria-label={c.region}
          // En el celular va más compacto y pegado abajo, para no tapar media pantalla. Desde md, una barra
          // baja de una sola fila: la tarjeta de 440 × 240 tapaba las cifras del hero y la burbuja del mapa.
          // Al elegir qué aceptar vuelve a ser tarjeta, porque las opciones no entran en una fila.
          className={`fixed inset-x-3 bottom-3 z-50 box-border max-h-[calc(100dvh-24px)] overflow-y-auto rounded-[18px] border border-line bg-surface p-3.5 shadow-[0_24px_48px_-20px_rgba(17,24,39,.35)] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[min(440px,calc(100vw-48px))] sm:rounded-[22px] sm:p-6 ${
            config
              ? ""
              : "md:right-6 md:flex md:w-auto md:items-center md:gap-6 md:py-4 md:pr-4"
          }`}
        >
          <div className={config ? "" : "md:min-w-0 md:flex-1"}>
            {/* En el celular el título va dentro del texto y "Elegir qué aceptar" al final de la misma
                línea: el aviso medía 218 px (un cuarto de la pantalla) y tapaba el hero. */}
            <p className="m-0 font-display text-[17px] font-bold tracking-[-0.02em] max-sm:hidden sm:text-xl">
              {c.title}
            </p>
            <p
              className={`m-0 text-[13px] leading-[1.45] text-muted sm:mt-2 sm:text-[15px] sm:leading-[1.55] ${config ? "" : "md:mt-0.5"}`}
            >
              <b className="font-semibold text-ink sm:hidden">{c.title} </b>
              {c.text}{" "}
              <Link
                href={href("/legales#cookies")}
                className="text-ink underline"
              >
                {c.see}
              </Link>
              {!config && (
                <>
                  <span className="sm:hidden"> · </span>
                  <button
                    type="button"
                    onClick={() => setConfig(true)}
                    className="cursor-pointer border-0 bg-transparent p-0 text-ink underline sm:hidden"
                  >
                    {c.choose}
                  </button>
                </>
              )}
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
            className={`mt-2.5 grid grid-cols-2 gap-2.5 sm:mt-4.5 ${config ? "" : "md:mt-0 md:w-80 md:flex-none"}`}
          >
            {/* Con las opciones abiertas, dos decisiones y no tres: "Guardar mi elección" (lo que
                diga el interruptor) y "Aceptar todas". "Solo necesarias" repetía a Guardar apagado. */}
            <button
              type="button"
              onClick={() =>
                config
                  ? choose(an ? "todas" : "necesarias")
                  : choose("necesarias")
              }
              className={`btn btn-sm px-0 sm:min-h-12 sm:text-[15px] ${config ? "btn-primary" : "btn-outline"}`}
            >
              {config ? c.save : c.onlyNecessary}
            </button>
            <button
              type="button"
              onClick={() => choose("todas")}
              className={`btn btn-sm px-0 sm:min-h-12 sm:text-[15px] ${config ? "btn-outline" : "btn-primary"}`}
            >
              {c.acceptAll}
            </button>
          </div>
          {!config && (
            <button
              type="button"
              onClick={() => setConfig(true)}
              className="link-quiet mt-1.5 cursor-pointer border-0 bg-transparent px-0 py-1.5 text-sm font-medium decoration-current max-sm:hidden sm:mt-3 md:mt-0 md:flex-none"
            >
              {c.choose}
            </button>
          )}
        </div>
      )}
    </>
  );
}
