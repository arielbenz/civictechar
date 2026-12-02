"use client";

import Link from "next/link";
import { LogoMark, Wordmark } from "@/components/brand";
import { useI18n } from "@/components/i18n-provider";
import { PROVINCE_SHAPES } from "@/lib/geo";

/** La provincia que "se perdió": Córdoba, en el centro, se lee bien fuera del mapa. */
const LOST = PROVINCE_SHAPES.find((s) => s.id === "cordoba")!;
const LOST_CENTER = (() => {
  const xs = [...LOST.d.matchAll(/([\d.]+),[\d.]+/g)].map((m) => Number(m[1]));
  return (Math.min(...xs) + Math.max(...xs)) / 2;
})();

/** 404 dentro del sitio (provincia o proyecto que no existe, o ruta que no existe), en el idioma de la URL. */
export default function NotFound() {
  const { t, href } = useI18n();
  const nf = t.notFound;
  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <title>{`${nf.title} · civictech.ar`}</title>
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
        className="mx-auto flex w-full max-w-310 flex-1 flex-col-reverse items-center gap-12 px-8 pt-16 pb-24 min-[900px]:flex-row min-[900px]:gap-16"
      >
        <div className="min-w-0 flex-1">
          <p className="m-0 font-display text-xl font-bold text-accent">
            {nf.kicker}
          </p>
          <h1 className="mt-3.5 max-w-[12ch] font-display text-[clamp(40px,6vw,72px)] leading-[0.98] font-bold tracking-[-0.045em]">
            {nf.title}
          </h1>
          <p className="mt-6 max-w-[44ch] text-lg leading-[1.6] text-muted">
            {nf.text}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={href("/#mapa")} className="btn btn-primary btn-lg">
              {t.common.backToMap}
            </Link>
            <Link href={href("/sumar")} className="btn btn-outline btn-lg">
              {nf.addIt}
            </Link>
          </div>
        </div>
        <svg
          viewBox="-20 -40 560 1040"
          role="img"
          aria-label={nf.mapLabel(LOST.name)}
          className="h-auto w-full max-w-90 flex-none overflow-visible min-[900px]:w-115 min-[900px]:max-w-none"
        >
          {PROVINCE_SHAPES.filter((s) => s !== LOST && s.id !== "caba").map(
            (s) => (
              <path
                key={s.id}
                d={s.d}
                className="fill-field stroke-surface"
                strokeWidth={1.5}
                strokeLinejoin="round"
              />
            ),
          )}
          <path
            className="lost-hole fill-surface stroke-accent"
            d={LOST.d}
            strokeWidth={2}
            strokeDasharray="6 6"
            strokeLinejoin="round"
          />
          {/* La pieza flota a la derecha del mapa, a la misma altura que su hueco. */}
          <g transform={`translate(${(470 - LOST_CENTER).toFixed(1)} -40)`}>
            <path
              className="lost-float fill-accent stroke-surface"
              d={LOST.d}
              strokeWidth={2}
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </main>
    </div>
  );
}
