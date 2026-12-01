"use server";

import { DEMO, db } from "@/lib/db";
import { mails, sendEmail } from "@/lib/email";
import { type Lang, getDict, isLang } from "@/lib/i18n";
import { humanCheck } from "@/lib/turnstile";
import {
  EMAIL_RE,
  HELP_OPTIONS,
  type Estado,
  type Tipo,
  TIPOS,
} from "@/lib/types";

export type Result =
  { ok: true; demo?: boolean } | { ok: false; error: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Un link con otro protocolo que no sea http(s) (javascript:, data:…). Sin protocolo está bien: la base le pone https://. */
const badLink = (v: string) =>
  /^[a-z][a-z0-9+-]*:/i.test(v.trim()) && !/^https?:\/\//i.test(v.trim());

const fail = (error: string): Result => ({ ok: false, error });
const ok = (): Result => (DEMO ? { ok: true, demo: true } : { ok: true });
/** Los mensajes de error salen en el idioma de la página. */
const errs = (lang: unknown) => getDict(isLang(lang) ? lang : "es").errors;

// ───────────── Newsletter ─────────────

export async function subscribeNewsletter(
  email: string,
  token = "",
  lang: Lang = "es",
): Promise<Result> {
  const er = errs(lang);
  const l: Lang = isLang(lang) ? lang : "es";
  if (!EMAIL_RE.test(email.trim())) return fail(er.email);
  if (!(await humanCheck(token))) return fail(er.robot);
  if (DEMO) return ok();
  try {
    const [{ token }] =
      await db()`select subscribe_newsletter(${email.trim()}) as token`;
    await db()`update newsletter_subscribers set lang = ${l} where unsubscribe_token = ${token}::uuid`;
    const m = mails.welcome(token, l);
    await sendEmail(email.trim(), m.subject, m.text);
    return ok();
  } catch (e) {
    console.error(e);
    return fail(er.subscribe);
  }
}

// ───────────── Proyectos ─────────────

export type ProjectInput = {
  name: string;
  url: string;
  description: string;
  province_id: string | null; // null = todo el país
  place: string;
  tema: string;
  tipo: Tipo;
  status: Exclude<Estado, "Sin revisar">;
  help_wanted: string[];
  open_data: boolean;
  repo_url: string;
  role: "autor" | "conocido";
  submitter_name: string;
  email: string;
};

export async function submitProject(
  input: ProjectInput,
  token = "",
  lang: Lang = "es",
): Promise<Result> {
  const er = errs(lang);
  const miss: string[] = [];
  if (!input.name.trim()) miss.push(er.fName);
  if (!input.description.trim()) miss.push(er.fProblem);
  if (!input.url.trim()) miss.push(er.fLink);
  if (!EMAIL_RE.test(input.email.trim())) miss.push(er.fEmail);
  if (miss.length) return fail(er.missing(miss));
  if (input.description.length > 160) return fail(er.descLong);
  if (badLink(input.url) || badLink(input.repo_url)) return fail(er.badLink);
  if (!(input.tipo in TIPOS)) return fail(er.pickWho);
  if (
    input.help_wanted.some(
      (h) => !(HELP_OPTIONS as readonly string[]).includes(h),
    )
  )
    return fail(er.badHelp);
  if (!(await humanCheck(token))) return fail(er.robot);
  if (DEMO) return ok();

  try {
    const [{ id }] = await db()`
      select submit_project(
        ${input.name}, ${input.url}, ${input.description}, ${input.province_id}, ${input.place},
        ${input.tema}, ${input.tipo}::project_type, ${input.status}::project_status,
        ${input.help_wanted}::text[], ${input.open_data}, ${input.repo_url},
        ${input.email}, ${input.role}::submitter_role, ${input.submitter_name}
      ) as id`;
    await db()`update project_submissions set lang = ${isLang(lang) ? lang : "es"} where project_id = ${id}::uuid`;
    return ok();
  } catch (e) {
    console.error(e);
    return fail(er.saveProject);
  }
}

export async function toggleLike(
  projectId: string,
  voterId: string,
): Promise<Result> {
  if (!UUID_RE.test(voterId)) return fail("Voto inválido.");
  if (DEMO) return ok();
  if (!UUID_RE.test(projectId)) return fail("Proyecto inválido.");
  try {
    await db()`select toggle_project_like(${projectId}::uuid, ${voterId}::uuid)`;
    return ok();
  } catch {
    return fail("No se pudo guardar.");
  }
}

// ───────────── Problemas ─────────────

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
  if (input.title.trim().length < 5 || input.description.trim().length < 10)
    return fail(er.tellUs);
  if (input.title.length > 80 || input.description.length > 200)
    return fail(er.tooLong);
  if (!(await humanCheck(token))) return fail(er.robot);
  if (DEMO) return ok();
  try {
    await db()`select submit_problem(${input.title}, ${input.description}, ${input.province_id}, ${input.city})`;
    return ok();
  } catch (e) {
    console.error(e);
    return fail(er.saveProblem);
  }
}

export async function toggleProblem(
  kind: "vote" | "take",
  problemId: string,
  voterId: string,
): Promise<Result> {
  if (!UUID_RE.test(voterId)) return fail("Voto inválido.");
  if (DEMO) return ok();
  if (!UUID_RE.test(problemId)) return fail("Problema inválido.");
  try {
    if (kind === "vote")
      await db()`select toggle_problem_vote(${problemId}::uuid, ${voterId}::uuid)`;
    else
      await db()`select toggle_problem_taker(${problemId}::uuid, ${voterId}::uuid)`;
    return ok();
  } catch {
    return fail("No se pudo guardar.");
  }
}
