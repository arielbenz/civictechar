"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { Suggestion } from "@/lib/ai-suggest";
import {
  cycle,
  type Draft,
  editsFor,
  type LogEntry,
  noticeMailto,
  type QueueItem,
  withSuggestion,
} from "@/lib/moderation";
import { SITE } from "@/lib/site";
import type { Province } from "@/lib/types";
import { decide } from "../../actions";
import { AiBox, useAi } from "../ai-box";
import type { OrgOption } from "../org-picker";
import { Decision } from "./decision";
import { History } from "./history";
import { Queue } from "./queue";
import { FichaPreview, ReviewForm } from "./review-form";

type Tab = "project" | "problem" | "history";

/** La cola de moderación: elegir un envío, corregirlo y publicarlo o rechazarlo. */
export function ModerationPanel({
  queue,
  log: initialLog,
  provinces,
  demo = false,
  emailEnabled = false,
  aiEnabled = false,
  orgOptions = [],
}: {
  queue: QueueItem[];
  /** Todas las organizaciones, para elegir las de cada proyecto al publicarlo. */
  orgOptions?: OrgOption[];
  log: LogEntry[];
  provinces: Province[];
  demo?: boolean;
  emailEnabled?: boolean;
  /** Hay ANTHROPIC_API_KEY: se muestra el asistente y se traduce al publicar. */
  aiEnabled?: boolean;
}) {
  const [items, setItems] = useState<Draft[]>(() =>
    queue.map((q) => ({ ...q, checked: false, organizations: [] })),
  );
  const [log, setLog] = useState(initialLog);
  const [tab, setTab] = useState<Tab>("project");
  const [selId, setSelId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{
    ok: boolean;
    text: string;
    mail?: string;
  } | null>(null);
  const [pending, start] = useTransition();
  const { ai, analyze, applied } = useAi();

  const provName = (id: string | null) =>
    id ? (provinces.find((p) => p.id === id)?.name ?? id) : "Todo el país";
  const list = tab === "history" ? [] : items.filter((x) => x.entity === tab);
  const cur = list.find((x) => x.id === selId) ?? list[0] ?? null;
  const upd = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    setItems((all) =>
      all.map((x) => (x.id === cur!.id ? { ...x, [k]: v } : x)),
    );
  const isProject = cur?.entity === "project";

  const select = (id: string) => {
    setSelId(id);
    setRejecting(false);
    setError("");
  };

  /** Pasa la sugerencia a los campos; quien modera la puede seguir editando. */
  const applySuggestion = (s: Suggestion) => {
    if (!cur) return;
    const id = cur.id;
    setItems((all) =>
      all.map((x) => {
        if (x.id !== id) return x;
        const { place, ...rest } = withSuggestion({ ...x, place: x.city }, s);
        return { ...rest, city: place };
      }),
    );
    applied(id, s);
  };

  const finish = (action: "publicado" | "rechazado", note?: string) => {
    if (!cur) return;
    setError("");
    start(async () => {
      const r = await decide(cur.entity, cur.id, action, editsFor(cur), note);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setItems((all) => all.filter((x) => x.id !== cur.id));
      setSelId(null);
      setRejecting(false);
      const pub = action === "publicado";
      const where = provName(cur.province_id);
      setToast({
        ok: pub,
        text:
          `${pub ? "Publicado" : "Rechazado"}: «${cur.title}».${pub && isProject ? ` Ya aparece en ${where}.` : ""}` +
          (r.notified ? ` Le avisamos por mail a ${cur.email}.` : "") +
          (r.translated ? " La descripción en inglés la tradujo la IA." : ""),
        mail: r.notified
          ? undefined
          : noticeMailto(cur, action, { note, where, site: SITE }),
      });
      setLog((l) => [
        {
          id: "local-" + Date.now(),
          entity: cur.entity,
          action: pub ? "publicar" : "rechazar",
          note: note ?? "",
          title: cur.title,
          at: new Date().toISOString(),
        },
        ...l,
      ]);
    });
  };

  // Atajos: j / k para pasar de envío, ⌘/Ctrl+Enter para publicar. No actúan mientras escribís
  // en un campo (salvo ⌘/Ctrl+Enter, que publica lo que estás editando).
  const keys = useRef({ list, cur, finish, rejecting, pending });
  useEffect(() => {
    keys.current = { list, cur, finish, rejecting, pending };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const { list, cur, finish, rejecting, pending } = keys.current;
      if (!cur || pending) return;
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !rejecting) {
        e.preventDefault();
        finish("publicado");
        return;
      }
      const el = e.target as HTMLElement;
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        el.closest("input, textarea, select")
      )
        return;
      if (e.key === "j" || e.key === "k") {
        const next = cycle(list, cur, e.key === "j" ? 1 : -1);
        if (next) {
          setSelId(next.id);
          setRejecting(false);
          setError("");
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const tabs: [Tab, string, number][] = [
    [
      "project",
      "Proyectos",
      items.filter((x) => x.entity === "project").length,
    ],
    [
      "problem",
      "Problemas",
      items.filter((x) => x.entity === "problem").length,
    ],
    ["history", "Historial", log.length],
  ];

  return (
    <div>
      <main className="mx-auto max-w-340 px-8 pt-12 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
              {tab === "history"
                ? "Historial"
                : list.length === 0
                  ? "Nada pendiente"
                  : list.length === 1
                    ? "1 pendiente"
                    : `${list.length} pendientes`}
            </h1>
            <p className="mt-2.5 text-base text-muted">
              Nada se publica hasta que lo aprobás. Atajos: j / k para pasar de
              envío, ⌘/Ctrl + Enter para publicar.
              {demo &&
                " Modo demo: los envíos son ejemplos y no se guarda nada."}
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Qué revisar"
            className="flex gap-1.5 rounded-full bg-[#e8eaee] p-1.25"
          >
            {tabs.map(([k, label, n]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                onClick={() => {
                  setTab(k);
                  setSelId(null);
                  setRejecting(false);
                  setToast(null);
                  setError("");
                }}
                className={`inline-flex min-h-10.5 cursor-pointer items-center gap-2 rounded-full border-0 px-4 text-[15px] font-semibold ${
                  tab === k
                    ? "bg-white text-ink shadow-[0_1px_3px_rgba(17,24,39,.12)]"
                    : "bg-transparent text-muted"
                }`}
              >
                {label}
                <span
                  className={`inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-full px-1.5 text-xs ${
                    k !== "history" && n > 0
                      ? "bg-accent text-white"
                      : "bg-field text-body"
                  }`}
                >
                  {n}
                </span>
              </button>
            ))}
          </div>
        </div>

        {toast && (
          <div
            role="status"
            className={`mt-7 flex flex-wrap items-center justify-between gap-3 rounded-[14px] px-4.5 py-3.5 text-[15px] font-medium ${
              toast.ok
                ? "bg-[#dcfce7] text-[#14532d]"
                : "bg-[#fee2e2] text-[#7f1d1d]"
            }`}
          >
            <span>{toast.text}</span>
            {toast.mail && (
              <a href={toast.mail} className="font-semibold">
                Avisarle por mail →
              </a>
            )}
          </div>
        )}

        {tab === "history" ? (
          <History log={log} />
        ) : (
          <div className="mt-10 flex flex-col items-start gap-8 min-[1000px]:flex-row">
            <Queue
              list={list}
              cur={cur}
              provName={provName}
              onSelect={select}
            />

            {cur && (
              <div className="flex min-w-0 flex-[1_1_640px] flex-col gap-6">
                {cur.dupOf && (
                  <div
                    role="note"
                    className="rounded-[18px] border-[1.5px] border-[#fde68a] bg-[#fffbeb] px-5 py-4 text-[15px] leading-[1.55] text-[#78350f]"
                  >
                    <b className="font-semibold">
                      Se parece a «{cur.dupOf}», que ya está en el mapa.
                    </b>{" "}
                    Fijate si es el mismo proyecto o una versión para otra
                    ciudad.
                  </div>
                )}

                {isProject && aiEnabled && (
                  <AiBox
                    ai={ai[cur.id]}
                    onAnalyze={() =>
                      analyze(cur.id, {
                        name: cur.title,
                        url: cur.url,
                        description: cur.description,
                        province_id: cur.province_id,
                        place: cur.city,
                        tipo: cur.tipo,
                        tema: cur.tema,
                        repo_url: cur.repo_url,
                      })
                    }
                    onApply={applySuggestion}
                    provName={provName}
                  />
                )}

                <ReviewForm
                  cur={cur}
                  provinces={provinces}
                  orgOptions={orgOptions}
                  aiEnabled={aiEnabled}
                  upd={upd}
                />

                {isProject && <FichaPreview cur={cur} provName={provName} />}

                <Decision
                  key={`decision-${cur.id}`}
                  entity={cur.entity}
                  emailEnabled={emailEnabled}
                  pending={pending}
                  rejecting={rejecting}
                  setRejecting={(on) => {
                    setRejecting(on);
                    if (on) setToast(null);
                  }}
                  error={error}
                  setError={setError}
                  onPublish={() => finish("publicado")}
                  onReject={(reason) => finish("rechazado", reason)}
                  onSkip={() => {
                    const next = cycle(list, cur, 1);
                    if (next) setSelId(next.id);
                    setToast(null);
                  }}
                />
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
