"use client";

import { useI18n } from "./i18n-provider";

/** Números de página compactos: 1 … 4 5 6 … 12 */
function pageList(page: number, pages: number): (number | "…")[] {
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const nums = [...set]
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  nums.forEach((n, i) => {
    if (i && n - nums[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

export function Pagination({
  page,
  pages,
  from,
  to,
  total,
  onGo,
}: {
  page: number;
  pages: number;
  from: number;
  to: number;
  total: number;
  onGo: (n: number) => void;
}) {
  const { t } = useI18n();
  const e = t.explorer;
  const btn = "btn min-h-11 min-w-11 px-3";
  return (
    <nav
      aria-label={e.pagination}
      className="mt-10 flex flex-wrap items-center justify-between gap-4"
    >
      <p className="text-sm text-muted" aria-live="polite">
        {e.showing(from, to, total)}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onGo(page - 1)}
          disabled={page === 1}
          aria-label={e.prevPage}
          className={`${btn} btn-quiet`}
        >
          ←
        </button>
        {pageList(page, pages).map((n, i) =>
          n === "…" ? (
            <span key={`d${i}`} className="px-1 text-muted" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={n}
              type="button"
              onClick={() => onGo(n)}
              aria-current={n === page ? "page" : undefined}
              aria-label={e.pageN(n)}
              className={`${btn} ${
                n === page ? "btn-primary" : "btn-ghost text-ink"
              }`}
            >
              {n}
            </button>
          ),
        )}
        <button
          type="button"
          onClick={() => onGo(page + 1)}
          disabled={page === pages}
          aria-label={e.nextPage}
          className={`${btn} btn-quiet`}
        >
          →
        </button>
      </div>
    </nav>
  );
}

/** Etiqueta de la ciudad sobre el mapa: a la derecha del punto, o a la izquierda si está cerca del borde. */
