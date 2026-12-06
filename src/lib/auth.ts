import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { DEMO, db } from "./db";
import { mails, sendEmail } from "./email";
import { countryName, describeUserAgent } from "./user-agent";

/**
 * Login del panel con link mágico:
 *  1. Pedís el link con tu email. Tu navegador recibe una cookie (`ct_login`) y, si estás en `admins`,
 *     se guarda el hash de un token que vale 15 minutos, atado al hash de esa cookie. Máximo 3 links
 *     cada 15 minutos por mail.
 *  2. El link del mail abre /admin/login/entrar, que no hace nada solo: hay que tocar "Entrar al panel".
 *     Así los filtros de correo que abren los links no gastan el token, y nadie puede dejarte
 *     logueado con su cuenta mandándote su link.
 *  3. Al confirmar, el token se usa una sola vez y solo si la cookie del paso 1 está: el link no sirve
 *     en otro navegador. Se crea una sesión (cookie httpOnly solo para /admin), se registra el ingreso
 *     y te llega un mail de aviso.
 *  4. La sesión vence a los 7 días sin uso y, como máximo, a los 30. Desde /admin/sesiones ves las
 *     abiertas y podés cerrarlas.
 * En la base solo se guardan hashes: si alguien lee la base no puede entrar.
 */

// Antes era "ct_session" en "/"; con otro nombre, la cookie vieja se ignora y vence sola.
export const SESSION_COOKIE = "ct_admin";
const LOGIN_COOKIE = "ct_login";
const LOGIN_PATH = "/admin/login";
const SESSION_MAX_DAYS = 30;
const SESSION_IDLE_DAYS = 7;
const LINK_MINUTES = 15;
const MAX_LINKS = 3;
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const secure = process.env.NODE_ENV === "production";

export const hash = (v: string) => createHash("sha256").update(v).digest("hex");
const token = () => randomBytes(32).toString("base64url");

export type Admin = { email: string; name: string };

export async function requestLogin(email: string) {
  // La cookie del navegador va siempre, sea o no admin: así no se puede deducir quién lo es.
  // Si ya hay una (pediste otro link hace un rato), se reusa y los links anteriores siguen sirviendo.
  const store = await cookies();
  const nonce = store.get(LOGIN_COOKIE)?.value || token();
  store.set(LOGIN_COOKIE, nonce, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: LOGIN_PATH,
    maxAge: LINK_MINUTES * 60,
  });

  const [admin] =
    await db()`select email from admins where email = ${email.trim().toLowerCase()}`;
  if (!admin) return; // no decimos si existe o no
  const [{ recent }] = await db()<{ recent: number }[]>`
    select count(*)::int as recent from login_tokens
    where email = ${admin.email} and created_at > now() - make_interval(mins => ${LINK_MINUTES})`;
  if (recent >= MAX_LINKS) return; // tampoco lo decimos: evita llenarle el mail a alguien

  const t = token();
  await db()`delete from login_tokens where expires_at < now() or used_at is not null`;
  await db()`insert into login_tokens (token_hash, email, expires_at, browser_hash)
             values (${hash(t)}, ${admin.email}, now() + make_interval(mins => ${LINK_MINUTES}), ${hash(nonce)})`;
  const m = mails.login(`${SITE}/admin/login/entrar?token=${t}`);
  await sendEmail(admin.email, m.subject, m.text);
}

export type LinkState = "ok" | "invalid" | "other-browser";

/** Mira el link sin usarlo: si sirve, si venció o si se abrió en otro navegador. */
export async function checkLoginLink(t: string): Promise<LinkState> {
  if (t.length < 20) return "invalid";
  const [row] = await db()<{ browser_hash: string | null }[]>`
    select browser_hash from login_tokens
    where token_hash = ${hash(t)} and used_at is null and expires_at > now()`;
  if (!row) return "invalid";
  const nonce = (await cookies()).get(LOGIN_COOKIE)?.value;
  return row.browser_hash && nonce && row.browser_hash === hash(nonce)
    ? "ok"
    : "other-browser";
}

