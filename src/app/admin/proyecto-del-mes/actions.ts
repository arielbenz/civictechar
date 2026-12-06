"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { monthLabel } from "@/lib/admin-checks";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";

const back = (msg: string): never =>
  redirect(`/admin/proyecto-del-mes?msg=${encodeURIComponent(msg)}`);

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

async function guard() {
  if (DEMO) back("En modo demo no se guardan cambios.");
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/**
 * Elige el proyecto de un mes. Si ese mes ya tenía otro, lo reemplaza. Un proyecto tiene un solo
 * mes (una columna): si ya había sido proyecto del mes, pasa al mes nuevo.
 */
export async function setFeatured(form: FormData) {
  const admin = await guard();
  const id = String(form.get("project") ?? "");
  const month = String(form.get("month") ?? "");
  if (!UUID_RE.test(id)) back("Elegí un proyecto.");
  if (!MONTH_RE.test(month)) back("Elegí un mes.");
  const first = `${month}-01`;

  let name = "";
  try {
    await db().begin(async (tx) => {
      await tx`update projects set featured_month = null where featured_month = ${first}::date and id <> ${id}::uuid`;
      const [row] = await tx<{ name: string }[]>`
        update projects set featured_month = ${first}::date
        where id = ${id}::uuid and review = 'publicado' returning name`;
      if (!row) throw new Error("El proyecto no está publicado.");
      name = row.name;
      await tx`
        insert into moderation_log (entity, entity_id, action, note, actor)
        values ('project', ${id}::uuid, 'proyecto del mes', ${monthLabel(first)}, ${admin.email})`;
    });
  } catch (e) {
    back("No se pudo guardar: " + (e instanceof Error ? e.message : e));
  }
  updateTag("projects");
  back(`Listo: ${name} es el proyecto de ${monthLabel(first)}.`);
}

/** Saca un proyecto del mes que tenía asignado. */
export async function clearFeatured(form: FormData) {
  const admin = await guard();
  const id = String(form.get("project") ?? "");
  if (!UUID_RE.test(id)) back("Proyecto inválido.");
  let name = "";
  try {
    await db().begin(async (tx) => {
      const [row] = await tx<{ name: string; month: string }[]>`
        update projects p set featured_month = null
        from (select id, featured_month::text as month from projects where id = ${id}::uuid) old
        where p.id = old.id and old.month is not null
        returning p.name, old.month`;
      if (!row) throw new Error("No tenía mes asignado.");
      name = row.name;
      await tx`
        insert into moderation_log (entity, entity_id, action, note, actor)
        values ('project', ${id}::uuid, 'quitar proyecto del mes', ${monthLabel(row.month)}, ${admin.email})`;
    });
  } catch (e) {
    back("No se pudo quitar: " + (e instanceof Error ? e.message : e));
  }
  updateTag("projects");
  back(`Listo: ${name} ya no es proyecto del mes.`);
}
