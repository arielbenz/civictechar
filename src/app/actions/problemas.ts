"use server";

import { after } from "next/server";
import { fail, invalid, ok, type Result, errs } from "@/lib/action-result";
import { DEMO, db } from "@/lib/db";
import { mails, REPORTS_TO, sendEmail } from "@/lib/email";
import type { Lang } from "@/lib/i18n";
import { placeName } from "@/lib/place-name";
import { humanCheck } from "@/lib/turnstile";
import { checkProblem } from "@/lib/validate";

// Problemas sin resolver: los cuenta cualquiera y entran como pendientes.

export async function submitProblem(
  input: {
    title: string;
    description: string;
    province_id: string;
    city: string;
  },
  token = "",
  lang: Lang = "es",
): Promise<Result> {
  const er = errs(lang);
  const bad = checkProblem(input, er);
  if (bad) return invalid(bad);
  const title = input.title.trim();
  const description = input.description.trim();
  const human = await humanCheck(token);
  if (human !== "ok") return fail(human === "caido" ? er.robotDown : er.robot);
  if (DEMO) return ok();
  try {
    await db()`select submit_problem(${title}, ${description}, ${input.province_id}, ${input.city})`;
  } catch (e) {
    console.error(e);
    return fail(er.saveProblem);
  }
  after(async () => {
    const m = mails.problemReceived({
      title,
      description,
      place: await placeName(input.province_id, input.city),
    });
    await sendEmail(REPORTS_TO, m.subject, m.text);
  });
  return ok();
}
