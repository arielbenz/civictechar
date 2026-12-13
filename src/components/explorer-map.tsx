"use client";

import { useEffect, useState } from "react";
import { type CityDot } from "@/lib/cities";
import { PROVINCE_SHAPES } from "@/lib/geo";
import { countOf } from "@/lib/i18n";
import { useI18n } from "./i18n-provider";

/**
 * Escala de color según la cantidad de proyectos: 0, 1–2, 3–5, 6–9 y 10 o más. Los colores están en
 * globals.css (cambian en modo oscuro).
 */
/**
 * Provincias con un área de toque invisible extra: solo Tucumán, la única que en el mapa chico (el
 * celular) queda por debajo de 24 px. El área se dibuja encima de las vecinas, así que le roba toques:
 * con cinco provincias y 9 px de cada lado, al tocar Salta el 72 % de su superficie elegía Jujuy o
 * Tucumán. Para las demás, el selector de provincia es la alternativa (WCAG 2.5.8).
 */
const SMALL = ["tucuman"];

const RAMP = (c: number) =>
  c === 0 ? 0 : c <= 2 ? 1 : c <= 5 ? 2 : c <= 9 ? 3 : 4;

/**
 * El mapa del explorador: provincias en relieve, CABA, los puntos de las ciudades y la leyenda.
 * El estado (qué provincia está elegida, cuál bajo el mouse) vive en Explorer; acá solo se dibuja.
 */
