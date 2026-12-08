"use client";

import { useState } from "react";
import {
  ACTIVIDAD,
  type SuggestInput,
  type Suggestion,
} from "@/lib/ai-suggest";
import { suggestFicha } from "../actions";

/** Estado del asistente de IA para cada ficha. */
export type Ai =
  | { state: "loading" }
  | { state: "error"; error: string }
  | { state: "done"; s: Suggestion; applied: boolean };

/**
 * El asistente de IA de cada ficha, por id: lo usan la moderación y el editor de publicados.
 * `analyze` le pide la sugerencia al servidor; `applied` marca que ya se pasó a la ficha.
 */
export function useAi() {
  const [ai, setAi] = useState<Record<string, Ai>>({});
  const analyze = async (id: string, input: SuggestInput) => {
    setAi((a) => ({ ...a, [id]: { state: "loading" } }));
    const r = await suggestFicha(input).catch(() => ({
      ok: false as const,
      error: "No se pudo analizar.",
    }));
    setAi((a) => ({
      ...a,
      [id]: r.ok
        ? { state: "done", s: r.suggestion, applied: false }
        : { state: "error", error: r.error },
    }));
  };
  const applied = (id: string, s: Suggestion) =>
    setAi((a) => ({ ...a, [id]: { state: "done", s, applied: true } }));
  return { ai, analyze, applied };
}

const ACTIVIDAD_COLOR: Record<keyof typeof ACTIVIDAD, string> = {
  activo: "bg-[#dcfce7] text-[#14532d]",
  sin_novedades: "bg-[#fef3c7] text-[#92400e]",
  no_responde: "bg-[#fee2e2] text-[#7f1d1d]",
  no_se_pudo_ver: "bg-[#f3f4f6] text-body",
};

/** Asistente de IA: analiza el sitio y propone la ficha. Nada se guarda hasta publicar. */
export function AiBox({
  ai,
  onAnalyze,
  onApply,
  provName,
  intro = "Lee el sitio y propone la ficha. Revisala antes de publicar: puede equivocarse.",
}: {
  ai: Ai | undefined;
  onAnalyze: () => void;
  onApply: (s: Suggestion) => void;
  provName: (id: string | null) => string;
  intro?: string;
}) {
  const loading = ai?.state === "loading";
  return (
    <div className="rounded-3xl border-[1.5px] border-[#c7d2fe] bg-[#eef2ff] p-6 text-[15px] leading-[1.55]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="m-0 font-semibold">Asistente de IA</p>
          <p className="m-0 text-sm text-muted">{intro}</p>
        </div>
        <button
          type="button"
          onClick={onAnalyze}
          disabled={loading}
          className="btn btn-primary btn-sm"
        >
          {loading
            ? "Leyendo el sitio…"
            : ai?.state === "done"
              ? "Analizar de nuevo"
              : "Analizar con IA"}
        </button>
      </div>
      {loading && (
        <p className="mt-3 mb-0 text-sm text-muted">
          Puede tardar hasta un minuto.
        </p>
      )}
      {ai?.state === "error" && (
        <p role="alert" className="field-error mt-3">
          {ai.error}
        </p>
      )}
      {ai?.state === "done" && (
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ACTIVIDAD_COLOR[ai.s.actividad]}`}
            >
              {ACTIVIDAD[ai.s.actividad]}
            </span>
            {!ai.s.es_civictech && (
              <span className="rounded-full bg-[#fee2e2] px-2.5 py-1 text-xs font-semibold text-[#7f1d1d]">
                Puede no ser tecnología cívica
              </span>
            )}
            {ai.s.posible_repetido && (
              <span className="rounded-full bg-[#fef3c7] px-2.5 py-1 text-xs font-semibold text-[#92400e]">
                Se parece a «{ai.s.posible_repetido}»
              </span>
            )}
          </div>
          {ai.s.resumen && <p className="m-0">{ai.s.resumen}</p>}
          {ai.s.evidencia && (
            <p className="m-0 text-sm text-body">
              <b className="font-semibold">Actividad:</b> {ai.s.evidencia}
            </p>
          )}
          {ai.s.avisos.length > 0 && (
            <ul className="m-0 list-disc pl-5 text-sm text-[#92400e]">
              {ai.s.avisos.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          )}
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-[14px] bg-white px-4 py-3.5 text-sm">
            <dt className="text-muted">Descripción</dt>
            <dd className="m-0">
              {ai.s.description}{" "}
              <span className="text-faint">({ai.s.description.length})</span>
            </dd>
            <dt className="text-muted">En inglés</dt>
            <dd className="m-0" lang="en">
              {ai.s.description_en || "—"}
            </dd>
            <dt className="text-muted">Lugar</dt>
            <dd className="m-0">
              {(ai.s.province_id ? ai.s.place + ", " : "") +
                provName(ai.s.province_id)}
            </dd>
            <dt className="text-muted">Quién / tema</dt>
            <dd className="m-0">
              {ai.s.tipo ?? "—"} · {ai.s.tema || "—"}
            </dd>
            <dt className="text-muted">Estado</dt>
            <dd className="m-0">{ai.s.status ?? "No se pudo saber"}</dd>
          </dl>
          <div>
            <button
              type="button"
              onClick={() => onApply(ai.s)}
              className="btn btn-ghost btn-sm"
            >
              {ai.applied ? "Volver a pasar a la ficha" : "Pasar a la ficha"}
            </button>
            {ai.applied && (
              <span className="ml-3 text-sm text-muted">
                Listo: revisá los campos antes de guardar.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
