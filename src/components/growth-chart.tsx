import type { GrowthPoint } from "@/lib/stats";

const W = 1000;
const H = 240;

/**
 * La curva de crecimiento de /estadisticas: proyectos publicados acumulados. Es un SVG estirado al
 * ancho (preserveAspectRatio="none"), así que los textos van en HTML alrededor y no adentro, donde se
 * deformarían. Los colores salen de los tokens del tema, para que ande en modo oscuro.
 */
export function GrowthChart({
  points,
  label,
  formatDate,
}: {
  points: GrowthPoint[];
  /** Lo que muestra el gráfico, en una frase, para quien no lo ve. */
  label: string;
  formatDate: (iso: string) => string;
}) {
  if (points.length < 2) return null;
  const max = Math.max(...points.map((p) => p.total)) || 1;
  const xy = points.map((p, i) => [
    (i / (points.length - 1)) * W,
    H - (p.total / max) * H,
  ]);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const first = points[0];
  const last = points[points.length - 1];

  return (
    <figure className="m-0 mt-9">
      <div className="grid grid-cols-[auto_1fr] gap-x-3">
        <div
          aria-hidden="true"
          className="flex flex-col justify-between text-right text-[13px] text-faint tabular-nums"
        >
          <span>{max}</span>
          <span>0</span>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={label}
          className="block h-56 w-full overflow-visible"
        >
          <line
            x1={0}
            x2={W}
            y1={H}
            y2={H}
            className="stroke-line"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={`${line} L${W},${H} L0,${H} Z`}
            className="fill-accent-soft"
          />
          <path
            d={line}
            fill="none"
            className="stroke-accent"
            strokeWidth={2.5}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div
          aria-hidden="true"
          className="col-start-2 mt-2 flex justify-between text-[13px] text-faint"
        >
          <span>{formatDate(first.date)}</span>
          <span>{formatDate(last.date)}</span>
        </div>
      </div>
    </figure>
  );
}
