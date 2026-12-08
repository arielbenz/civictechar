"use server";

import { redirect } from "next/navigation";
import { fail, invalid, ok, type Result, errs } from "@/lib/action-result";
import { DEMO, db } from "@/lib/db";
import { mails, sendEmail } from "@/lib/email";
import { type Lang, isLang, lp } from "@/lib/i18n";
import { humanCheck } from "@/lib/turnstile";
import { UUID_RE } from "@/lib/types";
import { checkEmail } from "@/lib/validate";

// Newsletter: alta (con doble confirmación), confirmación y baja.

/** La confirmación desde el botón de /newsletter/confirmar: recién ahí entra a la lista. */
export async function confirmNewsletter(form: FormData) {
  const token = String(form.get("token") ?? "");
  const l = form.get("lang");
  const lang: Lang = isLang(l) ? l : "es";
  let ok = DEMO;
  if (!DEMO && UUID_RE.test(token)) {
    try {
      const [row] = await db()<{ email: string; lang: Lang; fresh: boolean }[]>`
        with before as (
          select confirmed_at from newsletter_subscribers
          where unsubscribe_token = ${token}::uuid and unsubscribed_at is null
        )
        update newsletter_subscribers s set confirmed_at = coalesce(s.confirmed_at, now())
        where s.unsubscribe_token = ${token}::uuid and s.unsubscribed_at is null
        returning s.email::text, s.lang, (select confirmed_at is null from before) as fresh`;
      ok = !!row;
      // La bienvenida (con el link de baja) sale una sola vez, al confirmar.
      if (row?.fresh) {
        const m = mails.welcome(token, row.lang);
        await sendEmail(row.email, m.subject, m.text);
      }
    } catch (e) {
      console.error(e);
    }
  }
  redirect(
    `${lp(lang, "/newsletter/confirmar")}?estado=${ok ? "ok" : "error"}`,
  );
}

/** La baja desde el botón de /newsletter/baja. */
export async function unsubscribeNewsletter(form: FormData) {
  const token = String(form.get("token") ?? "");
  const lang: Lang = isLang(form.get("lang"))
    ? (form.get("lang") as Lang)
    : "es";
  let ok = DEMO;
  if (!DEMO && UUID_RE.test(token)) {
    try {
      const [row] =
        await db()`select unsubscribe_newsletter(${token}::uuid) as ok`;
      ok = row.ok;
    } catch (e) {
      console.error(e);
    }
  }
  redirect(`${lp(lang, "/newsletter/baja")}?estado=${ok ? "ok" : "error"}`);
}

export async function subscribeNewsletter(
  email: string,
  token = "",
  lang: Lang = "es",
): Promise<Result> {
  const er = errs(lang);
  const l: Lang = isLang(lang) ? lang : "es";
  const bad = checkEmail(email, er);
  if (bad) return invalid(bad);
  const human = await humanCheck(token);
  if (human !== "ok") return fail(human === "caido" ? er.robotDown : er.robot);
  if (DEMO) return ok();
  try {
    const [{ token }] =
      await db()`select subscribe_newsletter(${email.trim()}) as token`;
    await db()`update newsletter_subscribers set lang = ${l} where unsubscribe_token = ${token}::uuid`;
    // Si ya estaba confirmado no le mandamos nada. Si no, el mail para confirmar, como mucho
    // uno cada 10 minutos: el formulario no sirve para llenarle la casilla a nadie.
    const [due] = await db()`
      update newsletter_subscribers set confirm_sent_at = now()
      where unsubscribe_token = ${token}::uuid and confirmed_at is null
        and (confirm_sent_at is null or confirm_sent_at < now() - interval '10 minutes')
      returning email`;
    if (due) {
      const m = mails.confirm(token, l);
      await sendEmail(email.trim(), m.subject, m.text);
    }
    return ok();
  } catch (e) {
    console.error(e);
    return fail(er.subscribe);
  }
}
