"use client";

import { useEffect, useState, useTransition } from "react";
import { submitProblem } from "@/app/actions/problemas";
import { toggleProblem } from "@/app/actions/votos";
import type { Problem, Province } from "@/lib/types";
import {
  type SavedCounts,
  loadVoter,
  markVoter,
  rememberCount,
  shownCount,
} from "@/lib/voter";
import { temaLabel } from "@/lib/i18n";
import { useI18n } from "./i18n-provider";
import { Turnstile, turnstileToken } from "./turnstile";

type Marks = { votes: Record<string, true>; takes: Record<string, true> };

export function Problemas({
  problems,
  provinces,
}: {
  problems: Problem[];
  provinces: Province[];
}) {
  const { lang, t, href } = useI18n();
  const [origin, setOrigin] = useState("https://civictech.ar");
  const pr = t.problemas;
  const [fProv, setFProv] = useState("todas");
  const [order, setOrder] = useState<"votos" | "nuevos">("votos");
  const [mine, setMine] = useState<Marks>({ votes: {}, takes: {} });
  const [counts, setCounts] = useState<SavedCounts>({});
  const [f, setF] = useState({
    title: "",
    description: "",
    province_id: "santa-fe",
    city: "",
  });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();
  // Problema recién votado: muestra el aviso para compartir. `copied`: link copiado.
  const [just, setJust] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const v = loadVoter();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMine({ votes: v.votes, takes: v.takes });
    setCounts(v.counts);
    setOrigin(location.origin);
  }, []);

  // Como en "Me sirvió": el número guardado tapa al de la caché hasta que se refresque.
  const countOf = (kind: "votes" | "takes", id: string, server: number) =>
    shownCount(server, !!mine[kind][id], counts[`${kind}:${id}`]);
  const toggle = (kind: "votes" | "takes", id: string) => {
    const on = !mine[kind][id];
    const x = problems.find((p) => p.id === id);
    const now = x
      ? countOf(kind, id, kind === "votes" ? x.votes : x.takers)
      : 0;
    const next = { ...mine[kind] };
    if (on) next[id] = true;
    else delete next[id];
    setMine({ ...mine, [kind]: next });
    if (kind === "votes") setJust(on ? id : null);
    const v = markVoter(kind, id, on);
    setCounts(rememberCount(kind, id, Math.max(0, now + (on ? 1 : -1))));
    start(async () => {
      const r = await toggleProblem(
        kind === "votes" ? "vote" : "take",
        id,
        v.id,
      );
      if (r.ok && r.count !== undefined)
        setCounts(rememberCount(kind, id, r.count));
    });
  };

  const fProvName = provinces.find((p) => p.id === fProv)?.name;
  const rows = problems
    .filter((x) => fProv === "todas" || x.province_id === fProv)
    .map((x) => ({
      ...x,
      votes: countOf("votes", x.id, x.votes),
      takers: countOf("takes", x.id, x.takers),
    }))
    .sort((a, b) =>
      order === "votos"
        ? b.votes - a.votes
        : (b.published_at || "").localeCompare(a.published_at || ""),
    );

  const selCls = "field min-h-11.5! rounded-xl! py-2.5!";

  return (
    <div className="mt-18 flex flex-col items-start gap-18 min-[900px]:flex-row">
      <div className="min-w-0 flex-[1_1_600px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <p className="m-0 text-[15px] text-muted">
            {pr.count(rows.length)}
            {fProv === "todas" ? pr.inCountry : pr.inPlace(fProvName ?? "")}
          </p>
          <div className="flex flex-wrap gap-3">
            <label className="flex flex-col gap-1.5 text-[13px] font-medium text-muted">
              {pr.province}
              <select
                value={fProv}
                onChange={(e) => setFProv(e.target.value)}
                className={`${selCls} min-w-55`}
              >
                <option value="todas">{pr.all}</option>
                {provinces.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[13px] font-medium text-muted">
              {pr.order}
              <select
                value={order}
                onChange={(e) => setOrder(e.target.value as "votos" | "nuevos")}
                className={selCls}
              >
                <option value="votos">{pr.mostVoted}</option>
                <option value="nuevos">{pr.newest}</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-5">
          {rows.map((x) => {
            const voted = !!mine.votes[x.id];
            const took = !!mine.takes[x.id];
            return (
              <article
                key={x.id}
                id={`p${x.id}`}
                className="card-hover flex scroll-mt-6 items-start gap-6 rounded-3xl border border-line bg-surface p-7"
              >
                <button
                  type="button"
                  onClick={() => toggle("votes", x.id)}
                  aria-pressed={voted}
                  aria-label={pr.meTooLabel}
                  className={`pop flex min-h-23 w-19 flex-none cursor-pointer flex-col items-center justify-center gap-1 rounded-[18px] border-[1.5px] ${
                    voted
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-field bg-surface text-ink"
                  }`}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 15l6-6 6 6" />
                  </svg>
                  <span className="pop-num font-display text-xl leading-none font-bold">
                    {x.votes}
                  </span>
                  <span className="text-[11px] font-medium">{pr.meToo}</span>
                </button>
                <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {x.tema && (
                      <span className="rounded-full bg-soft px-2.5 py-1.25 text-xs font-semibold text-body">
                        {temaLabel(lang, x.tema)}
                      </span>
                    )}
                    <span className="text-[13px] text-muted">
                      {x.city ? `${x.city}, ` : ""}
                      {x.province_name}
                    </span>
                  </div>
                  <h2 className="m-0 font-display text-[22px] leading-[1.2] font-bold tracking-[-0.02em]">
                    {x.title}
                  </h2>
                  <p className="m-0 text-[15px] leading-[1.65] text-muted">
                    {x.description}
                  </p>
                  <Goal
                    votes={x.votes}
                    showThanks={just === x.id && voted}
                    link={`${origin}${href("/problemas")}#p${x.id}`}
                    text={pr.shareText(
                      x.votes,
                      x.city || x.province_name,
                      x.title,
                    )}
                    copied={copied === x.id}
                    onCopied={() => setCopied(x.id)}
                  />
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-3.5">
                    <span className="text-[13px] text-muted">
                      {pr.takers(x.takers)}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggle("takes", x.id)}
                      aria-pressed={took}
                      className="btn btn-toggle btn-sm font-semibold"
                    >
                      {took ? pr.taking : pr.take}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {rows.length === 0 && (
          <div className="mt-8 rounded-[20px] border-[1.5px] border-dashed border-field px-7 py-10 text-center">
            <p className="m-0 font-display text-[22px] font-bold">
              {pr.emptyTitle(fProvName ?? "")}
            </p>
            <p className="mx-auto mt-2 max-w-[40ch] text-[15px] text-muted">
              {pr.emptyText}
            </p>
          </div>
        )}
      </div>

      <aside className="box-border w-full flex-none rounded-[28px] bg-soft p-8 min-[900px]:sticky min-[900px]:top-6 min-[900px]:w-100">
        {sent ? (
          <div className="flex flex-col gap-3.5">
            <h2 className="m-0 font-display text-[26px] font-bold">
              {pr.thanks}
            </h2>
            <p className="m-0 text-[15px] leading-[1.6] text-muted">
              {pr.thanksText}
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="btn btn-outline"
            >
              {pr.another}
            </button>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              start(async () => {
                const token = await turnstileToken(form);
                const r = await submitProblem(f, token, lang);
                if (r.ok) {
                  setSent(true);
                  setF({
                    title: "",
                    description: "",
                    province_id: f.province_id,
                    city: "",
                  });
                } else setError(r.error);
              });
            }}
            className="flex flex-col gap-4.5"
          >
            <h2 className="m-0 font-display text-[26px] font-bold tracking-[-0.02em]">
              {pr.formTitle}
            </h2>
            <label className="label">
              {pr.what}
              <input
                value={f.title}
                onChange={(e) => (
                  setF({ ...f, title: e.target.value }),
                  setError("")
                )}
                maxLength={80}
                placeholder={pr.whatPh}
                className="field"
              />
            </label>
            <label className="label">
              {pr.tell}
              <textarea
                value={f.description}
                onChange={(e) => (
                  setF({ ...f, description: e.target.value }),
                  setError("")
                )}
                maxLength={200}
                rows={3}
                placeholder={pr.tellPh}
                className="field"
              />
            </label>
            <label className="label">
              {pr.province}
              <select
                value={f.province_id}
                onChange={(e) => setF({ ...f, province_id: e.target.value })}
                className="field"
              >
                {provinces.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="label">
              {pr.city}
              <input
                value={f.city}
                onChange={(e) => setF({ ...f, city: e.target.value })}
                placeholder={pr.cityPh}
                className="field"
              />
            </label>
            <Turnstile />
            {error && (
              <p
                role="alert"
                className="m-0 rounded-xl bg-danger-soft px-3.5 py-3 text-sm font-medium text-danger"
              >
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={pending}
              className="btn btn-accent text-base"
            >
              {pending ? pr.sending : pr.submit}
            </button>
            <p className="m-0 text-[13px] text-muted">{pr.note}</p>
          </form>
        )}
      </aside>
    </div>
  );
}

/** Barra hacia la meta de votos y, después de votar, el aviso para compartir. */
function Goal({
  votes,
  showThanks,
  link,
  text,
  copied,
  onCopied,
}: {
  votes: number;
  showThanks: boolean;
  link: string;
  text: string;
  copied: boolean;
  onCopied: () => void;
}) {
  const { t } = useI18n();
  const pr = t.problemas;
  const left = Math.max(0, pr.goal - votes);
  const open = left === 0;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      onCopied();
    } catch {}
  };
  return (
    <>
      <div className="mt-0.5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 text-[13px]">
          <span
            className={`inline-flex items-center gap-2 font-semibold ${open ? "text-accent" : "text-body"}`}
          >
            {open && (
              <span className="goal-live size-2 rounded-full bg-current" />
            )}
            {open ? pr.goalOpen : pr.goalLeft(left)}
          </span>
          <span className="text-muted tabular-nums">
            {votes} / {pr.goal}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-line-soft">
          <span
            className={`goal-bar block h-full rounded-full ${open ? "bg-accent" : "rk-r2"}`}
            style={{ width: `${Math.min(100, (votes / pr.goal) * 100)}%` }}
          />
        </div>
      </div>
      {showThanks && (
        <div
          role="status"
          className="vote-thanks flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 rounded-2xl bg-accent-soft px-4 py-3.5"
        >
          <span className="text-sm font-semibold text-accent">
            {pr.voted(left)}
          </span>
          <span className="flex gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm min-h-8.5 px-3.5 text-[13px]"
            >
              WhatsApp
            </a>
            <a
              href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm min-h-8.5 px-3.5 text-[13px]"
            >
              X
            </a>
            <button
              type="button"
              onClick={copy}
              className="btn btn-quiet btn-sm min-h-8.5 bg-transparent px-3.5 text-[13px]"
            >
              {copied ? pr.copied : pr.copyLink}
            </button>
          </span>
        </div>
      )}
    </>
  );
}
