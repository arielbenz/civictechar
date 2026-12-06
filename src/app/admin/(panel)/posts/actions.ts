"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";

const back = (msg?: string): never =>
  redirect(`/admin/posts${msg ? `?msg=${encodeURIComponent(msg)}` : ""}`);

async function guard() {
  if (DEMO) back("En modo demo no se guardan posts.");
  if (!(await currentAdmin())) redirect("/admin/login");
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  mdash: "—",
};
const decode = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) =>
      String.fromCodePoint(parseInt(n, 16)),
    )
    .replace(/&(\w+);/g, (m, n) => ENTITIES[n] ?? m);
const text = (html: string) =>
  decode(html.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, ""))
    .replace(/[ \t]+/g, " ")
    .trim();

/**
 * Lee un post público de X con su oEmbed (no pide cuenta ni API paga):
 * devuelve autor, usuario, texto y fecha. Si X no responde, devuelve null.
 */
async function readFromX(url: string) {
  try {
    const res = await fetch(
      `https://publish.twitter.com/oembed?omit_script=true&dnt=true&url=${encodeURIComponent(url)}`,
      { signal: AbortSignal.timeout(6000) },
    );
    if (!res.ok) return null;
    const j = (await res.json()) as {
      author_name?: string;
      author_url?: string;
      html?: string;
    };
    const p = j.html?.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1];
    const date = j.html?.match(/<a[^>]*>([^<]+)<\/a>\s*<\/blockquote>/)?.[1];
    const parsed = date ? new Date(`${date} UTC`) : null;
    return {
      author_name: j.author_name ?? "",
      handle: j.author_url ? `@${j.author_url.split("/").pop()}` : "",
      body: p ? text(p) : "",
      posted_on:
        parsed && !Number.isNaN(parsed.getTime())
          ? parsed.toISOString().slice(0, 10)
          : "",
    };
  } catch {
    return null;
  }
}

export async function addPost(form: FormData) {
  await guard();
  const url = String(form.get("url") ?? "").trim();
  if (!/^https:\/\/(x|twitter)\.com\/\w+\/status\/\d+/.test(url))
    back("Pegá el link de un post de X (x.com/usuario/status/…).");
  const typed = {
    author_name: String(form.get("author_name") ?? "").trim(),
    handle: String(form.get("handle") ?? "").trim(),
    body: String(form.get("body") ?? "").trim(),
    posted_on: String(form.get("posted_on") ?? "").trim(),
  };
  // Lo que escribiste a mano gana; lo que falta lo completa X.
  const auto = typed.author_name && typed.body ? null : await readFromX(url);
  const post = {
    author_name: typed.author_name || auto?.author_name || "",
    handle: typed.handle || auto?.handle || "",
    body: typed.body || auto?.body || "",
    posted_on: typed.posted_on || auto?.posted_on || "",
  };
  if (!post.author_name || !post.body)
    back("No pudimos leer el post desde X. Completá autor y texto a mano.");
  try {
    await db()`
      insert into posts (url, author_name, handle, body, posted_on)
      values (${url}, ${post.author_name}, ${post.handle || null}, ${post.body}, ${post.posted_on || null})
      on conflict (url) do update set author_name = excluded.author_name, handle = excluded.handle,
        body = excluded.body, posted_on = excluded.posted_on, visible = true`;
  } catch (e) {
    console.error(e);
    back("No se pudo guardar. Probá de nuevo.");
  }
  updateTag("posts");
  back("Post agregado a la home.");
}

export async function togglePost(form: FormData) {
  await guard();
  const id = String(form.get("id") ?? "");
  await db()`update posts set visible = not visible where id = ${id}`;
  updateTag("posts");
  back();
}

export async function deletePost(form: FormData) {
  await guard();
  const id = String(form.get("id") ?? "");
  await db()`delete from posts where id = ${id}`;
  updateTag("posts");
  back("Post borrado.");
}
