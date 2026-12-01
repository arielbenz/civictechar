import Link from "next/link";
import { PROVINCE_SHAPES } from "@/lib/geo";
import { type Lang, i18n } from "@/lib/i18n";
import { CountUp } from "./count-up";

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
  return { name: shape.name, d, viewBox, stroke };
});

/**
 * Al lado del título se dibuja el contorno de la provincia de la ciudad que rota,
 * con el mismo ritmo que el texto (18 s, 2,25 s por ciudad). Decorativo.
 * Va centrado verticalmente respecto del kicker, el título y los botones: se centra
 * la forma (la caja menos los 44 px del nombre), así el nombre queda colgando abajo.
 * `-right-8` compensa el padding de la sección, para que quede pegado al borde.
 */
function HeroOutline() {
  return (
    <div
      aria-hidden="true"
      className="hero-outline pointer-events-none absolute top-1/2 -right-8 hidden h-118 w-80 translate-y-[calc(-50%+22px)] min-[1400px]:block"
    >
      {OUTLINES.map((o, i) => (
        <div key={i} style={{ "--k": i } as React.CSSProperties}>
          <svg
            viewBox={o.viewBox}
            preserveAspectRatio="xMidYMid meet"
            className="absolute inset-x-0 top-0 h-[calc(100%-44px)] w-full overflow-visible"
          >
            <path d={o.d} pathLength={1} strokeWidth={o.stroke} />
          </svg>
          <span className="absolute inset-x-0 bottom-0 text-center text-sm font-semibold tracking-[0.02em] text-muted">
            {o.name}
          </span>
        </div>
      ))}
    </div>
  );
}

type Stat = { value: React.ReactNode; label: string };

function Stats({ items }: { items: Stat[] }) {
  return (
    <div className="mt-20 flex flex-wrap gap-8">
      {items.map((s) => (
        <div
          key={s.label}
          className="flex-[1_1_220px] border-t-[1.5px] border-ink pt-7"
        >
          <p className="m-0 font-display text-[56px] leading-none font-bold tracking-[-0.04em]">
            {s.value}
          </p>
          <p className="mt-2.5 text-[15px] text-muted">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

function Actions({ lang }: { lang: Lang }) {
  const { t, href } = i18n(lang);
  return (
    <div className="mt-10 flex flex-wrap gap-3">
      <Link
        href="#mapa"
        className="rounded-full bg-accent px-6.5 py-4.25 text-[17px] font-semibold text-on-accent no-underline hover:text-on-accent"
      >
        {t.hero.explore}
      </Link>
      <Link
        href={href("/sumar")}
        className="rounded-full border-[1.5px] border-ink px-6 py-[15.5px] text-[17px] font-semibold text-ink no-underline"
      >
        {t.common.sumarCta}
      </Link>
    </div>
  );
}

const h1 =
  "m-0 font-display text-[clamp(52px,10.5vw,124px)] leading-none font-bold tracking-[-0.055em]";

/** Hero de la home: tipografía grande y la ciudad que va rotando. */
export function HeroNational({
  lang,
  total,
  provsWith,
  national,
}: {
  lang: Lang;
  total: number;
  provsWith: number;
  national: number;
}) {
  const { t } = i18n(lang);
  return (
    <section id="top" className="relative mx-auto max-w-310 px-8 pt-26 pb-24">
      <div className="relative">
        <HeroOutline />
        <p className="mb-7 text-[15px] font-medium text-muted">
          {t.hero.kicker}
        </p>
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
        <Actions lang={lang} />
      </div>
      <Stats
        items={[
          { value: <CountUp to={total} />, label: t.hero.statProjects },
          {
            value: (
              <>
                <CountUp to={provsWith} />
                <span className="text-faint">/24</span>
              </>
            ),
            label: t.hero.statProvinces,
          },
          {
            value: <CountUp to={national} />,
            label: t.hero.statNational,
          },
        ]}
      />
    </section>
  );
}

/** Misma estética para /provincia/[id], con la provincia fija en lugar de la ciudad que rota. */
export function HeroProvince({
  lang,
  name,
  count,
  national,
  share,
}: {
  lang: Lang;
  name: string;
  count: number;
  national: number;
  share?: React.ReactNode;
}) {
  const { t } = i18n(lang);
  return (
    <section id="top" className="mx-auto max-w-310 px-8 pt-26 pb-24">
      <p className="mb-7 text-[15px] font-medium text-muted">{t.hero.kicker}</p>
      <h1 className={h1}>
        {t.hero.provTitleA}
        <br />
        {t.hero.provTitleB} <span className="text-accent">{name}.</span>
      </h1>
      <p className="mt-8 max-w-[56ch] text-[19px] leading-[1.65] text-muted">
        {count > 0 ? t.hero.provText(name) : t.hero.provEmpty(name)}
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <Actions lang={lang} />
        {share}
      </div>
      <Stats
        items={[
          {
            value: <CountUp to={count} />,
            label: t.hero.provStat(count, name),
          },
          {
            value: <CountUp to={national} />,
            label: t.hero.statNational,
          },
        ]}
      />
    </section>
  );
}
