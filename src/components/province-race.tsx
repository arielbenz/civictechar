"use client";

import Link from "next/link";
import { useState } from "react";
import { useI18n } from "./i18n-provider";

export type RaceRow = { id: string; name: string; count: number; pop: number };
export type Gap = {
  id: string;
  name: string;
  d: string;
  viewBox: string;
  stroke: number;
};

/**
 * "La carrera por provincia": ranking (total o por habitante) y, al lado, las provincias
 * que todavía no tienen proyectos, como desafío.
 */
export function ProvinceRace({ rows, gaps }: { rows: RaceRow[]; gaps: Gap[] }) {
  const { lang, t, href } = useI18n();
  const r = t.race;
  const [perPerson, setPerPerson] = useState(false);
  const [all, setAll] = useState(false);
  const [copied, setCopied] = useState(false);

  const value = (x: RaceRow) => (perPerson ? x.count / x.pop : x.count);
  const ranked = rows
    .filter((x) => x.count > 0)
    .sort(
      (a, b) =>
        value(b) - value(a) ||
        b.count - a.count ||
        a.name.localeCompare(b.name),
    );
  const max = ranked.length ? value(ranked[0]) : 1;
  const shown = all ? ranked : ranked.slice(0, 10);
  const fmt = new Intl.NumberFormat(lang === "en" ? "en" : "es-AR", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  });
  const withProjects = 24 - gaps.length;

  const share = async () => {
    const url = `${location.origin}${href("/")}#ranking`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ text: r.shareText, url });
        return;
      }
      await navigator.clipboard.writeText(`${r.shareText} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  const seg = (on: boolean) =>
    `btn btn-sm min-h-9 border-0 px-4 ${on ? "btn-primary" : "btn-ghost"}`;

  return (
    <section
      id="ranking"
      className="mx-auto max-w-310 scroll-mt-6 px-8 pt-6 pb-32"
    >
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div>
          <p className="mb-3.5 text-sm font-medium text-muted">{r.kicker}</p>
          <h2 className="max-w-[18ch] font-display text-[clamp(32px,4vw,44px)] leading-[1.02] font-bold tracking-[-0.03em]">
            {r.title}
          </h2>
          <p className="mt-4 max-w-[52ch] text-[17px] leading-[1.6] text-muted">
            {r.text}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label={r.mode}
              className="inline-flex rounded-full border border-line-soft bg-soft p-1"
            >
              <button
                type="button"
                aria-pressed={!perPerson}
                onClick={() => setPerPerson(false)}
                className={seg(!perPerson)}
              >
                {r.total}
              </button>
              <button
                type="button"
                aria-pressed={perPerson}
                onClick={() => setPerPerson(true)}
                className={seg(perPerson)}
              >
                {r.perPerson}
              </button>
            </div>
            <button
              type="button"
              onClick={share}
              className="btn btn-quiet btn-sm"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
              </svg>
              {copied ? r.copied : r.share}
            </button>
            {/* El aviso va aparte: un role="status" dentro del botón le saca el nombre al botón. */}
            <span role="status" className="sr-only">
              {copied ? r.copied : ""}
            </span>
          </div>

          <ol className="mt-5 flex flex-col gap-1">
            {shown.map((x, i) => (
              <li key={x.id}>
                <Link
                  href={href(`/provincia/${x.id}`)}
                  className="rk-row grid grid-cols-[32px_minmax(0,150px)_minmax(0,1fr)_84px] items-center gap-4 rounded-[14px] px-3 py-2.5 text-ink no-underline hover:text-ink sm:grid-cols-[40px_190px_minmax(0,1fr)_92px]"
                >
                  <span
                    className={`font-display text-lg font-bold ${i < 3 ? "text-accent" : "text-faint"}`}
                  >
                    {i + 1}
                  </span>
                  <span
                    className={`truncate text-base ${i < 3 ? "font-bold" : "font-medium"}`}
                  >
                    {x.name}
                  </span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-soft">
                    <span
                      key={perPerson ? "p" : "t"}
                      className={`rk-bar block h-full rounded-full ${
                        i === 0 ? "bg-accent" : i < 3 ? "rk-r2" : "rk-r1"
                      }`}
                      style={{
                        width: `${Math.max(2, Math.round((value(x) / max) * 100))}%`,
                      }}
                    />
                  </span>
                  <span className="text-right text-[15px] font-semibold tabular-nums">
                    {perPerson ? fmt.format(value(x)) : x.count}
                    <span className="block text-[11px] font-medium text-muted">
                      {perPerson
                        ? r.perMillion
                        : t.common.project[x.count === 1 ? 0 : 1]}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
            {ranked.length > 10 ? (
              <button
                type="button"
                onClick={() => setAll(!all)}
                className="link cursor-pointer border-0 bg-transparent px-0 py-2 text-[15px]"
              >
                {all ? r.seeLess : r.seeAll(ranked.length)}
              </button>
            ) : (
              <span />
            )}
            {perPerson && (
              <span className="text-[13px] text-muted">{r.source}</span>
            )}
          </div>
        </div>

        <aside className="rounded-4xl bg-ink p-6 text-on-ink sm:p-10 lg:sticky lg:top-6">
          <p className="mb-3.5 inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.04em] text-on-ink-muted uppercase">
            <span className="gap-dot size-2 rounded-full bg-accent" />
            {r.gapKicker}
          </p>
          <h3 className="font-display text-[34px] leading-[1.05] font-bold tracking-[-0.03em]">
            {gaps.length ? r.gapTitle(gaps.length) : r.complete}
          </h3>
          <div
            role="img"
            aria-label={r.gapProgress(withProjects)}
            className="mt-6 grid grid-cols-[repeat(24,1fr)] gap-1"
          >
            {Array.from({ length: 24 }, (_, i) => (
              <span
                key={i}
                className={`h-2.5 rounded-[3px] ${i < withProjects ? "bg-accent" : "bg-[rgba(127,140,160,0.35)]"}`}
              />
            ))}
          </div>
          <p className="mt-2.5 text-sm text-on-ink-muted">
            {r.gapProgress(withProjects)}
          </p>
          {gaps.length > 0 && (
            <>
              <p className="mt-5 text-base leading-[1.6] text-on-ink-muted">
                {r.gapText}
              </p>
              <ul className="mt-6 flex flex-col gap-3">
                {gaps.map((g) => (
                  <li
                    key={g.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] border border-dashed border-[rgba(127,140,160,0.45)] p-3.5"
                  >
                    <svg
                      width="56"
                      height="56"
                      viewBox={g.viewBox}
                      aria-hidden="true"
                      className="flex-none overflow-visible"
                    >
                      <path
                        className="gap-outline"
                        d={g.d}
                        pathLength={1}
                        strokeWidth={g.stroke}
                      />
                    </svg>
                    <div className="min-w-[8rem] flex-1">
                      <p className="font-display text-xl font-bold">{g.name}</p>
                      <p className="mt-0.5 text-[13px] text-on-ink-muted">
                        {r.gapZero}
                      </p>
                    </div>
                    <Link
                      href={href("/sumar")}
                      className="btn btn-accent btn-sm arrow-link flex-none"
                    >
                      {r.gapCta} <span className="arrow">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-on-ink-muted">{r.gapOr}</p>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
