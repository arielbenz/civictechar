"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { toggleLike } from "@/app/actions";
import { cityDots, pointKey } from "@/lib/cities";
import { PROVINCE_SHAPES } from "@/lib/geo";
import { countOf, estadoLabel, temaLabel, tipoLabel } from "@/lib/i18n";
import {
  ESTADOS,
  type Portal,
  type Project,
  TIPOS,
  normalize,
} from "@/lib/types";
import {
  type SavedCounts,
  loadVoter,
  markVoter,
  rememberCount,
  shownCount,
} from "@/lib/voter";
import { useI18n } from "./i18n-provider";
import { ProjectCard } from "./project-card";
import { ShareProvince } from "./share-province";

/** Escala de color por cantidad de proyectos. Los colores están en globals.css (cambian en modo oscuro). */
const RAMP = (c: number) => (c === 0 ? 0 : c <= 2 ? 1 : c <= 5 ? 2 : 3);
const ALL = "todas";

type Toggle = "activos" | "codigo" | "ayuda";
const TOGGLES: [Toggle, (p: Project) => boolean][] = [
  ["activos", (p) => p.status === "Activo"],
  ["codigo", (p) => !!p.repo_url],
  ["ayuda", (p) => p.help_wanted.length > 0],
];

const selectCls =
  "h-12.5 w-full rounded-[14px] border-[1.5px] border-line bg-surface px-3.5 text-base text-ink box-border";
const labelCls =
  "flex min-w-0 flex-col gap-2 text-[13px] font-medium text-muted";

const SEL_ICONS = {
  pin: (
    <>
      <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  tag: (
    <>
      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
      <circle cx="7.5" cy="7.5" r="1.2" />
    </>
  ),
  people: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
    </>
  ),
};

/** Select de filtro: ícono a la izquierda, flecha propia y marca cuando filtra algo. */
function FilterSelect({
  icon,
  active,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  icon: keyof typeof SEL_ICONS;
  active: boolean;
}) {
  return (
    <span className="sel-wrap" data-on={active}>
      <select {...props} className="sel" />
      <svg
        className="sel-ic"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {SEL_ICONS[icon]}
      </svg>
      <svg
        className="sel-chev"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  );
}

const PER_PAGE = 12;

/** Pone (o saca) ?pagina= en la URL sin recargar. `push` suma una entrada al historial. */
function setUrlPage(n: number, push = false) {
  const u = new URL(location.href);
  if (n > 1) u.searchParams.set("pagina", String(n));
  else u.searchParams.delete("pagina");
  if (u.href === location.href) return;
  if (push) history.pushState(history.state, "", u);
  else history.replaceState(history.state, "", u);
}