export function ExplorerMap({
  sel,
  hover,
  hoverPlace,
  dots,
  count,
  total,
  filtering,
  summary,
  nameOf,
  northToSouth,
  mapRef,
  mapPhase,
  onMapClick,
  onHover,
  onLeave,
  onMove,
  overlay,
}: {
  /** La provincia elegida, o null si se ve todo el país. */
  sel: string | null;
  hover: string | null;
  /** La ciudad resaltada (desde una tarjeta). */
  hoverPlace: string;
  dots: CityDot[];
  /** Lo que se ve por provincia (con los filtros aplicados): colorea el mapa. */
  count: (id: string) => number;
  /** Todos los proyectos de cada provincia, sin filtros. */
  total: (id: string) => number;
  /** Hay algún filtro aparte de la provincia: el encabezado dice "4 de 15". */
  filtering: boolean;
  /** Lo que se ve, para el encabezado sin provincia ("147 proyectos" o "12 de 147 proyectos"). */
  summary: string;
  nameOf: (id: string) => string;
  /** Orden de norte a sur, para la animación de entrada. */
  northToSouth: (id: string) => number;
  mapRef: React.RefObject<SVGSVGElement | null>;
  mapPhase: "pre" | "in" | "done";
  onMapClick: (e: React.MouseEvent, id: string) => void;
  onHover: (id: string) => void;
  onLeave: () => void;
  /** El cursor se movió sobre el mapa (vuelve a mostrar el hover después de un clic). */
  onMove: () => void;
  /** Algo que va debajo del mapa (la burbuja de la provincia elegida): ya no lo tapa. */
  overlay?: React.ReactNode;
}) {
  const { t, href } = useI18n();
  // Cuántos píxeles mide una unidad del viewBox. Con el mapa chico (el celular, o la burbuja abierta)
  // los textos de 11–12 unidades quedaban en 5–8 px y el punto de CABA no se podía tocar: se agrandan
  // para no bajar de 11 px (el piso de DESIGN.md) y CABA suma un área de toque de 24 px.
  const [unit, setUnit] = useState(1);
  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setUnit(Math.min(width / 440, height / 1010));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [mapRef]);
  const fs = (base: number) => Math.min(base * 2.6, Math.max(base, 11 / unit));
  const [malv1, ...malv2] = t.explorer.malvinas.split(" ");
  const e = t.explorer;
  const words = t.common.project;
  // La elegida conserva el color de su escala (si con los filtros no tiene nada, se ve vacía) y se
  // marca con el borde de tinta y el levante. Con un azul propio tapaba el 0 y se confundía con "10 o más".
  const fillFor = (id: string) => `map-r${RAMP(count(id))}`;
  const shapes = PROVINCE_SHAPES.filter((p) => p.id !== "caba");
  const lifted = [sel, hover]
    .filter(
      (id, i, a): id is string => !!id && id !== "caba" && a.indexOf(id) === i,
    )
    .sort((a, b) => Number(a === sel) - Number(b === sel))
    .map((id) => ({
      id,
      d: PROVINCE_SHAPES.find((p) => p.id === id)!.d,
      fill: id === sel ? `map-r${RAMP(count(id))}` : `map-u${RAMP(count(id))}`,
    }));
  // El encabezado dice qué se está mirando: la provincia bajo el mouse. Con una elegida y sin hover
  // invita a comparar: su nombre y su cantidad ya están en el título, el selector y la burbuja.
  const shown = hover ?? sel;
  const repeats = !!sel && shown === sel;
  const hc = shown ? count(shown) : 0;
  const hoverDot = dots.find((d) => d.key === hoverPlace);
  // La elegida, si es chica (Tucumán, Misiones…), lleva su nombre en un globo: con solo el borde de
  // tinta, después de bajar por la lista costaba encontrarla. Las grandes se ven solas.
  const selPin = (() => {
    if (!sel || sel === "caba") return null;
    const d = PROVINCE_SHAPES.find((p) => p.id === sel)?.d;
    if (!d) return null;
    const pts = [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)];
    const xs = pts.map((m) => Number(m[1]));
    const ys = pts.map((m) => Number(m[2]));
    const [x0, x1, y0, y1] = [
      Math.min(...xs),
      Math.max(...xs),
      Math.min(...ys),
      Math.max(...ys),
    ];
    if (x1 - x0 > 45 && y1 - y0 > 45) return null;
    return { x: (x0 + x1) / 2, y: y0 + 6 };
  })();

  return (
    <div className="relative box-border w-full flex-none rounded-[28px] bg-soft px-5 pt-5 pb-4 min-[900px]:sticky min-[900px]:top-4 min-[900px]:max-h-[calc(100vh-2rem-var(--consent-h,0px))] min-[900px]:w-100 min-[900px]:overflow-y-auto">
      <div className="flex min-h-9 items-center justify-between gap-3 px-1.5">
        {repeats ? (
          // También un h3, así el mapa no desaparece de los encabezados al elegir una provincia.
          <h3 className="m-0 text-[13px] font-normal text-muted">
            {e.compareHint}
          </h3>
        ) : (
          <>
            {/* Un h3 (el h2 es el nombre de la provincia elegida): quien navega por encabezados
                encuentra el mapa. */}
            <h3 className="m-0 font-display text-[17px] font-bold whitespace-nowrap">
              {shown ? nameOf(shown) : e.pickProvince}
            </h3>
            <span className="text-right text-[13px] text-muted">
              {shown
                ? filtering
                  ? e.ofTotal(hc, total(shown))
                  : countOf(hc, words)
                : summary}
            </span>
          </>
        )}
      </div>
      {/* La leyenda arriba del mapa: abajo quedaba fuera de la pantalla la primera vez que se lo veía. */}
      {/* Con lugar para dos líneas: con filtros, "Ninguno con estos filtros" la parte en dos y corría el mapa. */}
      <div className="flex min-h-11 flex-wrap content-start items-center gap-x-3 gap-y-1.5 px-1.5 pt-1 pb-2 text-xs text-muted">
        {[
          [0, filtering ? e.legendNoneFiltered : e.legendNone],
          [1, "1–2"],
          [2, "3–5"],
          [3, "6–9"],
          [4, e.legendMany],
        ].map(([c, l]) => (
          <span key={c} className="inline-flex items-center gap-1.5">
            <span className={`size-3 rounded-[3px] swatch-r${c}`} />
            {l}
          </span>
        ))}
        {/* Los puntos negros son ciudades: sin decirlo, parecían proyectos sueltos. */}
        {dots.length > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-ink" />
            {e.legendCity}
          </span>
        )}
      </div>
      {/* En escritorio el alto ya deja lugar para la burbuja: al elegir una provincia el mapa no se
          achica (antes se encogía 270 px y el cursor quedaba sobre otra provincia). */}
      <svg
        ref={mapRef}
        onPointerMove={onMove}
        className={`map-3d block h-auto max-h-[70vh] w-full overflow-visible max-sm:max-h-[46vh] min-[900px]:max-h-[min(780px,max(280px,calc(100vh-390px-var(--consent-h,0px))))] ${mapPhase === "done" ? "" : `map-${mapPhase}`}`}
        viewBox="0 -10 440 1010"
        role="group"
        aria-label={e.mapLabel}
        onMouseLeave={onLeave}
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
              onPointerEnter={(ev) =>
                ev.pointerType === "mouse" && onHover(p.id)
              }
            />
          </a>
        ))}
        {/* Tucumán suma un área de toque invisible de 24 px (un borde transparente ancho), dibujada
            arriba de las vecinas: en el celular medía 14×16 px. Ver SMALL. */}
        {SMALL.map((id) => {
          const d = PROVINCE_SHAPES.find((p) => p.id === id)?.d;
          return (
            d && (
              <a
                key={`hit-${id}`}
                href={href(`/provincia/${id}`)}
                aria-hidden="true"
                tabIndex={-1}
                onClick={(e) => onMapClick(e, id)}
              >
                <path
                  d={d}
                  fill="transparent"
                  stroke="transparent"
                  // 6 px de cada lado en pantalla: Tucumán pasa de 14 px a unos 26, lo justo para el
                  // dedo, sin comerse a Salta, Catamarca y Santiago del Estero.
                  strokeWidth={12 / unit}
                  strokeLinejoin="round"
                  onPointerEnter={(ev) =>
                    ev.pointerType === "mouse" && onHover(id)
                  }
                />
              </a>
            )
          );
        })}
        {lifted.map((l) => (
          <g key={l.id}>
            <path className={`map-wall ${l.fill}`} d={l.d} />
            {/* La elegida lleva borde de tinta: con solo el color se confundía con "10 o más". */}
            <path
              className={`map-lift ${l.fill} ${l.id === sel ? "map-sel-edge" : ""}`}
              d={l.d}
              strokeWidth={l.id === sel ? 2.5 : 1.4}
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
          {/* Área de toque invisible: 24 px en pantalla, aunque el punto se vea chico. Más grande le
              quitaría a Buenos Aires la costa de alrededor. */}
          <circle
            cx={330}
            cy={334}
            r={Math.max(7, 12 / unit)}
            fill="transparent"
            onPointerEnter={(ev) =>
              ev.pointerType === "mouse" && onHover("caba")
            }
          />
          <circle
            className={`map-prov map-caba ${fillFor("caba")} ${sel === "caba" ? "map-sel-edge" : ""}`}
            cx={330}
            cy={334}
            r={7}
            strokeWidth={2}
            onPointerEnter={(ev) =>
              ev.pointerType === "mouse" && onHover("caba")
            }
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
          {/* Con el mapa chico (el celular) no: la burbuja ya dice el nombre y el globo quedaba pegado
              después del toque (el nombre tres veces a la vez). */}
          {!hoverDot && selPin && unit >= 0.6 && (
            <CityPin
              x={selPin.x}
              y={selPin.y}
              label={nameOf(sel!)}
              k={fs(12) / 12}
            />
          )}
          {hoverDot && (
            <CityPin
              x={hoverDot.x}
              y={hoverDot.y}
              label={`${hoverDot.name} · ${hoverDot.count}`}
              k={fs(12) / 12}
            />
          )}
        </g>
        <text
          x={342}
          y={322}
          fontFamily="Inter, sans-serif"
          fontSize={fs(12)}
          fontWeight={600}
          className="fill-ink"
          style={{ pointerEvents: "none" }}
        >
          CABA
        </text>
        {/* En dos líneas: agrandado, en una sola se salía del mapa por la derecha. */}
        <text
          x={352}
          y={868}
          fontFamily="Inter, sans-serif"
          fontSize={fs(11)}
          className="fill-muted"
        >
          <tspan x={352}>{malv1}</tspan>
          {malv2.length > 0 && (
            <tspan x={352} dy="1.15em">
              {malv2.join(" ")}
            </tspan>
          )}
        </text>
      </svg>
      {overlay}
    </div>
  );
}

function CityPin({
  x,
  y,
  label,
  k = 1,
}: {
  x: number;
  y: number;
  label: string;
  /** Escala: con el mapa chico, el globo se agranda como los otros textos (no baja de 11 px). */
  k?: number;
}) {
  const w = Math.round(label.length * 6.9 + 22);
  const left = x > 300;
  const bx = left ? -w - 8 : 8;
  return (
    <g className="map-pin" transform={`translate(${x} ${y}) scale(${k})`}>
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
