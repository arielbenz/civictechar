"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import type { Suggestion } from "@/lib/ai-suggest";
import {
  ESTADOS,
  type Estado,
  HELP_OPTIONS,
  type Province,
  TIPOS,
  type Tipo,
  normalize,
  shortMonth,
} from "@/lib/types";
import {
  hasLinkProblem,
  missingEnglish,
  needsReview,
} from "@/lib/admin-checks";
import { ACTIVIDAD } from "@/lib/ai-suggest";
import { withSuggestion } from "@/lib/moderation";
import { type Ai, AiBox, useAi } from "../ai-box";
import { type OrgOption, OrgPicker } from "../org-picker";
import { type PublishedEdit, unpublish, updatePublished } from "./actions";

export type PublishedItem = {
  id: string;
  slug: string;
  name: string;
  url: string;
  description: string;
  description_en: string;
  province_id: string | null;
  place: string;
  tema: string;
  tipo: Tipo;
  status: Estado;
  maker: string;
  /** Link de quien lo hace, si es una persona o un grupo sin organización. */
  maker_url: string;
  repo_url: string;
  open_data: boolean;
  help_wanted: string[];
  /** Slugs de sus organizaciones. */
  organizations: string[];
  reviewed_on: string | null;
  /** Adónde redirige el link, según el robot semanal. */
  link_moved_to: string | null;
  /** Fallas seguidas del link según el robot. */
  link_failures: number;
};

type Draft = PublishedItem & { verified: boolean };
export type Filter = "todas" | "revisar" | "links" | "sin-ingles";

const NATIONAL = "__pais";
const ALL = "__todas";

/** Los campos que se comparan para saber si hay cambios sin guardar. */
const fields: (keyof PublishedEdit & keyof PublishedItem)[] = [
  "name",
  "url",
  "description",
  "description_en",
  "province_id",
  "place",
  "tema",
  "tipo",
  "status",
  "maker",
  "maker_url",
  "repo_url",
  "open_data",
  "help_wanted",
  "organizations",
];

const toDraft = (p: PublishedItem): Draft => ({ ...p, verified: false });

