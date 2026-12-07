"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useI18n } from "@/components/i18n-provider";
import { MiniHeader } from "@/components/mini-header";

/**
 * Error en una página pública, en el idioma de la URL. El aviso a los admins ya sale desde el
 * servidor (src/instrumentation.ts); el código es el digest, para buscarlo en los logs de Vercel.
 */
export default function PageError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const { t, href } = useI18n();
  const e = t.error;
  const digest =
    error instanceof Error && "digest" in error
      ? String((error as Error & { digest?: string }).digest ?? "")
      : "";
  useEffect(() => console.error(error), [error]);
  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <title>{`${e.title} · civictech.ar`}</title>
      <MiniHeader />
      <main
        id="contenido"
        className="mx-auto w-full max-w-310 flex-1 px-8 pt-16 pb-24"
      >
        <p className="m-0 font-display text-xl font-bold text-accent">
          {e.kicker}
        </p>
        <h1 className="mt-3.5 max-w-[14ch] font-display text-[clamp(40px,6vw,72px)] leading-[0.98] font-bold tracking-[-0.045em]">
          {e.title}
        </h1>
        <p className="mt-6 max-w-[48ch] text-lg leading-[1.6] text-muted">
          {e.text}
        </p>
        {digest && (
          <p className="mt-3 max-w-[48ch] text-[15px] leading-[1.6] text-muted">
            {e.code}{" "}
            <code className="rounded bg-soft px-1.5 py-0.5 text-ink">
              {digest}
            </code>
          </p>
        )}
        <div className="mt-9 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="btn btn-primary btn-lg"
          >
            {e.retry}
          </button>
          <Link href={href("/#mapa")} className="btn btn-outline btn-lg">
            {t.common.backToMap}
          </Link>
        </div>
      </main>
    </div>
  );
}
