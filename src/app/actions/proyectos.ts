"use server";

import { after } from "next/server";
import { fail, invalid, ok, type Result, errs } from "@/lib/action-result";
import { DEMO, db } from "@/lib/db";
import { mails, REPORTS_TO, sendEmail } from "@/lib/email";
import { placeName } from "@/lib/place-name";
import { type Lang, isLang } from "@/lib/i18n";
import { receivedMail } from "@/lib/project-mails";
import { SITE } from "@/lib/site";
import { humanCheck } from "@/lib/turnstile";
import { checkProject, type ProjectInput } from "@/lib/validate";

// Sumar un proyecto: entra como pendiente y avisa por mail a moderación y a quien lo sumó.

export async function submitProject(
  input: ProjectInput,
  token = "",
  lang: Lang = "es",
): Promise<Result> {
  const er = errs(lang);
  const bad = checkProject(input, er);
  if (bad) return invalid(bad);
  const human = await humanCheck(token);
  if (human !== "ok") return fail(human === "caido" ? er.robotDown : er.robot);
  if (DEMO) return ok();

  try {
    const [{ id }] = await db()`
      select submit_project(
        ${input.name}, ${input.url}, ${input.description}, ${input.province_id}, ${input.place},
        ${input.tema}, ${input.tipo}::project_type, ${input.status}::project_status,
        ${input.help_wanted}::text[], ${input.open_data}, ${input.repo_url},
        ${input.email}, ${input.role}::submitter_role, ${input.submitter_name},
        ${input.maker}, ${input.maker_url}
      ) as id`;
    await db()`update project_submissions set lang = ${isLang(lang) ? lang : "es"} where project_id = ${id}::uuid`;
  } catch (e) {
    console.error(e);
    return fail(er.saveProject);
  }
  // Los avisos salen después de responder: el proyecto ya quedó guardado y el formulario no espera al mail.
  const l: Lang = isLang(lang) ? lang : "es";
  after(async () => {
    const place = await placeName(input.province_id, input.place);
    const m = mails.projectReceived({
      name: input.name.trim(),
      url: input.url.trim(),
      description: input.description.trim(),
      place,
      role: input.role,
    });
    await sendEmail(REPORTS_TO, m.subject, m.text);
    const r = receivedMail(
      { name: input.submitter_name.trim() || null, project: input.name.trim() },
      l,
      SITE,
    );
    await sendEmail(input.email.trim(), r.subject, r.text, { html: r.html });
  });
  return ok();
}
