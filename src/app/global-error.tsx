"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { getDict } from "@/lib/i18n";
import "./globals.css";

/**
 * Último recurso: se muestra si falla el layout raíz, así que no hay layout, ni fuentes, ni
 * proveedor de idioma. El idioma sale de la URL y el tema elegido con el botón se aplica a mano.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const lang = /^\/en(\/|$)/.test(usePathname() ?? "") ? "en" : "es";
  useEffect(() => {
    console.error(error);
    try {
      const theme = localStorage.getItem("ct_theme");
      if (theme === "dark" || theme === "light")
        document.documentElement.classList.add(theme);
    } catch {}
  }, [error]);
  const t = getDict(lang);
  return (
    <html lang={lang === "en" ? "en" : "es-AR"}>
      <body className="min-h-screen bg-surface text-ink">
        <title>{`${t.error.title} · civictech.ar`}</title>
        <main className="mx-auto max-w-310 px-8 pt-24 pb-24 font-sans">
          <p className="m-0 text-xl font-bold text-accent">{t.error.kicker}</p>
          <h1 className="mt-3.5 max-w-[14ch] text-[clamp(36px,6vw,64px)] leading-[1.02] font-bold tracking-[-0.04em]">
            {t.error.title}
          </h1>
          <p className="mt-6 max-w-[48ch] text-lg leading-[1.6] text-muted">
            {t.error.text}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="btn btn-primary btn-lg"
            >
              {t.error.retry}
            </button>
            {/* Un <a> común: recarga todo, que es lo que hace falta si se rompió el layout. */}
            <a
              href={lang === "en" ? "/en" : "/"}
              className="btn btn-outline btn-lg"
            >
              {t.common.backToMap}
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