export function PublishedEditor({
  items: initial,
  provinces,
  demo,
  aiEnabled,
  today,
  initialFilter = "todas",
  orgOptions,
}: {
  items: PublishedItem[];
  /** Todas las organizaciones, para elegir las de cada ficha. */
  orgOptions: OrgOption[];
  provinces: Province[];
  demo: boolean;
  aiEnabled: boolean;
  /** Fecha de hoy (YYYY-MM-DD), del servidor: no se calcula en el render del cliente. */
  today: string;
  /** Filtro con el que abre (desde los links del inicio). */
  initialFilter?: Filter;
}) {
  const [items, setItems] = useState(initial);
  const [selId, setSelId] = useState<string | null>(initial[0]?.id ?? null);
  const [draft, setDraft] = useState<Draft | null>(
    initial[0] ? toDraft(initial[0]) : null,
  );
  const [q, setQ] = useState("");
  const [prov, setProv] = useState(ALL);
  const [estado, setEstado] = useState(ALL);
  const [filter, setFilter] = useState<Filter>(initialFilter);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [removing, setRemoving] = useState(false);
  const [reason, setReason] = useState("");
  const { ai, analyze: analyzeWith, applied } = useAi();
  const [pending, start] = useTransition();

  const provName = (id: string | null) =>
    id ? (provinces.find((p) => p.id === id)?.name ?? id) : "Todo el país";

  const stale = (p: PublishedItem) => needsReview(p, today);

  const list = useMemo(() => {
    const nq = normalize(q.trim());
    return items.filter(
      (p) =>
        (!nq ||
          normalize(`${p.name} ${p.place} ${p.maker} ${p.slug}`).includes(
            nq,
          )) &&
        (prov === ALL ||
          (prov === NATIONAL
            ? p.province_id === null
            : p.province_id === prov)) &&
        (estado === ALL || p.status === estado) &&
        (filter === "todas" ||
          (filter === "revisar"
            ? stale(p)
            : filter === "links"
              ? hasLinkProblem(p)
              : missingEnglish(p))),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, q, prov, estado, filter, today]);
  const staleCount = items.filter(stale).length;
  const noEnCount = items.filter(missingEnglish).length;
  const linksCount = items.filter(hasLinkProblem).length;

  const original = items.find((p) => p.id === selId) ?? null;
  const dirty =
    !!draft &&
    !!original &&
    (draft.verified ||
      fields.some(
        (k) => JSON.stringify(draft[k]) !== JSON.stringify(original[k]),
      ));

  const select = (p: PublishedItem) => {
    if (
      dirty &&
      !window.confirm("Tenés cambios sin guardar en esta ficha. ¿Descartarlos?")
    )
      return;
    setSelId(p.id);
    setDraft(toDraft(p));
    setRemoving(false);
    setReason("");
    setMsg(null);
  };

  const upd = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    setDraft((d) => (d ? { ...d, [k]: v } : d));

  const save = () => {
    if (!draft) return;
    setMsg(null);
    const edit: PublishedEdit = {
      name: draft.name,
      url: draft.url,
      description: draft.description,
      description_en: draft.description_en,
      province_id: draft.province_id,
      place: draft.place,
      tema: draft.tema,
      tipo: draft.tipo,
      status: draft.status,
      maker: draft.maker,
      maker_url: draft.maker_url,
      repo_url: draft.repo_url,
      open_data: draft.open_data,
      help_wanted: draft.help_wanted,
      organizations: draft.organizations,
      verified: draft.verified,
    };
    start(async () => {
      const r = await updatePublished(draft.id, edit);
      if (!r.ok) {
        setMsg({ ok: false, text: r.error });
        return;
      }
      const saved: PublishedItem = {
        ...draft,
        place: draft.province_id === null ? "Alcance nacional" : draft.place,
        reviewed_on: draft.verified ? today : draft.reviewed_on,
        link_failures: draft.verified ? 0 : draft.link_failures,
      };
      setItems((all) => all.map((p) => (p.id === saved.id ? saved : p)));
      setDraft(toDraft(saved));
      setMsg({
        ok: true,
        text: `Guardado: «${saved.name}». La ficha pública se actualiza en unos segundos.`,
      });
    });
  };

  const remove = () => {
    if (!draft) return;
    if (!reason.trim()) {
      setMsg({ ok: false, text: "Contá por qué la sacás." });
      return;
    }
    start(async () => {
      const r = await unpublish(draft.id, reason);
      if (!r.ok) {
        setMsg({ ok: false, text: r.error });
        return;
      }
      const rest = items.filter((p) => p.id !== draft.id);
      setItems(rest);
      setSelId(rest[0]?.id ?? null);
      setDraft(rest[0] ? toDraft(rest[0]) : null);
      setRemoving(false);
      setReason("");
      setMsg({
        ok: true,
        text: `«${draft.name}» ya no está en el mapa. Queda en el historial de moderación.`,
      });
    });
  };

  const analyzeOne = (p: PublishedItem) =>
    analyzeWith(p.id, {
      name: p.name,
      url: p.url,
      description: p.description,
      province_id: p.province_id,
      place: p.place,
      tipo: p.tipo,
      tema: p.tema,
      repo_url: p.repo_url,
    });
  const analyze = () => draft && analyzeOne(draft);

  // Revisión en lote: analiza de a una las fichas de la lista. Se puede frenar.
  const [batch, setBatch] = useState<{ done: number; total: number } | null>(
    null,
  );
  const stopRef = useRef(false);
  const runBatch = async () => {
    const todo = list.filter((p) => ai[p.id]?.state !== "done");
    if (todo.length === 0) return;
    if (
      !window.confirm(
        `Se van a analizar ${todo.length} fichas con IA, de a una. Cuesta alrededor de US$ ${(todo.length * 0.2).toFixed(2)} y puede tardar ${Math.ceil(todo.length / 2)} minutos. No se guarda nada: después revisás cada una. ¿Seguimos?`,
      )
    )
      return;
    stopRef.current = false;
    setBatch({ done: 0, total: todo.length });
    for (let i = 0; i < todo.length; i++) {
      if (stopRef.current) break;
      await analyzeOne(todo[i]);
      setBatch({ done: i + 1, total: todo.length });
    }
    setBatch(null);
  };

  const applySuggestion = (s: Suggestion) => {
    if (!draft) return;
    setDraft(withSuggestion(draft, s));
    applied(draft.id, s);
  };

  const inputCls = "field min-h-12! rounded-xl! py-2.75!";

  return (
    <main className="mx-auto max-w-340 px-8 pt-12 pb-24">
      <h1 className="font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">
        {items.length} proyectos publicados
      </h1>
      <p className="mt-2.5 text-base text-muted">
        Buscá una ficha, corregí lo que haga falta y guardá: el cambio queda en
        el historial de moderación.
        {demo && " Modo demo: son los datos de ejemplo y no se guarda nada."}
      </p>

      {msg && (
        <p
          role={msg.ok ? "status" : "alert"}
          className={`mt-6 rounded-xl px-4 py-3 text-sm font-semibold ${
            msg.ok ? "bg-accent-soft text-accent" : "bg-soft text-danger"
          }`}
        >
          {msg.text}
        </p>
      )}

      <div className="mt-8 flex flex-col items-start gap-8 min-[1000px]:flex-row">
        {/* Lista con búsqueda y filtros */}
        <div className="flex w-full flex-none flex-col gap-3 min-[1000px]:sticky min-[1000px]:top-6 min-[1000px]:w-95">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre, lugar o autor"
            aria-label="Buscar proyectos"
            className={inputCls}
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={prov}
              onChange={(e) => setProv(e.target.value)}
              aria-label="Provincia"
              className={inputCls}
            >
              <option value={ALL}>Todas las provincias</option>
              <option value={NATIONAL}>Todo el país</option>
              {provinces.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              aria-label="Estado"
              className={inputCls}
            >
              <option value={ALL}>Todos los estados</option>
              {Object.keys(ESTADOS).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["todas", "Todas"],
                ["revisar", `Para revisar (${staleCount})`],
                ["links", `Links con problemas (${linksCount})`],
                ["sin-ingles", `Sin inglés (${noEnCount})`],
              ] as [Filter, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={filter === k}
                onClick={() => setFilter(k)}
                className="btn btn-toggle btn-sm"
              >
                {label}
              </button>
            ))}
          </div>
          {aiEnabled && filter !== "todas" && list.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {batch ? (
                <>
                  <span className="text-sm font-semibold text-accent">
                    Analizando {batch.done} de {batch.total}…
                  </span>
                  <button
                    type="button"
                    onClick={() => (stopRef.current = true)}
                    className="btn btn-ghost btn-sm"
                  >
                    Frenar
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={runBatch}
                  className="btn btn-outline btn-sm"
                >
                  Analizar estas {list.length} con IA
                </button>
              )}
            </div>
          )}
          <p className="m-0 text-sm text-muted">
            {list.length === items.length
              ? `${list.length} fichas`
              : `${list.length} de ${items.length} fichas`}
          </p>
          <div className="flex max-h-[70vh] flex-col gap-2 overflow-y-auto pr-1">
            {list.map((p) => {
              const on = p.id === selId;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-current={on}
                  onClick={() => select(p)}
                  className={`flex w-full cursor-pointer flex-col gap-1 rounded-2xl border-[1.5px] bg-surface px-4 py-3 text-left text-ink ${
                    on ? "border-accent" : "border-line"
                  }`}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold">{p.name}</span>
                    <span className="flex flex-none items-center gap-1.5 text-xs text-muted">
                      <span
                        className="size-2 rounded-full"
                        style={{ background: ESTADOS[p.status] }}
                      />
                      {p.status}
                    </span>
                  </span>
                  <span className="text-sm text-muted">
                    {(p.province_id ? p.place + ", " : "") +
                      provName(p.province_id)}
                  </span>
                  <span className="text-xs text-muted">
                    {p.reviewed_on
                      ? `Verificado ${shortMonth(p.reviewed_on)}`
                      : "Nunca verificado"}
                    {(p.link_failures > 0 || p.link_moved_to) &&
                      " · problema con el link"}
                  </span>
                  {ai[p.id]?.state === "loading" && (
                    <span className="text-xs text-accent">Analizando…</span>
                  )}
                  {ai[p.id]?.state === "done" && (
                    <span className="text-xs font-semibold text-accent">
                      IA:{" "}
                      {
                        ACTIVIDAD[
                          (ai[p.id] as Extract<Ai, { state: "done" }>).s
                            .actividad
                        ]
                      }
                    </span>
                  )}
                </button>
              );
            })}
            {list.length === 0 && (
              <p className="py-6 text-center text-muted">
                Ninguna ficha coincide.
              </p>
            )}
          </div>
        </div>

        {/* Ficha seleccionada */}
        {draft && original && (
          <div className="flex min-w-0 flex-[1_1_640px] flex-col gap-6">
            {(draft.link_moved_to || draft.link_failures > 0) && (
              <div
                role="note"
                className="rounded-[18px] border-[1.5px] border-line bg-surface px-5 py-4 text-[15px] leading-[1.55]"
              >
                <b className="font-semibold">El robot de links avisó:</b>{" "}
                {draft.link_moved_to
                  ? `el link ahora redirige a ${draft.link_moved_to}. `
                  : ""}
                {draft.link_failures > 0
                  ? `falló ${draft.link_failures} ${draft.link_failures === 1 ? "vez" : "veces"} seguidas. `
                  : ""}
                Si lo corregís, marcá «Lo verifiqué hoy» para reiniciar el
                conteo.
              </div>
            )}

            {aiEnabled && (
              <AiBox
                ai={ai[draft.id]}
                onAnalyze={analyze}
                onApply={applySuggestion}
                provName={provName}
                intro="Lee el sitio y compara con la ficha: si sigue activo, qué cambió y una descripción nueva. Revisala antes de guardar."
              />
            )}

            <div className="rounded-3xl bg-surface p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                  {original.name}
                </h2>
                <a
                  href={`/proyecto/${draft.slug}`}
                  target="_blank"
                  className="text-sm font-semibold"
                >
                  Ver la ficha pública ↗
                </a>
              </div>
              <p className="mt-1 text-sm text-muted">
                /proyecto/{draft.slug} ·{" "}
                {original.reviewed_on
                  ? `verificada el ${original.reviewed_on.split("-").reverse().join("/")}`
                  : "nunca verificada"}
              </p>

              <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-x-5 gap-y-4.5">
                <label className="label">
                  Nombre
                  <input
                    value={draft.name}
                    onChange={(e) => upd("name", e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className="label">
                  Link
                  <input
                    value={draft.url}
                    onChange={(e) => upd("url", e.target.value)}
                    placeholder="https://…"
                    className={inputCls}
                  />
                </label>
                <label className="label col-span-full">
                  <span>
                    Descripción{" "}
                    <span
                      className={`font-normal ${draft.description.length > 280 ? "text-danger" : "text-faint"}`}
                    >
                      {draft.description.length} / 280
                    </span>
                  </span>
                  <textarea
                    value={draft.description}
                    onChange={(e) => upd("description", e.target.value)}
                    rows={3}
                    className="field rounded-xl!"
                  />
                </label>
                <label className="label col-span-full">
                  <span>
                    Descripción en inglés{" "}
                    <span className="font-normal text-faint">
                      (si queda vacía, /en muestra la de castellano con “(ES)”)
                    </span>
                  </span>
                  <textarea
                    value={draft.description_en}
                    onChange={(e) => upd("description_en", e.target.value)}
                    rows={3}
                    lang="en"
                    className="field rounded-xl!"
                  />
                </label>
                <label className="label">
                  Provincia
                  <select
                    value={draft.province_id ?? NATIONAL}
                    onChange={(e) =>
                      upd(
                        "province_id",
                        e.target.value === NATIONAL ? null : e.target.value,
                      )
                    }
                    className={inputCls}
                  >
                    <option value={NATIONAL}>Todo el país</option>
                    {provinces.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="label">
                  Ciudad o zona
                  <input
                    value={draft.province_id === null ? "" : draft.place}
                    disabled={draft.province_id === null}
                    placeholder={
                      draft.province_id === null ? "Alcance nacional" : ""
                    }
                    onChange={(e) => upd("place", e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className="label">
                  Tema
                  <input
                    value={draft.tema}
                    onChange={(e) => upd("tema", e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className="label">
                  Quién lo hace
                  <select
                    value={draft.tipo}
                    onChange={(e) => upd("tipo", e.target.value as Tipo)}
                    className={inputCls}
                  >
                    {Object.keys(TIPOS).map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </label>
                <label className="label">
                  Hecho por
                  <input
                    value={draft.maker}
                    onChange={(e) => upd("maker", e.target.value)}
                    placeholder="Organización o personas"
                    className={inputCls}
                  />
                </label>
                <label className="label">
                  Link de quien lo hace
                  <input
                    value={draft.maker_url}
                    onChange={(e) => upd("maker_url", e.target.value)}
                    placeholder="Solo personas: su sitio o LinkedIn"
                    className={inputCls}
                  />
                </label>
                <label className="label">
                  Estado
                  <select
                    value={draft.status}
                    onChange={(e) => upd("status", e.target.value as Estado)}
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
                    value={draft.repo_url}
                    onChange={(e) => upd("repo_url", e.target.value)}
                    placeholder="https://github.com/…"
                    className={inputCls}
                  />
                </label>
              </div>

              <div className="mt-5">
                <OrgPicker
                  all={orgOptions}
                  value={draft.organizations}
                  onChange={(v) => upd("organizations", v)}
                />
              </div>

              <fieldset className="mt-5 border-0 p-0">
                <legend className="mb-2 text-sm font-semibold">
                  Qué ayuda busca
                </legend>
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
                  {HELP_OPTIONS.map((h) => (
                    <label key={h} className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={draft.help_wanted.includes(h)}
                        onChange={(e) =>
                          upd(
                            "help_wanted",
                            e.target.checked
                              ? [...draft.help_wanted, h]
                              : draft.help_wanted.filter((x) => x !== h),
                          )
                        }
                        className="size-5 accent-accent"
                      />
                      {h}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 text-[15px]">
                <label className="inline-flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={draft.open_data}
                    onChange={(e) => upd("open_data", e.target.checked)}
                    className="size-5 accent-accent"
                  />
                  Usa o publica datos abiertos
                </label>
                <label className="inline-flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={draft.verified}
                    onChange={(e) => upd("verified", e.target.checked)}
                    className="size-5 accent-accent"
                  />
                  Lo verifiqué hoy (actualiza la fecha de revisión)
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-3xl bg-surface px-8 py-6">
              {removing && (
                <div className="flex flex-col gap-3">
                  <p className="m-0 font-semibold">
                    ¿Por qué la sacás del mapa? No se borra: queda en la base y
                    en el historial. A quien la sugirió no se le avisa.
                  </p>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={2}
                    placeholder="Por ejemplo: cerró, era un duplicado, no es tecnología cívica"
                    className="field rounded-xl!"
                  />
                </div>
              )}
              <div className="flex flex-wrap items-center gap-3">
                {!removing ? (
                  <>
                    <button
                      type="button"
                      disabled={pending || !dirty}
                      onClick={save}
                      className="btn btn-success"
                    >
                      {pending ? "Guardando…" : "Guardar cambios"}
                    </button>
                    <button
                      type="button"
                      disabled={pending || !dirty}
                      onClick={() => {
                        setDraft(toDraft(original));
                        setMsg(null);
                      }}
                      className="btn btn-ghost"
                    >
                      Descartar cambios
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRemoving(true);
                        setMsg(null);
                      }}
                      className="btn btn-danger-outline ml-auto"
                    >
                      Sacar del mapa
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={remove}
                      className="btn btn-danger"
                    >
                      Sacar del mapa
                    </button>
                    <button
                      type="button"
                      onClick={() => setRemoving(false)}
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
    </main>
  );
}
