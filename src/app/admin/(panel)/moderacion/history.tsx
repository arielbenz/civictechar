import { ago, type LogEntry } from "@/lib/moderation";

/** Lo último que se moderó, con lo que se hizo y el motivo. */
export function History({ log }: { log: LogEntry[] }) {
  return (
    <div className="mt-10 rounded-3xl bg-white px-7 py-2">
      {log.map((l) => (
        <div
          key={l.id}
          className="flex flex-wrap items-baseline gap-x-5 gap-y-2 border-b border-line-soft py-4.5"
        >
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              l.action === "publicar"
                ? "bg-[#dcfce7] text-[#14532d]"
                : l.action === "rechazar"
                  ? "bg-[#fee2e2] text-[#7f1d1d]"
                  : "bg-[#f3f4f6] text-body"
            }`}
          >
            {l.action === "publicar"
              ? "Publicado"
              : l.action === "rechazar"
                ? "Rechazado"
                : l.action}
          </span>
          <span className="font-semibold">{l.title}</span>
          <span className="text-sm text-muted">
            {l.entity === "project" ? "Proyecto" : "Problema"}
          </span>
          <span className="flex-[1_1_200px] text-sm text-muted">{l.note}</span>
          <span className="text-sm text-muted">{ago(l.at)}</span>
        </div>
      ))}
      {log.length === 0 && (
        <p className="py-8 text-muted">Todavía no moderaste nada.</p>
      )}
    </div>
  );
}
