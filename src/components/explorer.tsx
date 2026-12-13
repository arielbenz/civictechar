"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { toggleLike } from "@/app/actions/votos";
import { cityDots, pointKey } from "@/lib/cities";
import { PROVINCE_SHAPES } from "@/lib/geo";
import { POPULATION } from "@/lib/population";
import { countOf, temaLabel, tipoLabel } from "@/lib/i18n";
import {
  type Estado,
  type Portal,
  type Project,
  TIPOS,
  bulkLoaded,
  inProvince,
  isLocal,
  normalize,
} from "@/lib/types";
import {
  type SavedCounts,
  loadVoter,
  markVoter,
  rememberCount,
  shownCount,
} from "@/lib/voter";
import { enMarcha } from "@/lib/desafio";
import { ExplorerMap } from "./explorer-map";
import {
  EMPTY_FILTERS,
  type Filters,
  matchesQuery,
  readFilters,
  writeFilters,
} from "@/lib/explorer-filters";
import { useI18n } from "./i18n-provider";
import { NationalList } from "./national-list";
import type { OrgLink } from "@/lib/organizations";
import { ProjectCard } from "./project-card";
import { ProvincePopover } from "./province-popover";
import { QuickView } from "./quick-view";
import { ShareProvince } from "./share-province";

const ALL = "todas";

type Toggle = "activos" | "codigo" | "ayuda";
const SORT_KEYS = ["activos", "votos", "recientes", "az"] as const;
type Sort = (typeof SORT_KEYS)[number];
/** "Activos primero": el orden de los estados en la lista. */
const STATUS_ORDER: Estado[] = [
  "Activo",
  "Prototipo",
  "Sin novedades",
  "Pausado",
  "Sin revisar",
  "Archivado",
];
const TOGGLES: [Toggle, (p: Project) => boolean][] = [
  // "En marcha" (activos o en prototipo), la misma cuenta que el hero y el desafío: con "Solo activos"
  // la casilla daba 105 al lado de "107 siguen en marcha". El parámetro de la URL sigue siendo ?activos=.
  ["activos", (p) => enMarcha(p.status)],
  ["codigo", (p) => !!p.repo_url],
  ["ayuda", (p) => p.help_wanted.length > 0],
];

const selectCls =
  "h-12.5 w-full rounded-[14px] border-[1.5px] border-field bg-surface px-3.5 text-base text-ink box-border placeholder:text-faint";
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
/**
 * "Me sirvió" muestra números recién cuando hay votos de verdad en todo el directorio: con todo en
 * 0, el conteo de cada tarjeta, el orden por votos y "Los más votados" no dicen nada.
 */
const VOTES_MIN = 10;

/** Pone (o saca) ?pagina= en la URL sin recargar: cuántas tandas de 12 se ven, para compartir el link. */
function setUrlPage(n: number) {
  const u = new URL(location.href);
  if (n > 1) u.searchParams.set("pagina", String(n));
  else u.searchParams.delete("pagina");
  if (u.href === location.href) return;
  history.replaceState(history.state, "", u);
}

