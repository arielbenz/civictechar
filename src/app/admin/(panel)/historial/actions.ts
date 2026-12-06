"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Deshace un "sacar del mapa": la ficha vuelve a estar publicada tal como estaba. */
export async function republish(form: FormData) {
  if (DEMO)
    redirect(
      "/admin/historial?msg=En%20modo%20demo%20no%20se%20guarda%20nada.",
    );
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  const id = String(form.get("id") ?? "");
  if (!UUID_RE.test(id)) redirect("/admin/historial");
  let name = "";
  try {
    await db().begin(async (tx) => {
      const [row] = await tx<{ name: string }[]>`
        update projects set review = 'publicado', reject_reason = null
        where id = ${id}::uuid and review = 'rechazado' returning name`;
      if (!row) throw new Error("La ficha no estaba fuera del mapa.");
      name = row.name;
      await tx`
        insert into moderation_log (entity, entity_id, action, note, actor)
        values ('project', ${id}::uuid, 'volver a publicar', null, ${admin.email})`;
    });
  } catch (e) {
    redirect(
      "/admin/historial?msg=" +
        encodeURIComponent(
          "No se pudo: " + (e instanceof Error ? e.message : String(e)),
        ),
    );
  }
  updateTag("projects");
  redirect(
    "/admin/historial?msg=" +
      encodeURIComponent(`${name} volvió a estar en el mapa.`),
  );
}