export function Explorer({
  projects,
  portals,
  initialProvince = ALL,
}: {
  projects: Project[];
  portals: Portal[];
  initialProvince?: string;
}) {
  const { lang, t, href } = useI18n();
  const e = t.explorer;
  const toggleLabel: Record<Toggle, string> = {
    activos: e.onlyActive,
    codigo: e.openSource,
    ayuda: e.helpWanted,
  };
  const words = t.common.project;
  const [sel, setSel] = useState(initialProvince);
  const [hover, setHover] = useState<string | null>(null);
  // El punto de la ciudad de la ficha que tiene el mouse encima ("x,y").
  const [hoverPlace, setHoverPlace] = useState("");
  const [q, setQ] = useState("");
  const [tema, setTema] = useState("todos");
  const [tipo, setTipo] = useState("Todos");
  // En el celular los filtros (menos la búsqueda) van plegados: si no, ocupan una pantalla entera
  // antes del primer proyecto.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [who, setWho] = useState("");
  const [fl, setFl] = useState<Partial<Record<Toggle, boolean>>>({});
  const [liked, setLiked] = useState<Record<string, true>>({});
  const [counts, setCounts] = useState<SavedCounts>({});
  const [, startTransition] = useTransition();
  // Animación de entrada del mapa: "done" en el servidor (se ve completo sin JS),
  // "pre" escondido hasta que entra en pantalla, "in" mientras se arma.
  const [mapPhase, setMapPhase] = useState<"pre" | "in" | "done">("done");
  const mapRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = mapRef.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setMapPhase("in");
        timer = window.setTimeout(() => setMapPhase("done"), 2200);
      },
      { threshold: 0.25 },
    );
    // Solo si todavía no está a la vista: si ya se ve, no lo escondemos.
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight) {
      setMapPhase("pre");
      io.observe(el);
    }
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const v = loadVoter();
    // Estado que solo existe en el navegador: se lee una vez al montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLiked(v.likes);
    setCounts(v.counts);
  }, []);

  const located = useMemo(
    () => projects.filter((p) => p.province_id),
    [projects],
  );
  // Orden de norte a sur para que el mapa se arme de arriba hacia abajo.
  const northToSouth = useMemo(() => {
    const top = (d: string) =>
      Math.min(
        ...Array.from(d.matchAll(/[\d.]+,([\d.]+)/g), (m) => Number(m[1])),
      );
    const ids = [...PROVINCE_SHAPES]
      .sort((a, b) => top(a.d) - top(b.d))
      .map((p) => p.id);
    return (id: string) => ids.indexOf(id);
  }, []);
  const national = useMemo(
    () => projects.filter((p) => p.is_national),
    [projects],
  );
  const count = useMemo(() => {
    const m: Record<string, number> = {};
    located.forEach((p) => (m[p.province_id!] = (m[p.province_id!] || 0) + 1));
    return (id: string) => m[id] || 0;
  }, [located]);
  const nameOf = (id: string) =>
    PROVINCE_SHAPES.find((p) => p.id === id)?.name ?? t.common.allArgentina;

  const pickProvince = (id: string, keepWho = false) => {
    setSel(id);
    setTipo("Todos");
    if (!keepWho) setWho("");
    // Link compartible sin recargar la página.
    window.history.replaceState(
      null,
      "",
      href(id === ALL ? "/#mapa" : `/provincia/${id}`),
    );
  };

  // Las provincias del mapa son links reales (los buscadores los siguen), pero el clic común filtra sin recargar.
  // Con Ctrl/Cmd/Shift o botón del medio se deja que el navegador abra el link.
  const onMapClick = (e: React.MouseEvent, id: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    pickProvince(sel === id ? ALL : id);
  };

  const qn = normalize(q.trim());
  // En todo el país entran todos (también los nacionales sin provincia), así el total coincide con el del inicio.
  const inSel = projects.filter(
    (p) =>
      (sel === ALL || p.province_id === sel) &&
      (tema === "todos" || p.tema === tema) &&
      (!who || p.maker === who) &&
      (!qn ||
        normalize(
          [
            p.name,
            p.tema,
            p.maker,
            p.place,
            p.description,
            p.description_en,
          ].join(" "),
        ).includes(qn)),
  );
  const tipos = [
    "Todos",
    ...Object.keys(TIPOS).filter((t) => inSel.some((p) => p.tipo === t)),
  ];
  const tsel = tipos.includes(tipo) ? tipo : "Todos";
  const byTipo = inSel.filter((p) => tsel === "Todos" || p.tipo === tsel);
  // Primero los que tienen link: los que no, se pueden visitar recién cuando alguien nos lo pase.
  const shown = byTipo
    .filter((p) => TOGGLES.every(([k, f]) => !fl[k] || f(p)))
    .sort((a, b) => Number(!a.url) - Number(!b.url));
  // Un punto por ciudad con proyectos de lo que se está viendo. Caen después de las provincias.
  const dots = cityDots(shown);
  const hoverDot = dots.find((d) => d.key === hoverPlace);

  // Paginación: 12 fichas por página. Cualquier cambio de filtro vuelve a la primera.
  const filterKey = [
    sel,
    tema,
    tipo,
    q.trim(),
    who,
    ...TOGGLES.map(([k]) => (fl[k] ? k : "")),
  ].join("|");
  const [pg, setPg] = useState({ key: filterKey, n: 1 });
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const page = pg.key === filterKey ? Math.min(pg.n, pages) : 1;
  const pageItems = shown.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const listTop = useRef<HTMLDivElement>(null);
  const keyRef = useRef(filterKey);
  useEffect(() => {
    keyRef.current = filterKey;
  }, [filterKey]);

  // La página va en la URL (?pagina=3) para poder compartirla y volver con "atrás".
  useEffect(() => {
    const read = () => {
      const n = Number(new URLSearchParams(location.search).get("pagina"));
      setPg({ key: keyRef.current, n: Number.isInteger(n) && n > 1 ? n : 1 });
    };
    read();
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, []);
  useEffect(() => {
    setUrlPage(page);
  }, [page]);

  const goPage = (n: number) => {
    setUrlPage(n, true);
    setPg({ key: filterKey, n });
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    listTop.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  };
  const temas = Array.from(
    new Set(projects.map((p) => p.tema).filter(Boolean) as string[]),
  ).sort((a, b) => a.localeCompare(b, "es"));

  const chips = [
    ...(sel !== ALL
      ? [{ label: nameOf(sel), remove: () => pickProvince(ALL) }]
      : []),
    ...(tema !== "todos"
      ? [{ label: temaLabel(lang, tema), remove: () => setTema("todos") }]
      : []),
    ...(tsel !== "Todos"
      ? [
          {
            label: tipoLabel(lang, tsel as Project["tipo"]),
            remove: () => setTipo("Todos"),
          },
        ]
      : []),
    ...(q.trim() ? [{ label: `“${q.trim()}”`, remove: () => setQ("") }] : []),
    ...TOGGLES.filter(([k]) => fl[k]).map(([k]) => ({
      label: toggleLabel[k],
      remove: () => setFl({ ...fl, [k]: false }),
    })),
  ];
  // Los filtros plegados en el celular: cuántos hay activos (sin contar la búsqueda, que queda a la vista).
  const activeFilters = chips.length - (q.trim() ? 1 : 0);
  const folded = filtersOpen ? "" : "max-sm:hidden";
  // El chip se achica antes de desaparecer; con "reducir movimiento" se saca al instante.
  const [leaving, setLeaving] = useState<string[]>([]);
  const removeChip = (label: string, remove: () => void) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return remove();
    setLeaving((l) => [...l, label]);
    setTimeout(() => {
      remove();
      setLeaving((l) => l.filter((x) => x !== label));
    }, 160);
  };
  // Saca búsqueda y filtros pero deja la provincia elegida.
  const clearFilters = () => {
    setQ("");
    setTema("todos");
    setTipo("Todos");
    setWho("");
    setFl({});
  };
  const clearAll = () => {
    pickProvince(ALL);
    setTema("todos");
    setQ("");
    setFl({});
  };

  // El número de la página puede venir de la caché de antes del voto: se guarda el que vio
  // la persona (y después el que confirma el servidor) para que no vuelva atrás al recargar.
  const likesOf = (p: Project) =>
    shownCount(p.likes, !!liked[p.id], counts[`likes:${p.id}`]);
  const like = (p: Project) => {
    const on = !liked[p.id];
    const next = { ...liked };
    if (on) next[p.id] = true;
    else delete next[p.id];
    setLiked(next);
    const v = markVoter("likes", p.id, on);
    setCounts(
      rememberCount("likes", p.id, Math.max(0, likesOf(p) + (on ? 1 : -1))),
    );
    startTransition(async () => {
      const r = await toggleLike(p.id, v.id);
      if (r.ok && r.count !== undefined)
        setCounts(rememberCount("likes", p.id, r.count));
    });
  };

  const fillFor = (id: string) =>
    id === sel ? "map-sel" : `map-r${RAMP(count(id))}`;
  const shapes = PROVINCE_SHAPES.filter((p) => p.id !== "caba");
  const lifted = [sel, hover]
    .filter(
      (id, i, a): id is string =>
        !!id && id !== ALL && id !== "caba" && a.indexOf(id) === i,
    )
    .sort((a, b) => Number(a === sel) - Number(b === sel))
    .map((id) => ({
      id,
      d: PROVINCE_SHAPES.find((p) => p.id === id)!.d,
      fill: id === sel ? "map-sel" : `map-u${RAMP(count(id))}`,
    }));
  const hc = hover ? count(hover) : 0;
  const provPortals =
    sel === ALL ? [] : portals.filter((p) => p.province_id === sel && p.url);

  return (
    <section
      id="mapa"
      className="mx-auto max-w-310 scroll-mt-6 px-8 pt-6 pb-32"
    >
      <div>
        <p className="mb-2 text-sm text-muted">
          {sel === ALL
            ? e.showingAll(projects.length - national.length, national.length)
            : e.inProvince(countOf(inSel.length, words))}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2
            key={sel}
            className="swap-in font-display text-[44px] leading-none font-bold tracking-[-0.03em]"
          >
            {nameOf(sel)}
          </h2>
          {sel !== ALL && (
            <ShareProvince
              key={`share-${sel}`}
              id={sel}
              name={nameOf(sel)}
              count={count(sel)}
              className="share-below"
            />
          )}
        </div>
      </div>

      <div
        role="search"
        className="mt-7 flex flex-col gap-5 rounded-3xl bg-soft p-6"
      >
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
          <label className={`${labelCls} sm:col-span-2 lg:col-span-1`}>
            {e.search}
            <span className="relative block">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6b7280"
                strokeWidth="2.4"
                strokeLinecap="round"
                aria-hidden="true"
                className="absolute top-4 left-3.5"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                name="q"
                autoComplete="off"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={e.searchPh}
                className={`${selectCls} pl-10.5`}
              />
            </span>
          </label>
          <label className={`${labelCls} ${folded}`}>
            {e.province}
            <FilterSelect
              icon="pin"
              name="provincia"
              active={sel !== ALL}
              value={sel}
              onChange={(e) => pickProvince(e.target.value)}
            >
              <option value={ALL}>{t.common.allArgentina}</option>
              {[...PROVINCE_SHAPES]
                .sort((a, b) => a.name.localeCompare(b.name, "es"))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {count(p.id) ? ` (${count(p.id)})` : ""}
                  </option>
                ))}
            </FilterSelect>
          </label>
          <label className={`${labelCls} ${folded}`}>
            {e.tema}
            <FilterSelect
              icon="tag"
              name="tema"
              active={tema !== "todos"}
              value={tema}
              onChange={(e) => setTema(e.target.value)}
            >
              <option value="todos">{e.allTemas}</option>
              {temas.map((tm) => (
                <option key={tm} value={tm}>
                  {temaLabel(lang, tm)} (
                  {projects.filter((p) => p.tema === tm).length})
                </option>
              ))}
            </FilterSelect>
          </label>
          <label className={`${labelCls} ${folded}`}>
            {e.who}
            <FilterSelect
              icon="people"
              name="quien"
              active={tsel !== "Todos"}
              value={tsel}
              onChange={(e) => setTipo(e.target.value)}
            >
              {tipos.map((tp) => (
                <option key={tp} value={tp}>
                  {tp === "Todos"
                    ? e.all
                    : tipoLabel(lang, tp as Project["tipo"])}{" "}
                  (
                  {tp === "Todos"
                    ? inSel.length
                    : inSel.filter((p) => p.tipo === tp).length}
                  )
                </option>
              ))}
            </FilterSelect>
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-4">
          <button
            type="button"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="btn btn-outline btn-sm sm:hidden"
          >
            {filtersOpen ? e.hideFilters : e.showFilters}
            {!filtersOpen && activeFilters > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-ink text-[11px] text-on-ink">
                {activeFilters}
              </span>
            )}
          </button>
          <div
            role="group"
            aria-label={e.extraFilters}
            className={`flex flex-wrap items-center gap-x-5 gap-y-1 ${folded}`}
          >
            {TOGGLES.map(([k, f]) => (
              <button
                key={k}
                type="button"
                aria-pressed={!!fl[k]}
                onClick={() => setFl({ ...fl, [k]: !fl[k] })}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-[15px] font-medium text-ink"
              >
                <span
                  className="box-border grid size-4.5 place-items-center rounded-md border-[1.5px]"
                  style={{
                    borderColor: fl[k] ? "var(--color-ink)" : "#9ca3af",
                    background: fl[k]
                      ? "var(--color-ink)"
                      : "var(--color-surface)",
                  }}
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--color-surface)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                {toggleLabel[k]}{" "}
                <span className="text-muted">{byTipo.filter(f).length}</span>
              </button>
            ))}
          </div>
          <span role="status" className="font-display text-[17px] font-bold">
            {countOf(shown.length, words)}
          </span>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => removeChip(c.label, c.remove)}
              aria-label={e.removeFilter(c.label)}
              className={`chip ${leaving.includes(c.label) ? "chip-out" : ""} btn btn-primary btn-sm min-h-9 px-3 font-medium`}
            >
              {c.label}
              <span aria-hidden="true" className="opacity-70">
                ✕
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={clearAll}
            className="link-quiet min-h-9 cursor-pointer border-0 bg-transparent px-2.5 text-sm font-semibold decoration-current"
          >
            {e.clearAll}
          </button>
        </div>
      )}

      <div className="mt-14 flex flex-col items-stretch gap-18 min-[900px]:flex-row min-[900px]:items-start">
        <div className="box-border w-full flex-none rounded-[28px] bg-soft px-5 pt-5 pb-4 min-[900px]:sticky min-[900px]:top-4 min-[900px]:w-115">
          <div className="flex min-h-9 items-center justify-between gap-3 px-1.5">
            <span className="font-display text-[17px] font-bold">
              {hover ? nameOf(hover) : e.pickProvince}
            </span>
            <span className="text-[13px] text-muted">
              {hover ? (
                countOf(hc, words)
              ) : (
                <>
                  {/* Con mouse, "Pasá el mouse…"; en pantallas táctiles no hay mouse. */}
                  <span className="hidden [@media(hover:hover)]:inline">
                    {e.hoverHint}
                  </span>
                  <span className="[@media(hover:hover)]:hidden">
                    {e.tapHint}
                  </span>
                </>
              )}
            </span>
          </div>
          <svg
            ref={mapRef}
            className={`map-3d block h-auto max-h-205 w-full overflow-visible max-sm:max-h-[46vh] ${mapPhase === "done" ? "" : `map-${mapPhase}`}`}
            viewBox="0 -10 440 1010"
            role="group"
            aria-label={e.mapLabel}
            onMouseLeave={() => {
              setHover(null);
              setHoverPlace("");
            }}
          >
            <g
              className="map-ext"
              transform="translate(0 12)"
              aria-hidden="true"
              style={{ pointerEvents: "none" }}
            >
              {shapes.map((p) => (
                <path key={p.id} d={p.d} className="map-ext1" strokeWidth={1} />
              ))}
            </g>
            <g
              className="map-ext"
              transform="translate(0 6)"
              aria-hidden="true"
              style={{ pointerEvents: "none" }}
            >
              {shapes.map((p) => (
                <path key={p.id} d={p.d} className="map-ext2" strokeWidth={1} />
              ))}
            </g>
            {shapes.map((p) => (
              <a
                key={p.id}
                href={href(`/provincia/${p.id}`)}
                aria-label={p.name}
                tabIndex={-1}
                onClick={(e) => onMapClick(e, p.id)}
              >
                <path
                  className={`map-prov ${fillFor(p.id)}`}
                  d={p.d}
                  strokeWidth={1.1}
                  strokeLinejoin="round"
                  style={
                    {
                      "--d": `${northToSouth(p.id) * 55}ms`,
                    } as React.CSSProperties
                  }
                  onMouseEnter={() => setHover(p.id)}
                />
              </a>
            ))}
            {lifted.map((l) => (
              <g key={l.id}>
                <path className={`map-wall ${l.fill}`} d={l.d} />
                <path
                  className={`map-lift ${l.fill}`}
                  d={l.d}
                  strokeWidth={1.4}
                  strokeLinejoin="round"
                />
              </g>
            ))}
            {/* <a> común y no <Link>: está dentro del SVG y el clic no navega, solo filtra (ver onMapClick). */}
            <a
              href={href("/provincia/caba")}
              aria-label="Ciudad de Buenos Aires"
              tabIndex={-1}
              onClick={(e) => onMapClick(e, "caba")}
            >
              <circle
                className={`map-prov map-caba ${fillFor("caba")}`}
                cx={330}
                cy={334}
                r={7}
                strokeWidth={2}
                onMouseEnter={() => setHover("caba")}
              />
            </a>
            <g aria-hidden="true" style={{ pointerEvents: "none" }}>
              {hoverDot && (
                <circle
                  key={`h${hoverDot.key}`}
                  className="map-halo"
                  cx={hoverDot.x}
                  cy={hoverDot.y}
                  r={5.5}
                />
              )}
              {dots.map((d, i) => {
                const on = d.key === hoverPlace;
                return (
                  <circle
                    key={d.key}
                    className={`map-dot ${on ? "map-dot-on" : ""}`}
                    cx={d.x}
                    cy={d.y}
                    r={on ? 5.5 : 3.2 + Math.min(3, Math.sqrt(d.count))}
                    strokeWidth={1.6}
                    style={
                      {
                        "--dd": `${PROVINCE_SHAPES.length * 55 + 450 + i * 35}ms`,
                      } as React.CSSProperties
                    }
                  />
                );
              })}
              {hoverDot && (
                <CityPin
                  x={hoverDot.x}
                  y={hoverDot.y}
                  label={`${hoverDot.name} · ${hoverDot.count}`}
                />
              )}
            </g>
            <text
              x={342}
              y={322}
              fontFamily="Inter, sans-serif"
              fontSize={12}
              fontWeight={600}
              className="fill-ink"
            >
              CABA
            </text>
            <text
              x={352}
              y={868}
              fontFamily="Inter, sans-serif"
              fontSize={11}
              className="fill-muted"
            >
              {e.malvinas}
            </text>
          </svg>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 px-1.5 pt-2.5 text-xs text-muted">
            {[
              [0, e.legendNone],
              [1, "1–2"],
              [2, "3–5"],
              [3, e.legendMany],
            ].map(([c, l]) => (
              <span key={c} className="inline-flex items-center gap-1.5">
                <span className={`size-3 rounded-[3px] swatch-r${c}`} />
                {l}
              </span>
            ))}
          </div>
        </div>

        <div className="min-w-0 flex-[1_1_560px]">
          {who && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-ink px-5.5 py-4.5 text-on-ink">
              <span className="text-[15px]">
                {e.profile} · <b className="font-display text-lg">{who}</b> ·{" "}
                {countOf(inSel.length, words)}
              </span>
              <button
                type="button"
                onClick={() => setWho("")}
                className="btn btn-on-ink btn-sm px-3.5"
              >
                {e.seeAll}
              </button>
            </div>
          )}

          {sel !== ALL && (
            <div className="mb-7 flex flex-wrap items-center gap-x-3.5 gap-y-2.5 rounded-[18px] border border-line px-5.5 py-5">
              <span className="inline-flex items-center gap-2 text-sm font-semibold">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <ellipse cx="12" cy="6" rx="7" ry="3" />
                  <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
                </svg>
                {e.openDataFor(nameOf(sel))}
              </span>
              {[
                ...provPortals.map((p) => ({ n: p.name, href: p.url! })),
                { n: e.nationPortal, href: "https://datos.gob.ar" },
              ].map((o) => (
                <a
                  key={o.href}
                  href={o.href}
                  className="rounded-full bg-soft px-3 py-1.5 text-sm font-medium no-underline"
                >
                  {o.n} ↗
                </a>
              ))}
            </div>
          )}

          {/* La key cambia con los filtros: las fichas se vuelven a montar y entran escalonadas. */}
          <div
            key={[
              sel,
              tema,
              tsel,
              qn,
              who,
              ...TOGGLES.map(([k]) => (fl[k] ? k : "")),
              page,
            ].join("|")}
            ref={listTop}
            className="grid scroll-mt-6 grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-7"
          >
            {pageItems.map((p, i) => (
              <div
                key={p.id}
                className="reveal"
                style={{ "--j": i % 2 } as React.CSSProperties}
                onMouseEnter={() => {
                  if (p.province_id) setHover(p.province_id);
                  setHoverPlace(pointKey(p));
                }}
                onMouseLeave={() => {
                  setHover(null);
                  setHoverPlace("");
                }}
              >
                <div
                  className="card-in h-full [&>article]:h-full"
                  style={{ "--i": Math.min(i, 12) } as React.CSSProperties}
                >
                  <ProjectCard
                    p={p}
                    liked={!!liked[p.id]}
                    likes={likesOf(p)}
                    onLike={() => like(p)}
                    onPickMaker={() => {
                      setWho(p.maker!);
                      pickProvince(ALL, true);
                      setTema("todos");
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {pages > 1 && (
            <Pagination
              page={page}
              pages={pages}
              from={(page - 1) * PER_PAGE + 1}
              to={Math.min(page * PER_PAGE, shown.length)}
              total={shown.length}
              onGo={goPage}
            />
          )}

          {shown.length === 0 &&
            // "Sumá el primero" solo si la provincia de verdad no tiene proyectos; si no, es la búsqueda o un filtro.
            (sel !== ALL && count(sel) === 0 ? (
              <div className="rounded-[20px] border-[1.5px] border-dashed border-field px-7 py-10 text-center">
                <p className="m-0 font-display text-[22px] font-bold">
                  {e.emptyTitle(nameOf(sel))}
                </p>
                <p className="mx-auto mt-2 mb-4.5 max-w-[40ch] text-[15px] text-muted">
                  {e.emptyText}
                </p>
                <Link href={href("/sumar")} className="btn btn-accent">
                  {e.emptyCta}
                </Link>
              </div>
            ) : (
              <div className="rounded-[20px] border-[1.5px] border-dashed border-field px-7 py-10 text-center">
                <p className="m-0 font-display text-[22px] font-bold break-words">
                  {q.trim() ? e.noMatchQuery(q.trim()) : e.noMatch}
                </p>
                <p className="mx-auto mt-2 mb-4.5 max-w-[44ch] text-[15px] text-muted">
                  {sel !== ALL && `${e.noMatchIn(nameOf(sel))} `}
                  {e.noMatchText}
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="btn btn-primary"
                >
                  {q.trim() && !who && chips.length === (sel !== ALL ? 2 : 1)
                    ? e.clearSearch
                    : e.clearFilters}
                </button>
              </div>
            ))}

          <div className="mt-18">
            <h3 className="mb-1 font-display text-[22px] font-bold">
              {e.nationalTitle}
            </h3>
            <p className="mb-4 text-[15px] text-muted">{e.nationalText}</p>
            <div className="flex flex-wrap gap-2">
              {national.map((p) => {
                const inner = (
                  <>
                    {/* El punto es el estado, como en las tarjetas (antes era siempre verde). */}
                    <span
                      className="size-2 rounded-full"
                      style={{ background: ESTADOS[p.status] }}
                      title={estadoLabel(lang, p.status)}
                    />
                    <span className="sr-only">
                      {estadoLabel(lang, p.status)}:
                    </span>
                    {p.name}
                    {p.tema && (
                      <span className="font-normal text-muted">
                        · {temaLabel(lang, p.tema)}
                      </span>
                    )}
                  </>
                );
                return (
                  <Link
                    key={p.id}
                    href={href(`/proyecto/${p.slug}`)}
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-soft px-3.5 py-2 text-sm font-medium no-underline"
                  >
                    {inner}
                  </Link>
                );
              })}
            </div>
          </div>
          <p className="mt-7 max-w-[70ch] text-[13px] text-muted">
            {e.sourcesNote}
          </p>
        </div>
      </div>
    </section>
  );
}

/** Números de página compactos: 1 … 4 5 6 … 12 */
function pageList(page: number, pages: number): (number | "…")[] {
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const nums = [...set]
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  nums.forEach((n, i) => {
    if (i && n - nums[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

function Pagination({
  page,
  pages,
  from,
  to,
  total,
  onGo,
}: {
  page: number;
  pages: number;
  from: number;
  to: number;
  total: number;
  onGo: (n: number) => void;
}) {
  const { t } = useI18n();
  const e = t.explorer;
  const btn = "btn min-h-11 min-w-11 px-3";
  return (
    <nav
      aria-label={e.pagination}
      className="mt-10 flex flex-wrap items-center justify-between gap-4"
    >
      <p className="text-sm text-muted" aria-live="polite">
        {e.showing(from, to, total)}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onGo(page - 1)}
          disabled={page === 1}
          aria-label={e.prevPage}
          className={`${btn} btn-quiet`}
        >
          ←
        </button>
        {pageList(page, pages).map((n, i) =>
          n === "…" ? (
            <span key={`d${i}`} className="px-1 text-muted" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={n}
              type="button"
              onClick={() => onGo(n)}
              aria-current={n === page ? "page" : undefined}
              aria-label={e.pageN(n)}
              className={`${btn} ${
                n === page ? "btn-primary" : "btn-ghost text-ink"
              }`}
            >
              {n}
            </button>
          ),
        )}
        <button
          type="button"
          onClick={() => onGo(page + 1)}
          disabled={page === pages}
          aria-label={e.nextPage}
          className={`${btn} btn-quiet`}
        >
          →
        </button>
      </div>
    </nav>
  );
}

/** Etiqueta de la ciudad sobre el mapa: a la derecha del punto, o a la izquierda si está cerca del borde. */
function CityPin({ x, y, label }: { x: number; y: number; label: string }) {
  const w = Math.round(label.length * 6.9 + 22);
  const left = x > 300;
  const bx = left ? -w - 8 : 8;
  return (
    <g className="map-pin" transform={`translate(${x} ${y})`}>
      <rect x={bx} y={-30} width={w} height={24} rx={12} />
      <text
        x={bx + 11}
        y={-13.5}
        fontFamily="Inter, sans-serif"
        fontSize={12}
        fontWeight={600}
      >
        {label}
      </text>
    </g>
  );
}
