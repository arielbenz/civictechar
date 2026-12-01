"use client";

import Link from "next/link";
import { useI18n } from "./i18n-provider";
import Script from "next/script";
import { useState } from "react";
import { reopenConsent, saveChoice, useConsent } from "@/lib/consent";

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
  const { choice, open, ready } = useConsent();
  const [config, setConfig] = useState(false);
  const [an, setAn] = useState(false);
  const show = ready && (choice === null || open);
  const { t, href } = useI18n();
  const c = t.cookies;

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
          role="region"
          aria-label={c.region}
          className="fixed bottom-6 left-6 z-50 box-border w-[min(440px,calc(100vw-48px))] rounded-[22px] border border-line bg-surface p-6 shadow-[0_24px_48px_-20px_rgba(17,24,39,.35)]"
        >
          <p className="m-0 font-display text-[19px] font-bold tracking-[-0.02em]">
            {c.title}
          </p>
          <p className="mt-2 text-[15px] leading-[1.55] text-muted">
            {c.text}{" "}
            <Link
              href={href("/legales#cookies")}
              className="text-ink underline"
            >
              {c.see}
            </Link>
          </p>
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
          <div className="mt-4.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => saveChoice("necesarias")}
              className="btn btn-outline px-0"
            >
              {c.onlyNecessary}
            </button>
            <button
              type="button"
              onClick={() => saveChoice("todas")}
              className="btn btn-primary px-0"
            >
              {c.acceptAll}
            </button>
          </div>
          <button
            type="button"
            onClick={() =>
              config ? saveChoice(an ? "todas" : "necesarias") : setConfig(true)
            }
            className="link-quiet mt-3 cursor-pointer border-0 bg-transparent px-0 py-1.5 text-sm font-medium decoration-current"
          >
            {config ? c.save : c.choose}
          </button>
        </div>
      )}
    </>
  );
}

export function ReopenConsentButton({
  className = "",
}: {
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={reopenConsent}
      className={`cursor-pointer border-0 bg-transparent p-0 text-sm text-muted ${className}`}
    >
      {t.cookies.reopen}
    </button>
  );
}
