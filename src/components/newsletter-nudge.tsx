"use client";

import { useEffect, useState, useTransition } from "react";
import { subscribeNewsletter } from "@/app/actions/newsletter";
import { useConsent } from "@/lib/consent";
import { useI18n } from "./i18n-provider";
import { Turnstile, turnstileToken } from "./turnstile";

const KEY = "ct_nl_nudge";
/** El mapa avisa con este evento cuando la persona pasa a la página 2 de la lista. */
export const ENGAGED = "civictech:engaged";

const seen = () => {
  try {
    return !!localStorage.getItem(KEY);
  } catch {
    return false;
  }
};
const remember = () => {
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {}
};

/**
 * Recuadro de novedades abajo a la derecha. Aparece una sola vez, cuando la persona ya recorrió
 * buena parte de la página (60%) o pasó de página en la lista, y nunca mientras está el aviso de
 * cookies. Cerrarlo o suscribirse no lo vuelve a mostrar.
 */
export function NewsletterNudge() {
  const { lang, t } = useI18n();
  const n = t.newsletter;
  const consent = useConsent();
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (seen()) return;
    // Mira de nuevo antes de abrir: después de cerrarlo (o suscribirse) quedan escuchando el
    // scroll y la página 2, y sin esto lo volvían a abrir al primer movimiento.
    const open = () => !seen() && setShow(true);
    const onScroll = () => {
      const d = document.documentElement;
      if ((scrollY + innerHeight) / Math.max(1, d.scrollHeight) > 0.6) open();
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener(ENGAGED, open);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener(ENGAGED, open);
    };
  }, []);

  const dismiss = () => {
    remember();
    setShow(false);
  };

  // Con el aviso de cookies todavía en pantalla, espera: no se apilan dos cajas.
  if (!show || !consent.ready || !consent.choice) return null;

  return (
    <div
      role="region"
      aria-label={n.nudgeTitle}
      className="pop-in fixed inset-x-4 bottom-4 z-50 box-border rounded-[22px] border border-line bg-surface p-5 shadow-[0_18px_48px_rgba(17,24,39,0.18)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-90"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="m-0 font-display text-lg leading-[1.2] font-bold tracking-[-0.02em]">
          {n.nudgeTitle}
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t.quickView.close}
          className="grid size-8 flex-none cursor-pointer place-items-center rounded-full border-0 bg-soft text-muted hover:text-ink"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      {done ? (
        <p role="status" className="m-0 mt-2 text-sm leading-normal text-muted">
          {n.done}
        </p>
      ) : (
        <>
          <p className="m-0 mt-2 mb-3.5 text-sm leading-normal text-muted">
            {n.nudgeText}
          </p>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              start(async () => {
                const token = await turnstileToken(form);
                const r = await subscribeNewsletter(email, token, lang);
                if (r.ok) {
                  setDone(true);
                  remember();
                  setTimeout(() => setShow(false), 4000);
                } else setError(r.error);
              });
            }}
            className="flex flex-col gap-2"
          >
            <div className="flex gap-2">
              <label htmlFor="nl-nudge" className="sr-only">
                {n.label}
              </label>
              <input
                id="nl-nudge"
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder={n.placeholder}
                className="field min-h-11! min-w-0 flex-1 font-normal"
              />
              <button
                type="submit"
                disabled={pending}
                className="btn btn-primary btn-sm min-h-11 flex-none"
              >
                {pending ? n.sending : n.submit}
              </button>
            </div>
            <Turnstile />
            {error && (
              <span role="alert" className="field-error">
                {error}
              </span>
            )}
          </form>
        </>
      )}
    </div>
  );
}
