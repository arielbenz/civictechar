import Link from "next/link";
import type { CityDot } from "@/lib/cities";
import { PROVINCE_SHAPES } from "@/lib/geo";
import { type Lang, countOf, i18n } from "@/lib/i18n";
import { HeroSync } from "./hero-sync";

/** Ciudades con proyectos en el mapa y su provincia. La última repite la primera para que el loop no salte. */
const CITIES: [string, string][] = [
  ["Santa Fe", "santa-fe"],
  ["Rosario", "santa-fe"],
  ["Córdoba", "cordoba"],
  ["Jujuy", "jujuy"],
  ["Mendoza", "mendoza"],
  ["Neuquén", "neuquen"],
  ["Ushuaia", "tierra-del-fuego"],
  ["Posadas", "misiones"],
  ["Santa Fe", "santa-fe"],
];

/** Contorno de cada provincia, encuadrado en su propia caja (Tierra del Fuego: solo la isla grande). */
const OUTLINES = CITIES.slice(0, -1).map(([, id]) => {
  const shape = PROVINCE_SHAPES.find((s) => s.id === id)!;
  const d = id === "tierra-del-fuego" ? shape.d.split("Z")[0] + "Z" : shape.d;
  const pts = [...d.matchAll(/([\d.]+),([\d.]+)/g)].map((m) => [
    Number(m[1]),
    Number(m[2]),
  ]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  const [w, h] = [Math.max(...xs) - x0, Math.max(...ys) - y0];
  const pad = Math.max(w, h) * 0.06;
  const viewBox = [x0 - pad, y0 - pad, w + 2 * pad, h + 2 * pad]
    .map((n) => n.toFixed(1))
    .join(" ");
  // Trazo de ~2,5 px en pantalla: se escala con la caja de cada provincia.
  const stroke = (Math.max(w, h) * 1.12 * 2.5) / 420;
  return { id, name: shape.name, d, viewBox, stroke };
});

/**
 * Al lado del título se dibuja el contorno de la provincia de la ciudad que rota,
 * con el mismo ritmo que el texto (18 s, 2,25 s por ciudad). Decorativo.
 * Va centrado verticalmente respecto del kicker, el título y los botones, con el nombre y la
 * cantidad pegados debajo de la forma.
 * Va bien a la derecha, contra el borde del contenido (pedido del 13/12/2026). Se dibuja rápido y se
 * sostiene cerrado (globals.css), así no queda como un trazo suelto lejos del titular.
 */
function HeroOutline({
  counts,
  words,
}: {
  counts: Record<string, number>;
  words: readonly [string, string];
}) {
  return (
    <div
      aria-hidden="true"
      className="hero-outline pointer-events-none absolute top-1/2 right-0 hidden h-80 w-52 translate-y-[calc(-50%+22px)] lg:block xl:h-96 xl:w-64"
    >
      {/* La forma y su nombre en columna, el nombre pegado debajo: con la forma centrada en una caja
          fija, el nombre quedaba flotando 50 px más abajo en las provincias angostas. Con su cantidad,
          así el contorno ya habla el idioma del mapa. */}
      {OUTLINES.map((o, i) => (
        <div
          key={i}
          style={{ "--k": i } as React.CSSProperties}
          className="flex flex-col items-center justify-center gap-3"
        >
          <svg
            viewBox={o.viewBox}
            preserveAspectRatio="xMidYMid meet"
            className="h-auto max-h-[calc(100%-56px)] w-full overflow-visible"
          >
            <path d={o.d} pathLength={1} strokeWidth={o.stroke} />
          </svg>
          <span className="text-center text-sm font-semibold tracking-[0.02em] text-muted">
            {o.name}
            <span className="block text-[13px] font-medium tracking-normal">
              {countOf(counts[o.id] ?? 0, words)}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

type Stat = { value: React.ReactNode; label: string };

function Stats({ items }: { items: Stat[] }) {
  return (
    <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-6 sm:mt-12 sm:gap-x-8">
      {items.map((s) => (
        <div
          key={s.label}
          className="min-w-0 border-t-[1.5px] border-ink pt-5 sm:pt-7"
        >
          <p className="m-0 font-display text-[clamp(44px,8vw,56px)] leading-none font-bold tracking-[-0.04em]">
            {s.value}
          </p>
          <p className="mt-2.5 text-sm text-muted sm:text-[15px]">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * "Explorar" es la acción del hero. En la home va sola (el botón para sumar está en el header); en la
 * página de cada provincia sigue "Sumá un proyecto", que ahí es la invitación del desafío.
 */
function Actions({
  lang,
  className = "mt-8",
  sumar = true,
}: {
  lang: Lang;
  className?: string;
  sumar?: boolean;
}) {
  const { t, href } = i18n(lang);
  return (
    <div className={`flex flex-wrap items-center gap-x-6 gap-y-3 ${className}`}>
      {/* La flecha aparte y oculta: dentro del texto, el lector de pantalla decía "flecha derecha".
          Un <a> común y no <Link>: con el salto nativo, el próximo Tab sigue desde el mapa (con
          <Link> volvía al hero). */}
      <a href="#mapa" className="btn btn-accent btn-lg arrow-link">
        {t.hero.explore}
        <span aria-hidden="true" className="arrow">
          →
        </span>
      </a>
      {sumar && (
        <Link
          href={href("/sumar")}
          className="link arrow-link inline-flex min-h-12 items-center text-[17px]"
        >
          {t.common.sumarCta}
          <span className="arrow ml-[0.3em]" aria-hidden="true">
            →
          </span>
        </Link>
      )}
    </div>
  );
}

// Más bajo que antes (llegaba a 124 px y se quedaba con toda la primera pantalla): el mapa, que es
// el protagonista, empieza antes.
const h1 =
  "m-0 font-display text-[clamp(48px,7.5vw,88px)] leading-none font-bold tracking-[-0.045em]";

/** Hero de la home: tipografía grande y la ciudad que va rotando. */
export function HeroNational({
  lang,
  total,
  national,
  running,
  fresh = [],
  counts = {},
}: {
  lang: Lang;
  total: number;
  national: number;
  /** Proyectos locales por provincia, para el contorno que rota. */
  counts?: Record<string, number>;
  /** Proyectos en marcha (activos o en prototipo), en todo el país. */
  running: number;
  /** Los últimos proyectos publicados, del más nuevo al más viejo. */
  fresh?: { name: string; place: string; href: string }[];
}) {
  const { t, href } = i18n(lang);
  return (
    // Ocupa la primera pantalla entera (menos el header: 69 px en el celular, 93 px desde md): el
    // titular queda centrado, las cifras apoyadas abajo y lo siguiente aparece recién al hacer scroll.
    // svh y no vh: en el celular no salta cuando aparece o se va la barra del navegador.
    <section
      id="top"
      className="relative mx-auto flex min-h-[calc(100svh-69px)] max-w-310 flex-col px-5 pt-12 pb-10 sm:px-8 sm:pt-16 md:min-h-[calc(100svh-93px)]"
    >
      {/* hero-head: con el mouse encima o el foco adentro, la ciudad y el contorno se frenan (globals.css).
          En el celular, arriba y no centrado: centrado quedaban dos bandas vacías (100 px arriba y 170
          abajo) y el hero parecía vacío; así el espacio libre se junta en un solo lugar, sobre las cifras. */}
      <div className="hero-head relative flex flex-1 flex-col justify-start sm:justify-center">
        <HeroOutline counts={counts} words={t.common.project} />
        <p className="mb-5 text-[15px] font-medium text-muted">
          {t.hero.kicker}
        </p>
        <div className="relative w-fit max-w-full">
          <h1 className={h1} aria-label={t.hero.titleLabel}>
            <span aria-hidden="true">
              {t.hero.titleA}
              <br />
              {t.hero.titleB}
              <br />
            </span>
            <span aria-hidden="true" className="hero-roll text-accent">
              <span>
                {CITIES.map(([c], i) => (
                  <b key={i}>{c}.</b>
                ))}
              </span>
            </span>
          </h1>
          <HeroSync />
        </div>
        <Actions lang={lang} sumar={false} />
      </div>
      <Stats
        items={[
          {
            value: total,
            label: t.hero.statProjects(total - national, national),
          },
          {
            value: running,
            label: t.hero.statRunning,
          },
        ]}
      />
      {/* La prueba de que los números son de fiar, en una línea: antes recién aparecía en "Qué entra",
          mucho más abajo, y el hero solo mostraba volumen. */}
      <p className="mt-4 mb-0 text-sm text-muted">
        {t.hero.proof}{" "}
        <Link href={href("/metodologia")} className="link whitespace-nowrap">
          {t.hero.proofLink}
        </Link>
      </p>
      {fresh.length > 0 && (
        <Fresh
          label={t.hero.fresh}
          items={fresh}
          recentLabel={t.hero.recent}
          recentHref={`${href("/")}?orden=recientes#mapa`}
        />
      )}
    </section>
  );
}

/** "Recién sumado": rota entre los últimos proyectos publicados (con "reducir movimiento", queda el primero). */
function Fresh({
  label,
  items,
  recentLabel,
  recentHref,
}: {
  label: string;
  items: { name: string; place: string; href: string }[];
  recentLabel: string;
  recentHref: string;
}) {
  // La animación (globals.css) reparte 20 s en 5 lugares: si hay menos proyectos, se repiten para
  // no dejar huecos en blanco. Con uno solo no rota.
  const slots =
    items.length > 1
      ? Array.from({ length: 5 }, (_, k) => items[k % items.length])
      : items;
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 self-start">
      <p className="fresh-pill m-0 inline-flex max-w-full items-center gap-3 rounded-3xl bg-soft py-2.5 pr-4.5 pl-3.5 text-sm sm:rounded-full">
        <span className="inline-flex items-center gap-2 font-semibold whitespace-nowrap">
          {/* Punto fijo: el que late queda para "activo y verificado este mes" (DESIGN.md). */}
          <span className="size-2 rounded-full bg-success" />
          {label}
        </span>
        {/* Para el lector de pantalla, la lista fija; lo que rota queda oculto para él (antes leía todos
          los proyectos que rotaban, cada vez distintos). Los links son para el mouse: con el teclado,
          los proyectos están en el explorador. */}
        <span className="sr-only">
          {items
            .map((f) => (f.place ? `${f.name} (${f.place})` : f.name))
            .join(", ")}
        </span>
        <span
          aria-hidden="true"
          className={`min-w-0 ${slots.length > 1 ? "fresh-roll" : ""}`}
        >
          {slots.map((f, k) => (
            <span
              key={k}
              // En el celular, en dos líneas: cortado en una sola, el nombre nunca se llegaba a leer.
              className="line-clamp-2 text-body sm:truncate"
              style={{ "--k": k } as React.CSSProperties}
            >
              <Link
                href={f.href}
                tabIndex={-1}
                className="text-body no-underline hover:underline"
              >
                <b className="text-ink">{f.name}</b>
                {f.place ? ` · ${f.place}` : ""}
              </Link>
            </span>
          ))}
        </span>
      </p>
      {/* Lo que rota es solo para el mouse; este link lleva a los recientes con el teclado o un lector
        de pantalla (el explorador, ordenado por fecha). */}
      <Link href={recentHref} className="link arrow-link text-sm">
        {recentLabel}
        <span className="arrow ml-[0.3em]" aria-hidden="true">
          →
        </span>
      </Link>
    </div>
  );
}

/** Misma estética para /provincia/[id], con la provincia fija en lugar de la ciudad que rota. */
export function HeroProvince({
  lang,
  id,
  name,
  count,
  rank,
  rankCap,
  running,
  missing,
  image,
  cities = [],
  share,
}: {
  lang: Lang;
  id: string;
  name: string;
  count: number;
  /** Puesto entre las 24 por cantidad y cada 100 mil habitantes (null si no tiene proyectos). */
  rank: number;
  rankCap: number | null;
  /** Proyectos en marcha y cuántos le faltan para la meta del desafío (lib/desafio.ts). */
  running: number;
  missing: number;
  /** La imagen para compartir de la provincia, para descargarla (municipios, medios locales). */
  image?: string;
  cities?: CityDot[];
  share?: React.ReactNode;
}) {
  const { t } = i18n(lang);
  return (
    <section
      id="top"
      className="mx-auto max-w-310 px-5 pt-12 pb-14 sm:px-8 sm:pt-16 sm:pb-16"
    >
      <p className="mb-5 text-[15px] font-medium text-muted">{t.hero.kicker}</p>
      <h1 className={h1}>
        {t.hero.provTitleA}
        <br />
        {t.hero.provTitleB} <span className="text-accent">{name}.</span>
      </h1>
      <div className="flex items-center gap-12">
        <div className="min-w-0 flex-1">
          <p className="mt-8 max-w-[56ch] text-[19px] leading-[1.65] text-muted">
            {count > 0 ? t.hero.provText(name) : t.hero.provEmpty(name)}
          </p>
          {/* Sin proyectos ya lo dice provEmpty; con alguno, el desafío dice cuántos faltan. El botón
              "Sumá un proyecto" está justo abajo, así que el texto no lleva link propio. */}
          {count > 0 && missing > 0 && (
            <p className="mt-4 max-w-[56ch] border-l-2 border-accent pl-4 text-[17px] leading-[1.6] text-body">
              {t.hero.provGoal(name, running, missing)}
            </p>
          )}
          <div className="flex flex-wrap items-end gap-3">
            <Actions lang={lang} />
            {share}
          </div>
          {image && count > 0 && (
            <p className="mt-5 text-sm text-muted">
              <a
                href={image}
                download={`civictech-ar-${id}.png`}
                className="link font-semibold"
              >
                {t.share.download}
              </a>
              {" · "}
              {t.share.downloadHint(name)}
            </p>
          )}
        </div>
        <ProvinceArt
          id={id}
          label={t.hero.shapeLabel(
            name,
            cities.map((c) => `${c.name} (${c.count})`).join(", "),
          )}
          cities={cities}
        />
      </div>
      <Stats
        items={[
          {
            value: count,
            label: t.hero.provStat(count, name),
          },
          {
            value: running,
            label: t.hero.provRunning(name),
          },
        ]}
      />
      <ul className="m-0 mt-8 flex list-none flex-wrap gap-2.5 p-0">
        <Rank value={t.hero.rank(rank)} label={t.hero.rankCount} />
        <Rank
          value={rankCap ? t.hero.rank(rankCap) : "—"}
          label={t.hero.rankCap}
        />
        {cities.length > 0 && (
          <Rank
            value={String(cities.length)}
            label={t.hero.cities(cities.length)}
          />
        )}
      </ul>
    </section>
  );
}

function Rank({ value, label }: { value: string; label: string }) {
  return (
    <li className="inline-flex items-baseline gap-2 rounded-full bg-soft px-4 py-2.5 text-[15px] text-body">
      <b className="font-display text-xl tracking-[-0.02em] text-ink">
        {value}
      </b>
      {label}
    </li>
  );
}

/**
 * La silueta de la provincia, a la derecha del texto y los botones: se dibuja, se llena y
 * caen los puntos de sus ciudades con proyectos. En pantallas chicas no se muestra.
 */
function ProvinceArt({
  id,
  label,
  cities,
}: {
  id: string;
  label: string;
  cities: CityDot[];
}) {
  const shape = PROVINCE_SHAPES.find((s) => s.id === id);
  if (!shape) return null;
  const pts = [...shape.d.matchAll(/([\d.]+),([\d.]+)/g)].map((m) => [
    Number(m[1]),
    Number(m[2]),
  ]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  const side = Math.max(x1 - x0, y1 - y0) * 1.18;
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
  const viewBox = [cx - side / 2, cy - side / 2, side, side]
    .map((n) => n.toFixed(1))
    .join(" ");
  // Tamaños en unidades del SVG para que se vean igual en pantalla sea cual sea la provincia.
  const k = side / 320;
  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={label}
      className="pointer-events-none mt-8 hidden size-80 flex-none overflow-visible min-[1100px]:block"
    >
      <path
        className="shape-draw fill-accent-soft stroke-accent"
        d={shape.d}
        pathLength={1}
        // En unidades del SVG, como los puntos: con vectorEffect="non-scaling-stroke" Chrome calcula mal
        // el dasharray con pathLength y el contorno queda dibujado a medias.
        strokeWidth={2.5 * k}
        strokeLinejoin="round"
      />
      {cities.map((c, i) => {
        const left = c.x > cx;
        return (
          <g
            key={c.key}
            className="shape-dot"
            style={{ "--i": i } as React.CSSProperties}
          >
            <circle
              cx={c.x}
              cy={c.y}
              r={(6 + Math.min(6, c.count * 1.5)) * k}
              className="fill-ink stroke-surface"
              strokeWidth={3 * k}
            />
            <text
              x={left ? c.x - 14 * k : c.x + 14 * k}
              y={c.y + 5 * k}
              textAnchor={left ? "end" : "start"}
              fontFamily="Inter, sans-serif"
              fontSize={15 * k}
              fontWeight={600}
              className="fill-ink stroke-surface"
              strokeWidth={3 * k}
              paintOrder="stroke"
            >
              {c.name} · {c.count}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
