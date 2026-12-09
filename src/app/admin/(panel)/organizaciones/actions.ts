"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";
import { type OrgInput, checkOrg, orgSlug } from "@/lib/organizations";

const back = (msg: string, slug?: string): never =>
  redirect(
    `/admin/organizaciones?msg=${encodeURIComponent(msg)}${slug ? `#org-${slug}` : ""}`,
  );

async function guard() {
  if (DEMO) back("En modo demo no se guardan cambios.");
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

const read = (form: FormData): OrgInput => ({
  name: String(form.get("name") ?? ""),
  kind: String(form.get("kind") ?? ""),
  url: String(form.get("url") ?? ""),
  description: String(form.get("description") ?? ""),
});

const nn = (v: string) => (v.trim() ? v.trim() : null);

/** Suma una organización. El slug sale del nombre y no cambia después: es su dirección. */
export async function addOrg(form: FormData) {
  await guard();
  const o = read(form);
  const invalid = checkOrg(o);
  if (invalid) back(invalid);
  const slug = orgSlug(o.name);
  const [row] = await db()<{ slug: string }[]>`
    insert into organizations (slug, name, kind, url, description)
    values (${slug}, ${o.name.trim()}, ${o.kind}, normalize_url(${o.url}), ${nn(o.description)})
    on conflict (slug) do nothing
    returning slug`;
  if (!row) back(`Ya hay una organización con ese nombre (${slug}).`, slug);
  updateTag("projects");
  back(`Listo: «${o.name.trim()}». Ya la podés sumar a sus proyectos.`, slug);
}

/** Cambia nombre, tipo, sitio o descripción. El slug queda igual. */
export async function updateOrg(form: FormData) {
  await guard();
  const slug = String(form.get("slug") ?? "");
  const o = read(form);
  const invalid = checkOrg(o);
  if (invalid) back(invalid, slug);
  const [row] = await db()<{ slug: string }[]>`
    update organizations set name = ${o.name.trim()}, kind = ${o.kind},
           url = normalize_url(${o.url}), description = ${nn(o.description)}
    where slug = ${slug} returning slug`;
  if (!row) back("Esa organización ya no existe.");
  updateTag("projects");
  back(`Guardado: «${o.name.trim()}».`, slug);
}

/** Borra una organización sin proyectos. Con proyectos, primero hay que sacársela a cada uno. */
export async function deleteOrg(form: FormData) {
  await guard();
  const slug = String(form.get("slug") ?? "");
  const [row] = await db()<{ name: string }[]>`
    delete from organizations o
    where o.slug = ${slug}
      and not exists (select 1 from project_organizations po where po.organization_id = o.id)
    returning name`;
  if (!row)
    back("No se borró: todavía tiene proyectos, o ya no existía.", slug);
  updateTag("projects");
  back(`Borrada: «${row.name}».`);
}
