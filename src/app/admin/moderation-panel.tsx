"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { LogoMark, Wordmark } from "@/components/brand";
import {
  ESTADOS,
  type Estado,
  type Province,
  TIPOS,
  type Tipo,
  shortMonth,
} from "@/lib/types";
import { ACTIVIDAD, type Suggestion } from "@/lib/ai-suggest";
import { decide, signOut, suggestFicha } from "./actions";

export type QueueItem = {
  entity: "project" | "problem";
  id: string;
  title: string;
  url: string;
  description: string;
  /** Solo proyectos: la descripción en inglés. */
  description_en: string;
  province_id: string | null;
  city: string;
  tema: string;
  tipo: Tipo | null;
  status: Estado;
  repo_url: string;
  open_data: boolean;
  help_wanted: string[];
  email: string | null;
  submitter_name: string | null;
  role: "autor" | "conocido" | null;
  created_at: string;
  dupOf: string | null;
};

export type LogEntry = {
  id: string;
  entity: "project" | "problem";
  action: string;
  note: string;
  title: string;
  at: string;
};

type Draft = QueueItem & { checked: boolean };
/** Estado del asistente de IA para cada envío. */
export type Ai =
  | { state: "loading" }
  | { state: "error"; error: string }
  | { state: "done"; s: Suggestion; applied: boolean };
type Tab = "project" | "problem" | "history";

const NATIONAL = "__pais";
const REASONS = {
  project: [
    "No es tecnología cívica",
    "Ya está en el mapa",
    "El link no funciona",
    "Falta información",
  ],
  problem: [
    "Ya existe una herramienta",
    "No es un problema público",
    "Repetido",
    "Falta información",
  ],
};

function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return m <= 1 ? "recién" : `hace ${m} minutos`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? "hace 1 hora" : `hace ${h} horas`;
  const d = Math.round(h / 24);
  return d === 1 ? "ayer" : `hace ${d} días`;
}

