"use client";

import Link from "next/link";
import { useId, useState, useTransition } from "react";
import { subscribeNewsletter } from "@/app/actions/newsletter";
import { useI18n } from "./i18n-provider";
import { Turnstile, turnstileToken } from "./turnstile";

export function NewsletterForm() {
  const { lang, t, href } = useI18n();
  const n = t.newsletter;
  const hintId = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  if (done)
    return (
      <div className="flex min-w-0 flex-[0_1_380px] flex-col gap-3 rounded-3xl bg-surface p-7">
        <p role="status" className="m-0 font-display text-xl font-bold">
          {n.done}
        </p>
      </div>
    );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        start(async () => {
          const token = await turnstileToken(form);
          const r = await subscribeNewsletter(email, token, lang);
          if (r.ok) setDone(true);
          else setError(r.error);
        });
      }}
      className="flex min-w-0 flex-[0_1_380px] flex-col gap-3 rounded-3xl bg-surface p-7"
    >
      {/* La ayuda va fuera del label (antes el link a Privacidad era parte del nombre del campo) y
          se asocia con aria-describedby; el link, subrayado para que se distinga del texto. */}
      <label className="flex flex-col gap-2 text-[15px] font-semibold text-ink">
        {n.label}
        <input
          aria-describedby={hintId}
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          placeholder={n.placeholder}
          className="field min-h-12! font-normal"
        />
      </label>
      <p id={hintId} className="m-0 text-sm text-muted">
        {n.hint}{" "}
        <Link
          href={href("/legales#privacidad")}
          className="text-muted underline underline-offset-3 hover:text-ink"
        >
          {n.privacy}
        </Link>
      </p>
      <Turnstile />
      <button type="submit" disabled={pending} className="btn btn-primary">
        {pending ? n.sending : n.submit}
      </button>
      {error && (
        <span role="alert" className="field-error">
          {error}
        </span>
      )}
    </form>
  );
}
