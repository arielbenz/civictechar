"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { LogoMark, Wordmark } from "@/components/brand";
import { Turnstile, turnstileToken } from "@/components/turnstile";
import { sendMagicLink } from "../actions";

export function LoginForm({ localHint }: { localHint: boolean }) {
  const linkError = useSearchParams().get("error");
  const [email, setEmail] = useState("");
  const [error, setError] = useState(
    linkError === "link"
      ? "Ese link venció o ya se usó. Pedí uno nuevo."
      : linkError === "navegador"
        ? "Ese link se pidió desde otro navegador. Pedí uno nuevo desde acá."
        : "",
  );
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();
  return (
    <div className="w-full max-w-105 rounded-3xl bg-white p-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-[-0.03em] no-underline"
      >
        <LogoMark />
        <Wordmark />
      </Link>
      <h1 className="mt-8 font-display text-[28px] font-bold tracking-[-0.02em]">
        Panel de moderación
      </h1>
      {sent ? (
        <p role="status" className="mt-3 text-[15px] leading-[1.6] text-muted">
          Si <b className="text-ink">{email}</b> es admin, te llegó un link para
          entrar. Revisá también el spam.
          {localHint &&
            " En local no se mandan mails: el link aparece en la terminal donde corre npm run dev."}
        </p>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            start(async () => {
              const token = await turnstileToken(form);
              const r = await sendMagicLink(email, token);
              if (r.ok) setSent(true);
              else setError(r.error);
            });
          }}
          className="mt-5 flex flex-col gap-4"
        >
          <label className="label">
            Tu email
            <input
              type="email"
              name="email"
              value={email}
              onChange={(e) => (setEmail(e.target.value), setError(""))}
              placeholder="vos@mail.com"
              className="field"
              autoComplete="email"
            />
          </label>
          {error && (
            <p role="alert" className="field-error">
              {error}
            </p>
          )}
          <Turnstile />
          <button type="submit" disabled={pending} className="btn btn-primary">
            {pending ? "Mandando…" : "Mandame el link"}
          </button>
          <p className="m-0 text-[13px] text-muted">
            Te mandamos un link por mail. No hay contraseña. Abrilo en este
            mismo navegador.
          </p>
        </form>
      )}
    </div>
  );
}
