import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoMark, Wordmark } from "@/components/brand";
import { currentAdmin } from "@/lib/auth";
import { getPosts } from "@/lib/data";
import { DEMO, db } from "@/lib/db";
import type { Post } from "@/lib/types";
import { addPost, deletePost, togglePost } from "./actions";

export const metadata: Metadata = {
  title: "Posts de la home",
  robots: { index: false },
};

type Row = Post & { visible: boolean };

async function Posts({ searchParams }: PageProps<"/admin/posts">) {
  const msg = (await searchParams).msg;
  let rows: Row[];
  if (DEMO) {
    rows = (await getPosts()).map((p) => ({ ...p, visible: true }));
  } else {
    if (!(await currentAdmin())) {
      return (
        <main className="grid min-h-screen place-items-center bg-soft px-6">
          <Link href="/admin/login" className="font-semibold">
            Tu sesión venció: pedí un link nuevo
          </Link>
        </main>
      );
    }
    rows = await db()<Row[]>`
      select id, url, author_name, handle, body, posted_on::text, visible
      from posts order by created_at desc`;
  }
  const visible = rows.filter((r) => r.visible).length;

  return (
    <div className="min-h-screen bg-soft text-ink">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-340 flex-wrap items-center gap-6 px-8 py-4">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 font-display text-[19px] font-bold tracking-[-0.03em] text-white no-underline hover:text-white"
          >
            <LogoMark size={28} inverted />
            <Wordmark />
          </Link>
          <span className="rounded-full bg-white/12 px-3 py-1.25 text-sm font-semibold">
            Posts de la home
          </span>
          <Link href="/admin" className="btn btn-on-ink btn-sm ml-auto">
            ← Volver a moderación
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-340 items-start gap-8 px-8 pt-12 pb-24 lg:grid-cols-[400px_minmax(0,1fr)]">
        <section className="rounded-3xl bg-white p-7">
          <h1 className="font-display text-[28px] leading-[1.1] font-bold tracking-[-0.02em]">
            Sumar un post con #civictech
          </h1>
          <p className="mt-2 text-[15px] leading-normal text-muted">
            Pegá el link y lo leemos de X. Si no se puede leer, completá autor y
            texto a mano. La barra se muestra en la home con 4 posts o más.
          </p>
          {msg && (
            <p
              role="status"
              className="mt-4 rounded-xl bg-accent-soft px-4 py-3 text-sm font-semibold text-accent"
            >
              {msg}
            </p>
          )}
          <form action={addPost} className="mt-5 flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-[15px] font-semibold">
              Link del post
              <input
                name="url"
                type="url"
                required
                placeholder="https://x.com/usuario/status/…"
                className="field"
              />
            </label>
            <details className="rounded-xl border border-line px-4 py-3">
              <summary className="cursor-pointer text-sm font-semibold">
                Completar a mano (opcional)
              </summary>
              <div className="mt-3 flex flex-col gap-3">
                <input
                  name="author_name"
                  placeholder="Nombre"
                  className="field"
                />
                <input name="handle" placeholder="@usuario" className="field" />
                <textarea
                  name="body"
                  rows={3}
                  placeholder="Texto del post"
                  className="field"
                />
                <input name="posted_on" type="date" className="field" />
              </div>
            </details>
            <button className="btn btn-primary">Agregar a la home</button>
          </form>
        </section>

        <section>
          <p className="mb-4 text-sm text-muted">
            {visible} visibles de {rows.length}
            {DEMO && " · modo demo: son ejemplos y no se guardan cambios"}
          </p>
          <ul className="flex flex-col gap-3">
            {rows.map((p) => (
              <li
                key={p.id}
                className={`flex flex-wrap items-start gap-4 rounded-2xl border border-line bg-white p-5 ${p.visible ? "" : "opacity-55"}`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">
                    {p.author_name}{" "}
                    <span className="font-normal text-muted">
                      {[p.handle, p.posted_on].filter(Boolean).join(" · ")}
                    </span>
                  </p>
                  <p className="mt-1 text-[15px] leading-normal">{p.body}</p>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-[13px] text-muted"
                  >
                    Ver en X ↗
                  </a>
                </div>
                <div className="flex gap-2">
                  <form action={togglePost}>
                    <input type="hidden" name="id" value={p.id} />
                    <button className="btn btn-quiet btn-sm">
                      {p.visible ? "Ocultar" : "Mostrar"}
                    </button>
                  </form>
                  <form action={deletePost}>
                    <input type="hidden" name="id" value={p.id} />
                    <button className="btn btn-danger-outline btn-sm">
                      Borrar
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

export default function Page(props: PageProps<"/admin/posts">) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-soft text-muted">
          Cargando…
        </main>
      }
    >
      <Posts {...props} />
    </Suspense>
  );
}
