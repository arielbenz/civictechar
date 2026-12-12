import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { PROVINCE_SHAPES } from "./geo";
import type { Dict } from "./i18n";

export const OG_SIZE = { width: 1200, height: 630 };

const BG = "#0a0e1a";
const INK = "#ffffff";
const MUTED = "#9ca3af";
const ACCENT = "#3b6cf0";
const ACCENT_SOFT = "#8fb0ff";
const EMPTY = "#1e2433";

/** Mapa sobre fondo oscuro: sin proyectos casi no se ve, y cuantos más, más claro. */
const RAMP = (c: number) =>
  c === 0 ? EMPTY : c <= 2 ? "#2a4290" : c <= 5 ? "#4a7af0" : "#a5c0ff";

/**
 * Las fuentes del sitio son woff2 y ImageResponse no las lee: estas son las mismas
 * (Space Grotesk 700 e Inter 400) en woff estático, sacadas de Fontsource.
 * Se leen al cargar el módulo: con Cache Components, leer archivos dentro de la
 * imagen cuenta como IO sin caché y las que se generan en el momento dan 500.
 */
const [grotesk, inter] = await Promise.all([
  readFile(
    join(process.cwd(), "assets/fonts/space-grotesk-latin-700-normal.woff"),
  ),
  readFile(join(process.cwd(), "assets/fonts/inter-latin-400-normal.woff")),
]);
const FONTS = [
  {
    name: "Grotesk",
    data: grotesk,
    weight: 700 as const,
    style: "normal" as const,
  },
  {
    name: "Inter",
    data: inter,
    weight: 400 as const,
    style: "normal" as const,
  },
];

/**
 * Imagen para compartir (1200×630), oscura: texto a la izquierda y el mapa a la derecha.
 * Sin `highlight`, el mapa se pinta por cantidad de proyectos, como en la home.
 * `highlight: "all"` pinta todo el país (proyectos de alcance nacional).
 * `accent` es el final del título, en otra línea y en celeste.
 * `kicker` es una línea chica arriba del título (por ejemplo, tipo y lugar de un proyecto).
 * `subtitle` es opcional; `stats` son cifras grandes abajo del subtítulo.
 * `zoom` encuadra una provincia (en vez del país) y marca un punto, por ejemplo la ciudad de un proyecto.
 * `chips` son etiquetas abajo (estado, datos abiertos, código abierto), con un punto de color.
 */
