"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { ProvincePin } from "./province-pin";
import { type Existing, findDuplicate } from "@/lib/duplicates";
import { type ProjectInput } from "@/lib/validate";
import { submitProject } from "@/app/actions/proyectos";
import { estadoLabel, helpLabel, temaLabel, tipoLabel } from "@/lib/i18n";
import { HELP_OPTIONS, TEMAS, TIPOS, type Tipo } from "@/lib/types";
import { Kicker } from "./brand";
import { useI18n } from "./i18n-provider";
import { Turnstile, turnstileToken } from "./turnstile";

type Province = { id: string; name: string };
const NATIONAL = "__pais";
const ESTADOS = ["Activo", "Prototipo", "Pausado", "Archivado"] as const;

const blank = () => ({
  name: "",
  url: "",
  description: "",
  province: "santa-fe",
  place: "",
  tema: "Reclamos",
  tipo: "Vecinos" as Tipo,
  status: "Activo" as (typeof ESTADOS)[number],
  help: [] as string[],
  open_data: false,
  oss: false,
  repo: "",
  maker: "",
  maker_url: "",
  role: "autor" as "autor" | "conocido",
  submitter: "",
  email: "",
});

function Pill({
  on,
  onClick,
  children,
  soft = false,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
  soft?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`btn btn-toggle btn-sm ${soft ? "btn-toggle-soft" : ""}`}
    >
      {children}
    </button>
  );
}

/** Borrador del formulario en el navegador: si se recarga o se cierra la pestaña, no se pierde. */
const DRAFT_KEY = "ct_sumar_borrador";
const DRAFT_DAYS = 7;

