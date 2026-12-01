"use client";

import Link from "next/link";
import { LogoMark, Wordmark } from "@/components/brand";
import { useI18n } from "@/components/i18n-provider";

/** 404 dentro del sitio (provincia o proyecto que no existe, o ruta que no existe), en el idioma de la URL. */
export default function NotFound() {
  const { t, href } = useI18n();
  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <header className="border-b border-line-soft">
        <div className="mx-auto flex max-w-310 items-center px-8 py-5.5">
          <Link
            href={href("/")}
            className="flex items-center gap-2.5 font-display text-xl font-bold tracking-[-0.03em] no-underline"
          >
            <LogoMark />
            <Wordmark />
          </Link>
        </div>
      </header>
      <main
        id="contenido"
        className="mx-auto w-full max-w-310 flex-1 px-8 pt-26 pb-32"
      >
        <p className="m-0 font-display text-[clamp(96px,18vw,200px)] leading-none font-bold tracking-[-0.06em] text-accent">
          404
        </p>
        <h1 className="mt-6 font-display text-[clamp(32px,5vw,48px)] leading-[1.02] font-bold tracking-[-0.035em]">
          {t.notFound.title}
        </h1>
        <p className="mt-4 max-w-[48ch] text-lg leading-[1.6] text-muted">
          {t.notFound.text}
        </p>
        <Link href={href("/#mapa")} className="btn btn-primary btn-lg mt-10">
          {t.common.backToMap}
        </Link>
      </main>
    </div>
  );
}
