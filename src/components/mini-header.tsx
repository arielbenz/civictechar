"use client";

import Link from "next/link";
import { LogoMark, Wordmark } from "./brand";
import { useI18n } from "./i18n-provider";

/** Encabezado solo con el logo, para las páginas de 404 y de error (sin menú: algo puede estar roto). */
export function MiniHeader() {
  const { href } = useI18n();
  return (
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
  );
}
