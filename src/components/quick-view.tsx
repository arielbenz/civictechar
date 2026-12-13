"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  descOf,
  estadoLabel,
  helpLabel,
  longMonthL,
  temaLabel,
  tipoLabel,
} from "@/lib/i18n";
import type { OrgLink } from "@/lib/organizations";
import { enMarcha } from "@/lib/desafio";
import { ESTADOS, type Project, statusDotRing, tipoVars } from "@/lib/types";
import { DescText } from "./desc-text";
import { useI18n } from "./i18n-provider";
import { ProjectMark } from "./project-mark";

/**
 * Vista rápida de un proyecto: un panel a la derecha (abajo en el celular) con todo lo de la ficha,
 * para revisar la lista sin salir del mapa. Se cierra con Esc, la X o tocando afuera.
 */
export function QuickView({
  p,
  orgs,
  liked,
  likes,
  showCount = true,
  onLike,
  onClose,
}: {
  p: Project;
  orgs: OrgLink[];
  liked: boolean;
  likes: number;
  /** Con pocos votos en todo el directorio no se muestra el número (ver Explorer). */
  showCount?: boolean;
  onLike: () => void;
  onClose: () => void;
}) {
  const { lang, t, href } = useI18n();
  const q = t.quickView;
  const close = useRef<HTMLButtonElement>(null);
  const running = enMarcha(p.status);
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    // Al abrir, el foco va a la X; al cerrar, vuelve a donde estaba (el nombre de la tarjeta).
    const back = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      // Es un diálogo modal: con Tab el foco da la vuelta adentro del panel y no se va a la página de atrás.
      if (e.key !== "Tab" || !panel.current) return;
      // Solo lo visible: el "Cerrar" de abajo es del celular (oculto en escritorio) y, como último de
      // la lista, Shift+Tab desde la X intentaba ir ahí y el foco no se movía.
      const els = [
        ...panel.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ].filter((el) => el.getClientRects().length > 0);
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Mientras el diálogo está abierto, el aviso de cookies se oculta (globals.css): quedaba encima del
    // velo, sin oscurecer y clickeable, aunque el diálogo es modal.
    document.documentElement.dataset.dialog = "";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      delete document.documentElement.dataset.dialog;
      back?.focus();
    };
  }, [onClose]);

  const chip =
    "rounded-full bg-soft px-2.5 py-1.25 text-xs font-semibold text-body";

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="qv-backdrop fixed inset-0 z-60 bg-[rgba(17,24,39,0.42)]"
      />
      <aside
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="qv-title"
        className="qv-panel fixed inset-x-0 bottom-0 z-61 flex max-h-[92dvh] flex-col overflow-y-auto rounded-t-3xl border-t border-line bg-surface shadow-[0_24px_64px_rgba(17,24,39,0.28)] sm:inset-x-auto sm:top-4 sm:right-4 sm:bottom-auto sm:max-h-[calc(100vh-2rem)] sm:w-[min(540px,calc(100vw-32px))] sm:rounded-[28px] sm:border"
      >
        <div className="flex flex-col gap-5.5 p-7">
          <div className="flex items-start justify-between gap-3">
            <ProjectMark p={p} />
            <button
              ref={close}
              type="button"
              onClick={onClose}
              aria-label={q.close}
              className="grid size-10 cursor-pointer place-items-center rounded-full border-0 bg-soft text-ink hover:bg-line-soft"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div>
            <h2
              id="qv-title"
              className="font-display text-[30px] leading-[1.05] font-bold tracking-[-0.03em]"
            >
              {p.name}
            </h2>
            {orgs.length > 0 ? (
              <p className="m-0 mt-2 text-[15px] text-muted">
                {orgs.map((o, i) => (
                  <span key={o.slug}>
                    {i > 0 && ", "}
                    <Link
                      href={href(`/organizacion/${o.slug}`)}
                      className="text-muted underline decoration-faint underline-offset-3 hover:text-ink hover:decoration-current"
                    >
                      {o.name}
                    </Link>
                  </span>
                ))}
              </p>
            ) : (
              p.maker && (
                <p className="m-0 mt-2 text-[15px] text-muted">{p.maker}</p>
              )
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span
              className="tipo-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.25 text-xs font-semibold"
              style={tipoVars(p.tipo)}
            >
              <span
                aria-hidden="true"
                className="tipo-dot size-1.5 rounded-full"
              />
              {tipoLabel(lang, p.tipo)}
            </span>
            {(p.is_national || p.place) && (
              <span className={chip}>
                {p.is_national ? t.common.nationwide : p.place}
              </span>
            )}
            {p.tema && <span className={chip}>{temaLabel(lang, p.tema)}</span>}
          </div>
          <p className="m-0 text-base leading-[1.65] text-body">
            <DescText d={descOf(lang, p)} note={t.common.inSpanish} />
          </p>
          <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-3 border-y border-line-soft py-4.5 text-sm">
            <dt className="text-muted">{q.status}</dt>
            <dd className="m-0 inline-flex items-center gap-1.75 font-semibold">
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${statusDotRing(p.status)}`}
                style={{ background: ESTADOS[p.status] }}
              />
              {estadoLabel(lang, p.status)}
            </dd>
            <dt className="text-muted">{q.checked}</dt>
            <dd className="m-0 font-semibold">
              {p.reviewed_on ? longMonthL(lang, p.reviewed_on) : q.notYet}
            </dd>
            <dt className="text-muted">{q.code}</dt>
            <dd className="m-0 font-semibold">
              {p.repo_url ? (
                <a href={p.repo_url} className="text-ink">
                  {q.seeCode}
                </a>
              ) : (
                q.notKnown
              )}
            </dd>
            <dt className="text-muted">{q.data}</dt>
            <dd className="m-0 font-semibold">
              {p.open_data ? q.yes : q.notKnown}
            </dd>
          </dl>
          {/* "Avisar un cambio" a un paso, como promete el sitio: abre el formulario de la ficha. En azul
              y no en gris: aportar tiene que ser fácil (PRODUCT.md), y en gris pasaba de largo. */}
          <Link
            href={href(`/proyecto/${p.slug}?avisar=1#corregir`)}
            className="link arrow-link -mt-2 self-start text-sm font-semibold"
          >
            {q.report}{" "}
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </Link>
          {p.help_wanted.length > 0 && (
            <div className="flex flex-col gap-2.5 rounded-[18px] bg-accent-soft p-4">
              <p className="m-0 text-sm font-semibold text-ink">
                {t.common.helpWantedTitle}
              </p>
              <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                {p.help_wanted.map((h) => (
                  <li
                    key={h}
                    className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-ink"
                  >
                    {helpLabel(lang, h)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {/* El pie queda fijo abajo aunque el contenido sea largo: de menos a más importante. */}
        <div className="sticky bottom-0 mt-auto flex flex-wrap items-center gap-2.5 border-t border-line-soft bg-surface px-7 pt-4 pb-5.5">
          <button
            type="button"
            onClick={onLike}
            aria-pressed={liked}
            // Discreto, como en las tarjetas: con borde pesaba igual que "Visitar el sitio" y no se sabía
            // cuál era la acción principal.
            className={`pop inline-flex min-h-12 cursor-pointer items-center gap-1.75 rounded-full border-0 bg-transparent px-2 text-[15px] font-semibold max-sm:order-5 ${
              liked ? "text-accent" : "text-body hover:text-ink"
            }`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={liked ? 3 : 2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
            {t.common.likeLabel}
            {showCount && (
              <span className="pop-num tabular-nums">· {likes}</span>
            )}
          </button>
          {/* Una sola acción principal: "Visitar el sitio" si está en marcha (la ficha queda como link);
              si no, la ficha, que dice qué pasó, y "Visitar" baja a secundario. */}
          <Link
            href={href(`/proyecto/${p.slug}`)}
            className={
              running
                ? "link inline-flex min-h-12 items-center text-[15px] font-semibold max-sm:order-4 max-sm:w-full max-sm:justify-center"
                : "btn btn-primary min-h-12 max-sm:order-1 max-sm:flex-1"
            }
          >
            {q.full}
          </Link>
          {/* Si no está en marcha, "Visitar" baja a secundario y avisa: un proyecto pausado o archivado
              puede no andar, y no tiene que verse igual de seguro que uno activo. */}
          {p.url ? (
            <a
              href={p.url}
              className={`btn ml-auto min-h-12 max-sm:ml-0 max-sm:flex-1 ${running ? "btn-accent max-sm:order-1" : "btn-outline max-sm:order-2"}`}
              title={running ? undefined : q.mayNotWork}
            >
              {q.visit}
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M7 17 17 7M9 7h8v8" />
              </svg>
            </a>
          ) : (
            <span className="ml-auto text-[13px] text-muted max-sm:order-2">
              {q.noUrl}
            </span>
          )}
          {p.url && !running && (
            <p className="m-0 w-full text-right text-[13px] text-muted max-sm:order-3 max-sm:text-center">
              {q.mayNotWork}
            </p>
          )}
          {/* En el celular, la acción principal primero (con "Visitar" o la ficha al lado, si es botón),
              y abajo "Me sirvió" y "Cerrar" (al alcance del pulgar; la X queda arriba) en la misma fila. */}
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost ml-auto min-h-11 max-sm:order-6 sm:hidden"
          >
            {q.close}
          </button>
        </div>
      </aside>
    </>
  );
}
