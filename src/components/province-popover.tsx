"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { DESAFIO_META as GOAL, enMarcha } from "@/lib/desafio";
import { formatRate } from "@/lib/i18n";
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
  tied,
  projects,
  per100k,
  shown,
  filtering,
  onSeeList,
  onPage,
  onClose,
}: {
  id: string;
  name: string;
  /** El contorno de la provincia (path del mapa). */
  d: string;
  rank: number;
  /** Comparte el puesto con otra provincia: se dice, como en el ranking ("6="). */
  tied: boolean;
  /** Cuántos proyectos hay en la lista (con los filtros), para "Ver los N proyectos". */
  shown: number;
  /** Hay filtros: la burbuja cuenta el total de la provincia y dice cuántos quedan con los filtros. */
  filtering: boolean;
  onSeeList: () => void;
  projects: Project[];
  per100k: number;
  /** Ya estamos en la página de la provincia: "Ver la provincia" no llevaría a ningún lado. */
  onPage: boolean;
  onClose: () => void;
}) {
  const { lang, t, href } = useI18n();
  const b = t.explorer.popover;
  const box = useRef<HTMLDivElement>(null);

  // Esc la cierra, como la ✕ (y como la vista rápida). Con un diálogo abierto, Esc es del diálogo.
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape" || "dialog" in document.documentElement.dataset)
        return;
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const shape = fit(d);

  // La burbuja queda debajo del mapa: se la trae a la vista. En el celular desplaza la página. En
  // escritorio, solo el panel del mapa (si no entra): con scrollIntoView también se movía la página
  // y el nombre de la provincia (el h2) quedaba fuera de la pantalla, incluso al entrar por un link.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
    // La página baja lo justo para que la burbuja se vea entera (por encima del aviso de cookies, si
    // está), con un tope. En el celular, que el nombre de la provincia (el h2) no salga por arriba: con
    // scrollIntoView, al entrar por un link quedaba a −239 px. En escritorio, hasta que el panel del
    // mapa llega a su lugar fijo (16 px del borde): la burbuja ya dice el nombre, y con el tope del h2
    // el "Sumalo" y "Ir a la página" quedaban debajo de la ventana. Ojo: nada de
    // "return el.scrollIntoView(...)": en Chrome reciente devuelve una promesa y React la tomaba
    // como función de limpieza (la home se rompía al tocar una provincia en el celular).
    const consent =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--consent-h",
        ),
      ) || 0;
    const over =
      el.getBoundingClientRect().bottom - (window.innerHeight - consent - 16);
    const desktop = matchMedia("(min-width: 900px)").matches;
    const panel = el.parentElement;
    const anchor = desktop ? panel : document.querySelector("#mapa h2");
    const room = anchor
      ? anchor.getBoundingClientRect().top - (desktop ? 16 : 24)
      : over;
    if (over > 0 && room > 0)
      window.scrollBy({ top: Math.min(over, room), behavior });
    // En escritorio, si el panel del mapa no entra, se desplaza adentro hasta la burbuja.
    if (desktop && panel && panel.scrollHeight > panel.clientHeight)
      panel.scrollTo({ top: panel.scrollHeight, behavior });
  }, []);
  const running = projects.filter((p) => enMarcha(p.status)).length;
  // Primero lo que hay ("2 proyectos · 0 en marcha", arriba); después el puesto y la cuenta por habitante,
  // con su nombre completo. Antes lo primero que leía un vecino de Chaco era "Puesto 16 (empate)".
  // En una sola fila de texto y no en dos casilleros con números grandes: la burbuja quedaba tan alta
  // que el panel del mapa no entraba en una pantalla de 900 px. La cuenta por habitante dice de qué
  // es ("Cada 100 mil hab. 0,4 proyectos"): sola, al lado del puesto, parecía otro puntaje.
  const stats: [string, React.ReactNode][] = [
    [
      b.rankLabel,
      <>
        {b.rankValue(rank)}
        {tied && <span className="font-normal text-muted"> ({b.tie})</span>}
      </>,
    ],
    [b.per100k, b.per100kValue(formatRate(lang, per100k))],
  ];

  return (
    // Debajo del mapa y no encima: así no tapa la Patagonia y se puede elegir otra provincia sin cerrarla.
    <div
      ref={box}
      role="region"
      aria-label={name}
      className="pop-in mt-3 scroll-mb-4 overflow-hidden rounded-3xl border border-line bg-surface"
    >
      <div className="flex items-start gap-3.5 border-b border-line-soft px-4.5 pt-3.5 pb-3">
        <span className="grid size-11 flex-none place-items-center rounded-xl bg-accent-soft">
          <svg
            width="30"
            height="30"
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
          {/* El nombre en todos los tamaños: en escritorio, con la página desplazada, el h2 tampoco
              queda a la vista, y "Puesto 13.º de 24" sin la provincia no decía de qué era. */}
          <p className="m-0 mb-0.5 text-xs font-semibold text-muted">{name}</p>
          {/* "En marcha" (activos o en prototipo): la misma cuenta que el desafío. Cada parte sin
              partirse, así el número no queda en una línea y "en marcha" en la otra. */}
          <p className="m-0 font-display text-base leading-tight font-bold tracking-[-0.01em]">
            <span className="whitespace-nowrap">
              {b.summaryProjects(projects.length)}
            </span>{" "}
            {/* El "·" va con la segunda parte: si la línea se parte, no queda colgado al final. */}
            <span className="whitespace-nowrap">
              · {b.summaryRunning(running)}
            </span>
          </p>
          {/* Con filtros, la lista dice "0 de 1 proyecto": la burbuja, que cuenta el total, lo aclara. */}
          {filtering && (
            <p className="m-0 mt-0.5 text-[13px] text-muted">
              {b.withFilters(shown)}
            </p>
          )}
          {/* El puesto y la cuenta por habitante como texto chico debajo del resumen, sin casilleros:
              con su propia fila, la burbuja no entraba en el panel a 1440 × 900. Con filtros no van:
              hablan del total, y al lado de "0 con estos filtros" mezclaban dos cuentas (y el panel,
              más alto, se desplazaba adentro). */}
          {!filtering && (
            <dl className="m-0 mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[13px]">
              {stats.map(([label, val]) => (
                // Si no entra, el valor baja entero debajo de su nombre (antes se partía el nombre:
                // "Cada 100 / mil hab." al lado del número, como una tabla rota).
                <div key={label} className="flex flex-wrap gap-x-1">
                  <dt className="whitespace-nowrap text-muted">{label}</dt>
                  <dd className="m-0 font-semibold whitespace-nowrap text-ink tabular-nums">
                    {val}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          // La ✕ vuelve a toda la Argentina (antes cerraba la burbuja y dejaba la provincia filtrada).
          aria-label={t.explorer.seeAllArgentina}
          title={t.explorer.seeAllArgentina}
          className="grid size-8.5 flex-none cursor-pointer place-items-center self-start rounded-full border-0 bg-soft text-muted hover:text-ink max-[899px]:size-11"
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
      {/* Una provincia que no llega al desafío pide ayuda acá mismo (antes el pedido estaba en el
          panel del desafío, 3000 px más abajo): la provincia floja es una invitación. */}
      {running < GOAL && (
        <p className="m-0 border-b border-line-soft px-4.5 py-2.5 text-sm text-body">
          {b.gap(GOAL - running)}{" "}
          <Link href={href("/sumar")} className="link">
            {b.gapCta}
          </Link>
        </p>
      )}
      {/* En el celular, la lista queda debajo del mapa y de la burbuja, fuera de la pantalla: un atajo. */}
      {shown > 0 && (
        <div className="px-4.5 pt-2.5 last:pb-4.5 min-[900px]:hidden">
          <button
            type="button"
            onClick={onSeeList}
            className="btn btn-quiet btn-block min-h-11.5"
          >
            {b.seeList(shown)}
            <span aria-hidden="true">↓</span>
          </button>
        </div>
      )}
      {/* Para compartir está el botón al lado del nombre de la provincia: acá ya no se repite. */}
      {/* Un link que dice adónde lleva (la página de la provincia, con su ranking y su imagen), no un
          botón al lado de "Ver los N proyectos" que parecía hacer lo mismo. */}
      {!onPage && (
        <p className="m-0 px-4.5 pt-2.5 pb-3.5 text-sm">
          <Link href={href(`/provincia/${id}`)} className="link arrow-link">
            {b.seePage(name)}
            <span className="arrow ml-[0.3em]" aria-hidden="true">
              →
            </span>
          </Link>
        </p>
      )}
    </div>
  );
}
