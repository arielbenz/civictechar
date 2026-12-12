"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { type ReportInput } from "@/lib/validate";
import { reportProject } from "@/app/actions/avisos";
import { REPORT_KINDS } from "@/lib/types";
import { useI18n } from "./i18n-provider";
import { Turnstile, turnstileToken } from "./turnstile";

const OPEN = "civictech:fix";

/**
 * Abre "¿Algo cambió?" con un motivo ya elegido y lleva la vista hasta ahí. Lo usa la nota de
 * estado de la ficha ("¿Sigue activo? Avisanos").
 */
export function openFixForm(kind: ReportInput["kind"]) {
  window.dispatchEvent(new CustomEvent(OPEN, { detail: kind }));
  document
    .getElementById("corregir")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

const blank = (): ReportInput => ({
  kind: "",
  message: "",
  email: "",
  is_member: false,
});

/**
 * "¿Algo cambió?" en la ficha de un proyecto: cualquiera puede avisar que un dato está desactualizado.
 * Arranca cerrado (un botón) para no competir con la ficha; el aviso queda pendiente hasta que lo revisamos.
 */
export function FixForm({ slug }: { slug: string }) {
  const { lang, t: tr } = useI18n();
  const fx = tr.project.fix;
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(blank);
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  // Con ?avisar en la URL, el formulario ya abierto: "Avisar un cambio" de la vista rápida (?avisar=1)
  // o "Sumá el link" en una ficha sin link (?avisar=link, con "Cambió el link" elegido).
  useEffect(() => {
    const avisar = new URLSearchParams(location.search).get("avisar");
    if (!avisar) return;
    // Viene de la URL, que solo existe en el navegador: se lee una vez al montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(true);
    if (avisar === "link") setF((x) => ({ ...x, kind: "link" }));
  }, []);

  useEffect(() => {
    const onOpen = (e: Event) => {
      setOpen(true);
      setSent(false);
      setF((x) => ({ ...x, kind: (e as CustomEvent).detail }));
    };
    window.addEventListener(OPEN, onOpen);
    return () => window.removeEventListener(OPEN, onOpen);
  }, []);

  const set = <K extends keyof ReportInput>(k: K, v: ReportInput[K]) => {
    setF((x) => ({ ...x, [k]: v }));
    setError("");
    setInvalid((xs) => xs.filter((x) => x !== k));
  };
  const a11y = (key: string) =>
    invalid.includes(key)
      ? { "aria-invalid": true, "aria-describedby": "fix-error" }
      : {};

  return (
    <section
      id="corregir"
      aria-labelledby="h-fix"
      className="scroll-mt-24 rounded-3xl border border-line p-7"
    >
      <h2
        id="h-fix"
        className="m-0 font-display text-lg leading-[1.2] font-bold tracking-[-0.01em]"
      >
        {fx.title}
      </h2>
      {sent ? (
        <p role="status" className="mt-2 text-[15px] leading-[1.6] text-ink">
          {fx.thanks}
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm leading-[1.6] text-muted">{fx.text}</p>
          {!open ? (
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={false}
              aria-controls="fix-form"
              className="btn btn-outline btn-sm mt-4"
            >
              {fx.open}
            </button>
          ) : (
            <form
              id="fix-form"
              ref={formRef}
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                start(async () => {
                  const token = await turnstileToken(form);
                  const r = await reportProject(slug, f, token, lang);
                  if (r.ok) {
                    setSent(true);
                    setF(blank());
                    return;
                  }
                  setError(r.error);
                  setInvalid(r.fields ?? []);
                  // El foco va al primer campo con error (el mensaje se anuncia igual por role="alert").
                  const first = r.fields?.[0];
                  if (first)
                    formRef.current
                      ?.querySelector<HTMLElement>(`[name="${first}"]`)
                      ?.focus();
                });
              }}
              className="mt-4 flex flex-col gap-4"
            >
              <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
                <legend className="mb-2 p-0 text-sm font-semibold text-ink">
                  {fx.kindLabel}
                </legend>
                {REPORT_KINDS.map((k) => (
                  <label
                    key={k}
                    className="flex cursor-pointer items-center gap-2.5 text-[15px] text-body"
                  >
                    <input
                      type="radio"
                      name="kind"
                      value={k}
                      checked={f.kind === k}
                      onChange={() => set("kind", k)}
                      {...a11y("kind")}
                      className="size-4"
                    />
                    {fx.kinds[k]}
                  </label>
                ))}
              </fieldset>
              <label className="label">
                {fx.message}
                <textarea
                  name="message"
                  value={f.message}
                  onChange={(e) => set("message", e.target.value)}
                  maxLength={600}
                  rows={3}
                  placeholder={fx.messagePh}
                  className="field"
                  {...a11y("message")}
                />
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 text-[15px] text-body">
                <input
                  type="checkbox"
                  checked={f.is_member}
                  onChange={(e) => set("is_member", e.target.checked)}
                  className="size-4"
                />
                {fx.member}
              </label>
              <label className="label">
                {fx.email}
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={f.email}
                  onChange={(e) => set("email", e.target.value)}
                  aria-describedby={
                    invalid.includes("email") ? "fix-error" : "fix-email-hint"
                  }
                  aria-invalid={invalid.includes("email") || undefined}
                  className="field"
                />
                <span
                  id="fix-email-hint"
                  className="text-[13px] font-normal text-muted"
                >
                  {fx.emailHint}
                </span>
              </label>
              <Turnstile />
              {error && (
                <p
                  id="fix-error"
                  role="alert"
                  className="m-0 rounded-xl bg-danger-soft px-3.5 py-3 text-sm font-medium text-danger"
                >
                  {error}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={pending}
                  className="btn btn-primary btn-sm"
                >
                  {pending ? fx.sending : fx.submit}
                </button>
                <button
                  type="button"
                  onClick={() => (setOpen(false), setError(""), setInvalid([]))}
                  className="btn btn-ghost btn-sm"
                >
                  {fx.cancel}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  );
}