/** Canjea el token por una sesión, solo en el navegador que lo pidió. */
export async function confirmLogin(t: string): Promise<LinkState> {
  const store = await cookies();
  const nonce = store.get(LOGIN_COOKIE)?.value;
  if (t.length < 20 || !nonce) return checkLoginLink(t);
  const [row] = await db()<{ email: string }[]>`
    update login_tokens set used_at = now()
    where token_hash = ${hash(t)} and used_at is null and expires_at > now()
      and browser_hash = ${hash(nonce)}
    returning email::text as email`;
  if (!row) return checkLoginLink(t);

  const h = await headers();
  const ua = h.get("user-agent")?.slice(0, 400) ?? null;
  const country = h.get("x-vercel-ip-country");
  const sid = token();
  await db()`insert into sessions (id_hash, email, expires_at, user_agent, country)
             values (${hash(sid)}, ${row.email}, now() + make_interval(days => ${SESSION_MAX_DAYS}), ${ua}, ${country})`;
  await db()`insert into admin_logins (email, user_agent, country)
             values (${row.email}, ${ua}, ${country})`;

  store.delete({ name: LOGIN_COOKIE, path: LOGIN_PATH });
  store.set(SESSION_COOKIE, sid, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_MAX_DAYS * 24 * 60 * 60,
  });

  // Aviso de ingreso: si no fuiste vos, te enterás en el momento.
  const [admin] = await db()<{ name: string }[]>`
    select name from admins where email = ${row.email}`;
  const when = new Date().toLocaleString("es-AR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Argentina/Buenos_Aires",
  });
  const m = mails.newLogin(
    admin?.name ?? "",
    describeUserAgent(ua),
    countryName(country),
    when,
  );
  await sendEmail(row.email, m.subject, m.text).catch(() => false);
  return "ok";
}

/** El hash de la sesión de este navegador, o null. */
export async function currentSessionHash(): Promise<string | null> {
  const sid = (await cookies()).get(SESSION_COOKIE)?.value;
  return sid ? hash(sid) : null;
}

/**
 * El admin logueado, o null. En modo demo no hay login. La sesión vale si no pasó el máximo de 30
 * días y se usó en los últimos 7; el uso se anota como mucho una vez por hora.
 * `cache` evita repetir la consulta en un mismo pedido (layout y página la piden los dos).
 */
export const currentAdmin = cache(async (): Promise<Admin | null> => {
  if (DEMO) return { email: "demo@civictech.ar", name: "Modo demo" };
  const idHash = await currentSessionHash();
  if (!idHash) return null;
  const [row] = await db()<(Admin & { touch: boolean })[]>`
    select a.email::text as email, a.name, s.last_seen_at < now() - interval '1 hour' as touch
    from sessions s join admins a on a.email = s.email
    where s.id_hash = ${idHash} and s.expires_at > now()
      and s.last_seen_at > now() - make_interval(days => ${SESSION_IDLE_DAYS})`;
  if (!row) return null;
  if (row.touch)
    await db()`update sessions set last_seen_at = now() where id_hash = ${idHash}`;
  return { email: row.email, name: row.name };
});

export type SessionInfo = {
  id_hash: string;
  created_at: string;
  last_seen_at: string;
  user_agent: string | null;
  country: string | null;
};

/** Las sesiones abiertas de un admin, de la más reciente a la más vieja. */
export async function listSessions(email: string): Promise<SessionInfo[]> {
  return db()<SessionInfo[]>`
    select id_hash, created_at::text, last_seen_at::text, user_agent, country
    from sessions
    where email = ${email} and expires_at > now()
      and last_seen_at > now() - make_interval(days => ${SESSION_IDLE_DAYS})
    order by last_seen_at desc`;
}

export async function logout() {
  const store = await cookies();
  const sid = store.get(SESSION_COOKIE)?.value;
  if (sid && !DEMO)
    await db()`delete from sessions where id_hash = ${hash(sid)}`;
  store.delete({ name: SESSION_COOKIE, path: "/admin" });
}
