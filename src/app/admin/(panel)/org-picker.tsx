"use client";

import { ORG_KINDS, type OrgKind } from "@/lib/organizations";

/** Una organización para elegir: lo que necesita el selector. */
export type OrgOption = { slug: string; name: string; kind: OrgKind };

/**
 * Las organizaciones de un proyecto: las elegidas como etiquetas que se sacan con ×, y un desplegable
 * para sumar otra, agrupado por tipo. Las nuevas se crean en Organizaciones.
 */
export function OrgPicker({
  all,
  value,
  onChange,
}: {
  all: OrgOption[];
  value: string[];
  onChange: (slugs: string[]) => void;
}) {
  const bySlug = new Map(all.map((o) => [o.slug, o]));
  const rest = all.filter((o) => !value.includes(o.slug));
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-2 p-0 text-sm font-semibold">
        Organizaciones{" "}
        <span className="font-normal text-muted">
          (quiénes lo hacen, con página propia; las personas no llevan)
        </span>
      </legend>
      <div className="flex flex-wrap items-center gap-2">
        {value.map((s) => (
          <span
            key={s}
            className="inline-flex items-center gap-1.5 rounded-full bg-soft py-1 pr-1.5 pl-3 text-sm font-medium"
          >
            {bySlug.get(s)?.name ?? s}
            <button
              type="button"
              onClick={() => onChange(value.filter((x) => x !== s))}
              aria-label={`Sacar ${bySlug.get(s)?.name ?? s}`}
              className="grid size-6 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-muted hover:bg-field hover:text-ink"
            >
              ×
            </button>
          </span>
        ))}
        <select
          value=""
          onChange={(e) =>
            e.target.value && onChange([...value, e.target.value])
          }
          aria-label="Sumar una organización"
          className="field min-h-10! max-w-full rounded-xl! py-1.5! text-sm"
        >
          <option value="">
            {value.length ? "Sumar otra…" : "Sumar una organización…"}
          </option>
          {ORG_KINDS.map((k) => {
            const opts = rest.filter((o) => o.kind === k);
            return opts.length ? (
              <optgroup key={k} label={k}>
                {opts.map((o) => (
                  <option key={o.slug} value={o.slug}>
                    {o.name}
                  </option>
                ))}
              </optgroup>
            ) : null;
          })}
        </select>
        <a
          href="/admin/organizaciones"
          target="_blank"
          className="text-sm font-semibold"
        >
          ¿No está? Creala ↗
        </a>
      </div>
    </fieldset>
  );
}
