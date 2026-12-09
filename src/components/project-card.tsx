"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { displayHost } from "@/lib/host";
import {
  descOf,
  estadoLabel,
  helpLabel,
  shortMonthL,
  temaLabel,
  tipoLabel,
} from "@/lib/i18n";
import { TemaIcon } from "@/lib/tema-icons";
import { ESTADOS, type Project, TIPOS } from "@/lib/types";
import { DescText } from "./desc-text";
import { useI18n } from "./i18n-provider";
import { ProjectMark } from "./project-mark";

const noop = () => () => {};
const thisMonth = () => new Date().toISOString().slice(0, 7);
const serverMonth = () => "";

export function ProjectCard({
  p,
  liked,
  likes,
  onLike,
  onPickMaker,
}: {
  p: Project;
  liked: boolean;
  likes: number;
  onLike: () => void;
  onPickMaker?: () => void;
}) {
  // Activo y revisado este mes: el punto de estado late. El mes se mira en el navegador,
  // después de cargar, para que el HTML del servidor no dependa de la fecha.
  const month = useSyncExternalStore(noop, thisMonth, serverMonth);
  const live =
    p.status === "Activo" && !!month && p.reviewed_on?.slice(0, 7) === month;
  const { lang, t: tr, href } = useI18n();
  const t = p.tipo
    ? TIPOS[p.tipo]
    : { ink: "#374151", tint: "#f3f4f6", dot: "#9ca3af" };
  const host = displayHost(p.url);
  const tags = [
    {
      key: "estado",
      label: estadoLabel(lang, p.status),
      title: live ? tr.common.liveThisMonth : undefined,
      icon: (
        <span
          aria-hidden="true"
          className={`size-1.75 rounded-full ${live ? "live-dot" : ""}`}
          style={{ background: ESTADOS[p.status] }}
        />
      ),
    },
    p.tema && {
      key: "tema",
      label: temaLabel(lang, p.tema),
      icon: <TemaIcon tema={p.tema} size={13} />,
    },
    p.repo_url && { key: "code", label: tr.common.openSource },
    p.open_data && { key: "data", label: tr.common.openData },
  ].filter(Boolean) as {
    key: string;
    label: string;
    title?: string;
    icon?: React.ReactNode;
  }[];
  return (
    <article className="card-hover relative flex flex-col gap-3.5 rounded-3xl border border-line bg-surface p-7">
      <div className="flex items-center gap-3.5">
        <ProjectMark p={p} />
        <div className="min-w-0">
          {/* Quién lo hace y dónde, en una línea: el punto lleva el color del tipo. */}
          <p className="m-0 flex min-w-0 items-baseline gap-1.5 text-[11px] leading-[1.35] font-semibold tracking-[0.08em] text-muted uppercase">
            <span
              aria-hidden="true"
              className="card-dot size-1.5 flex-none -translate-y-px rounded-full"
              style={{ background: t.dot }}
            />
            <span>
              {tipoLabel(lang, p.tipo)}
              {p.place && ` · ${p.place}`}
            </span>
          </p>
          <h3 className="mt-1 min-w-0 font-display text-xl leading-[1.15] font-bold tracking-[-0.02em]">
            <Link
              href={href(`/proyecto/${p.slug}`)}
              className="text-ink no-underline hover:underline"
            >
              {p.name}
            </Link>
          </h3>
        </div>
      </div>
      <p className="m-0 flex-1 text-[15px] leading-[1.6] text-muted">
        <DescText d={descOf(lang, p)} note={tr.common.inSpanish} />
      </p>
      {tags.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {tags.map((x) => (
            <li
              key={x.key}
              title={x.title}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2 py-1 text-xs font-medium text-body"
            >
              {x.icon}
              {x.label}
            </li>
          ))}
        </ul>
      )}
      {p.help_wanted.length > 0 && (
        <div className="flex items-center gap-2 rounded-xl bg-accent-soft px-3 py-2.5 text-[13px] text-ink">
          <b className="font-semibold">{tr.common.helpWanted}</b>{" "}
          {p.help_wanted.map((h) => helpLabel(lang, h)).join(", ")}
        </div>
      )}
      {(p.maker || p.reviewed_on) && (
        <div className="flex flex-col gap-1 text-[13px] leading-normal text-faint">
          {p.maker && (
            <p className="m-0 min-w-0">
              {tr.common.by}{" "}
              {onPickMaker ? (
                <button
                  type="button"
                  onClick={onPickMaker}
                  title={tr.explorer.seeMakerProjects}
                  className="cursor-pointer border-0 bg-transparent p-0 text-left text-[13px] text-body underline underline-offset-2"
                >
                  {p.maker}
                </button>
              ) : (
                <span className="text-body">{p.maker}</span>
              )}
            </p>
          )}
          {p.reviewed_on && (
            <p className="m-0">
              {tr.common.verifiedOn(shortMonthL(lang, p.reviewed_on))}
            </p>
          )}
        </div>
      )}
      {/* El pie: el dominio, que ya dice algo del sitio (un .gob.ar, un .org), y "Me sirvió". */}
      <div className="mt-1 flex items-center justify-between gap-3 border-t border-dashed border-line pt-3.5">
        {!p.url ? (
          // Sin link la ficha no lleva a ningún lado: invitamos a quien lo conozca a pasarlo.
          <Link
            href={`${href(`/proyecto/${p.slug}`)}?avisar=link#corregir`}
            title={tr.common.addLinkTitle}
            className="arrow-link inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-muted no-underline underline-offset-[3px] hover:text-ink hover:underline"
          >
            {tr.common.addLink}
            <span aria-hidden="true" className="arrow">
              +
            </span>
          </Link>
        ) : (
          <a
            href={p.url}
            aria-label={`${tr.common.visit} ${host ?? p.name}`}
            className="arrow-link inline-flex min-w-0 items-center gap-1.5 font-mono text-[13px] text-ink no-underline underline-offset-[3px] hover:text-ink hover:underline"
          >
            <span className="truncate">{host ?? tr.common.visit}</span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden="true"
              className="arrow flex-none"
            >
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </a>
        )}
        <button
          type="button"
          onClick={onLike}
          aria-pressed={liked}
          aria-label={tr.common.likeLabel}
          className={`pop inline-flex min-h-8 flex-none cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-1 text-[13px] font-semibold ${
            liked ? "text-accent" : "text-body"
          }`}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill={liked ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 11v9H4v-9h3zm0 0 4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7" />
          </svg>
          {/* Sin votos no se muestra el número: un 0 no le dice nada a nadie. */}
          {likes > 0 && <span className="pop-num">{likes}</span>}
        </button>
      </div>
    </article>
  );
}
