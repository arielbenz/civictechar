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
  showList = true,
}: {
  projects: Project[];
  /** Sin provincia elegida los nacionales ya están en la grilla: se muestra solo la nota de fuentes. */
  showList?: boolean;
}) {
  const { lang, t, href } = useI18n();
  const e = t.explorer;
  const [all, setAll] = useState(false);
  // Por orden alfabético, así se encuentra uno buscándolo con la vista.
  const sorted = [...national].sort((a, b) =>
    a.name.localeCompare(b.name, lang),
  );
  const shown = all ? sorted : sorted.slice(0, FIRST);
  const more = national.length > FIRST;
  return (
    <>
      {showList && (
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
                · {e.nationalCount(national.length)}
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
          <ul
            id="national-list"
            className="m-0 flex list-none flex-wrap gap-3 p-0"
          >
            {shown.map((p) => (
              <li key={p.id}>
                <Link
                  href={href(`/proyecto/${p.slug}`)}
                  className="inline-flex min-h-11 items-baseline gap-2.5 rounded-[22px] border border-line bg-surface px-4.5 py-2.5 text-[15px] leading-snug font-semibold text-ink no-underline hover:border-faint"
                >
                  {/* El punto es el estado, como en las tarjetas. */}
                  <span
                    aria-hidden="true"
                    className={`size-2 flex-none -translate-y-px rounded-full ${statusDotRing(p.status)}`}
                    style={{ background: ESTADOS[p.status] }}
                  />
                  {/* Nombre y tema como un solo texto, así en el celular se parte como una frase. */}
                  <span>
                    {/* El estado con su palabra a la vista cuando no está en marcha: solo con el color del
                        punto, "Archivado" o "Sin revisar" casi no se distinguían. */}
                    {enMarcha(p.status) && (
                      <span className="sr-only">
                        {estadoLabel(lang, p.status)}:
                      </span>
                    )}
                    {p.name}
                    {p.tema && (
                      <span className="font-normal text-muted">
                        {" "}
                        · {temaLabel(lang, p.tema)}
                      </span>
                    )}
                    {!enMarcha(p.status) && (
                      <span className="font-normal text-muted">
                        {" "}
                        · {estadoLabel(lang, p.status)}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-7 max-w-[70ch] text-[13px] text-muted">
        {e.sourcesNote}
      </p>
    </>
  );
}
