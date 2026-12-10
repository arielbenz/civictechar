"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  type SuggestResult,
  suggestProject,
  translateDescription,
} from "@/lib/ai";
import type { SuggestInput } from "@/lib/ai-suggest";
import {
  confirmLogin,
  currentAdmin,
  currentSessionHash,
  logout,
  requestLogin,
} from "@/lib/auth";
import { getProjects, getProvinces } from "@/lib/data";
import type { ProblemEdit, ProjectEdit } from "@/lib/moderation";
import { setProjectOrgs } from "./org-links";
import { DEMO, db } from "@/lib/db";
import { EMAIL_ENABLED, sendEmail } from "@/lib/email";
import { getDict } from "@/lib/i18n";
import { publishedMail, rejectedMail } from "@/lib/project-mails";
import { humanCheck } from "@/lib/turnstile";
import { EMAIL_RE } from "@/lib/types";
import { SITE } from "@/lib/site";

type Result =
  | { ok: true; notified?: boolean; translated?: boolean }
  | { ok: false; error: string };

export async function sendMagicLink(
  email: string,
  token = "",
): Promise<Result> {
  if (!EMAIL_RE.test(email.trim()))
    return { ok: false, error: "Revisá el email." };
  const human = await humanCheck(token);
  if (human !== "ok")
    return {
      ok: false,
      error:
        human === "caido"
          ? getDict("es").errors.robotDown
          : getDict("es").errors.robot,
    };
  if (DEMO) return { ok: true };
  try {
    await requestLogin(email);
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "No pudimos mandar el link. Probá en un rato." };
  }
}

export async function signOut() {
  await logout();
  redirect("/admin/login");
}

/** El botón "Entrar al panel" del link del mail: recién acá se usa el token. */
export async function enterPanel(form: FormData) {
  if (DEMO) redirect("/admin");
  const state = await confirmLogin(String(form.get("token") ?? ""));
  redirect(
    state === "ok"
      ? "/admin"
      : `/admin/login?error=${state === "other-browser" ? "navegador" : "link"}`,
  );
}

/** Cierra una sesión del admin logueado (la de otro dispositivo). */
export async function closeSession(form: FormData) {
  const admin = await currentAdmin();
  if (!admin || DEMO) redirect("/admin/sesiones");
  const id = String(form.get("id") ?? "");
  const mine = await currentSessionHash();
  if (/^[0-9a-f]{64}$/.test(id) && id !== mine)
    await db()`delete from sessions where id_hash = ${id} and email = ${admin.email}`;
  redirect("/admin/sesiones?msg=" + encodeURIComponent("Sesión cerrada."));
}

/** Cierra todas las sesiones del admin menos la de este navegador. */
export async function closeOtherSessions() {
  const admin = await currentAdmin();
  if (!admin || DEMO) redirect("/admin/sesiones");
  const mine = await currentSessionHash();
  await db()`delete from sessions where email = ${admin.email} and id_hash <> ${mine ?? ""}`;
  redirect(
    "/admin/sesiones?msg=" +
      encodeURIComponent("Listo: quedó abierta solo esta sesión."),
  );
}

const nn = (v: string) => (v.trim() ? v.trim() : null);

/**
 * Asistente de moderación: lee el sitio del proyecto y propone la ficha. No guarda nada.
 * Al modelo le llega lo que está en el panel, nunca el mail ni el nombre de quien lo mandó.
 */
export async function suggestFicha(
  input: SuggestInput,
): Promise<SuggestResult> {
  if (!DEMO && !(await currentAdmin()))
    return { ok: false, error: "Se cerró tu sesión. Volvé a entrar." };
  const [projects, provinces] = await Promise.all([
    getProjects(),
    getProvinces(),
  ]);
  return suggestProject(input, {
    provinces,
    published: projects.map((p) => ({
      name: p.name,
      url: p.url,
      place: p.place,
    })),
  });
}

/**
 * Guarda los cambios del panel y publica o rechaza, todo en una transacción.
 * Si es un proyecto y hay mail configurado, le avisa a quien lo mandó.
 */
