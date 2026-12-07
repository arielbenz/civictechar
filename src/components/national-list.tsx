"use client";

import Link from "next/link";
import { estadoLabel, temaLabel } from "@/lib/i18n";
import { ESTADOS, type Project } from "@/lib/types";
import { useI18n } from "./i18n-provider";

/** "En todo el país": los proyectos nacionales como pastillas, con el punto del estado. */
export function NationalList({ projects: national }: { projects: Project[] }) {
  const { lang, t, href } = useI18n();
  const e = t.explorer;
  return (
    <>
      <div className="mt-18">
        <h3 className="mb-1 font-display text-[22px] font-bold">
          {e.nationalTitle}
        </h3>
        <p className="mb-4 text-[15px] text-muted">{e.nationalText}</p>
        <div className="flex flex-wrap gap-2">
          {national.map((p) => {
            const inner = (
              <>
                {/* El punto es el estado, como en las tarjetas (antes era siempre verde). */}
                <span
                  className="size-2 rounded-full"
                  style={{ background: ESTADOS[p.status] }}
                  title={estadoLabel(lang, p.status)}
                />
                <span className="sr-only">{estadoLabel(lang, p.status)}:</span>
                {p.name}
                {p.tema && (
                  <span className="font-normal text-muted">
                    · {temaLabel(lang, p.tema)}
                  </span>
                )}
              </>
            );
            return (
              <Link
                key={p.id}
                href={href(`/proyecto/${p.slug}`)}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-soft px-3.5 py-2 text-sm font-medium no-underline"
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
      <p className="mt-7 max-w-[70ch] text-[13px] text-muted">
        {e.sourcesNote}
      </p>
    </>
  );
}