export function Explorer({
  projects,
  portals,
  orgs,
  initialProvince = ALL,
}: {
  projects: Project[];
  portals: Portal[];
  /** Las organizaciones de cada proyecto, por slug: el "Por …" de las tarjetas las enlaza. */
  orgs: Record<string, OrgLink[]>;
  initialProvince?: string;
}) {
  const { lang, t, href } = useI18n();
  const router = useRouter();
  // En /provincia/[id] el hero es de esa provincia: cambiar de provincia ahí es ir a otra página.
  const onProvincePage = initialProvince !== ALL;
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
  const [sort, setSort] = useState<Sort>("activos");
  // Vista rápida (id del proyecto), burbuja del mapa (id de la provincia) y aviso después de votar.
  const [qv, setQv] = useState<string | null>(null);
  // El slug de la vista rápida abierta, para devolver el foco a su tarjeta al cerrarla con Atrás.
  const lastQv = useRef<string | null>(null);
  const [pop, setPop] = useState<string | null>(null);
  const [toast, setToast] = useState<{ n: number; prov: string | null }>({
    n: 0,
    prov: null,
  });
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
      // Arranca antes de que el mapa entre en pantalla: con "Explorar el mapa" se llega en un scroll
      // y el mapa tiene que estar dibujado (o casi) al llegar, no recién empezando.
      { threshold: 0, rootMargin: "0px 0px 60% 0px" },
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

  // Los filtros van en la URL (?q=, ?tema=, ?quien=, ?por=, ?activos=1…): una búsqueda se puede
  // compartir y sobrevive a una recarga. Se leen al montar y con atrás/adelante.
  const knownTemas = useMemo(
    () => [...new Set(projects.map((p) => p.tema).filter(Boolean) as string[])],
    [projects],
  );
  useEffect(() => {
    const read = () => {
      const f = readFilters(location.search, {
        temas: knownTemas,
        tipos: Object.keys(TIPOS),
      });
      setQ(f.q);
      setTema(f.tema);
      setTipo(f.tipo);
      setWho(f.who);
      setFl({
        ...(f.activos && { activos: true }),
        ...(f.codigo && { codigo: true }),
        ...(f.ayuda && { ayuda: true }),
      });
      // En la home la provincia elegida viaja como ?provincia= (ver pickProvince).
      const sp = new URLSearchParams(location.search);
      if (!onProvincePage) {
        const pv = sp.get("provincia");
        const ok = !!pv && PROVINCE_SHAPES.some((s) => s.id === pv);
        setSel(ok ? pv : ALL);
        // Como al tocarla en el mapa: con su burbuja (antes, por link no aparecía).
        setPop(ok ? pv : null);
      }
      // ?proyecto= abre la vista rápida (se puede compartir, y Atrás la cierra).
      const orden = sp.get("orden");
      if (orden && (SORT_KEYS as readonly string[]).includes(orden))
        setSort(orden as Sort);
      const slug = sp.get("proyecto");
      // Si Atrás cerró la vista rápida, el foco vuelve a la tarjeta que la abrió (quedaba en <body>).
      if (!slug && lastQv.current) {
        const back = lastQv.current;
        setTimeout(() =>
          document
            .querySelector<HTMLElement>(
              `#mapa article h3 a[href$="/proyecto/${back}"]`,
            )
            ?.focus(),
        );
      }
      lastQv.current = slug;
      setQv(slug ? (projects.find((p) => p.slug === slug)?.id ?? null) : null);
    };
    // Estado que vive en la URL: se lee una vez al montar.
    read();
    // Un link compartido con una provincia o un filtro (?provincia=, ?tema=…) lleva directo al mapa:
    // si no, abría arriba de todo, en el hero, y parecía que el link no hacía nada.
    const sp = new URLSearchParams(location.search);
    if (!location.hash && [...sp.keys()].some((k) => k !== "pagina")) {
      requestAnimationFrame(() =>
        document
          .getElementById("mapa")
          ?.scrollIntoView({ block: "start", behavior: "instant" }),
      );
    }
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, [knownTemas, onProvincePage, projects]);
  // La primera vez no se escribe: todavía están los valores por defecto y se borrarían los de la URL.
  const urlWritten = useRef(false);
  useEffect(() => {
    if (!urlWritten.current) {
      urlWritten.current = true;
      return;
    }
    const u = writeFilters(new URL(location.href), {
      q,
      tema,
      tipo,
      who,
      activos: !!fl.activos,
      codigo: !!fl.codigo,
      ayuda: !!fl.ayuda,
    });
    if (u.href === location.href) return;
    // Cada filtro suma una entrada al historial, así Atrás deshace el último (antes un solo Atrás borraba
    // todo). Escribir en el buscador no: reemplaza, para no dejar una entrada por letra.
    const rest = (x: string) => {
      const c = new URL(x);
      c.searchParams.delete("q");
      c.searchParams.delete("pagina");
      return c.search;
    };
    if (rest(u.href) === rest(location.href))
      history.replaceState(history.state, "", u);
    else history.pushState(history.state, "", u);
  }, [q, tema, tipo, who, fl]);

  // En la home, la pestaña dice qué provincia se está mirando (con un link compartido seguía la genérica).
  const baseTitle = useRef("");
  useEffect(() => {
    if (onProvincePage) return;
    if (!baseTitle.current) baseTitle.current = document.title;
    const name =
      sel === "caba" ? "CABA" : PROVINCE_SHAPES.find((p) => p.id === sel)?.name;
    document.title = name
      ? `${name} · ${baseTitle.current}`
      : baseTitle.current;
  }, [sel, onProvincePage]);

  useEffect(() => {
    const clear = () => setHover(null);
    addEventListener("scroll", clear, { passive: true });
    return () => removeEventListener("scroll", clear);
  }, []);
  useEffect(() => {
    // Al cambiar un filtro, el encabezado del mapa vuelve a la provincia elegida.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHover(null);
  }, [sel, tema, tipo, who, q, fl]);

  const located = useMemo(() => projects.filter(isLocal), [projects]);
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
  // En los títulos y el selector, la Ciudad de Buenos Aires va como "CABA" (GLOSSARY.md).
  const nameOf = (id: string) =>
    id === "caba"
      ? "CABA"
      : (PROVINCE_SHAPES.find((p) => p.id === id)?.name ??
        t.common.allArgentina);

  const pickProvince = (
    id: string,
    keepWho = false,
    /** Filtros con los que queda la URL; si no se pasan, se conservan los de ahora. */
    filters?: Filters,
  ) => {
    // "Quién lo hace" se conserva: si en la nueva provincia no hay de ese tipo, el chip sigue a la
    // vista y la lista vacía ofrece sacarlo, en lugar de perderlo sin avisar.
    setSel(id);
    if (!keepWho) setWho("");
    // Los filtros (?q=, ?tema=…) siguen en la URL; la página vuelve a la primera.
    const u = new URL(location.href);
    u.searchParams.delete("pagina");
    if (!keepWho) u.searchParams.delete("por");
    if (filters) writeFilters(u, filters);
    if (onProvincePage) {
      // El hero, el título y la imagen son de la provincia de la página: se va a la de la otra.
      u.searchParams.delete("provincia");
      router.push(
        `${href(id === ALL ? "/" : `/provincia/${id}`)}${u.search}#mapa`,
        { scroll: false },
      );
      return;
    }
    // En la home, la provincia va como ?provincia=: la URL sigue siendo la home (el mismo hero y el
    // mismo título), y el link compartido muestra lo mismo. Se escribe acá de una vez: el router de
    // Next se queda con esta URL. Por eso "Sacar búsqueda y filtros" pasa los filtros vacíos.
    if (id === ALL) u.searchParams.delete("provincia");
    else u.searchParams.set("provincia", id);
    // pushState y no replaceState: Atrás vuelve a la provincia anterior en lugar de salir de la home.
    window.history.pushState(null, "", u);
  };

  // Las provincias del mapa son links reales (los buscadores los siguen), pero el clic común filtra sin recargar.
  // Con Ctrl/Cmd/Shift o botón del medio se deja que el navegador abra el link.
  const hoverLock = useRef(false);
  /**
   * Antes de cambiar de provincia, si la página quedó lejos, se trae el mapa a la vista: con la
   * página en la mitad de la lista, la lista cambiaba debajo y se seguían viendo tarjetas sueltas.
   * En escritorio, la fila del mapa y la lista vuelve a arrancar a 16 px del borde (el panel en su
   * lugar fijo, la lista desde la primera tarjeta). En el celular, solo si el h2 quedó a más de una
   * pantalla (al tocar el mapa suele estar apenas arriba, y la burbuja ya dice el nombre).
   * Instantáneo, antes del cambio: así la burbuja mide bien dónde quedó.
   */
  const revealMap = () => {
    if (matchMedia("(min-width: 900px)").matches) {
      const row =
        document.querySelector("svg.map-3d")?.parentElement?.parentElement;
      const top = row?.getBoundingClientRect().top;
      if (top !== undefined && (top < 0 || top > window.innerHeight))
        window.scrollBy({ top: top - 16, behavior: "instant" });
      return;
    }
    const h2 = document.querySelector("#mapa h2");
    if (!h2) return;
    const top = h2.getBoundingClientRect().top;
    if (top < -window.innerHeight || top > window.innerHeight)
      document
        .getElementById("mapa")
        ?.scrollIntoView({ block: "start", behavior: "instant" });
  };

  const onMapClick = (e: React.MouseEvent, id: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    // Hasta que el cursor se mueva, el encabezado muestra la provincia elegida y no la que quedó debajo.
    hoverLock.current = true;
    setHover(null);
    revealMap();
    pickProvince(sel === id ? ALL : id);
    setPop(sel === id ? null : id);
  };

  const qn = normalize(q.trim());
  // En todo el país entran todos (también los nacionales sin provincia), así el total coincide con el del inicio.
  const temaOk = (p: Project) => tema === "todos" || p.tema === tema;
  const restOk = (p: Project) =>
    (!who || p.maker === who) &&
    (!qn ||
      matchesQuery(
        [
          p.name,
          p.tema,
          // El tema en los dos idiomas: "issue reporting" también encuentra los de reclamos.
          p.tema && temaLabel("es", p.tema),
          p.tema && temaLabel("en", p.tema),
          p.tipo && tipoLabel(lang, p.tipo),
          p.maker,
          p.place,
          p.province_id && nameOf(p.province_id),
          p.province_id === "caba" && "Ciudad de Buenos Aires",
          p.description,
          p.description_en,
        ].join(" "),
        qn,
      ));
  const matches = (p: Project) => temaOk(p) && restOk(p);
  // En una provincia, solo sus locales: los nacionales con base ahí van en "En todo el país".
  const inProv = (p: Project) => sel === ALL || inProvince(p, sel);
  const inSel = projects.filter((p) => inProv(p) && matches(p));
  // Todas las opciones a la vista; las que dan 0 quedan deshabilitadas, igual que los temas.
  const tipos = ["Todos", ...Object.keys(TIPOS)];
  const tsel = tipos.includes(tipo) ? tipo : "Todos";
  const tipoOk = (p: Project) => tsel === "Todos" || p.tipo === tsel;
  const byTipo = inSel.filter(tipoOk);
  // Orden elegido arriba de la lista. "Activos primero" (el de siempre) ordena por estado y, dentro
  // de cada estado, primero los que tienen link: los que no, se visitan recién cuando alguien nos lo pase.
  const az = (a: Project, b: Project) =>
    a.name
      .replace(/^[^\p{L}\p{N}]+/u, "")
      .localeCompare(b.name.replace(/^[^\p{L}\p{N}]+/u, ""), "es");
  const byStatus = (a: Project, b: Project) =>
    STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
    Number(!a.url) - Number(!b.url) ||
    az(a, b);
  const isBulk = useMemo(() => bulkLoaded(projects), [projects]);
  const votes = (p: Project) =>
    shownCount(p.likes, !!liked[p.id], counts[`likes:${p.id}`]);
  // "Activos primero" mezcla: dentro de cada estado, una ronda por cada "quién lo hace" (el primero de
  // Gobierno, el primero de ONG, el primero de Vecinos…). En orden alfabético, la primera pantalla
  // eran todas apps municipales; así se ve la variedad del campo. Cada ronda, en el orden de siempre.
  const roundOf = new Map<string, number>();
  {
    const groups = new Map<string, Project[]>();
    for (const p of byTipo) {
      const key = `${p.status}|${p.tipo ?? ""}`;
      groups.set(key, [...(groups.get(key) ?? []), p]);
    }
    for (const g of groups.values())
      g.sort(byStatus).forEach((p, i) => roundOf.set(p.id, i));
  }
  const TIPO_ORDER = Object.keys(TIPOS);
  const mixed = (a: Project, b: Project) =>
    STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
    (roundOf.get(a.id) ?? 0) - (roundOf.get(b.id) ?? 0) ||
    TIPO_ORDER.indexOf(a.tipo ?? "") - TIPO_ORDER.indexOf(b.tipo ?? "") ||
    byStatus(a, b);
  const SORTS: Record<Sort, (a: Project, b: Project) => number> = {
    activos: mixed,
    votos: (a, b) => votes(b) - votes(a) || byStatus(a, b),
    // Las cargas en bloque al final (como en "Recién sumado" del hero): si no, la primera página eran
    // proyectos de una carga masiva y no los que el hero muestra como recién sumados.
    recientes: (a, b) =>
      Number(isBulk(a)) - Number(isBulk(b)) ||
      (b.published_at ?? "").localeCompare(a.published_at ?? "") ||
      byStatus(a, b),
    az,
  };
  /** Las casillas activas; `skip` deja una afuera (para contar cuántos daría prenderla). */
  const togglesOk = (p: Project, skip?: Toggle) =>
    TOGGLES.every(([k, f]) => k === skip || !fl[k] || f(p));
  const shown = byTipo.filter((p) => togglesOk(p)).sort(SORTS[sort]);
  // Cada control cuenta con todos los demás filtros aplicados: así el número de cada opción es lo que
  // aparece al elegirla, y lo que da 0 se deshabilita en todos los controles por igual.
  const tipoCount = (tp: string) =>
    inSel.filter((p) => togglesOk(p) && (tp === "Todos" || p.tipo === tp))
      .length;
  const toggleCount = (k: Toggle, f: (p: Project) => boolean) =>
    byTipo.filter((p) => togglesOk(p, k) && f(p)).length;
  const filtering =
    tema !== "todos" ||
    tsel !== "Todos" ||
    !!who ||
    !!qn ||
    TOGGLES.some(([k]) => fl[k]);
  // Lo filtrado, por provincia: el mapa se colorea con esto (es la leyenda de lo que se ve).
  const filteredBy: Record<string, number> = {};
  for (const p of projects)
    if (isLocal(p) && matches(p) && tipoOk(p) && togglesOk(p))
      filteredBy[p.province_id!] = (filteredBy[p.province_id!] || 0) + 1;
  const fcount = (id: string) => filteredBy[id] || 0;
  // El total sobre el que se filtra: la provincia elegida o todo el país.
  const base = sel === ALL ? projects.length : count(sel);
  // Con una provincia elegida y nada que mostrar: cuántos habría con los mismos filtros en todo el país.
  const elsewhere =
    sel === ALL
      ? 0
      : projects.filter((p) => matches(p) && tipoOk(p) && togglesOk(p)).length;
  // "En todo el país" con los mismos filtros que la grilla (salvo la provincia) y en su orden de
  // siempre: en marcha primero. Antes iban los 41 por orden alfabético y abría con archivados.
  const nationalShown = national
    .filter((p) => matches(p) && tipoOk(p) && togglesOk(p))
    .sort(byStatus);
  // Un punto por ciudad con proyectos de lo que se está viendo. Caen después de las provincias.
  const dots = cityDots(shown);

  // De a 12 fichas ("Ver 12 más"). Cualquier cambio de filtro vuelve a las primeras 12.
  const filterKey = [
    sel,
    tema,
    tipo,
    q.trim(),
    who,
    sort,
    ...TOGGLES.map(([k]) => (fl[k] ? k : "")),
  ].join("|");
  const [pg, setPg] = useState({ key: filterKey, n: 1 });
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const page = pg.key === filterKey ? Math.min(pg.n, pages) : 1;
  // "Ver 12 más" suma tarjetas debajo de las que ya están (antes eran 13 páginas de 12 y cada una
  // volvía arriba): ?pagina=3 son las primeras 36.
  const pageItems = shown.slice(0, page * PER_PAGE);
  const listTop = useRef<HTMLDivElement>(null);
  const keyRef = useRef(filterKey);
  /** La página que se acaba de leer de la URL (?pagina=), hasta que se aplica. */
  const fromUrl = useRef<number | null>(null);
  useEffect(() => {
    keyRef.current = filterKey;
  }, [filterKey]);

  // La página va en la URL (?pagina=3) para poder compartirla y volver con "atrás".
  useEffect(() => {
    const read = () => {
      const n = Number(new URLSearchParams(location.search).get("pagina"));
      const v = Number.isInteger(n) && n > 1 ? n : 1;
      fromUrl.current = v;
      setPg({ key: keyRef.current, n: v });
    };
    read();
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, []);
  // La URL no se toca hasta que la página coincide con la que se leyó de ella: con page todavía en 1,
  // el efecto borraba el ?pagina=13 de un link antes de que se aplicara (en desarrollo, con los efectos
  // dobles, el link volvía a las primeras 12).
  useEffect(() => {
    if (fromUrl.current !== null) {
      // Acotada a las que hay: un ?pagina=13 con un filtro que da 2 páginas termina en la 2.
      if (page !== Math.min(fromUrl.current, pages)) return;
      fromUrl.current = null;
    }
    setUrlPage(page);
  }, [page, pages]);

  // Después de "Ver 12 más", el foco va al nombre de la primera tarjeta nueva: el teclado sigue por
  // donde se mira (antes quedaba en el botón, fuera de la pantalla, después del salto).
  const focusFrom = useRef<number | null>(null);
  const loadMore = (n = page + 1) => {
    focusFrom.current = page * PER_PAGE;
    setPg({ key: filterKey, n });
  };
  useEffect(() => {
    const i = focusFrom.current;
    if (i === null) return;
    focusFrom.current = null;
    listTop.current?.children[i]
      ?.querySelector<HTMLElement>("h3 a")
      ?.focus({ preventScroll: false });
  }, [page]);
  const temas = Array.from(
    new Set(projects.map((p) => p.tema).filter(Boolean) as string[]),
  ).sort((a, b) => temaLabel(lang, a).localeCompare(temaLabel(lang, b), lang));
  const temaAll = projects.filter(
    (p) => inProv(p) && restOk(p) && tipoOk(p) && togglesOk(p),
  ).length;
  const temaCount = (tm: string) =>
    projects.filter(
      (p) =>
        p.tema === tm && inProv(p) && restOk(p) && tipoOk(p) && togglesOk(p),
    ).length;

  // La provincia no va como chip: ya la dicen el título, el selector y el mapa (eran cinco veces).
  const chips = [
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
    ...(who ? [{ label: who, remove: () => setWho("") }] : []),
    ...(q.trim() ? [{ label: `“${q.trim()}”`, remove: () => setQ("") }] : []),
    ...TOGGLES.filter(([k]) => fl[k]).map(([k]) => ({
      label: toggleLabel[k],
      remove: () => setFl({ ...fl, [k]: false }),
    })),
  ];
  // Los filtros que quedan detrás de "Más filtros": cuántos hay activos.
  const hiddenActive =
    (tsel !== "Todos" ? 1 : 0) + TOGGLES.filter(([k]) => fl[k]).length;
  const folded = filtersOpen ? "" : "hidden";
  // En el celular también Provincia y Tema van detrás del botón ("Filtros (n)"): eran unos 1000 px de
  // mapa y controles antes de la primera tarjeta. La búsqueda y el orden quedan a la vista.
  const foldedMobile = filtersOpen ? "" : "max-sm:hidden";
  const mobileActive =
    hiddenActive + (sel !== ALL ? 1 : 0) + (tema !== "todos" ? 1 : 0);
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
  // Saca los filtros y deja la búsqueda (y la provincia).
  const clearOnlyFilters = () => {
    setTema("todos");
    setTipo("Todos");
    setWho("");
    setFl({});
  };
  // "Sacar búsqueda y filtros" saca la búsqueda y los filtros (los chips) y deja la provincia: no era un chip y se
  // perdía sin aviso. La provincia se saca con su ✕ (la burbuja, la barra del celular) o el selector.
  const clearAll = () => {
    clearOnlyFilters();
    setQ("");
    const u = new URL(location.href);
    u.searchParams.delete("pagina");
    u.searchParams.delete("por");
    writeFilters(u, EMPTY_FILTERS);
    window.history.pushState(null, "", u);
  };
  /** La ✕ de la barra del celular: vuelve a toda la Argentina con los mismos filtros. */
  const clearProvince = () => pickProvince(ALL, true);

  // El número de la página puede venir de la caché de antes del voto: se guarda el que vio
  // la persona (y después el que confirma el servidor) para que no vuelva atrás al recargar.
  const likesOf = (p: Project) =>
    shownCount(p.likes, !!liked[p.id], counts[`likes:${p.id}`]);
  const showVotes = projects.reduce((n, p) => n + likesOf(p), 0) >= VOTES_MIN;
  // Sin fechas de publicación (datos de demo) "Recientes" no ordena nada; sin votos, "Más votados" tampoco.
  const sortKeys = SORT_KEYS.filter(
    (k) =>
      (k !== "recientes" || projects.some((p) => p.published_at)) &&
      (k !== "votos" || showVotes),
  );
  const qvProject = qv ? projects.find((p) => p.id === qv) : undefined;
  // La vista rápida va en la URL (?proyecto=): al abrirla se suma una entrada al historial, y cerrarla
  // es volver atrás. Si vino así por un link (no la abrimos acá), se saca el parámetro sin salir.
  const openedHere = useRef(false);
  const openQv = (p: Project) => {
    const u = new URL(location.href);
    u.searchParams.set("proyecto", p.slug);
    history.pushState(null, "", u);
    lastQv.current = p.slug;
    openedHere.current = true;
    setQv(p.id);
  };
  const closeQv = useCallback(() => {
    setQv(null);
    if (!new URLSearchParams(location.search).has("proyecto")) return;
    if (openedHere.current) {
      openedHere.current = false;
      history.back();
    } else {
      const u = new URL(location.href);
      u.searchParams.delete("proyecto");
      history.replaceState(null, "", u);
      // Vino por un link: no hay tarjeta que la abrió. El foco va a la suya si está en pantalla, o al
      // título del explorador (antes quedaba en <body>).
      const slug = lastQv.current;
      lastQv.current = null;
      setTimeout(() =>
        (
          document.querySelector<HTMLElement>(
            `#mapa article h3 a[href$="/proyecto/${slug}"]`,
          ) ?? document.querySelector<HTMLElement>("#mapa h2")
        )?.focus(),
      );
    }
  }, []);
  const like = (p: Project) => {
    const on = !liked[p.id];
    const next = { ...liked };
    if (on) next[p.id] = true;
    else delete next[p.id];
    setLiked(next);
    const before = likesOf(p);
    const v = markVoter("likes", p.id, on);
    // Al votar (no al sacar el voto), un aviso abajo invita a sumar otro y se va solo.
    if (on) setToast((x) => ({ n: x.n + 1, prov: p.province_id }));
    setCounts(
      rememberCount("likes", p.id, Math.max(0, before + (on ? 1 : -1))),
    );
    startTransition(async () => {
      const r = await toggleLike(p.id, v.id);
      if (r.ok && r.count !== undefined)
        setCounts(rememberCount("likes", p.id, r.count));
      else if (!r.ok) {
        // No se guardó (por ejemplo, demasiados votos seguidos): se deshace lo que ya mostramos.
        setLiked(liked);
        markVoter("likes", p.id, !on);
        setCounts(rememberCount("likes", p.id, before));
      }
    });
  };

  const provPortals =
    sel === ALL ? [] : portals.filter((p) => p.province_id === sel && p.url);

  return (
    <section
      id="mapa"
      className="mx-auto max-w-310 scroll-mt-6 px-5 pt-6 pb-32 sm:px-8"
    >
      <div>
        {/* Nombre y "Compartir" en una sola fila (en el celular, solo el ícono): al elegir una
            provincia el botón no baja a otra línea y el mapa no se corre. */}
        <div className="flex min-h-12 items-center justify-between gap-4">
          <h2
            key={sel}
            tabIndex={-1}
            className="swap-in min-w-0 font-display text-[30px] leading-none font-bold tracking-[-0.03em] focus:outline-none sm:text-[40px]"
          >
            {nameOf(sel)}
          </h2>
          {sel !== ALL && (
            <>
              <ShareProvince
                key={`share-${sel}`}
                id={sel}
                name={nameOf(sel)}
                count={count(sel)}
                className="hidden flex-none sm:block"
              />
              <ShareProvince
                key={`share-icon-${sel}`}
                id={sel}
                name={nameOf(sel)}
                count={count(sel)}
                className="flex-none sm:hidden"
                iconOnly
              />
            </>
          )}
        </div>
        {/* Qué cuenta el mapa (sirve también con una provincia elegida). La moderación y el robot ya los
            dice el hero de la home: repetirlos acá gastaba lo que nos diferencia. En la página de una
            provincia, que no tiene esa línea en el hero, va "Cómo lo hacemos". */}
        <p className="mt-3 mb-0 max-w-[70ch] text-sm text-muted">
          {e.trust}{" "}
          {/* Cada link en una pieza: en el celular la "→" bajaba sola a la línea siguiente. */}
          {onProvincePage && (
            <>
              <Link
                href={href("/metodologia")}
                className="link arrow-link whitespace-nowrap"
              >
                {e.trustLink}
                <span className="arrow ml-[0.3em]" aria-hidden="true">
                  →
                </span>
              </Link>
              {" · "}
            </>
          )}
          {/* Para quien cita: los datos y la cita a un clic, sin bajar hasta el final de la página. */}
          <Link
            href={href("/datos#licencia")}
            className="link arrow-link whitespace-nowrap"
          >
            {e.citeLink}
            <span className="arrow ml-[0.3em]" aria-hidden="true">
              →
            </span>
          </Link>
        </p>
      </div>

      {/* El mapa primero (y los filtros, arriba de la lista): "Explorar el mapa" del hero llega acá, y
          antes caía en un formulario con el mapa recién más abajo (en el celular, debajo de todo). */}
      <div className="mt-7 flex flex-col items-stretch gap-10 min-[900px]:flex-row min-[900px]:items-start min-[900px]:gap-14">
        <ExplorerMap
          sel={sel === ALL ? null : sel}
          hover={hover}
          hoverPlace={hoverPlace}
          dots={dots}
          count={filtering ? fcount : count}
          total={count}
          filtering={filtering}
          // Lo que muestra el mapa: los locales. Con los 41 nacionales, decía 147 y las provincias
          // sumaban 106 (los nacionales siguen en el hero y en "En todo el país").
          summary={
            filtering
              ? // Con los nacionales que quedan afuera del mapa: "8 de 106 en provincias (+1 nacional)",
                // así cierra con el "9 de 147" de la lista y el "(9)" del selector.
                e.mapOfTotal(
                  shown.filter(isLocal).length,
                  located.length,
                  shown.filter((p) => !isLocal(p)).length,
                )
              : e.mapSummary(located.length)
          }
          nameOf={nameOf}
          northToSouth={northToSouth}
          mapRef={mapRef}
          mapPhase={mapPhase}
          onMapClick={onMapClick}
          onHover={(id) => {
            if (!hoverLock.current) setHover(id);
          }}
          onMove={() => {
            hoverLock.current = false;
          }}
          onLeave={() => {
            setHover(null);
            setHoverPlace("");
          }}
          overlay={
            pop &&
            pop === sel && (
              <ProvincePopover
                key={pop}
                id={pop}
                name={nameOf(pop)}
                d={PROVINCE_SHAPES.find((s) => s.id === pop)?.d ?? ""}
                rank={
                  1 +
                  PROVINCE_SHAPES.filter((s) => count(s.id) > count(pop)).length
                }
                tied={PROVINCE_SHAPES.some(
                  (s) => s.id !== pop && count(s.id) === count(pop),
                )}
                shown={shown.length}
                filtering={filtering}
                onSeeList={() => {
                  listTop.current?.scrollIntoView({
                    behavior: matchMedia("(prefers-reduced-motion: reduce)")
                      .matches
                      ? "auto"
                      : "smooth",
                    block: "start",
                  });
                  // El foco al nombre de la primera tarjeta, no al contenedor: el contorno de foco
                  // rodeaba toda la lista con un rectángulo de esquinas rectas.
                  listTop.current
                    ?.querySelector<HTMLElement>("h3 a")
                    ?.focus({ preventScroll: true });
                }}
                projects={located.filter((p) => p.province_id === pop)}
                per100k={count(pop) / ((POPULATION[pop] ?? 1) * 10)}
                onPage={initialProvince === pop}
                onClose={() => {
                  setPop(null);
                  // El mapa a la vista (con la lista larga, la página quedaba en la mitad de las
                  // tarjetas) y el foco al selector de provincia, que así también se ve.
                  revealMap();
                  clearProvince();
                  document
                    .querySelector<HTMLElement>('select[name="provincia"]')
                    ?.focus({ preventScroll: true });
                }}
              />
            )
          }
        />

        <div className="min-w-0 flex-[1_1_560px]">
          <div
            role="search"
            id="filtros"
            tabIndex={-1}
            className="flex scroll-mt-4 flex-col gap-5 rounded-3xl bg-soft p-6 focus:outline-none"
          >
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto]">
              <label className={`${labelCls} max-sm:order-1 sm:col-span-3`}>
                {e.search}
                <span className="relative block">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    aria-hidden="true"
                    className="absolute top-4 left-3.5 text-faint"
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
              <label className={`${labelCls} ${foldedMobile} max-sm:order-3`}>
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
                    .sort((a, b) =>
                      nameOf(a.id).localeCompare(nameOf(b.id), "es"),
                    )
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {nameOf(p.id)}
                        {count(p.id) ? ` (${count(p.id)})` : ""}
                      </option>
                    ))}
                </FilterSelect>
              </label>
              <label className={`${labelCls} ${foldedMobile} max-sm:order-3`}>
                {e.tema}
                <FilterSelect
                  icon="tag"
                  name="tema"
                  active={tema !== "todos"}
                  value={tema}
                  onChange={(e) => setTema(e.target.value)}
                >
                  <option value="todos">
                    {e.all} ({temaAll})
                  </option>
                  {/* Los que tienen proyectos primero; los que acá dan 0, agrupados al final (antes eran
                      filas muertas mezcladas con las otras). */}
                  {temas
                    .filter((tm) => tm === tema || temaCount(tm) > 0)
                    .map((tm) => (
                      <option key={tm} value={tm}>
                        {temaLabel(lang, tm)} ({temaCount(tm)})
                      </option>
                    ))}
                  {temas.some((tm) => tm !== tema && temaCount(tm) === 0) && (
                    <optgroup label={e.noneHere}>
                      {temas
                        .filter((tm) => tm !== tema && temaCount(tm) === 0)
                        .map((tm) => (
                          <option key={tm} value={tm} disabled>
                            {temaLabel(lang, tm)} (0)
                          </option>
                        ))}
                    </optgroup>
                  )}
                </FilterSelect>
              </label>
              {/* Buscar, Provincia y Tema a la vista; "Quién lo hace" y las casillas, detrás de "Más
                  filtros" (también en escritorio: eran 8 controles a la vez, y un vecino necesita tres). */}
              <button
                type="button"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen(!filtersOpen)}
                // Ancho fijo ("Menos filtros" es más largo y, al abrir, achicaba Provincia y Tema) y el alto
                // de los selectores de su fila (50 px), apoyado abajo con ellos.
                // En el celular, siempre "Filtros" y en el mismo lugar (debajo de la búsqueda, con la
                // flecha que gira): antes pasaba a "Menos filtros" y bajaba 300 px, lejos del pulgar.
                className="btn btn-outline btn-sm h-12.5 min-w-36 self-end max-sm:order-2"
              >
                <span className="inline-flex items-center gap-1.5 sm:hidden">
                  {e.filtersMobile}
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className={filtersOpen ? "rotate-180" : ""}
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
                <span className="max-sm:hidden">
                  {filtersOpen ? e.hideFilters : e.showFilters}
                </span>
                {!filtersOpen && mobileActive > 0 && (
                  <span className="grid size-5 place-items-center rounded-full bg-ink text-[11px] text-on-ink sm:hidden">
                    {mobileActive}
                  </span>
                )}
                {!filtersOpen && hiddenActive > 0 && (
                  <span className="grid size-5 place-items-center rounded-full bg-ink text-[11px] text-on-ink max-sm:hidden">
                    {hiddenActive}
                  </span>
                )}
              </button>
              <label className={`${labelCls} ${folded} max-sm:order-3`}>
                {e.who}
                <FilterSelect
                  icon="people"
                  name="quien"
                  active={tsel !== "Todos"}
                  value={tsel}
                  onChange={(e) => setTipo(e.target.value)}
                >
                  {tipos.map((tp) => (
                    <option
                      key={tp}
                      value={tp}
                      disabled={tp !== tsel && tipoCount(tp) === 0}
                    >
                      {tp === "Todos"
                        ? e.all
                        : tipoLabel(lang, tp as Project["tipo"])}{" "}
                      ({tipoCount(tp)})
                    </option>
                  ))}
                </FilterSelect>
              </label>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-4">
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
                    disabled={!fl[k] && toggleCount(k, f) === 0}
                    onClick={() => setFl({ ...fl, [k]: !fl[k] })}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-sm font-medium text-body disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span
                      className="box-border grid size-4.5 place-items-center rounded-md border-[1.5px]"
                      style={{
                        borderColor: fl[k]
                          ? "var(--color-ink)"
                          : "var(--color-faint)",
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
                    {/* Entre paréntesis, como en los selectores ("Tucumán (5)"): suelto parecía parte del nombre. */}
                    <span className="text-muted">({toggleCount(k, f)})</span>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-x-4.5 gap-y-2.5">
                {/* El orden es un select en todas las pantallas: como botones parecía un filtro más (y en el
                    celular no entraban). */}
                <label className="inline-flex items-center gap-2 text-[13px] font-medium text-muted">
                  {e.sortLabel}
                  {/* Flecha propia, con aire: la del navegador quedaba pegada al borde de la pastilla. */}
                  <span className="relative inline-flex">
                    <select
                      name="orden"
                      value={sort}
                      onChange={(ev) => setSort(ev.target.value as Sort)}
                      className="h-10 cursor-pointer appearance-none rounded-full border-[1.5px] border-field bg-surface pr-9 pl-4 text-sm font-semibold text-ink hover:border-ink"
                    >
                      {sortKeys.map((k) => (
                        <option key={k} value={k}>
                          {e.sorts[k]}
                        </option>
                      ))}
                    </select>
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </label>
                <span
                  role="status"
                  className="font-display text-[17px] font-bold"
                >
                  {filtering
                    ? e.ofTotal(shown.length, base)
                    : countOf(shown.length, words)}
                </span>
              </div>
            </div>
          </div>

          {/* La fila de chips reserva su alto: así el mapa y la lista no saltan al elegir un filtro. */}
          <div className="mt-3 flex min-h-9 flex-wrap items-center gap-2">
            {chips.length > 0 && (
              <>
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
                {/* Dice lo que saca (la provincia queda) y no aparece con la lista vacía: ahí ya están
                    "Borrar la búsqueda" y "Sacar los filtros", y repetía lo mismo con otro nombre. */}
                {shown.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="link-quiet min-h-9 cursor-pointer border-0 bg-transparent px-2.5 text-sm font-semibold decoration-current"
                  >
                    {q.trim() ? e.clearAll : e.clearFilters}
                  </button>
                )}
              </>
            )}
            {/* Con teclado, una página de tarjetas son unas 48 paradas: este atajo salta al ranking. */}
            <a
              href="#ranking"
              className="sr-only rounded-full bg-ink px-4 py-2 text-sm font-semibold text-on-ink no-underline focus-visible:not-sr-only"
            >
              {e.skipToRanking}
            </a>
          </div>

          {who && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-inverse px-5.5 py-4.5 text-on-inverse">
              <span className="text-[15px]">
                {e.profile} <b className="font-display text-lg">{who}</b> ·{" "}
                {countOf(inSel.length, words)}
              </span>
              <button
                type="button"
                onClick={() => setWho("")}
                className="btn btn-on-inverse btn-sm px-3.5"
              >
                {e.seeAll}
              </button>
            </div>
          )}

          {provPortals.length > 0 && (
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
              {provPortals
                .map((p) => ({ n: p.name, href: p.url! }))
                .map((o) => (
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

          {/* En el celular, una vez en la lista, una barra fija dice qué se está mirando y deja cambiarlo
              o limpiarlo sin volver a subir hasta los filtros. */}
          {(sel !== ALL || filtering) && (
            <div className="sticky top-0 z-10 -mx-5 mb-4 flex items-center justify-between gap-3 border-b border-line bg-surface px-5 py-2.5 min-[900px]:hidden">
              <p className="m-0 min-w-0 truncate text-sm font-semibold text-ink">
                {nameOf(sel)}
                <span className="font-normal text-muted">
                  {" · "}
                  {filtering
                    ? e.ofTotal(shown.length, base)
                    : countOf(shown.length, words)}
                </span>
              </p>
              <div className="flex flex-none items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    // A los filtros (no al mapa) y con el foco ahí, para que el teclado siga donde se mira.
                    // Abiertos: en el celular Provincia está detrás de "Filtros".
                    setFiltersOpen(true);
                    const f = document.getElementById("filtros");
                    f?.scrollIntoView({ block: "start" });
                    f?.focus({ preventScroll: true });
                  }}
                  className="btn btn-quiet btn-sm"
                >
                  {e.change}
                </button>
                <button
                  type="button"
                  // Con la página muy abajo, el mapa vuelve a la vista (si no, el h2 "Toda la
                  // Argentina" quedaba a −1703 px).
                  onClick={() => {
                    revealMap();
                    clearProvince();
                  }}
                  aria-label={e.seeAllArgentina}
                  title={e.seeAllArgentina}
                  className="btn btn-ghost btn-sm size-10 px-0"
                >
                  <svg
                    width="14"
                    height="14"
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
            ].join("|")}
            ref={listTop}
            tabIndex={-1}
            // En el celular, el margen descuenta la barra fija (61 px): si no, tapaba la primera tarjeta.
            className="grid scroll-mt-6 grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-7 max-[899px]:scroll-mt-20"
          >
            {pageItems.map((p, i) => (
              <div
                key={p.id}
                className="reveal"
                style={{ "--j": i % 2 } as React.CSSProperties}
                onPointerEnter={(ev) => {
                  if (ev.pointerType !== "mouse") return;
                  if (p.province_id) setHover(p.province_id);
                  setHoverPlace(pointKey(p));
                }}
                onPointerLeave={() => {
                  setHover(null);
                  setHoverPlace("");
                }}
              >
                <div
                  className="card-in h-full [&>article]:h-full"
                  // Cada tanda entra escalonada desde su primera tarjeta.
                  style={{ "--i": i % PER_PAGE } as React.CSSProperties}
                >
                  <ProjectCard
                    p={p}
                    liked={!!liked[p.id]}
                    likes={likesOf(p)}
                    showCount={showVotes}
                    currentProvince={sel !== ALL ? nameOf(sel) : undefined}
                    onLike={() => like(p)}
                    orgs={orgs[p.slug] ?? []}
                    onOpen={() => openQv(p)}
                  />
                </div>
              </div>
            ))}
          </div>

          {page < pages && (
            <div className="mt-10 flex flex-col items-center gap-3">
              {/* "Ver todos" al lado: ver los 147 de a 12 eran 12 clics. */}
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => loadMore()}
                  className="btn btn-outline min-h-12"
                >
                  {e.loadMore(
                    Math.min(PER_PAGE, shown.length - pageItems.length),
                  )}
                </button>
                {shown.length - pageItems.length > PER_PAGE && (
                  <button
                    type="button"
                    onClick={() => loadMore(pages)}
                    className="btn btn-ghost min-h-12"
                  >
                    {e.loadAll(shown.length)}
                  </button>
                )}
              </div>
              <p className="m-0 text-[13px] text-muted" aria-live="polite">
                {e.showing(pageItems.length, shown.length)}
              </p>
            </div>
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
                <p className="m-0 font-display text-[22px] font-bold wrap-break-word">
                  {q.trim() ? e.noMatchQuery(q.trim()) : e.noMatch}
                </p>
                <p className="mx-auto mt-2 mb-4.5 max-w-[44ch] text-[15px] text-muted">
                  {sel !== ALL && `${e.noMatchIn(nameOf(sel))} `}
                  {!qn
                    ? e.noMatchFilters
                    : tema === "todos" &&
                        tsel === "Todos" &&
                        !who &&
                        !TOGGLES.some(([k]) => fl[k])
                      ? // "Buscá en todo el país" solo si ahí hay: va con su botón "Ver N en todo el país".
                        // Si tampoco hay, se dice (antes invitaba a una búsqueda que daba cero).
                        sel === ALL
                        ? e.noMatchWords
                        : elsewhere > 0
                          ? e.noMatchWide
                          : e.noMatchNowhere
                      : e.noMatchText}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  {/* Cada botón hace lo que dice: "Borrar la búsqueda" saca solo la búsqueda y, si además
                      hay filtros, "Sacar los filtros" va aparte (antes uno solo hacía las dos cosas). */}
                  {q.trim() && (
                    <button
                      type="button"
                      onClick={() => setQ("")}
                      className="btn btn-primary"
                    >
                      {e.clearSearch}
                    </button>
                  )}
                  {chips.length > (q.trim() ? 1 : 0) && (
                    <button
                      type="button"
                      onClick={clearOnlyFilters}
                      className={`btn ${q.trim() ? "btn-outline" : "btn-primary"}`}
                    >
                      {e.clearFilters}
                    </button>
                  )}
                  {elsewhere > 0 && (
                    <button
                      type="button"
                      onClick={() => pickProvince(ALL, true)}
                      className="btn btn-outline"
                    >
                      {e.seeNationwide(elsewhere)}
                    </button>
                  )}
                </div>
                <p className="mt-4.5 mb-0 text-sm text-muted">
                  {sel !== ALL ? e.knowOne(nameOf(sel)) : e.knowOneAny}{" "}
                  <Link href={href("/sumar")} className="link">
                    {t.common.sumarCta}
                  </Link>
                </p>
              </div>
            ))}

          {/* En "toda la Argentina" los nacionales ya están en la grilla: la lista aparte suma con una provincia elegida. */}
          <NationalList
            projects={nationalShown}
            total={national.length}
            showList={sel !== ALL}
            onOpen={openQv}
          />
        </div>
      </div>

      {qvProject && (
        <QuickView
          p={qvProject}
          orgs={orgs[qvProject.slug] ?? []}
          liked={!!liked[qvProject.id]}
          likes={likesOf(qvProject)}
          showCount={showVotes}
          onLike={() => like(qvProject)}
          onClose={closeQv}
        />
      )}

      {toast.n > 0 && (
        <div
          key={toast.n}
          role="status"
          onAnimationEnd={() => setToast((x) => ({ ...x, n: 0 }))}
          className="vote-toast fixed bottom-6 left-1/2 z-55 box-border flex w-max max-w-[calc(100vw-32px)] items-center gap-3.5 rounded-full bg-inverse py-3 pr-3 pl-5 text-[15px] text-on-inverse shadow-[0_12px_32px_rgba(17,24,39,0.25)]"
        >
          <span>
            {e.voteThanks(
              toast.prov && toast.prov !== ALL ? nameOf(toast.prov) : null,
            )}
          </span>
          <Link
            href={href("/sumar")}
            className="btn btn-accent btn-sm flex-none"
          >
            {e.voteCta} →
          </Link>
        </div>
      )}
    </section>
  );
}
