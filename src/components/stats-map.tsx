"use client";

import Link from "next/link";
import { useState } from "react";
import { PROVINCE_SHAPES } from "@/lib/geo";
import { type ProvinceStat, per100k } from "@/lib/stats";
import { useI18n } from "./i18n-provider";

/** Los mismos cortes que el mapa de la home: 0, 1–2, 3–5, 6 o más. */
const RAMP_TOTAL = (c: number) => (c === 0 ? 0 : c <= 2 ? 1 : c <= 5 ? 2 : 3);

/**
 * Mapa coloreado por provincia y, al lado, el ranking. Se puede ver el total o cada 100 mil
 * habitantes; pasar el mouse por una provincia la marca en los dos.
 */
export function StatsMap({
  rows,
  subTotal,
}: {
  rows: ProvinceStat[];
  /** El subtítulo de la vista total ("Santa Fe y CABA concentran…"), armado en el servidor. */
  subTotal: string | null;
}) {
  const { lang, t, href } = useI18n();
  const s = t.stats;
  const [cap, setCap] = useState(false);
  const [hover, setHover] = useState<string | null>(null);

  const value = (p: ProvinceStat) => (cap ? per100k(p) : p.count);
  const fmt = new Intl.NumberFormat(lang === "en" ? "en" : "es-AR", {
    maximumFractionDigits: 2,
    minimumFractionDigits: cap ? 2 : 0,
  });

  // Cada 100 mil habitantes, los cortes salen de los tercios de las provincias con proyectos.
  const positive = rows
    .map(per100k)
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  const third = (f: number) =>
    positive[Math.min(positive.length - 1, Math.floor(f * positive.length))] ??
    0;
  const cuts = [third(1 / 3), third(2 / 3)];
  const ramp = (p: ProvinceStat) => {
    if (!cap) return RAMP_TOTAL(p.count);
    const v = per100k(p);
    return v === 0 ? 0 : v <= cuts[0] ? 1 : v <= cuts[1] ? 2 : 3;
  };
  const legend = cap
    ? [
        s.none,
        s.upTo(fmt.format(cuts[0])),
        s.upTo(fmt.format(cuts[1])),
        s.moreThan(fmt.format(cuts[1])),
      ]
    : [s.none, "1–2", "3–5", t.explorer.legendMany];

  const byId = new Map(rows.map((r) => [r.id, r]));
  const ranked = [...rows].sort(
    (a, b) =>
      value(b) - value(a) || b.count - a.count || a.name.localeCompare(b.name),
  );
  const max = ranked.length ? value(ranked[0]) || 1 : 1;
  const label = (p: ProvinceStat) =>
    p.count === 0
      ? s.none
      : cap
        ? `${fmt.format(per100k(p))} ${s.perCapitaShort}`
        : fmt.format(p.count);
  const fill = (id: string) => {
    const p = byId.get(id);
    if (!p) return "map-r0";
    return id === hover ? "map-sel" : `map-r${ramp(p)}`;
  };
  const hovered = hover ? byId.get(hover) : undefined;
  const seg = (on: boolean) =>
    `btn btn-sm min-h-10 border-0 px-4 ${on ? "btn-primary" : "btn-ghost"}`;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="m-0 text-sm font-semibold text-muted">{s.byProvince}</p>
          <h2 className="mt-2 font-display text-[clamp(28px,4vw,36px)] leading-[1.05] font-bold tracking-[-0.03em]">
            {cap ? s.mapTitleCap : s.mapTitleTotal}
          </h2>
          {(cap || subTotal) && (
            <p className="mt-3 mb-0 max-w-[60ch] text-[17px] leading-[1.6] text-muted">
              {cap ? s.mapSubCap : subTotal}
            </p>
          )}
        </div>
        <div
          role="group"
          aria-label={s.measureLabel}
          className="inline-flex gap-1 rounded-full bg-soft p-1"
        >
          <button
            type="button"
            className={seg(!cap)}
            aria-pressed={!cap}
            onClick={() => setCap(false)}
          >
            {s.total}
          </button>
          <button
            type="button"
            className={seg(cap)}
            aria-pressed={cap}
            onClick={() => setCap(true)}
          >
            {s.perCapita}
          </button>
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-12 min-[900px]:flex-row min-[900px]:items-start min-[900px]:gap-16">
        <div className="relative mx-auto w-full max-w-80 min-[900px]:mx-0 min-[900px]:max-w-95 min-[900px]:flex-none">
          <svg
            viewBox="0 -10 440 1010"
            role="img"
            aria-label={s.mapLabel}
            className="block h-auto w-full"
            onMouseLeave={() => setHover(null)}
          >
            {PROVINCE_SHAPES.filter((p) => p.id !== "caba").map((p) => (
              <path
                key={p.id}
                d={p.d}
                className={`map-prov ${fill(p.id)}`}
                strokeWidth={1}
                strokeLinejoin="round"
                onMouseEnter={() => setHover(p.id)}
              />
            ))}
            <circle
              className={`map-prov map-caba ${fill("caba")}`}
              cx={330}
              cy={334}
              r={7}
              onMouseEnter={() => setHover("caba")}
            />
          </svg>
          {hovered && (
            <p
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 m-0 -translate-x-1/2 rounded-xl bg-ink px-3.5 py-2 text-sm whitespace-nowrap text-on-ink"
            >
              <b>{hovered.name}</b> · {label(hovered)}
            </p>
          )}
          <ul
            aria-hidden="true"
            className="m-0 mt-5 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-[13px] text-muted"
          >
            {legend.map((l, i) => (
              <li key={i} className="inline-flex items-center gap-1.5">
                <span className={`size-3.5 rounded-sm swatch-r${i}`} />
                {l}
              </li>
            ))}
          </ul>
        </div>

        <ol className="m-0 flex min-w-0 flex-1 list-none flex-col gap-0.5 p-0">
          {ranked.map((p, i) => {
            const on = hover === p.id;
            return (
              <li key={p.id}>
                <Link
                  href={href(`/provincia/${p.id}`)}
                  onMouseEnter={() => setHover(p.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(p.id)}
                  onBlur={() => setHover(null)}
                  className={`grid min-h-8 grid-cols-[minmax(0,150px)_1fr_auto] items-center gap-3 rounded-lg px-2 text-sm no-underline sm:grid-cols-[170px_1fr_110px] ${on ? "bg-accent-soft" : "hover:bg-soft"}`}
                >
                  <span className={`truncate ${p.count ? "" : "text-faint"}`}>
                    {p.id === "caba" ? "CABA" : p.name}
                  </span>
                  <span className="relative h-3" aria-hidden="true">
                    <span
                      className={`bar-grow absolute inset-y-0 left-0 min-w-0.5 rounded-r ${on ? "bg-ink" : `swatch-r${Math.max(1, ramp(p))}`}`}
                      style={
                        {
                          width: `${(value(p) / max) * 100}%`,
                          "--i": i,
                        } as React.CSSProperties
                      }
                    />
                  </span>
                  <span
                    className={`text-right font-semibold tabular-nums ${p.count ? "" : "text-faint"}`}
                  >
                    {p.count === 0
                      ? "—"
                      : cap
                        ? fmt.format(per100k(p))
                        : fmt.format(p.count)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}
