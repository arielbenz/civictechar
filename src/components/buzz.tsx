import type { Lang } from "@/lib/i18n";
import { i18n } from "@/lib/i18n";
import type { Post } from "@/lib/types";

const AVATARS = [
  ["#ffedd5", "#9a3412"],
  ["#ede9fe", "#5b21b6"],
  ["#dcfce7", "#166534"],
  ["#e0f2fe", "#075985"],
  ["#fce7f3", "#9d174d"],
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .filter((c) => c && /\p{Lu}/u.test(c))
    .slice(0, 2)
    .join("") || name.slice(0, 1).toUpperCase();

function Card({ p, i, lang }: { p: Post; i: number; lang: Lang }) {
  const [bg, fg] = AVATARS[i % AVATARS.length];
  const when = p.posted_on
    ? new Intl.DateTimeFormat(lang === "en" ? "en" : "es-AR", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }).format(new Date(p.posted_on))
    : null;
  return (
    <a
      href={p.url}
      target="_blank"
      rel="noopener noreferrer"
      className="bz-card flex w-85 flex-none flex-col gap-3 rounded-[20px] border border-line bg-surface p-5 text-ink no-underline hover:text-ink"
    >
      <span className="flex items-center gap-2.5">
        <span
          className="grid size-9 flex-none place-items-center rounded-full text-sm font-bold"
          style={{ background: bg, color: fg }}
          aria-hidden="true"
        >
          {initials(p.author_name)}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold">
            {p.author_name}
          </span>
          <span className="block truncate text-[13px] text-muted">
            {[p.handle, when].filter(Boolean).join(" · ")}
          </span>
        </span>
        <svg
          className="ml-auto flex-none"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />
        </svg>
      </span>
      <span className="line-clamp-4 text-[15px] leading-normal">{p.body}</span>
    </a>
  );
}

/**
 * Barra de posts con #civictech: dos filas que se mueven en sentidos opuestos.
 * Los posts los elige un admin; con menos de 4 no se muestra.
 */
export function Buzz({
  lang,
  posts,
  demo,
}: {
  lang: Lang;
  posts: Post[];
  demo?: boolean;
}) {
  const { t } = i18n(lang);
  if (posts.length < 4) return null;
  const half = Math.ceil(posts.length / 2);
  const rows = [posts.slice(0, half), posts.slice(half)];
  return (
    <section
      aria-labelledby="buzz-title"
      className="overflow-hidden border-y border-line-soft bg-soft py-18"
    >
      <div className="mx-auto mb-7 flex max-w-310 flex-wrap items-end justify-between gap-3 px-8">
        <h2
          id="buzz-title"
          className="font-display text-[30px] font-bold tracking-[-0.03em]"
        >
          {t.buzz.title} <span className="text-accent">#civictech</span>
        </h2>
        <a
          href="https://x.com/search?q=%23civictech%20argentina"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[15px] font-semibold"
        >
          {t.buzz.more} ↗
        </a>
      </div>
      <div className="flex flex-col gap-4">
        {rows.map((row, r) => (
          <div key={r} className={`bz-row ${r ? "bz-rev" : ""}`}>
            {/* La fila va dos veces para que el loop no se note; la copia no la leen los lectores de pantalla. */}
            <div className="bz-track">
              {row.map((p, i) => (
                <Card key={p.id} p={p} i={i + r * half} lang={lang} />
              ))}
              <div className="contents" aria-hidden="true" inert>
                {row.map((p, i) => (
                  <Card key={p.id} p={p} i={i + r * half} lang={lang} />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      {demo && (
        <p className="mx-auto mt-5 max-w-310 px-8 text-[13px] text-muted">
          {t.buzz.demo}
        </p>
      )}
    </section>
  );
}
