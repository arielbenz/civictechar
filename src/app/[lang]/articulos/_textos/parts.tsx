/** Piezas comunes del texto de los artículos, en los dos idiomas. */
import Link from "next/link";
import { descOf, estadoLabel, type Lang, lp, tipoLabel } from "@/lib/i18n";
import { type Project, ESTADOS } from "@/lib/types";

/** Lo que cada artículo recibe de la página: el idioma, los números del directorio y sus ejemplos. */
export type ArticuloProps = {
  lang: Lang;
  /** Proyectos publicados en el directorio. */
  total: number;
  /** Cuántos siguen andando (Activo o Prototipo). */
  alive: number;
  /** Cuántos proyectos hay de cada "quién lo hace", de más a menos. */
  tipos: [Project["tipo"], number][];
  /** Las fichas de ejemplo que están en el directorio, en el orden del registro. */
  examples: Project[];
};

/** Una sección del artículo, con su ancla para poder enlazarla. */
export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`h-${id}`}>
      <h2 id={`h-${id}`}>{title}</h2>
      {children}
    </section>
  );
}

/** Link a una página del sitio en el idioma del artículo. */
export function SiteLink({
  lang,
  path,
  children,
}: {
  lang: Lang;
  path: string;
  children: React.ReactNode;
}) {
  return <Link href={lp(lang, path)}>{children}</Link>;
}

/** Las fichas de ejemplo como tarjetas, con quién lo hace y su estado. */
export function Examples({
  lang,
  projects,
  label,
}: {
  lang: Lang;
  projects: Project[];
  label: string;
}) {
  if (!projects.length) return null;
  return (
    <ul
      aria-label={label}
      className="cards m-0 my-8 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,210px),1fr))] gap-4 p-0"
    >
      {projects.map((p) => {
        const d = descOf(lang, p).text;
        return (
          <li key={p.id}>
            <Link
              href={lp(lang, `/proyecto/${p.slug}`)}
              className="card-hover flex h-full flex-col gap-2 rounded-3xl border border-line p-6 no-underline"
            >
              <span className="text-[13px] font-semibold text-muted">
                {tipoLabel(lang, p.tipo)}
              </span>
              <span className="font-display text-lg leading-[1.2] font-bold text-ink">
                {p.name}
              </span>
              {d && (
                <span className="text-[15px] leading-normal text-muted">
                  {d}
                </span>
              )}
              <span className="mt-auto flex items-center gap-2 pt-2 text-sm text-muted">
                <span
                  className="size-2 flex-none rounded-full"
                  style={{ background: ESTADOS[p.status] }}
                  aria-hidden="true"
                />
                {[estadoLabel(lang, p.status), p.maker]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Las cifras principales, en recuadros: el número grande y qué cuenta. */
export function Figures({
  items,
  label,
}: {
  items: { value: string; text: string }[];
  label: string;
}) {
  return (
    <dl
      aria-label={label}
      className="m-0 my-8 grid grid-cols-[repeat(auto-fill,minmax(min(100%,200px),1fr))] gap-4"
    >
      {items.map((x) => (
        <div
          key={x.text}
          className="flex flex-col-reverse gap-1 rounded-3xl bg-soft p-6"
        >
          <dt className="text-[15px] leading-snug text-muted">{x.text}</dt>
          <dd className="m-0 font-display text-[40px] leading-none font-bold tracking-[-0.03em] text-ink">
            {x.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Una tabla de números, con la primera columna como encabezado de cada fila. */
export function NumbersTable({
  caption,
  head,
  rows,
}: {
  caption: string;
  head: string[];
  rows: (string | number)[][];
}) {
  return (
    <div className="my-8 max-w-[68ch] overflow-x-auto">
      <table className="w-full border-collapse text-left text-[15px] leading-[1.5]">
        <caption className="mb-3 text-left text-[15px] font-semibold text-ink">
          {caption}
        </caption>
        <thead>
          <tr className="border-b border-line text-[13px] text-muted">
            {head.map((h, i) => (
              <th
                key={h}
                scope="col"
                className={`py-2 pr-4 font-semibold ${i > 0 ? "text-right" : ""}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, ...rest]) => (
            <tr key={String(first)} className="border-b border-line">
              <th scope="row" className="py-2.5 pr-4 font-normal text-ink">
                {first}
              </th>
              {rest.map((c, i) => (
                <td
                  key={i}
                  className="py-2.5 pr-4 text-right text-body tabular-nums"
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
