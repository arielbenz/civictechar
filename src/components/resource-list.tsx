"use client";

import Image from "next/image";
import { useState } from "react";
import { useI18n } from "./i18n-provider";

/** `img`: miniatura copiada en public/recursos (así no hay pedidos a terceros al abrir la página). */
export type Video = {
  t: string;
  d: string;
  src: string;
  url: string;
  img?: string;
};
export type Resource = { t: string; d: string; tag: string; url: string };
export type ResourceGroup = {
  key: "data" | "guides" | "community";
  title: string;
  sub: string;
  items: Resource[];
};

const ICONS: Record<ResourceGroup["key"], React.ReactNode> = {
  data: (
    <>
      <ellipse cx="12" cy="6" rx="8" ry="3" />
      <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </>
  ),
  guides: (
    <path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Zm0 16a2 2 0 0 1 2-2h12v2H6M9 7h6M9 11h4" />
  ),
  community: (
    <path d="M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 9v-1a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
  ),
};

/**
 * Fondo de cada tarjeta mientras carga la miniatura (o si un video no tiene). Funciona como una imagen,
 * así que no cambia en modo oscuro (el texto y el botón son blancos sobre fondo saturado).
 */
const VIDEO_BG = ["bg-accent", "bg-[#c2410c]", "bg-[#0e7490]"];

type Tab = "all" | "videos" | ResourceGroup["key"];

/** Recursos con filtro por tipo: videos, datos, guías y comunidad. */
export function ResourceList({
  videos,
  groups,
}: {
  videos: Video[];
  groups: ResourceGroup[];
}) {
  const { t } = useI18n();
  const r = t.recursos;
  const [tab, setTab] = useState<Tab>("all");
  const total = videos.length + groups.reduce((a, g) => a + g.items.length, 0);
  const tabs: [Tab, string, number][] = [
    ["all", r.all, total],
    ["videos", r.videos, videos.length],
    ...groups.map((g): [Tab, string, number] => [
      g.key,
      g.title,
      g.items.length,
    ]),
  ];

  return (
    <>
      <div
        role="group"
        aria-label={r.filterLabel}
        className="mt-12 flex flex-wrap gap-2.5"
      >
        {tabs.map(([k, label, n]) => (
          <button
            key={k}
            type="button"
            aria-pressed={tab === k}
            onClick={() => setTab(k)}
            className={`btn btn-sm min-h-11 gap-2 px-4.5 ${tab === k ? "btn-primary" : "btn-outline"}`}
          >
            {label}
            <span className="text-[13px] font-medium opacity-70">{n}</span>
          </button>
        ))}
      </div>

      {(tab === "all" || tab === "videos") && (
        <section className="mt-18">
          <h2 className="m-0 font-display text-3xl font-bold tracking-[-0.025em]">
            {r.videos}
          </h2>
          <ul className="m-0 mt-7 grid list-none gap-7 p-0 min-[900px]:grid-cols-3">
            {videos.map((v, i) => (
              <li key={v.url}>
                <a
                  href={v.url}
                  className="group flex flex-col gap-3.5 text-ink no-underline"
                >
                  <span
                    className={`relative flex aspect-video items-end overflow-hidden rounded-3xl p-5 ${VIDEO_BG[i % VIDEO_BG.length]}`}
                  >
                    {v.img && (
                      <>
                        <Image
                          src={v.img}
                          alt=""
                          fill
                          sizes="(min-width: 900px) 33vw, 100vw"
                          className="object-cover"
                        />
                        {/* Oscurece abajo para que se lea la etiqueta. */}
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 bg-linear-to-t from-black/45 to-transparent to-50%"
                        />
                      </>
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 left-1/2 grid size-16 -translate-1/2 place-items-center rounded-full bg-white shadow-lg transition-transform group-hover:scale-108 motion-reduce:transition-none"
                    >
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="#111827"
                      >
                        <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
                      </svg>
                    </span>
                    <span className="relative rounded-full bg-black/35 px-2.5 py-1 text-[13px] font-semibold text-white">
                      {v.src}
                    </span>
                  </span>
                  <span className="font-display text-[21px] leading-[1.2] font-bold tracking-[-0.015em] group-hover:underline">
                    {v.t}
                  </span>
                  <span className="text-[15px] leading-[1.55] text-muted">
                    {v.d}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {videos.some((v) => v.img) && (
            <p className="mt-4 mb-0 text-[13px] text-faint">{r.videoCredit}</p>
          )}
        </section>
      )}

      {groups
        .filter((g) => tab === "all" || tab === g.key)
        .map((g) => (
          <section key={g.key} className="mt-20">
            <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
              <h2 className="m-0 font-display text-3xl font-bold tracking-[-0.025em]">
                {g.title}
              </h2>
              <span className="text-[15px] text-faint">{g.sub}</span>
            </div>
            <ul className="m-0 mt-4 list-none border-t border-line-soft p-0">
              {g.items.map((it) => (
                <li key={it.url} className="border-b border-line-soft">
                  <a
                    href={it.url}
                    className="grid grid-cols-[44px_1fr] items-center gap-4.5 rounded-2xl px-2 py-5 text-ink no-underline hover:bg-soft sm:grid-cols-[44px_1fr_auto]"
                  >
                    <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent">
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        {ICONS[g.key]}
                      </svg>
                    </span>
                    <span>
                      <span className="block text-[17px] font-semibold">
                        {it.t}
                      </span>
                      <span className="mt-1 block text-[15px] leading-[1.5] text-muted">
                        {it.d}
                      </span>
                    </span>
                    <span className="col-start-2 justify-self-start rounded-full bg-soft px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-muted sm:col-start-auto">
                      {it.tag}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </>
  );
}
