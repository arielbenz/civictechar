"use server";

import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";
import { mails, sendEmail } from "@/lib/email";
import { EMAIL_RE } from "@/lib/types";

const back = (msg: string): never =>
  redirect(`/admin/admins?msg=${encodeURIComponent(msg)}`);

async function guard() {
  if (DEMO) back("En modo demo no se guardan cambios.");
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** Suma un admin y le manda un mail con cómo entrar. */
export async function addAdmin(form: FormData) {
  const admin = await guard();
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const name = String(form.get("name") ?? "")
    .trim()
    .slice(0, 80);
  if (!EMAIL_RE.test(email)) back("Revisá el email.");
  if (!name) back("Poné el nombre.");
  const [row] = await db()<{ email: string }[]>`
    insert into admins (email, name) values (${email}, ${name})
    on conflict (email) do nothing returning email::text`;
  if (!row) back(`${email} ya era admin.`);
  const m = mails.adminInvite(name, admin.name);
  const sent = await sendEmail(email, m.subject, m.text).catch(() => false);
  back(
    sent
      ? `Listo: sumaste a ${name} y le mandamos un mail con cómo entrar.`
      : `Sumaste a ${name}, pero no se pudo mandar el mail: avisale que entre por /admin/login.`,
  );
}

/** Saca a un admin: se cierran sus sesiones. No se puede sacar a uno mismo ni al último. */
export async function removeAdmin(form: FormData) {
  const admin = await guard();
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (email === admin.email.toLowerCase())
    back("No te podés sacar a vos: pedíselo a otro admin.");
  const [{ n }] = await db()<
    { n: number }[]
  >`select count(*)::int as n from admins`;
  if (n <= 1) back("Tiene que quedar al menos un admin.");
  // Las sesiones, los links y el registro de ingresos se borran en cascada.
  const [row] = await db()<{ name: string }[]>`
    delete from admins where email = ${email} returning name`;
  back(row ? `${row.name} ya no es admin.` : "Ese admin no existe.");
}
