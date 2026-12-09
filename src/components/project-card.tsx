"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  descOf,
  estadoLabel,
  helpLabel,
  shortMonthL,
  tipoLabel,
} from "@/lib/i18n";
import { ESTADOS, type Project, TIPOS } from "@/lib/types";
import { DescText } from "./desc-text";
import { useI18n } from "./i18n-provider";
import { ProjectMark } from "./project-mark";
import type { OrgLink } from "@/lib/organizations";

const noop = () => () => {};
const thisMonth = () => new Date().toISOString().slice(0, 7);
const serverMonth = () => "";

export function ProjectCard({
  p,
  liked,
  likes,
  onLike,
  orgs = [],
  onPickMaker,
}: {
  p: Project;
  liked: boolean;
  likes: number;
  onLike: () => void;
  /** Sus organizaciones: el "Por …" lleva a la página de cada una. */
  orgs?: OrgLink[];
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
  return (
    <article className="card-hover relative flex flex-col gap-3.5 rounded-3xl border border-line bg-surface p-7">
      <div className="flex items-center gap-3.5">
        <ProjectMark p={p} />
        <h3 className="min-w-0 font-display text-xl leading-[1.15] font-bold tracking-[-0.02em]">
          <Link
            href={href(`/proyecto/${p.slug}`)}
            className="text-ink no-underline hover:underline"
          >
            {p.name}
          </Link>
        </h3>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.25 text-xs font-semibold whitespace-nowrap"
          style={{ color: t.ink, background: t.tint }}
        >
          <span
            aria-hidden="true"
            className="card-dot size-1.5 rounded-full"
            style={{ background: t.dot }}
          />
          {tipoLabel(lang, p.tipo)}
        </span>
        {p.place && (
          <span className="max-w-full truncate rounded-full bg-soft px-2.5 py-1.25 text-xs font-semibold text-body">
            {p.place}
          </span>
        )}
      </div>
      <p className="m-0 flex-1 text-[15px] leading-[1.6] text-muted">
        <DescText d={descOf(lang, p)} note={tr.common.inSpanish} />
      </p>
      {p.help_wanted.length > 0 && (
        <div className="flex items-center gap-2 rounded-xl bg-accent-soft px-3 py-2.5 text-[13px] text-ink">
          <b className="font-semibold">{tr.common.helpWanted}</b>{" "}
          {p.help_wanted.map((h) => helpLabel(lang, h)).join(", ")}
        </div>
      )}
      <div className="mt-1 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-3.5">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-muted"
              title={live ? tr.common.liveThisMonth : undefined}
            >
              <span
                className={`size-1.75 rounded-full ${live ? "live-dot" : ""}`}
                style={{ background: ESTADOS[p.status] }}
              />
              {estadoLabel(lang, p.status)}
            </span>
            <button
              type="button"
              onClick={onLike}
              aria-pressed={liked}
              aria-label={tr.common.likeLabel}
              className={`pop inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-1 text-[13px] font-semibold ${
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
          </span>
        </div>
        {(orgs.length > 0 || p.maker || p.reviewed_on) && (
          <div className="flex flex-col gap-1 border-t border-line-soft pt-3 text-[13px] text-faint">
            {(orgs.length > 0 || p.maker) && (
              <p className="m-0 min-w-0">
                {tr.common.by}{" "}
                {orgs.length > 0 ? (
                  orgs.map((o, i) => (
                    <span key={o.slug}>
                      {i > 0 &&
                        (i === orgs.length - 1 ? ` ${tr.common.and} ` : ", ")}
                      <Link
                        href={href(`/organizacion/${o.slug}`)}
                        className="text-body underline underline-offset-2"
                      >
                        {o.name}
                      </Link>
                    </span>
                  ))
                ) : onPickMaker ? (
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
      </div>
    </article>
  );
}