export async function decide(
  entity: "project" | "problem",
  id: string,
  action: "publicado" | "rechazado",
  edits: ProjectEdit | ProblemEdit | null,
  note?: string,
): Promise<Result> {
  if (action === "rechazado" && !note?.trim())
    return { ok: false, error: "Elegí o escribí un motivo." };
  const orgs = (edits as ProjectEdit | null)?.organizations;
  if (
    entity === "project" &&
    orgs !== undefined &&
    (!Array.isArray(orgs) || orgs.some((x) => typeof x !== "string"))
  )
    return { ok: false, error: "Hay una organización inválida." };
  if (DEMO) return { ok: true };
  const admin = await currentAdmin();
  if (!admin)
    return { ok: false, error: "Se cerró tu sesión. Volvé a entrar." };

  // Sin descripción en inglés, la traduce la IA (si está configurada). Si falla, se publica igual.
  let translated = false;
  if (entity === "project" && edits && action === "publicado") {
    const e = edits as ProjectEdit;
    if (!e.description_en.trim() && e.description.trim()) {
      const en = await translateDescription(e.description);
      if (en) {
        edits = { ...e, description_en: en };
        translated = true;
      }
    }
  }

  try {
    await db().begin(async (tx) => {
      if (edits && action === "publicado") {
        if (entity === "project") {
          const e = edits as ProjectEdit;
          const national = e.province_id === null;
          await tx`
            update projects set
              name = ${e.name.trim()},
              url = normalize_url(${e.url}),
              description = ${e.description.trim()},
              description_en = ${nn(e.description_en)},
              province_id = ${e.province_id},
              is_national = ${national},
              place = ${national ? "Alcance nacional" : nn(e.place)},
              tema = ${nn(e.tema)},
              tipo = ${e.tipo}::project_type,
              status = ${e.checked ? e.status : "Sin revisar"}::project_status,
              reviewed_on = ${e.checked ? new Date().toISOString().slice(0, 10) : null}::date,
              repo_url = normalize_url(${e.repo_url}),
              maker = ${nn(e.maker)},
              maker_url = normalize_url(${e.maker_url}),
              open_data = ${e.open_data}
            where id = ${id}::uuid`;
          await setProjectOrgs(tx, id, e.organizations ?? []);
        } else {
          const e = edits as ProblemEdit;
          await tx`
            update problems set title = ${e.title.trim()}, description = ${e.description.trim()},
              province_id = ${e.province_id}, city = ${nn(e.city)}, tema = ${nn(e.tema)}
            where id = ${id}::uuid`;
        }
      }
      await tx`select moderate(${entity}, ${id}::uuid, ${action}::review_state, ${note ?? null}, ${admin.email})`;
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, error: "No se pudo guardar: " + msg };
  }

  updateTag(entity === "project" ? "projects" : "problems");

  // Aviso automático a quien sumó el proyecto.
  let notified = false;
  if (entity === "project" && EMAIL_ENABLED) {
    const [row] = await db()`
      select s.email::text as email, s.name, s.lang, s.role, p.name as project, p.slug,
             coalesce(case when p.is_national then
               (case when s.lang = 'en' then 'all of Argentina' else 'todo el país' end) end, pr.name) as place
      from project_submissions s
      join projects p on p.id = s.project_id
      left join provinces pr on pr.id = p.province_id
      where s.project_id = ${id}::uuid and s.notified_at is null`;
    if (row) {
      const sub = {
        name: row.name,
        project: row.project,
        slug: row.slug,
        place: row.place,
        role: row.role,
      };
      const m =
        action === "publicado"
          ? publishedMail(sub, row.lang, SITE)
          : rejectedMail(sub, note!, row.lang, SITE);
      notified = await sendEmail(row.email, m.subject, m.text, {
        html: m.html,
      });
      if (notified)
        await db()`update project_submissions set notified_at = now() where project_id = ${id}::uuid`;
    }
  }
  return { ok: true, notified, translated };
}
