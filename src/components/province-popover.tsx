"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { type Project } from "@/lib/types";
import { useI18n } from "./i18n-provider";

/** Recuadro que encierra el contorno de una provincia, para dibujarla chica. */
function fit(d: string) {
  const pts = [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [
    Number(m[1]),
    Number(m[2]),
  ]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const w = Math.max(...xs) - x0;
  const h = Math.max(...ys) - y0;
  const pad = Math.max(w, h) * 0.06;
  return {
    viewBox: [x0 - pad, y0 - pad, w + 2 * pad, h + 2 * pad]
      .map((v) => v.toFixed(1))
      .join(" "),
    stroke: ((Math.max(w, h) * 1.12 * 1.6) / 36).toFixed(2),
  };
}

/**
 * La burbuja del mapa: al elegir una provincia, su resumen (puesto, cantidad, activos y cada 100 mil
 * habitantes). Los proyectos no se repiten acá: son las mismas tarjetas que están al lado del mapa.
 */
export function ProvincePopover({
  id,
  name,
  d,
  rank,
  projects,
  per100k,
  onPage,
  onClose,
}: {
  id: string;
  name: string;
  /** El contorno de la provincia (path del mapa). */
  d: string;
  rank: number;
  projects: Project[];
  per100k: number;
  /** Ya estamos en la página de la provincia: "Ver la provincia" no llevaría a ningún lado. */
  onPage: boolean;
  onClose: () => void;
}) {
  const { lang, t, href } = useI18n();
  const b = t.explorer.popover;
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const shape = fit(d);

  // En el celular el mapa ocupa la pantalla y la burbuja queda debajo: se la trae a la vista.
  useEffect(() => {
    if (!matchMedia("(max-width: 899px)").matches) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.current?.scrollIntoView({
      block: "nearest",
      behavior: reduce ? "auto" : "smooth",
    });
  }, []);
  const fmt = new Intl.NumberFormat(lang === "en" ? "en" : "es-AR", {
    maximumFractionDigits: 1,
  });
  const stats: [string, string][] = [
    [b.projects, String(projects.length)],
    [b.active, String(projects.filter((p) => p.status === "Activo").length)],
    [b.per100k, fmt.format(per100k)],
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${location.origin}${href(`/provincia/${id}`)}`,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  return (
    // Debajo del mapa y no encima: así no tapa la Patagonia y se puede elegir otra provincia sin cerrarla.
    <div
      ref={box}
      role="region"
      aria-label={name}
      className="pop-in mt-4 scroll-mb-4 overflow-hidden rounded-3xl border border-line bg-surface"
    >
      <div className="flex items-center gap-3.5 px-4.5 pt-4.5 pb-4">
        <span className="grid size-13 flex-none place-items-center rounded-2xl bg-accent-soft">
          <svg
            width="36"
            height="36"
            viewBox={shape.viewBox}
            aria-hidden="true"
            className="overflow-visible"
          >
            <path
              d={d}
              className="fill-accent stroke-accent"
              strokeWidth={shape.stroke}
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="m-0 truncate font-display text-[22px] leading-[1.1] font-bold tracking-[-0.025em]">
            {name}
          </p>
          <p className="m-0 mt-1.5 inline-flex rounded-full bg-accent-soft px-2.25 py-0.75 text-xs font-semibold text-accent">
            {b.rank(rank)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.quickView.close}
          className="grid size-8.5 flex-none cursor-pointer place-items-center self-start rounded-full border-0 bg-soft text-muted hover:text-ink"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <dl className="m-0 grid grid-cols-3 border-y border-line-soft">
        {stats.map(([label, val], i) => (
          <div
            key={label}
            className={`px-4.5 py-3 ${i ? "border-l border-line-soft" : ""}`}
          >
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="m-0 mt-0.5 font-display text-[22px] font-bold tracking-[-0.02em] tabular-nums">
              {val}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-2 px-4.5 pt-2.5 pb-4.5">
        {!onPage && (
          <Link
            href={href(`/provincia/${id}`)}
            className="btn btn-primary arrow-link min-h-11.5 flex-1 justify-center"
          >
            {b.see} <span className="arrow">→</span>
          </Link>
        )}
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? b.copied : b.copy}
          title={copied ? b.copied : b.copy}
          className="grid size-11.5 flex-none cursor-pointer place-items-center rounded-full border-[1.5px] border-line bg-surface text-ink hover:bg-soft"
        >
          {copied ? (
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              className="text-success"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          ) : (
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
              <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
            </svg>
          )}
        </button>
        <span role="status" className="sr-only">
          {copied ? b.copied : ""}
        </span>
      </div>
    </div>
  );
}
