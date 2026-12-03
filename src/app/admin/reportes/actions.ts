"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";
import { ESTADOS, type Estado } from "@/lib/types";

const back = (msg?: string): never =>
  redirect(`/admin/reportes${msg ? `?msg=${encodeURIComponent(msg)}` : ""}`);

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Cierra un aviso. Si se resuelve, puede cambiar el estado y el link del proyecto, y marcarlo verificado
 * hoy (eso también reinicia las fallas del robot de links). Queda en el historial de moderación.
 */
export async function resolveReport(form: FormData) {
  if (DEMO) back("En modo demo no se guardan cambios.");
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");

  const id = String(form.get("id") ?? "");
  const outcome =
    form.get("outcome") === "resuelto" ? "resuelto" : "descartado";
  const status = String(form.get("status") ?? "");
  const verified = form.get("verified") === "on";
  const url = String(form.get("url") ?? "").trim();
  if (!UUID_RE.test(id)) back("Aviso inválido.");
  if (outcome === "resuelto" && !(status in ESTADOS)) back("Estado inválido.");

  let name = "";
  try {
    await db().begin(async (tx) => {
      const [r] = await tx<{ project_id: string; name: string }[]>`
        update project_reports r set state = ${outcome}, resolved_at = now(), resolved_by = ${admin!.email}
        from projects p
        where r.id = ${id}::uuid and r.state = 'pendiente' and p.id = r.project_id
        returning r.project_id, p.name`;
      if (!r) throw new Error("El aviso ya estaba cerrado.");
      name = r.name;
      if (outcome === "resuelto") {
        await tx`
          update projects set
            status = ${status as Estado}::project_status,
            url = case when ${url} = '' then url else normalize_url(${url}) end,
            reviewed_on = case when ${verified} then (now() at time zone 'America/Argentina/Buenos_Aires')::date else reviewed_on end,
            link_failures = case when ${verified} then 0 else link_failures end
          where id = ${r.project_id}::uuid`;
      }
      await tx`
        insert into moderation_log (entity, entity_id, action, note, actor)
        values ('project', ${r.project_id}::uuid,
                ${outcome === "resuelto" ? "resolver aviso" : "descartar aviso"},
                ${outcome === "resuelto" ? `${status}${url ? `, link: ${url}` : ""}${verified ? ", verificado hoy" : ""}` : null},
                ${admin!.email})`;
    });
  } catch (e) {
    back("No se pudo guardar: " + (e instanceof Error ? e.message : e));
  }
  if (outcome === "resuelto") updateTag("projects");
  back(
    outcome === "resuelto"
      ? `Listo: «${name}» quedó como ${status}${verified ? " y verificado hoy" : ""}.`
      : `Descartado el aviso sobre «${name}».`,
  );
}
