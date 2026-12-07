"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { DEMO, db } from "@/lib/db";
import { mails, REPORTS_TO, sendEmail } from "@/lib/email";
import { type Lang, getDict, isLang, lp } from "@/lib/i18n";
import { receivedMail } from "@/lib/project-mails";
import { SITE } from "@/lib/site";
import { humanCheck } from "@/lib/turnstile";
import {
  badLink,
  EMAIL_RE,
  HELP_OPTIONS,
  REPORT_KINDS,
  type ReportKind,
  type Estado,
  type Tipo,
  TIPOS,
  UUID_RE,
} from "@/lib/types";

/** `fields`: qué campos tienen el problema, para marcarlos en el formulario (aria-invalid) y llevar el foco ahí. */
export type Result =
  | { ok: true; demo?: boolean }
  | { ok: false; error: string; fields?: string[] };

const fail = (error: string, fields?: string[]): Result => ({
  ok: false,
  error,
  fields,
});
const ok = (): Result => (DEMO ? { ok: true, demo: true } : { ok: true });
/** Los mensajes de error salen en el idioma de la página. */
const errs = (lang: unknown) => getDict(isLang(lang) ? lang : "es").errors;

// ───────────── Newsletter ─────────────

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
  if (!EMAIL_RE.test(email.trim())) return fail(er.email);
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

// ───────────── Proyectos ─────────────

export type ProjectInput = {
  name: string;
  url: string;
  description: string;
  province_id: string | null; // null = todo el país
  place: string;
  tema: string;
  tipo: Tipo;
  status: Exclude<Estado, "Sin revisar" | "Sin novedades">;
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
  const miss: [keyof ProjectInput, string][] = [];
  if (!input.name.trim()) miss.push(["name", er.fName]);
  if (!input.description.trim()) miss.push(["description", er.fProblem]);
  if (!input.url.trim()) miss.push(["url", er.fLink]);
  if (!EMAIL_RE.test(input.email.trim())) miss.push(["email", er.fEmail]);
  if (miss.length)
    return fail(
      er.missing(miss.map(([, label]) => label)),
      miss.map(([k]) => k),
    );
  if (input.description.length > 160) return fail(er.descLong, ["description"]);
  const badLinks = (["url", "repo_url"] as const).filter((k) =>
    badLink(input[k]),
  );
  if (badLinks.length) return fail(er.badLink, [...badLinks]);
  if (!(input.tipo in TIPOS)) return fail(er.pickWho);
  if (
    input.help_wanted.some(
      (h) => !(HELP_OPTIONS as readonly string[]).includes(h),
    )
  )
    return fail(er.badHelp);
  const human = await humanCheck(token);
  if (human !== "ok") return fail(human === "caido" ? er.robotDown : er.robot);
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

/** "Rosario, Santa Fe" para los avisos a quienes moderan. `null` = todo el país. */
async function placeName(provinceId: string | null, place: string) {
  if (!provinceId) return "todo el país";
  let province = provinceId;
  try {
    const [row] =
      await db()`select name from provinces where id = ${provinceId}`;
    if (row) province = row.name;
  } catch {}
  return place.trim() ? `${place.trim()}, ${province}` : province;
}

/** Cuántos votos por hora acepta cada IP ("Me sirvió" y votos de problemas, sumados). */
const VOTES_PER_HOUR = 30;

/**
 * Límite de votos por IP: el id de votante lo genera el navegador, así que sin esto un script podía
 * inventar ids y sumar votos sin fin. La base guarda solo un hash con sal que cambia cada día
 * (ver la migración 0028). Si la base falla, deja votar: el límite no puede cortar a todos.
 */
async function voteAllowed() {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0].trim() ||
    h.get("x-real-ip") ||
    "sin-ip";
  try {
    const [{ ok }] =
      await db()`select vote_allowed(${ip}, ${VOTES_PER_HOUR}) as ok`;
    return ok as boolean;
  } catch (e) {
    console.error(e);
    return true;
  }
}

const TOO_MANY_VOTES = "Demasiados votos seguidos: probá de nuevo en un rato.";

/** Conteo de un voto ya guardado: lo muestra el navegador mientras la página siga con la caché de antes. */
export type CountResult = Result & { count?: number };

/**
 * "Me sirvió" en un proyecto. Devuelve cuántos tiene ahora y vence la caché de proyectos, así al
 * recargar se ve el voto (antes la página seguía mostrando el número viejo unos minutos).
 */
export async function toggleLike(
  projectId: string,
  voterId: string,
): Promise<CountResult> {
  if (!UUID_RE.test(voterId)) return fail("Voto inválido.");
  if (DEMO) return ok();
  if (!UUID_RE.test(projectId)) return fail("Proyecto inválido.");
  if (!(await voteAllowed())) return fail(TOO_MANY_VOTES);
  try {
    await db()`select toggle_project_like(${projectId}::uuid, ${voterId}::uuid)`;
    const [{ n }] =
      await db()`select count(*)::int as n from project_likes where project_id = ${projectId}::uuid`;
    updateTag("projects");
    return { ok: true, count: n };
  } catch {
    return fail("No se pudo guardar.");
  }
}

// ───────────── Avisos de fichas desactualizadas ─────────────

export type ReportInput = {
  kind: ReportKind | "";
  message: string;
  email: string;
  is_member: boolean;
};

/** Cualquiera puede avisar que una ficha cambió. Entra como pendiente y nos llega un mail para revisarlo. */
export async function reportProject(
  slug: string,
  input: ReportInput,
  token = "",
  lang: Lang = "es",
): Promise<Result> {
  const er = errs(lang);
  const l: Lang = isLang(lang) ? lang : "es";
  if (!(REPORT_KINDS as readonly string[]).includes(input.kind))
    return fail(er.reportKind, ["kind"]);
  const message = input.message.trim();
  if (message.length < 5) return fail(er.reportMessage, ["message"]);
  if (message.length > 600) return fail(er.tooLong, ["message"]);
  const email = input.email.trim();
  if (email && !EMAIL_RE.test(email)) return fail(er.email, ["email"]);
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
  // Se miden sin los espacios de las puntas: la base los saca al guardar.
  const title = input.title.trim();
  const description = input.description.trim();
  if (title.length < 5 || description.length < 10) return fail(er.tellUs);
  if (title.length > 80 || description.length > 200) return fail(er.tooLong);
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

export async function toggleProblem(
  kind: "vote" | "take",
  problemId: string,
  voterId: string,
): Promise<CountResult> {
  if (!UUID_RE.test(voterId)) return fail("Voto inválido.");
  if (DEMO) return ok();
  if (!UUID_RE.test(problemId)) return fail("Problema inválido.");
  if (!(await voteAllowed())) return fail(TOO_MANY_VOTES);
  try {
    // El conteo va en otra consulta: dentro de la misma no se ve lo que acaba de cambiar la función.
    let n: number;
    if (kind === "vote") {
      await db()`select toggle_problem_vote(${problemId}::uuid, ${voterId}::uuid)`;
      [{ n }] =
        await db()`select count(*)::int as n from problem_votes where problem_id = ${problemId}::uuid`;
    } else {
      await db()`select toggle_problem_taker(${problemId}::uuid, ${voterId}::uuid)`;
      [{ n }] =
        await db()`select count(*)::int as n from problem_takers where problem_id = ${problemId}::uuid`;
    }
    updateTag("problems");
    return { ok: true, count: n };
  } catch {
    return fail("No se pudo guardar.");
  }
}
