import { CABA_POINT } from "@/lib/cities";
import { PROVINCE_SHAPES } from "@/lib/geo";

/** El centro aproximado de cada provincia (promedio de su contorno principal), para clavar el pin. */
const CENTER = Object.fromEntries(
  PROVINCE_SHAPES.map((s) => {
    const ring = s.d.split("M")[1] ?? s.d;
    const pts = [...ring.matchAll(/([\d.]+),([\d.]+)/g)].map((m) => [
      Number(m[1]),
      Number(m[2]),
    ]);
    const avg = (i: number) => pts.reduce((a, p) => a + p[i], 0) / pts.length;
    return [s.id, s.id === "caba" ? CABA_POINT : [avg(0), avg(1)]];
  }),
) as Record<string, [number, number]>;

/**
 * Mapa chico de la Argentina con una provincia marcada y un pin que cae sobre ella.
 * `province` en null marca todo el país (alcance nacional). Con `rings`, al caer el pin
 * salen dos ondas (la pantalla de gracias). El pin vuelve a caer cada vez que cambia
 * la provincia: el `key` lo vuelve a montar.
 */
export function ProvincePin({
  province,
  label,
  className = "",
  rings = false,
  rest = "fill-field",
}: {
  province: string | null;
  label: string;
  className?: string;
  rings?: boolean;
  /** Color de las provincias que no están marcadas (sobre fondo gris, uno más oscuro). */
  rest?: string;
}) {
  const [x, y] = province ? (CENTER[province] ?? [230, 420]) : [230, 420];
  const on = (id: string) => !province || id === province;
  return (
    <svg
      viewBox="0 -60 440 1060"
      role="img"
      aria-label={label}
      className={`h-auto overflow-visible ${className}`}
    >
      {PROVINCE_SHAPES.filter((s) => s.id !== "caba").map((s) => (
        <path
          key={s.id}
          d={s.d}
          className={`stroke-soft ${on(s.id) ? "fill-accent" : rest}`}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      ))}
      <circle
        cx={CABA_POINT[0]}
        cy={CABA_POINT[1]}
        r={9}
        className={`stroke-soft ${on("caba") ? "fill-accent" : rest}`}
        strokeWidth={3}
      />
      <g key={province ?? "pais"} transform={`translate(${x} ${y})`}>
        {rings && (
          <>
            <circle
              className="pin-ring fill-none stroke-accent"
              r={40}
              strokeWidth={6}
              style={{ "--pd": "0.55s" } as React.CSSProperties}
            />
            <circle
              className="pin-ring fill-none stroke-accent"
              r={40}
              strokeWidth={4}
              style={{ "--pd": "1.1s" } as React.CSSProperties}
            />
          </>
        )}
        <g
          className="pin-drop"
          style={{ "--pd": rings ? "0.15s" : "0s" } as React.CSSProperties}
        >
          <path
            d="M0 0c-6-16-24-26-24-46a24 24 0 0 1 48 0c0 20-18 30-24 46z"
            className="fill-ink stroke-surface"
            strokeWidth={4}
          />
          <circle cy={-46} r={9} className="fill-surface" />
        </g>
      </g>
    </svg>
  );
}
