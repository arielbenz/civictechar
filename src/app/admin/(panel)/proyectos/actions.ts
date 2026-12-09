"use server";

import { updateTag } from "next/cache";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";
import { setProjectOrgs } from "../../org-links";
import {
  ESTADOS,
  type Estado,
  HELP_OPTIONS,
  TIPOS,
  type Tipo,
  badLink,
  UUID_RE,
} from "@/lib/types";

type Result = { ok: true } | { ok: false; error: string };

/** Lo que se puede cambiar de una ficha publicada. El slug no: cambiaría la dirección de la ficha. */
export type PublishedEdit = {
  name: string;
  url: string;
  description: string;
  description_en: string;
  province_id: string | null;
  place: string;
  tema: string;
  tipo: Tipo;
  status: Estado;
  maker: string;
  maker_url: string;
  repo_url: string;
  open_data: boolean;
  help_wanted: string[];
  /** Slugs de sus organizaciones: quedan exactamente estas. */
  organizations: string[];
  /** Marca la ficha como verificada hoy (y reinicia las fallas del robot de links). */
  verified: boolean;
};

const nn = (v: string) => (v.trim() ? v.trim() : null);

/** Errores de validación, en el orden en que aparecen en el formulario. */
function checkEdit(e: PublishedEdit): string | null {
  if (!e.name.trim()) return "Falta el nombre.";
  if (badLink(e.url) || badLink(e.repo_url) || badLink(e.maker_url))
    return "Los links tienen que empezar con http:// o https://.";
  if (!e.description.trim()) return "Falta la descripción.";
  if (e.description.length > 280)
    return "La descripción tiene más de 280 caracteres.";
  if (!(e.tipo in TIPOS)) return "Elegí quién lo hace.";
  if (!(e.status in ESTADOS)) return "Estado inválido.";
  if (
    e.help_wanted.some((h) => !(HELP_OPTIONS as readonly string[]).includes(h))
  )
    return "Hay una opción de ayuda inválida.";
  if (
    !Array.isArray(e.organizations) ||
    e.organizations.some((s) => typeof s !== "string" || s.length > 120)
  )
    return "Hay una organización inválida.";
  return null;
}

async function guard(id: string): Promise<string | { email: string }> {
  if (DEMO) return "En modo demo no se guardan cambios.";
  const admin = await currentAdmin();
  if (!admin) return "Se cerró tu sesión. Volvé a entrar.";
  if (!UUID_RE.test(id)) return "Ficha inválida.";
  return admin;
}

/** Guarda los cambios de una ficha publicada y lo anota en el historial de moderación. */
export async function updatePublished(
  id: string,
  e: PublishedEdit,
): Promise<Result> {
  const admin = await guard(id);
  if (typeof admin === "string") return { ok: false, error: admin };
  const invalid = checkEdit(e);
  if (invalid) return { ok: false, error: invalid };

  const national = e.province_id === null;
  try {
    await db().begin(async (tx) => {
      const [row] = await tx`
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
          status = ${e.status}::project_status,
          maker = ${nn(e.maker)},
          maker_url = normalize_url(${e.maker_url}),
          repo_url = normalize_url(${e.repo_url}),
          open_data = ${e.open_data},
          help_wanted = ${e.help_wanted}::text[],
          reviewed_on = case when ${e.verified}
            then (now() at time zone 'America/Argentina/Buenos_Aires')::date else reviewed_on end,
          link_failures = case when ${e.verified} then 0 else link_failures end
        where id = ${id}::uuid and review = 'publicado'
        returning id`;
      if (!row) throw new Error("La ficha ya no está publicada.");
      await setProjectOrgs(tx, id, e.organizations);
      await tx`
        insert into moderation_log (entity, entity_id, action, note, actor)
        values ('project', ${id}::uuid, 'editar',
                ${e.verified ? `${e.status}, verificado hoy` : e.status}, ${admin.email})`;
    });
  } catch (err) {
    return {
      ok: false,
      error:
        "No se pudo guardar: " +
        (err instanceof Error ? err.message : String(err)),
    };
  }
  updateTag("projects");
  return { ok: true };
}

/**
 * Saca una ficha del mapa (queda como rechazada, con el motivo). No borra nada: se puede volver a
 * publicar desde la base. A quien la sugirió no se le avisa.
 */
export async function unpublish(id: string, note: string): Promise<Result> {
  const admin = await guard(id);
  if (typeof admin === "string") return { ok: false, error: admin };
  if (!note.trim()) return { ok: false, error: "Contá por qué la sacás." };
  try {
    await db().begin(async (tx) => {
      const [row] = await tx`
        update projects set review = 'rechazado', reject_reason = ${note.trim()}
        where id = ${id}::uuid and review = 'publicado' returning id`;
      if (!row) throw new Error("La ficha ya no está publicada.");
      await tx`
        insert into moderation_log (entity, entity_id, action, note, actor)
        values ('project', ${id}::uuid, 'sacar del mapa', ${note.trim()}, ${admin.email})`;
    });
  } catch (err) {
    return {
      ok: false,
      error:
        "No se pudo sacar: " +
        (err instanceof Error ? err.message : String(err)),
    };
  }
  updateTag("projects");
  return { ok: true };
}