export async function ogImage({
  title,
  accent,
  subtitle,
  counts,
  highlight,
  kicker,
  stats,
  zoom,
  chips,
}: {
  title: string;
  accent?: string;
  /** Vacío: sin subtítulo (por ejemplo, cuando las cifras ya dicen lo mismo). */
  subtitle?: string;
  counts: Record<string, number>;
  highlight?: string;
  kicker?: string;
  stats?: { value: number; label: string }[];
  zoom?: { province: string; dot?: [number, number] | null };
  chips?: { label: string; color: string }[];
}) {
  const zoomed = zoom
    ? PROVINCE_SHAPES.find((p) => p.id === zoom.province)
    : undefined;
  let view = "0 -10 440 1010";
  let unit = 1;
  if (zoomed) {
    const pts = [...zoomed.d.matchAll(/([\d.]+),([\d.]+)/g)].map((m) => [
      Number(m[1]),
      Number(m[2]),
    ]);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const side =
      Math.max(
        Math.max(...xs) - Math.min(...xs),
        Math.max(...ys) - Math.min(...ys),
      ) * 1.15;
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
    const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    view = [cx - side / 2, cy - side / 2, side, side]
      .map((n) => n.toFixed(1))
      .join(" ");
    unit = side / 420;
  }
  const fill = (id: string) =>
    highlight === "all"
      ? "#4a7af0"
      : highlight
        ? id === highlight
          ? ACCENT_SOFT
          : EMPTY
        : RAMP(counts[id] || 0);
  // Los nombres largos pasan a líneas más chicas en vez de empujar el subtítulo afuera.
  const len = title.length + (accent?.length ?? 0);
  const titleSize = len > 48 ? 52 : len > 28 ? 64 : 76;
  const shapes = PROVINCE_SHAPES.filter((p) => p.id !== "caba");
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: BG,
        backgroundImage:
          "radial-gradient(circle at 78% 42%, rgba(46,78,170,0.38), rgba(10,14,26,0) 55%)",
        color: INK,
        fontFamily: "Inter",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          padding: "60px 0 60px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontFamily: "Grotesk",
            fontSize: 32,
            fontWeight: 700,
            letterSpacing: "-0.02em",
          }}
        >
          <svg
            width="46"
            height="46"
            viewBox="0 0 30 30"
            style={{ marginRight: 16 }}
          >
            <rect width="30" height="30" rx="8" fill="#ffffff" />
            <path
              d="M11 10l-5 5 5 5M19 10l5 5-5 5"
              fill="none"
              stroke={BG}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="15" cy="15" r="2.8" fill={ACCENT} />
          </svg>
          civictech
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: 7,
              background: ACCENT,
              margin: "12px 1px 0",
            }}
          />
          ar
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: "auto",
            marginBottom: "auto",
          }}
        >
          {kicker && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                fontSize: 24,
                color: MUTED,
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 10,
                  background: ACCENT,
                  marginRight: 14,
                }}
              />
              {kicker}
            </div>
          )}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "Grotesk",
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: "-0.035em",
              maxWidth: 640,
            }}
          >
            <div style={{ display: "flex" }}>{title}</div>
            {accent && (
              <div style={{ display: "flex", color: ACCENT_SOFT }}>
                {accent}
              </div>
            )}
          </div>
          {subtitle && (
            <div
              style={{
                display: "flex",
                fontSize: 25,
                lineHeight: 1.45,
                color: MUTED,
                marginTop: 26,
                maxWidth: 600,
              }}
            >
              {subtitle}
            </div>
          )}
        </div>
        {stats && stats.length > 0 && (
          <div style={{ display: "flex" }}>
            {stats.map((s) => (
              <div
                key={s.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  marginRight: 64,
                }}
              >
                <div
                  style={{
                    fontFamily: "Grotesk",
                    fontSize: 60,
                    fontWeight: 700,
                    lineHeight: 1,
                    letterSpacing: "-0.04em",
                  }}
                >
                  {String(s.value)}
                </div>
                <div style={{ fontSize: 19, color: MUTED, marginTop: 10 }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        )}
        {chips && chips.length > 0 && (
          // Debajo de las cifras, con aire: si no, la etiqueta queda pegada a sus textos.
          <div style={{ display: "flex", marginTop: stats?.length ? 28 : 0 }}>
            {chips.map((c) => (
              <div
                key={c.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  fontSize: 21,
                  padding: "10px 18px",
                  borderRadius: 999,
                  background: "#1b2130",
                  marginRight: 12,
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 10,
                    background: c.color,
                    marginRight: 10,
                  }}
                />
                {c.label}
              </div>
            ))}
          </div>
        )}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 380,
          paddingRight: 56,
        }}
      >
        {zoomed ? (
          <svg width="340" height="340" viewBox={view}>
            <path
              d={zoomed.d}
              fill={ACCENT}
              stroke={ACCENT_SOFT}
              strokeWidth={2 * unit}
              strokeLinejoin="round"
            />
            {zoom?.dot && (
              <circle
                cx={zoom.dot[0]}
                cy={zoom.dot[1]}
                r={11 * unit}
                fill={INK}
                stroke={BG}
                strokeWidth={4 * unit}
              />
            )}
          </svg>
        ) : (
          <svg width="250" height="574" viewBox="0 -10 440 1010">
            {shapes.map((p) => (
              <path
                key={p.id}
                d={p.d}
                fill={fill(p.id)}
                stroke={BG}
                strokeWidth={2}
                strokeLinejoin="round"
              />
            ))}
            {/* CABA es un punto: cuando es la resaltada lo agrandamos para que se vea. */}
            <circle
              cx={330}
              cy={334}
              r={highlight === "caba" ? 18 : 8}
              fill={fill("caba")}
              stroke={BG}
              strokeWidth={highlight === "caba" ? 4 : 2}
            />
          </svg>
        )}
      </div>
    </div>,
    { ...OG_SIZE, fonts: FONTS },
  );
}

/**
 * La imagen principal (la de la home y de las páginas sin imagen propia): totales y mapa por provincia.
 * La dibujan app/opengraph-image.tsx (castellano, /opengraph-image) y app/[lang]/opengraph-image.tsx
 * (/en/opengraph-image). La versión de `ogVersion` sirve para las dos: los números son los mismos.
 */
export function homeOgImage(
  t: Dict,
  projects: { province_id: string | null }[],
) {
  const counts = countByProvince(projects);
  return ogImage({
    title: t.og.homeTitle,
    accent: t.og.homeAccent,
    subtitle: t.og.homeSubtitle,
    counts,
    stats: [
      { value: projects.length, label: t.og.homeProjects },
      { value: Object.keys(counts).length, label: t.og.homeProvinces },
    ],
  });
}

export function countByProvince(projects: { province_id: string | null }[]) {
  const m: Record<string, number> = {};
  for (const p of projects)
    if (p.province_id) m[p.province_id] = (m[p.province_id] || 0) + 1;
  return m;
}
