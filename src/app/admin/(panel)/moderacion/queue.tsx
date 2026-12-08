import { ago, type Draft } from "@/lib/moderation";

/** La lista de envíos pendientes de una pestaña. */
export function Queue({
  list,
  cur,
  provName,
  onSelect,
}: {
  list: Draft[];
  cur: Draft | null;
  provName: (id: string | null) => string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex w-full flex-none flex-col gap-2.5 min-[1000px]:sticky min-[1000px]:top-6 min-[1000px]:w-95">
      {list.map((x) => {
        const on = cur?.id === x.id;
        return (
          <button
            key={x.id}
            type="button"
            aria-current={on}
            onClick={() => onSelect(x.id)}
            className={`card-hover flex w-full cursor-pointer flex-col gap-1.5 rounded-[18px] border-[1.5px] bg-white px-5 py-4.5 text-left text-ink ${
              on
                ? "border-accent shadow-[0_10px_24px_-18px_rgba(17,24,39,.5)]"
                : "border-line"
            }`}
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="text-base font-semibold">{x.title}</span>
              <span className="flex-none text-[13px] text-muted">
                {ago(x.created_at)}
              </span>
            </span>
            <span className="text-sm text-muted">
              {(x.city ? x.city + ", " : "") + provName(x.province_id)}
            </span>
            {x.dupOf && (
              <span className="self-start rounded-full bg-[#fef3c7] px-2 py-0.75 text-xs font-semibold text-[#92400e]">
                Posible repetido
              </span>
            )}
          </button>
        );
      })}
      {list.length === 0 && (
        <div className="rounded-[20px] bg-white px-6 py-8 text-center">
          <p className="m-0 font-display text-[22px] font-bold">Todo al día</p>
          <p className="mt-2 text-[15px] text-muted">
            No queda nada por revisar acá.
          </p>
        </div>
      )}
    </div>
  );
}
