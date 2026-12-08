"use server";

import { fail, invalid, ok, type Result, errs } from "@/lib/action-result";
import { DEMO, db } from "@/lib/db";
import { mails, REPORTS_TO, sendEmail } from "@/lib/email";
import { type Lang, isLang } from "@/lib/i18n";
import { humanCheck } from "@/lib/turnstile";
import { checkReport, type ReportInput } from "@/lib/validate";

// Avisos de fichas desactualizadas.

/** Cualquiera puede avisar que una ficha cambió. Entra como pendiente y nos llega un mail para revisarlo. */
export async function reportProject(
  slug: string,
  input: ReportInput,
  token = "",
  lang: Lang = "es",
): Promise<Result> {
  const er = errs(lang);
  const l: Lang = isLang(lang) ? lang : "es";
  const bad = checkReport(input, er);
  if (bad) return invalid(bad);
  const message = input.message.trim();
  const email = input.email.trim();
  const human = await humanCheck(token);
  if (human !== "ok") return fail(human === "caido" ? er.robotDown : er.robot);
  if (DEMO) return ok();
  try {
    await db()`
      select report_project(${slug}, ${input.kind}, ${message}, ${email || null},
                            ${!!input.is_member}, ${l})`;
  } catch (e) {
    console.error(e);
    return fail(er.saveReport);
  }
  // El aviso a nosotros no frena la respuesta si falla: el reporte ya quedó guardado.
  const m = mails.reportReceived(slug, input.kind, message, !!input.is_member);
  await sendEmail(REPORTS_TO, m.subject, m.text);
  return ok();
}
