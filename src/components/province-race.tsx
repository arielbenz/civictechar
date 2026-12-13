"use client";

import Link from "next/link";
import { useState } from "react";
import { DESAFIO_META as GOAL } from "@/lib/desafio";
import { formatRate } from "@/lib/i18n";
import { useI18n } from "./i18n-provider";

export type RaceRow = {
  id: string;
  name: string;
  /** Todos los proyectos: es lo que ordena el ranking. */
  count: number;
  /** Los proyectos en marcha (activos o prototipos): es lo que cuenta para el desafío. */
  running: number;
  pop: number;
};

/**
 * "La carrera por provincia": ranking (total o por habitante) y, al lado, el desafío: que cada
 * provincia tenga al menos 3 proyectos en marcha, con las que todavía no llegan (ver lib/desafio.ts).
 */
export function ProvinceRace({ rows }: { rows: RaceRow[] }) {
  const { lang, t, href } = useI18n();
  const r = t.race;
  const [perPerson, setPerPerson] = useState(false);
  const [all, setAll] = useState(false);
  const [copied, setCopied] = useState(false);

  // Por habitante: proyectos cada 100 mil (la población está en millones), la misma unidad que la
  // página de cada provincia y /estadisticas.
  const value = (x: RaceRow) => (perPerson ? x.count / (x.pop * 10) : x.count);
  const ranked = rows
    .filter((x) => x.count > 0)
    .sort(
      (a, b) =>
        value(b) - value(a) ||
        b.count - a.count ||
        a.name.localeCompare(b.name),
    );
  const max = ranked.length ? value(ranked[0]) : 1;
  // Puesto con empates, como en la burbuja del mapa y la página de cada provincia: 1 + las que tienen
  // más. Antes la lista numeraba seguido (6, 7, 8 con 5 proyectos cada una) y la misma provincia tenía
  // dos puestos distintos según dónde se mirara.
  const rankOf = (x: RaceRow) =>
    1 + ranked.filter((y) => value(y) > value(x)).length;
  const tied = (x: RaceRow) =>
    ranked.some((y) => y.id !== x.id && value(y) === value(x));
  const shown = all ? ranked : ranked.slice(0, 10);
  const low = rows
    .filter((x) => x.running < GOAL)
    .sort(
      (a, b) => a.running - b.running || a.name.localeCompare(b.name, "es"),
    );
  const reached = rows.length - low.length;
  // Las que no llegan, en dos grupos honestos: las que ya tienen alguno en marcha y las que no tienen
  // ninguno ("les falta poco" no vale para un 0/3).
  const near = low.filter((x) => x.running > 0);
  const none = low.filter((x) => x.running === 0);
  const groups: [string, RaceRow[]][] = [
    [r.gapAlmost, near],
    [r.gapNone, none],
  ];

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
      className="mx-auto max-w-310 scroll-mt-6 px-5 pt-6 pb-32 sm:px-8"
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
            {shown.map((x, i) => {
              const n = rankOf(x);
              // En un empate el puesto se escribe una vez, en la primera fila del grupo ("4.º" y las de
              // abajo en blanco), como en una tabla de acá; "4=" es una convención que no se usa.
              const first = i === 0 || rankOf(shown[i - 1]) !== n;
              return (
                <li key={x.id}>
                  {/* En el celular la barra va debajo del nombre: en una sola fila no le quedaba lugar (medía 0 px). */}
                  <Link
                    href={href(`/provincia/${x.id}`)}
                    className="rk-row grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 rounded-[14px] px-3 py-2.5 text-ink no-underline hover:text-ink sm:grid-cols-[48px_190px_minmax(0,1fr)_92px] sm:gap-4"
                  >
                    <span
                      className={`font-display text-lg font-bold ${n <= 3 ? "text-accent" : "text-faint"}`}
                    >
                      {first ? (
                        t.hero.rank(n)
                      ) : (
                        <span className="sr-only">{t.hero.rank(n)}</span>
                      )}
                      {tied(x) && <span className="sr-only"> ({r.tie})</span>}
                    </span>
                    <span
                      className={`truncate text-base ${n <= 3 ? "font-bold" : "font-medium"}`}
                    >
                      {x.name}
                    </span>
                    <span className="col-span-2 col-start-2 row-start-2 h-2.5 overflow-hidden rounded-full bg-soft sm:col-span-1 sm:col-start-auto sm:row-start-auto">
                      <span
                        key={perPerson ? "p" : "t"}
                        className={`rk-bar block h-full rounded-full ${
                          n === 1 ? "bg-accent" : n <= 3 ? "rk-r2" : "rk-r1"
                        }`}
                        style={{
                          width: `${Math.max(2, Math.round((value(x) / max) * 100))}%`,
                        }}
                      />
                    </span>
                    <span className="col-start-3 row-start-1 text-right text-[15px] font-semibold tabular-nums sm:col-start-auto sm:row-start-auto">
                      {perPerson ? formatRate(lang, value(x)) : x.count}
                      {/* La unidad a la vista solo en la primera fila: repetida en las 24 era ruido.
                          En las demás queda para el lector de pantalla. */}
                      <span
                        className={
                          i === 0
                            ? "block text-[11px] font-medium text-muted"
                            : "sr-only"
                        }
                      >
                        {" "}
                        {perPerson
                          ? r.per100k
                          : t.common.project[x.count === 1 ? 0 : 1]}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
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

        <aside className="rounded-4xl bg-inverse p-6 text-on-inverse sm:p-10 lg:sticky lg:top-6">
          <p className="mb-3.5 inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.04em] text-on-inverse-muted uppercase">
            <span className="gap-dot size-2 rounded-full bg-accent-inverse" />
            {r.gapKicker}
          </p>
          <h3 className="font-display text-[30px] leading-[1.05] font-bold tracking-[-0.03em]">
            {low.length ? r.gapTitle : r.complete}
          </h3>
          <div
            role="img"
            aria-label={r.gapProgress(reached)}
            className="mt-6 grid grid-cols-[repeat(24,1fr)] gap-1"
          >
            {Array.from({ length: 24 }, (_, i) => (
              <span
                key={i}
                // Los tramos vacíos al 55 %: al 35 % daban 2,5:1 (2,1 en oscuro) contra el panel.
                className={`h-2.5 rounded-[3px] ${i < reached ? "bg-accent-inverse" : "bg-on-inverse-muted/55"}`}
              />
            ))}
          </div>
          <p className="mt-2.5 text-sm text-on-inverse-muted">
            {r.gapProgress(reached)}
          </p>
          <p className="mt-1 text-sm text-on-inverse-muted">
            {r.gapRule}{" "}
            <Link
              href={href("/estadisticas#desafio")}
              // Subrayado: sobre el panel oscuro, solo el peso y el color no alcanzaban para verlo link.
              className="font-semibold text-on-inverse underline decoration-on-inverse-muted underline-offset-3 hover:decoration-current"
            >
              {r.gapTable}
            </Link>
          </p>
          {low.length > 0 && (
            <>
              {groups.map(
                ([label, group]) =>
                  group.length > 0 && (
                    <div key={label}>
                      <p className="mt-6 mb-3 text-[15px] text-on-inverse-muted">
                        {label}
                      </p>
                      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                        {group.map((x) => (
                          <li key={x.id}>
                            <Link
                              href={href(`/provincia/${x.id}`)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-on-inverse-muted/55 px-3 py-1.75 text-sm font-semibold text-on-inverse no-underline hover:border-solid hover:text-on-inverse"
                            >
                              {x.name}
                              <span className="font-medium text-on-inverse-muted tabular-nums">
                                {x.running}/{GOAL}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ),
              )}
              <Link
                href={href("/sumar")}
                className="btn btn-accent arrow-link mt-7"
              >
                {r.gapCta}{" "}
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </Link>
              <p className="mt-5 text-sm text-on-inverse-muted">{r.gapOr}</p>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
