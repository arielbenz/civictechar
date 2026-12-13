"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  descOf,
  estadoLabel,
  helpLabel,
  longMonthL,
  temaLabel,
  tipoLabel,
} from "@/lib/i18n";
import {
  ESTADOS,
  type Project,
  normalize,
  statusDotRing,
  tipoVars,
} from "@/lib/types";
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
  showCount = true,
  currentProvince,
  onLike,
  orgs = [],
  onOpen,
}: {
  p: Project;
  liked: boolean;
  likes: number;
  /** Con pocos votos en todo el directorio, el número no dice nada y no se muestra (ver Explorer). */
  showCount?: boolean;
  /** La provincia que se está mirando: si el lugar del proyecto es esa misma provincia, no se repite. */
  currentProvince?: string;
  onLike: () => void;
  /** Sus organizaciones: el "Por …" lleva a la página de cada una. */
  orgs?: OrgLink[];
  /** Abre la vista rápida. Sin ella (o con Ctrl/⌘, clic del medio), el nombre lleva a la ficha. */
  onOpen?: () => void;
}) {
  // Activo y revisado este mes: el punto de estado late. El mes se mira en el navegador,
  // después de cargar, para que el HTML del servidor no dependa de la fecha.
  const month = useSyncExternalStore(noop, thisMonth, serverMonth);
  const live =
    p.status === "Activo" && !!month && p.reviewed_on?.slice(0, 7) === month;
  const { lang, t: tr, href } = useI18n();
  // Quién lo hace, en una línea bajo el nombre: la primera organización (con link a su página)
  // y "+N" si hay más; si no hay organizaciones, quien lo hizo (filtra el mapa por esa persona).
  const [org1, ...orgRest] = orgs;
  const month0 = p.reviewed_on
    ? tr.months.short[Number(p.reviewed_on.slice(5, 7)) - 1]
    : "";
  return (
    <article className="card-hover relative flex flex-col gap-5 rounded-3xl border border-line bg-surface p-7">
      <div className="flex items-center gap-3.5">
        <ProjectMark p={p} />
        <div className="min-w-0">
          <h3 className="font-display text-xl leading-[1.15] font-bold tracking-[-0.02em]">
            <Link
              href={href(`/proyecto/${p.slug}`)}
              onClick={(e) => {
                if (
                  !onOpen ||
                  e.button !== 0 ||
                  e.metaKey ||
                  e.ctrlKey ||
                  e.shiftKey ||
                  e.altKey
                )
                  return;
                e.preventDefault();
                onOpen();
              }}
              aria-haspopup="dialog"
              className="text-ink no-underline hover:underline"
            >
              {p.name}
            </Link>
          </h3>
          {org1 ? (
            // py-1 en el párrafo y en el link: el área de toque llega a 24 px sin mover nada (el -mb-1
            // descuenta el relleno de abajo); medía 16 px, solo y pegado al nombre del proyecto.
            <p
              className="m-0 -mb-1 line-clamp-2 py-1 text-[13px] text-muted"
              title={orgs.map((o) => o.name).join(", ")}
            >
              <Link
                href={href(`/organizacion/${org1.slug}`)}
                className="py-1 text-muted underline decoration-faint underline-offset-3 hover:text-ink hover:decoration-current"
              >
                {org1.name}
              </Link>
              {orgRest.length > 0 && (
                <>
                  <span aria-hidden="true" className="text-faint">
                    {" "}
                    +{orgRest.length}
                  </span>
                  {/* "+1" solo se leía "más 1": el lector de pantalla dice de qué. */}
                  <span className="sr-only">
                    {" "}
                    {tr.common.moreOrgs(orgRest.length)}
                  </span>
                </>
              )}
            </p>
          ) : p.maker && p.maker_url ? (
            // Una persona con link (su sitio, Instagram o LinkedIn): el nombre lleva a su página, con ↗
            // porque sale del sitio. El nombre del autor hace siempre lo mismo: llevar a su página, si
            // tiene; si no, es texto (antes a veces filtraba el mapa, y no se sabía qué iba a pasar).
            <p
              className="m-0 -mb-1 line-clamp-2 py-1 text-[13px] text-muted"
              title={p.maker}
            >
              <a
                href={p.maker_url}
                className="py-1 text-muted underline decoration-faint underline-offset-3 hover:text-ink hover:decoration-current"
              >
                {p.maker}
                <span aria-hidden="true" className="ml-0.5">
                  ↗
                </span>
              </a>
            </p>
          ) : p.maker ? (
            // Con title: una lista larga de autores se corta en dos líneas y así se puede leer entera.
            <p
              className="m-0 mt-1 line-clamp-2 text-[13px] text-muted"
              title={p.maker}
            >
              {p.maker}
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <span
          className="tipo-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.25 text-xs font-semibold whitespace-nowrap"
          style={tipoVars(p.tipo)}
        >
          <span
            aria-hidden="true"
            className="tipo-dot card-dot size-1.5 rounded-full"
          />
          {tipoLabel(lang, p.tipo)}
        </span>
        {/* Con una provincia elegida, "Provincia del Chaco" en cada tarjeta repetía el título: se ve solo
            si dice algo más (una ciudad). */}
        {(p.is_national ||
          (p.place && !sameProvince(p.place, currentProvince))) && (
          <span className="max-w-full truncate rounded-full bg-soft px-2.5 py-1.25 text-xs font-semibold text-body">
            {p.is_national ? tr.common.nationwide : p.place}
          </span>
        )}
        {p.tema && (
          <span className="rounded-full bg-soft px-2.5 py-1.25 text-xs font-semibold whitespace-nowrap text-body">
            {temaLabel(lang, p.tema)}
          </span>
        )}
      </div>
      <p className="m-0 flex-1 text-[15px] leading-[1.6] text-muted">
        <DescText d={descOf(lang, p)} note={tr.common.inSpanish} />
      </p>
      {p.help_wanted.length > 0 && (
        // Buscan ayuda: el título en una línea, las áreas como etiquetas chicas y, abajo, la acción.
        <div className="flex flex-col gap-3 rounded-2xl bg-accent-soft p-4">
          <p className="m-0 inline-flex items-center gap-2 text-[13px] font-semibold whitespace-nowrap text-accent">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="flex-none"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M19 8v6M22 11h-6" />
            </svg>
            {tr.common.helpWantedTitle}
          </p>
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {p.help_wanted.map((h) => (
              <li
                key={h}
                className="rounded-md bg-surface px-2 py-0.75 text-xs font-medium text-ink"
              >
                {helpLabel(lang, h)}
              </li>
            ))}
          </ul>
          <Link
            href={href(`/proyecto/${p.slug}`)}
            className="arrow-link inline-block self-start text-[13px] font-semibold text-accent no-underline hover:underline"
          >
            {/* inline-block, no flex: así el subrayado no le llega a la flecha. Sin espacio antes,
                que también se subrayaría: la separa el margen. */}
            {tr.common.wantToHelp}
            <span className="arrow ml-[0.3em]" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      )}
      {/* Pie en una línea: estado (con el mes de la última revisión) a la izquierda y el voto a la derecha.
          "Pausado · dic 2026", corto: con "revisado en" no entraba y se cortaba justo en el año, y solo
          en los estados largos (Pausado, Archivado), los que más importan. "Revisado en…" queda en el
          globo y en lo que lee el lector de pantalla. */}
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line-soft pt-4">
        <StatusTip
          tip={
            p.reviewed_on
              ? tr.common.verifiedOn(longMonthL(lang, p.reviewed_on))
              : null
          }
        >
          <span
            className={`size-1.75 flex-none rounded-full ${live ? "live-dot" : ""} ${statusDotRing(p.status)}`}
            style={{ background: ESTADOS[p.status] }}
          />
          {/* Todo el texto en un solo span: así el subrayado no se corta. Con el año en todas las
              pantallas: sin él, "nov" de hace dos años parecía reciente. */}
          {/* "revisado" para que se lea como la fecha de la revisión ("Pausado · dic 2026" parecía
              "pausado desde diciembre"; "rev." no se entendía). Lo que se ve es también lo que lee el
              lector de pantalla (WCAG 2.5.3): el mes entero está en el globo. */}
          <span className="min-w-0">
            {estadoLabel(lang, p.status)}
            {month0 &&
              ` · ${tr.common.reviewedAbbr} ${month0} ${p.reviewed_on!.slice(0, 4)}`}
          </span>
        </StatusTip>
        {/* El voto con su palabra a la vista: solo "0 ↑" no se entendía. El número entra en el
            nombre accesible (antes un aria-label lo tapaba) y se ve recién cuando hay votos. */}
        <button
          type="button"
          onClick={onLike}
          aria-pressed={liked}
          className={`pop inline-flex min-h-8 flex-none cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-1 text-[13px] font-semibold whitespace-nowrap max-sm:min-h-11 ${
            liked ? "text-accent" : "text-body hover:text-ink"
          }`}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={liked ? 3 : 2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
          {tr.common.likeLabel}
          {showCount && (
            <span
              className={`pop-num tabular-nums ${liked ? "" : "text-muted"}`}
            >
              · {likes}
            </span>
          )}
        </button>
      </div>
    </article>
  );
}

/** Si el lugar es la provincia misma ("Chaco", "Provincia del Chaco"), no una ciudad. */
function sameProvince(place: string, province?: string) {
  if (!province) return false;
  const n = (x: string) =>
    normalize(x)
      .replace(/^provincia (de |del )?/, "")
      .trim();
  return n(place) === n(province);
}

/**
 * El estado del pie, con un globo que dice cuándo se revisó por última vez. Se abre al pasar el
 * mouse, con el teclado y al tocarlo (el atributo title no se ve en el celular ni con teclado).
 */
function StatusTip({
  tip,
  children,
}: {
  tip: string | null;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) =>
      box.current && !box.current.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const cls =
    // El estado puede ocupar dos líneas y nunca se corta: "Sin novedades · revisado dic 2026" no entraba
    // al lado de "Me sirvió" en algunas tarjetas, y lo que se perdía era la fecha de la revisión.
    "inline-flex items-center gap-1.5 text-left text-xs font-semibold text-body";
  if (!tip) return <span className={`${cls} min-w-0`}>{children}</span>;
  return (
    <span
      ref={box}
      className="relative min-w-0"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-describedby={open ? id : undefined}
        // Abre (en el celular, el toque); se cierra tocando afuera, con Esc o al salir.
        onClick={() => setOpen(true)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className={`${cls} min-h-8 max-w-full cursor-pointer border-0 bg-transparent p-0 underline decoration-faint decoration-dotted underline-offset-4 max-sm:min-h-11`}
      >
        {children}
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute bottom-[calc(100%+6px)] left-0 z-10 rounded-lg bg-ink px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-on-ink shadow-[0_8px_20px_rgba(17,24,39,0.2)]"
        >
          {tip}
        </span>
      )}
    </span>
  );
}