export function SumarForm({
  provinces,
  existing,
}: {
  provinces: Province[];
  /** Los proyectos publicados, para avisar si el que se está cargando ya está en el mapa. */
  existing: Existing[];
}) {
  const { lang, t: tr, href } = useI18n();
  const s = tr.sumar;
  const [f, setF] = useState(blank);
  const [error, setError] = useState("");
  // Campos con error (nombres del servidor: name, url, description, repo_url, maker_url, email).
  const [invalid, setInvalid] = useState<string[]>([]);
  /** Props de accesibilidad de un campo: nombre, si tiene error y a qué mensaje está asociado. */
  const fieldA11y = (key: string) => {
    const bad = invalid.includes(key);
    return {
      name: key,
      "aria-invalid": bad || undefined,
      "aria-describedby": bad ? "sumar-error" : undefined,
    };
  };
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState(false); // check verde antes de la pantalla de gracias
  const [pending, start] = useTransition();
  const [restored, setRestored] = useState(false);

  // Al entrar, recupera el borrador (si es de los últimos días).
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null") as {
        f: ReturnType<typeof blank>;
        at: number;
      } | null;
      if (
        d &&
        Date.now() - d.at < DRAFT_DAYS * 864e5 &&
        d.f.name + d.f.description + d.f.url
      ) {
        // Estado que solo existe en el navegador: se lee una vez al montar.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setF({ ...blank(), ...d.f });
        setRestored(true);
      }
    } catch {}
  }, []);
  // Guarda mientras se escribe (si hay algo escrito).
  useEffect(() => {
    if (sent || !(f.name + f.description + f.url + f.email)) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ f, at: Date.now() }));
    } catch {}
  }, [f, sent]);
  const clearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {}
  };
  const dup = findDuplicate(f.name, f.url, existing);
  const set = <K extends keyof ReturnType<typeof blank>>(
    k: K,
    v: ReturnType<typeof blank>[K],
  ) => {
    setF((prev) => ({ ...prev, [k]: v }));
    setError("");
    setInvalid([]);
  };
  const provName =
    f.province === NATIONAL
      ? s.wholeCountryLower
      : (provinces.find((p) => p.id === f.province)?.name ?? "");
  const t = TIPOS[f.tipo];

  if (sent)
    return (
      <main
        id="contenido"
        className="mx-auto flex max-w-180 flex-col items-center px-8 pt-27.5 pb-35 text-center"
      >
        <ProvincePin
          province={f.province === NATIONAL ? null : f.province}
          label={f.province === NATIONAL ? s.mapLabelAll : s.mapLabel(provName)}
          className="w-37.5"
          rings
        />
        <h1 className="mt-7 font-display text-5xl leading-[1.02] font-bold tracking-[-0.035em]">
          {s.thanksTitle(f.name)}
        </h1>
        <p className="mt-4 max-w-[44ch] text-lg leading-[1.55] text-muted">
          {s.thanksTextA} <b className="text-ink">{f.email}</b>{" "}
          {s.thanksTextB(provName)}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href={href("/")} className="btn btn-primary btn-lg">
            {tr.common.backToMap}
          </Link>
          <button
            type="button"
            onClick={() => {
              setF(blank());
              setSent(false);
            }}
            className="btn btn-outline btn-lg"
          >
            {s.another}
          </button>
        </div>
      </main>
    );

  const badges = [
    ...(f.open_data ? [s.badgeOpenData] : []),
    ...(f.oss ? [s.badgeOss] : []),
    ...(f.role === "autor" ? [s.badgeAuthor] : []),
  ];

  return (
    <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
      <Kicker>{s.kicker}</Kicker>
      <h1 className="max-w-[16ch] font-display text-[clamp(40px,6vw,56px)] leading-none font-bold tracking-[-0.04em]">
        {s.title}
      </h1>
      <p className="mt-4.5 max-w-[54ch] text-lg leading-[1.55] text-muted">
        {s.intro}
      </p>

      {restored && (
        <p
          role="status"
          className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-soft px-4 py-3 text-[15px]"
        >
          {s.draftRestored}
          <button
            type="button"
            onClick={() => {
              clearDraft();
              setF(blank());
              setRestored(false);
            }}
            className="link-quiet min-h-11 cursor-pointer border-0 bg-transparent p-0 font-semibold"
          >
            {s.draftClear}
          </button>
        </p>
      )}
      <div className="mt-16 flex flex-col items-start gap-20 min-[1000px]:flex-row">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const input: ProjectInput = {
              name: f.name,
              url: f.url,
              description: f.description,
              province_id: f.province === NATIONAL ? null : f.province,
              place: f.place,
              tema: f.tema,
              tipo: f.tipo,
              status: f.status,
              help_wanted: f.help,
              open_data: f.open_data,
              repo_url: f.oss ? f.repo : "",
              maker: f.maker,
              maker_url: f.maker_url,
              role: f.role,
              submitter_name: f.submitter,
              email: f.email,
            };
            start(async () => {
              const token = await turnstileToken(form);
              const r = await submitProject(input, token, lang);
              if (r.ok) {
                clearDraft();
                setDone(true);
                const reduce = matchMedia(
                  "(prefers-reduced-motion: reduce)",
                ).matches;
                setTimeout(
                  () => {
                    setSent(true);
                    setDone(false);
                  },
                  reduce ? 0 : 900,
                );
              } else {
                setError(r.error);
                setInvalid(r.fields ?? []);
                // El foco va al primer campo con error (el mensaje se anuncia igual por role="alert").
                const first = r.fields?.[0];
                if (first)
                  requestAnimationFrame(() =>
                    form
                      .querySelector<HTMLElement>(`[name="${first}"]`)
                      ?.focus(),
                  );
              }
            });
          }}
          className="flex min-w-0 flex-[1_1_600px] flex-col gap-14"
        >
          <fieldset className="m-0 flex flex-col gap-6 border-0 p-0">
            <legend className="mb-4.5 p-0 font-display text-[22px] font-bold">
              {s.legendProject}
            </legend>
            <div className="grid grid-cols-1 gap-4.5 sm:grid-cols-2">
              <label className="label">
                {s.name}
                <input
                  value={f.name}
                  {...fieldA11y("name")}
                  aria-required="true"
                  autoComplete="off"
                  onChange={(e) => set("name", e.target.value)}
                  maxLength={50}
                  placeholder={s.namePh}
                  className="field"
                />
              </label>
              <label className="label">
                {s.link}
                <input
                  value={f.url}
                  {...fieldA11y("url")}
                  aria-required="true"
                  autoComplete="url"
                  onChange={(e) => set("url", e.target.value)}
                  inputMode="url"
                  placeholder={s.linkPh}
                  className="field"
                />
              </label>
            </div>
            {dup && (
              <p
                role="status"
                className="m-0 rounded-xl bg-accent-soft px-4 py-3 text-[15px] leading-normal text-ink"
              >
                {s.dupText(dup.name)}{" "}
                <Link
                  href={href(`/proyecto/${dup.slug}`)}
                  className="font-semibold text-accent"
                >
                  {s.dupLink}
                </Link>
                . {s.dupHint}
              </p>
            )}
            <label className="label">
              <span>
                {s.problem}{" "}
                <span className="font-normal text-muted">{s.problemHint}</span>
              </span>
              <textarea
                value={f.description}
                {...fieldA11y("description")}
                aria-required="true"
                onChange={(e) => set("description", e.target.value)}
                maxLength={160}
                rows={3}
                placeholder={s.problemPh}
                className="field"
              />
              <span className="self-end text-[13px] font-normal text-muted">
                {s.charsLeft(160 - f.description.length)}
              </span>
            </label>
            <div className="grid grid-cols-1 gap-4.5 sm:grid-cols-3">
              <label className="label">
                {s.province}
                <select
                  name="province"
                  value={f.province}
                  onChange={(e) => set("province", e.target.value)}
                  className="field"
                >
                  {provinces.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                  <option value={NATIONAL}>{s.wholeCountry}</option>
                </select>
              </label>
              <label className="label">
                <span>
                  {s.place}{" "}
                  <span className="font-normal text-muted">{s.optional}</span>
                </span>
                <input
                  name="place"
                  autoComplete="address-level2"
                  value={f.place}
                  onChange={(e) => set("place", e.target.value)}
                  placeholder={s.placePh}
                  className="field"
                />
              </label>
              <label className="label">
                {s.tema}
                <select
                  name="tema"
                  value={f.tema}
                  onChange={(e) => set("tema", e.target.value)}
                  className="field"
                >
                  {TEMAS.map((tm) => (
                    <option key={tm} value={tm}>
                      {temaLabel(lang, tm)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="text-sm font-medium text-body">{s.who}</span>
              <div
                role="group"
                aria-label={s.whoLabel}
                className="flex flex-wrap gap-2"
              >
                {(Object.keys(TIPOS) as Tipo[]).map((x) => (
                  <Pill
                    key={x}
                    on={f.tipo === x}
                    onClick={() => set("tipo", x)}
                  >
                    <span
                      className="size-2 rounded-full"
                      style={{ background: TIPOS[x].dot }}
                    />
                    {tipoLabel(lang, x)}
                  </Pill>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4.5 sm:grid-cols-2">
              <label className="label">
                <span>
                  {s.maker}{" "}
                  <span className="font-normal text-muted">{s.optional}</span>
                </span>
                <input
                  name="maker"
                  autoComplete="off"
                  value={f.maker}
                  onChange={(e) => set("maker", e.target.value)}
                  maxLength={120}
                  placeholder={s.makerPh}
                  className="field"
                />
              </label>
              <label className="label">
                <span>
                  {s.makerUrl}{" "}
                  <span className="font-normal text-muted">{s.optional}</span>
                </span>
                <input
                  value={f.maker_url}
                  {...fieldA11y("maker_url")}
                  autoComplete="url"
                  onChange={(e) => set("maker_url", e.target.value)}
                  inputMode="url"
                  placeholder={s.makerUrlPh}
                  className="field"
                />
              </label>
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="text-sm font-medium text-body">{s.status}</span>
              <div
                role="group"
                aria-label={s.status}
                className="flex flex-wrap gap-2"
              >
                {ESTADOS.map((x) => (
                  <Pill
                    key={x}
                    on={f.status === x}
                    onClick={() => set("status", x)}
                  >
                    {estadoLabel(lang, x)}
                  </Pill>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="text-sm font-medium text-body">
                {s.help}{" "}
                <span className="font-normal text-muted">{s.helpHint}</span>
              </span>
              <div
                role="group"
                aria-label={s.helpLabel}
                className="flex flex-wrap gap-2"
              >
                {HELP_OPTIONS.map((h) => {
                  const on = f.help.includes(h);
                  return (
                    <Pill
                      key={h}
                      soft
                      on={on}
                      onClick={() =>
                        set(
                          "help",
                          on ? f.help.filter((x) => x !== h) : [...f.help, h],
                        )
                      }
                    >
                      {helpLabel(lang, h)}
                    </Pill>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-wrap gap-x-7 gap-y-3">
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] text-body">
                <input
                  type="checkbox"
                  name="open_data"
                  checked={f.open_data}
                  onChange={(e) => set("open_data", e.target.checked)}
                  className="m-0 size-5 accent-ink"
                />
                {s.usesOpenData}
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] text-body">
                <input
                  type="checkbox"
                  name="oss"
                  checked={f.oss}
                  onChange={(e) => set("oss", e.target.checked)}
                  className="m-0 size-5 accent-ink"
                />
                {s.isOss}
              </label>
            </div>
            {f.oss && (
              <label className="label">
                <span>
                  {s.repo}{" "}
                  <span className="font-normal text-muted">{s.optional}</span>
                </span>
                <input
                  value={f.repo}
                  {...fieldA11y("repo_url")}
                  autoComplete="url"
                  onChange={(e) => set("repo", e.target.value)}
                  inputMode="url"
                  placeholder={s.repoPh}
                  className="field"
                />
              </label>
            )}
          </fieldset>

          <fieldset className="m-0 flex flex-col gap-6 border-0 p-0">
            <legend className="mb-4.5 p-0 font-display text-[22px] font-bold">
              {s.legendWho}
            </legend>
            <div
              role="group"
              aria-label={s.relationLabel}
              className="flex flex-wrap gap-2"
            >
              <Pill
                on={f.role === "autor"}
                onClick={() => set("role", "autor")}
              >
                {s.iMadeIt}
              </Pill>
              <Pill
                on={f.role === "conocido"}
                onClick={() => set("role", "conocido")}
              >
                {s.iKnowIt}
              </Pill>
            </div>
            <div className="grid grid-cols-1 gap-4.5 sm:grid-cols-2">
              <label className="label">
                <span>
                  {s.yourName}{" "}
                  <span className="font-normal text-muted">{s.optional}</span>
                </span>
                <input
                  name="submitter_name"
                  autoComplete="name"
                  value={f.submitter}
                  onChange={(e) => set("submitter", e.target.value)}
                  placeholder={s.yourNamePh}
                  className="field"
                />
              </label>
              <label className="label">
                {s.yourEmail}
                <input
                  type="email"
                  value={f.email}
                  {...fieldA11y("email")}
                  aria-required="true"
                  autoComplete="email"
                  onChange={(e) => set("email", e.target.value)}
                  placeholder={tr.newsletter.placeholder}
                  className="field"
                />
              </label>
            </div>
            <Turnstile />
          </fieldset>

          {error && (
            <p
              id="sumar-error"
              role="alert"
              className="m-0 rounded-[14px] bg-danger-soft px-4 py-3.5 text-[15px] font-medium text-danger"
            >
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            {done ? (
              <span
                role="status"
                aria-label={s.sent}
                className="submit-done grid size-13 place-items-center rounded-full bg-[#16a34a]"
              >
                <svg
                  className="draw-check"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
            ) : (
              <button
                type="submit"
                disabled={pending}
                className="btn btn-accent btn-lg"
              >
                {pending ? s.sending : s.submit}
              </button>
            )}
            <span className="text-sm text-muted">
              {s.legalA}{" "}
              <Link href={href("/legales#terminos")} className="text-muted">
                {s.legalTerms}
              </Link>{" "}
              {s.legalAnd}{" "}
              <Link href={href("/legales#privacidad")} className="text-muted">
                {s.legalPrivacy}
              </Link>
              .
            </span>
          </div>
        </form>

        <aside
          aria-label={s.previewLabel}
          className="box-border w-full flex-none rounded-[28px] bg-soft p-6.5 min-[1000px]:sticky min-[1000px]:top-6 min-[1000px]:w-105"
        >
          <h2 className="mb-4 text-sm font-semibold text-muted">
            {s.previewTitle}
          </h2>
          <article className="flex flex-col gap-2 rounded-[20px] border border-line bg-surface p-5">
            <div className="flex items-center justify-between gap-2.5">
              <span
                className="rounded-full px-2.5 py-1.25 text-xs font-semibold whitespace-nowrap"
                style={{ color: t.ink, background: t.tint }}
              >
                {tipoLabel(lang, f.tipo)}
              </span>
              <span className="truncate text-xs text-muted">
                {(f.place ? f.place + ", " : "") +
                  (f.province === NATIONAL ? s.wholeCountry : provName)}
              </span>
            </div>
            <h3 className="mt-1 font-display text-[21px] leading-[1.15] font-bold tracking-[-0.02em]">
              {f.name || s.previewName}
            </h3>
            <p className="m-0 text-[15px] leading-normal text-muted">
              {f.description || s.previewDesc}
            </p>
            {badges.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {badges.map((b) => (
                  <span
                    key={b}
                    className="rounded-full bg-soft px-2.25 py-1 text-xs font-medium text-body"
                  >
                    {b}
                  </span>
                ))}
              </div>
            )}
            {f.help.length > 0 && (
              <div className="rounded-xl bg-accent-soft px-3 py-2.5 text-[13px] text-ink">
                <b className="font-semibold">{tr.common.helpWanted}</b>{" "}
                {f.help.map((h) => helpLabel(lang, h)).join(", ")}
              </div>
            )}
            <div className="mt-1 flex items-center justify-between gap-2.5 border-t border-line-soft pt-3">
              <span className="text-[13px] text-muted">
                {temaLabel(lang, f.tema)} · {estadoLabel(lang, f.status)}
              </span>
              <span className="text-[13px] font-semibold">Visitar ↗</span>
            </div>
          </article>
          <p className="mt-4.5 text-sm leading-normal text-muted">
            {s.previewNote}
          </p>
          <div className="mt-5.5 flex items-center gap-4.5">
            <ProvincePin
              province={f.province === NATIONAL ? null : f.province}
              label={
                f.province === NATIONAL ? s.mapLabelAll : s.mapLabel(provName)
              }
              className="w-30 flex-none"
            />
            <p className="m-0 text-sm leading-normal text-muted">
              {s.mapNote(provName)}
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
