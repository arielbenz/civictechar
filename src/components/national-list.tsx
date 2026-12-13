"use client";

import Link from "next/link";
import { useState } from "react";
import { estadoLabel, temaLabel } from "@/lib/i18n";
import { enMarcha } from "@/lib/desafio";
import { ESTADOS, type Project, statusDotRing } from "@/lib/types";
import { useI18n } from "./i18n-provider";

/** Cuántos se ven antes de "Ver los N". */
const FIRST = 8;

/**
 * "En todo el país": los proyectos nacionales como pastillas, con el punto del estado, en un recuadro.
 * Se ven los primeros; el resto se despliega con "Ver los N".
 */
export function NationalList({
  projects: national,
  total,
  showList = true,
  onOpen,
}: {
  /** Los nacionales que pasan los filtros de la grilla, ya en su orden (en marcha primero). */
  projects: Project[];
  /** Todos los nacionales: con filtros, el título dice "3 de 41". */
  total: number;
  /** Sin provincia elegida los nacionales ya están en la grilla: se muestra solo la nota de fuentes. */
  showList?: boolean;
  /** Abre la vista rápida, como el nombre de una tarjeta (con Ctrl/⌘ o clic del medio, la ficha). */
  onOpen?: (p: Project) => void;
}) {
  const { lang, t, href } = useI18n();
  const e = t.explorer;
  const [all, setAll] = useState(false);
  const shown = all ? national : national.slice(0, FIRST);
  const more = national.length > FIRST;
  // En dos grupos: los que andan y los que no. En una sola pared de 41 pastillas no se encontraba nada.
  const running = shown.filter((p) => enMarcha(p.status));
  const stopped = shown.filter((p) => !enMarcha(p.status));
  const pill = (p: Project) => (
    <li key={p.id}>
      <Link
        href={href(`/proyecto/${p.slug}`)}
        onClick={(ev) => {
          if (
            !onOpen ||
            ev.button !== 0 ||
            ev.metaKey ||
            ev.ctrlKey ||
            ev.shiftKey ||
            ev.altKey
          )
            return;
          ev.preventDefault();
          onOpen(p);
        }}
        aria-haspopup={onOpen ? "dialog" : undefined}
        // El nombre accesible sin los "·" ni ":" del texto visible, que el lector de pantalla leía.
        aria-label={[
          p.name,
          p.tema && temaLabel(lang, p.tema),
          estadoLabel(lang, p.status),
        ]
          .filter(Boolean)
          .join(", ")}
        // Una fila con flecha y no una pastilla con borde: con borde se leía como un filtro (el mismo
        // lenguaje que los chips "Transporte ✕"), no como un link a un proyecto.
        className="arrow-link flex min-h-11 items-baseline gap-2.5 border-b border-line py-2.5 text-[15px] leading-snug font-semibold text-ink no-underline"
      >
        {/* El punto es el estado, como en las tarjetas. */}
        <span
          aria-hidden="true"
          className={`size-2 flex-none -translate-y-px rounded-full ${statusDotRing(p.status)}`}
          style={{ background: ESTADOS[p.status] }}
        />
        {/* Nombre, tema y estado como un solo texto, así en el celular se parte como una frase. */}
        <span>
          {p.name}
          {p.tema && (
            <span className="font-normal text-muted">
              {" "}
              · {temaLabel(lang, p.tema)}
            </span>
          )}
          {/* El estado con su palabra, salvo "Activo" (el de siempre): solo con el color del punto,
              Activo y Prototipo, o Archivado y Sin revisar, no se distinguían. */}
          {p.status === "Activo" ? null : (
            <span className="font-normal text-muted">
              {" "}
              · {estadoLabel(lang, p.status)}
            </span>
          )}
        </span>
        <span aria-hidden="true" className="arrow ml-auto pl-3 text-muted">
          →
        </span>
      </Link>
    </li>
  );
  return (
    <>
      {/* Con filtros que no deja ninguno, la caja no aparece: mostrar los 41 contradecía a la grilla. */}
      {showList && national.length > 0 && (
        <section
          aria-labelledby="h-national"
          className="mt-18 rounded-4xl bg-soft px-[clamp(24px,4vw,44px)] py-[clamp(24px,3.5vw,40px)]"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h3
              id="h-national"
              className="m-0 font-display text-[22px] font-bold tracking-[-0.01em]"
            >
              {e.nationalTitle}{" "}
              <span className="font-sans text-lg font-medium whitespace-nowrap text-muted">
                ·{" "}
                {national.length < total
                  ? e.nationalOf(national.length, total)
                  : e.nationalCount(total)}
              </span>
            </h3>
            {more && (
              <button
                type="button"
                onClick={() => setAll((x) => !x)}
                aria-expanded={all}
                aria-controls="national-list"
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[15px] font-semibold text-accent"
              >
                {all ? e.nationalLess : e.nationalAll(national.length)}
                <span aria-hidden="true">{all ? "↑" : "↓"}</span>
              </button>
            )}
          </div>
          <p className="mt-2 mb-6 max-w-[80ch] text-[15px] text-muted">
            {e.nationalText}
          </p>
          <div id="national-list" className="flex flex-col gap-6">
            {/* Los dos grupos con título: así "Activo" (que va sin su palabra) queda dicho por escrito. */}
            {running.length > 0 && (
              <div>
                <h4 className="m-0 mb-3 text-[13px] font-semibold text-muted">
                  {e.nationalRunning}
                </h4>
                <ul className="m-0 grid list-none gap-x-10 p-0 sm:grid-cols-2">
                  {running.map(pill)}
                </ul>
              </div>
            )}
            {stopped.length > 0 && (
              <div>
                <h4 className="m-0 mb-3 text-[13px] font-semibold text-muted">
                  {e.nationalStopped}
                </h4>
                <ul className="m-0 grid list-none gap-x-10 p-0 sm:grid-cols-2">
                  {stopped.map(pill)}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
      <p className="mt-7 max-w-[70ch] text-[13px] text-muted">
        {e.sourcesNote}
      </p>
    </>
  );
}