export function ModerationPanel({
  queue,
  log: initialLog,
  provinces,
  admin,
  demo = false,
  emailEnabled = false,
  reports = 0,
  aiEnabled = false,
}: {
  queue: QueueItem[];
  log: LogEntry[];
  provinces: Province[];
  admin: string;
  demo?: boolean;
  emailEnabled?: boolean;
  /** Avisos de fichas desactualizadas sin resolver. */
  reports?: number;
  /** Hay ANTHROPIC_API_KEY: se muestra el asistente y se traduce al publicar. */
  aiEnabled?: boolean;
}) {
  const [items, setItems] = useState<Draft[]>(() =>
    queue.map((q) => ({ ...q, checked: false })),
  );
  const [log, setLog] = useState(initialLog);
  const [tab, setTab] = useState<Tab>("project");
  const [selId, setSelId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{
    ok: boolean;
    text: string;
    mail?: string;
  } | null>(null);
  const [pending, start] = useTransition();
  const [ai, setAi] = useState<Record<string, Ai>>({});

  const provName = (id: string | null) =>
    id ? (provinces.find((p) => p.id === id)?.name ?? id) : "Todo el país";
  const list = tab === "history" ? [] : items.filter((x) => x.entity === tab);
  const cur = list.find((x) => x.id === selId) ?? list[0] ?? null;
  const upd = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    setItems((all) =>
      all.map((x) => (x.id === cur!.id ? { ...x, [k]: v } : x)),
    );
  const isProject = cur?.entity === "project";
  const curAi = cur ? ai[cur.id] : undefined;

  const analyze = async () => {
    if (!cur) return;
    const id = cur.id;
    setAi((a) => ({ ...a, [id]: { state: "loading" } }));
    const r = await suggestFicha({
      name: cur.title,
      url: cur.url,
      description: cur.description,
      province_id: cur.province_id,
      place: cur.city,
      tipo: cur.tipo,
      tema: cur.tema,
      repo_url: cur.repo_url,
    }).catch(() => ({ ok: false as const, error: "No se pudo analizar." }));
    setAi((a) => ({
      ...a,
      [id]: r.ok
        ? { state: "done", s: r.suggestion, applied: false }
        : { state: "error", error: r.error },
    }));
  };

  /** Pasa la sugerencia a los campos; quien modera la puede seguir editando. */
  const applySuggestion = (s: Suggestion) => {
    if (!cur) return;
    const id = cur.id;
    setItems((all) =>
      all.map((x) =>
        x.id === id
          ? {
              ...x,
              description: s.description,
              description_en: s.description_en || x.description_en,
              province_id: s.province_id,
              city: s.place,
              tema: s.tema || x.tema,
              tipo: s.tipo ?? x.tipo,
              status: s.status ?? x.status,
            }
          : x,
      ),
    );
    setAi((a) => ({ ...a, [id]: { state: "done", s, applied: true } }));
  };
  const max = isProject ? 280 : 600;

  const finish = (action: "publicado" | "rechazado", note?: string) => {
    if (!cur) return;
    setError("");
    const edits = isProject
      ? {
          name: cur.title,
          url: cur.url,
          description: cur.description,
          description_en: cur.description_en,
          province_id: cur.province_id,
          place: cur.city,
          tema: cur.tema,
          tipo: (cur.tipo ?? "Vecinos") as Tipo,
          status: cur.status,
          repo_url: cur.repo_url,
          open_data: cur.open_data,
          checked: cur.checked,
        }
      : {
          title: cur.title,
          description: cur.description,
          province_id: cur.province_id!,
          city: cur.city,
          tema: cur.tema,
        };
    start(async () => {
      const r = await decide(cur.entity, cur.id, action, edits, note);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setItems((all) => all.filter((x) => x.id !== cur.id));
      setSelId(null);
      setRejecting(false);
      setReason("");
      const pub = action === "publicado";
      const subject = encodeURIComponent(
        pub
          ? `Ya está ${cur.title} en civictech.ar`
          : `Sobre ${cur.title} en civictech.ar`,
      );
      const body = encodeURIComponent(
        pub
          ? `¡Hola${cur.submitter_name ? " " + cur.submitter_name : ""}! Ya publicamos ${cur.title} en el mapa de ${provName(cur.province_id)}. Gracias por sumarlo.\n\nhttps://civictech.ar`
          : `¡Hola${cur.submitter_name ? " " + cur.submitter_name : ""}! Gracias por sumar ${cur.title}. Por ahora no lo publicamos: ${note}.\n\nSi querés, respondé este mail y lo vemos.`,
      );
      const notified = r.ok && r.notified;
      setToast({
        ok: pub,
        text:
          `${pub ? "Publicado" : "Rechazado"}: «${cur.title}».${pub && isProject ? ` Ya aparece en ${provName(cur.province_id)}.` : ""}` +
          (notified ? ` Le avisamos por mail a ${cur.email}.` : "") +
          (r.ok && r.translated
            ? " La descripción en inglés la tradujo la IA."
            : ""),
        mail:
          cur.email && !notified
            ? `mailto:${cur.email}?subject=${subject}&body=${body}`
            : undefined,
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
  const t = cur?.tipo ? TIPOS[cur.tipo] : { ink: "#374151", tint: "#f3f4f6" };
  const inputCls = "field min-h-12! rounded-xl! py-2.75!";

  return (
    <div className="min-h-screen bg-soft text-ink">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-340 flex-wrap items-center gap-6 px-8 py-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-display text-[19px] font-bold tracking-[-0.03em] text-white no-underline hover:text-white"
          >
            <LogoMark size={28} inverted />
            <Wordmark />
          </Link>
          <span className="rounded-full bg-white/12 px-3 py-1.25 text-sm font-semibold">
            Moderación
          </span>
          <Link
            href="/admin/reportes"
            className="btn btn-on-ink btn-sm ml-auto"
          >
            Avisos de fichas
            {reports > 0 && (
              <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs text-white">
                {reports}
              </span>
            )}
          </Link>
          <Link href="/admin/proyectos" className="btn btn-on-ink btn-sm">
            Proyectos publicados
          </Link>
          <Link href="/admin/posts" className="btn btn-on-ink btn-sm">
            Posts de la home
          </Link>
          <span className="text-sm text-on-ink-muted">{admin}</span>
          {!demo && (
            <form action={signOut}>
              <button className="btn btn-on-ink btn-sm">Salir</button>
            </form>
          )}
        </div>
      </header>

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
              Nada se publica hasta que lo aprobás.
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
                <span className="flex-[1_1_200px] text-sm text-muted">
                  {l.note}
                </span>
                <span className="text-sm text-muted">{ago(l.at)}</span>
              </div>
            ))}
            {log.length === 0 && (
              <p className="py-8 text-muted">Todavía no moderaste nada.</p>
            )}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-start gap-8 min-[1000px]:flex-row">
            <div className="flex w-full flex-none flex-col gap-2.5 min-[1000px]:sticky min-[1000px]:top-6 min-[1000px]:w-95">
              {list.map((x) => {
                const on = cur?.id === x.id;
                return (
                  <button
                    key={x.id}
                    type="button"
                    aria-current={on}
                    onClick={() => {
                      setSelId(x.id);
                      setRejecting(false);
                      setError("");
                    }}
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
                  <p className="m-0 font-display text-[22px] font-bold">
                    Todo al día
                  </p>
                  <p className="mt-2 text-[15px] text-muted">
                    No queda nada por revisar acá.
                  </p>
                </div>
              )}
            </div>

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
                    ai={curAi}
                    onAnalyze={analyze}
                    onApply={applySuggestion}
                    provName={provName}
                  />
                )}

                <div className="rounded-3xl bg-white p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                      {isProject ? "Proyecto nuevo" : "Problema nuevo"}
                    </h2>
                    <span className="text-sm text-muted">
                      Llegó {ago(cur.created_at)}
                    </span>
                  </div>

                  {isProject && cur.email && (
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[14px] bg-soft px-4 py-3.5 text-[15px]">
                      <span>
                        Lo mandó{" "}
                        <b className="font-semibold">
                          {cur.submitter_name
                            ? `${cur.submitter_name} (${cur.email})`
                            : cur.email}
                        </b>{" "}
                        ·{" "}
                        {cur.role === "autor"
                          ? "dice que lo hizo"
                          : "lo conoce, no es el autor"}
                      </span>
                      <a
                        href={`mailto:${cur.email}?subject=${encodeURIComponent("Tu proyecto en civictech.ar")}`}
                        className="ml-auto text-sm font-semibold"
                      >
                        Escribirle
                      </a>
                    </div>
                  )}

                  <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-x-5 gap-y-4.5">
                    <label className="label">
                      {isProject ? "Nombre" : "Título"}
                      <input
                        value={cur.title}
                        onChange={(e) => upd("title", e.target.value)}
                        className={inputCls}
                      />
                    </label>
                    {isProject && (
                      <label className="label">
                        Link
                        <input
                          value={cur.url}
                          onChange={(e) => upd("url", e.target.value)}
                          className={inputCls}
                        />
                      </label>
                    )}
                    <label className="label col-span-full">
                      <span>
                        Descripción{" "}
                        <span
                          className={`font-normal ${cur.description.length > max ? "text-danger" : "text-faint"}`}
                        >
                          {cur.description.length} / {max}
                        </span>
                      </span>
                      <textarea
                        value={cur.description}
                        onChange={(e) => upd("description", e.target.value)}
                        rows={3}
                        className="field rounded-xl!"
                      />
                    </label>
                    {isProject && (
                      <label className="label col-span-full">
                        <span>
                          Descripción en inglés{" "}
                          <span className="font-normal text-faint">
                            {aiEnabled
                              ? "(para /en; si queda vacía, la traduce la IA al publicar)"
                              : "(para /en; si queda vacía, se ve la de castellano con “(ES)”)"}
                          </span>
                        </span>
                        <textarea
                          value={cur.description_en}
                          onChange={(e) =>
                            upd("description_en", e.target.value)
                          }
                          rows={3}
                          lang="en"
                          className="field rounded-xl!"
                        />
                      </label>
                    )}
                    <label className="label">
                      Provincia
                      <select
                        value={cur.province_id ?? NATIONAL}
                        onChange={(e) =>
                          upd(
                            "province_id",
                            e.target.value === NATIONAL ? null : e.target.value,
                          )
                        }
                        className={inputCls}
                      >
                        {isProject && (
                          <option value={NATIONAL}>Todo el país</option>
                        )}
                        {provinces.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="label">
                      Ciudad
                      <input
                        value={cur.city}
                        onChange={(e) => upd("city", e.target.value)}
                        className={inputCls}
                      />
                    </label>
                    <label className="label">
                      Tema
                      <input
                        value={cur.tema}
                        onChange={(e) => upd("tema", e.target.value)}
                        className={inputCls}
                      />
                    </label>
                    {isProject && (
                      <>
                        <label className="label">
                          Quién lo hace
                          <select
                            value={cur.tipo ?? "Vecinos"}
                            onChange={(e) =>
                              upd("tipo", e.target.value as Tipo)
                            }
                            className={inputCls}
                          >
                            {Object.keys(TIPOS).map((o) => (
                              <option key={o}>{o}</option>
                            ))}
                          </select>
                        </label>
                        <label className="label">
                          Estado
                          <select
                            value={cur.status}
                            onChange={(e) =>
                              upd("status", e.target.value as Estado)
                            }
                            className={inputCls}
                          >
                            {Object.keys(ESTADOS).map((o) => (
                              <option key={o}>{o}</option>
                            ))}
                          </select>
                        </label>
                        <label className="label">
                          Repositorio
                          <input
                            value={cur.repo_url}
                            onChange={(e) => upd("repo_url", e.target.value)}
                            placeholder="github.com/…"
                            className={inputCls}
                          />
                        </label>
                      </>
                    )}
                  </div>

                  {isProject && (
                    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 text-[15px]">
                      <label className="inline-flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={cur.open_data}
                          onChange={(e) => upd("open_data", e.target.checked)}
                          className="size-5 accent-accent"
                        />
                        Usa o publica datos abiertos
                      </label>
                      <label className="inline-flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={cur.checked}
                          onChange={(e) => upd("checked", e.target.checked)}
                          className="size-5 accent-accent"
                        />
                        Lo chequeé (marca «revisado» con la fecha de hoy)
                      </label>
                    </div>
                  )}
                </div>

                {isProject && (
                  <div>
                    <p className="mb-3 text-sm font-semibold text-muted">
                      Así se va a ver
                    </p>
                    <article className="flex max-w-105 flex-col gap-2.5 rounded-[20px] border border-line bg-white p-5.5">
                      <span className="flex flex-wrap gap-2 text-xs font-semibold">
                        <span
                          className="rounded-full px-2.5 py-1"
                          style={{ background: t.tint, color: t.ink }}
                        >
                          {cur.tipo ?? "Sin clasificar"}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1 text-body">
                          <span
                            className="size-1.75 rounded-full"
                            style={{
                              background:
                                ESTADOS[
                                  cur.checked ? cur.status : "Sin revisar"
                                ],
                            }}
                          />
                          {cur.checked
                            ? `${cur.status} · revisado ${shortMonth(new Date().toISOString().slice(0, 10))}`
                            : "Sin revisar"}
                        </span>
                      </span>
                      <h3 className="m-0 font-display text-[21px] font-bold tracking-[-0.02em]">
                        {cur.title}
                      </h3>
                      <p className="m-0 text-sm text-muted">
                        {(cur.city ? cur.city + ", " : "") +
                          provName(cur.province_id)}
                      </p>
                      <p className="m-0 text-[15px] leading-[1.55] text-body">
                        {cur.description}
                      </p>
                      <p className="mt-1 text-[13px] text-muted">{cur.tema}</p>
                    </article>
                  </div>
                )}

                <div className="flex flex-col gap-4 rounded-3xl bg-white px-8 py-6">
                  {rejecting && (
                    <div className="flex flex-col gap-3">
                      <p className="m-0 font-semibold">
                        ¿Por qué no entra?{" "}
                        {emailEnabled
                          ? "Se lo mandamos por mail a quien lo sumó."
                          : "Después le podés avisar por mail."}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {REASONS[cur.entity].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setReason(r)}
                            aria-pressed={reason === r}
                            className="btn btn-toggle btn-sm"
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                      <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        rows={2}
                        placeholder="O escribí el motivo"
                        className="field rounded-xl!"
                      />
                    </div>
                  )}
                  {error && (
                    <p role="alert" className="field-error">
                      {error}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    {!rejecting ? (
                      <>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => finish("publicado")}
                          className="btn btn-success"
                        >
                          Publicar
                        </button>
                        <button
                          type="button"
                          onClick={() => (
                            setRejecting(true),
                            setReason(""),
                            setToast(null),
                            setError("")
                          )}
                          className="btn btn-danger-outline"
                        >
                          Rechazar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const i = list.indexOf(cur);
                            setSelId(list[(i + 1) % list.length].id);
                            setToast(null);
                          }}
                          className="btn btn-ghost ml-auto"
                        >
                          Dejar para después →
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() =>
                            reason.trim()
                              ? finish("rechazado", reason.trim())
                              : setError("Elegí o escribí un motivo.")
                          }
                          className="btn btn-danger"
                        >
                          Rechazar
                        </button>
                        <button
                          type="button"
                          onClick={() => (setRejecting(false), setError(""))}
                          className="btn btn-ghost"
                        >
                          Cancelar
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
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
