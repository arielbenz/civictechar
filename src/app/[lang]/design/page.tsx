import type { Metadata } from "next";
import { Kicker } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isLang } from "@/lib/i18n";

/**
 * Design system: todas las piezas de interfaz en un lugar, para revisarlas
 * (hover, active, foco con Tab, deshabilitado, modo oscuro) y copiar las clases.
 * Las clases viven en src/app/globals.css. Página interna: no se indexa ni va al sitemap.
 */
export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const VARIANTS = [
  ["btn-primary", "Principal", "La acción más importante de cada bloque."],
  [
    "btn-accent",
    "Acento",
    "La que tiene que destacar sobre todo (hero, newsletter).",
  ],
  ["btn-outline", "Secundario", "Al lado de un principal."],
  ["btn-quiet", "Suave", "Acciones de menos peso: opciones, cancelar."],
  ["btn-ghost", "Fantasma", "Sin borde: limpiar filtros, cerrar."],
  ["btn-success", "Confirmar", "Publicar, aprobar."],
  ["btn-danger", "Destructivo", "Borrar, rechazar."],
  ["btn-danger-outline", "Destructivo suave", "Rechazar sin tanto peso."],
] as const;

const SIZES = [
  ["btn-sm", "Chico (40 px)"],
  ["", "Normal (48 px)"],
  ["btn-lg", "Grande (56 px)"],
] as const;

function Section({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-line py-14">
      <h2 className="font-display text-[32px] leading-[1.1] font-bold tracking-tight">
        {title}
      </h2>
      <p className="mt-2 max-w-[64ch] text-base leading-[1.6] text-muted">
        {intro}
      </p>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Code({ children }: { children: string }) {
  return (
    <code className="rounded-md bg-soft px-1.5 py-0.5 font-mono text-[13px] text-body">
      {children}
    </code>
  );
}

const Arrow = () => (
  <span className="arrow" aria-hidden="true">
    →
  </span>
);

export default async function Page({ params }: PageProps<"/[lang]/design">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;

  return (
    <div className="min-h-screen bg-surface text-ink">
      <SiteHeader lang={lang} />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-20 pb-32">
        <Kicker>Design system</Kicker>
        <h1 className="font-display text-[clamp(40px,6vw,60px)] leading-[0.98] font-bold tracking-[-0.04em]">
          Botones, campos y links
        </h1>
        <p className="mt-6 max-w-[60ch] text-[19px] leading-[1.65] text-muted">
          Todas las piezas de interfaz del sitio. Pasá el mouse, hacé clic,
          navegá con Tab y probá el modo oscuro. Las clases están en{" "}
          <Code>src/app/globals.css</Code>.
        </p>

        <Section
          title="Botones"
          intro='Clase base "btn" más una variante. Sirven igual en <button> y en <a> o <Link>. Al pasar el mouse cambia el fondo, al hacer clic se hunden un poco, con Tab muestran el anillo azul y deshabilitados quedan más claros y sin hover.'
        >
          <div className="grid gap-x-8 gap-y-6">
            {VARIANTS.map(([cls, name, use]) => (
              <div
                key={cls}
                className="grid items-center gap-x-6 gap-y-3 min-[900px]:grid-cols-[220px_1fr]"
              >
                <div>
                  <p className="m-0 font-semibold">{name}</p>
                  <p className="m-0 mt-1 text-sm text-muted">{use}</p>
                  <p className="m-0 mt-1.5">
                    <Code>{`btn ${cls}`}</Code>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {SIZES.map(([size, label]) => (
                    <button
                      key={size}
                      type="button"
                      className={`btn ${cls} ${size}`}
                    >
                      {label}
                    </button>
                  ))}
                  <button type="button" className={`btn ${cls}`} disabled>
                    Deshabilitado
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="Botones con link y flecha"
          intro='Un <a> o <Link> con "btn" se ve igual que un botón. Con "arrow-link" y la flecha en un <span className="arrow">, la flecha se corre al pasar el mouse.'
        >
          <div className="flex flex-wrap items-center gap-3">
            <a href="#botones" className="btn btn-accent btn-lg arrow-link">
              Explorar el mapa <Arrow />
            </a>
            <a href="#botones" className="btn btn-outline btn-lg">
              Sumá un proyecto
            </a>
            <a href="#botones" className="btn btn-primary arrow-link">
              Ver los anteriores <Arrow />
            </a>
          </div>
        </Section>

        <Section
          title="Sobre fondo oscuro"
          intro='En los bloques con fondo "bg-ink" van "btn-on-ink-solid" (lleno) y "btn-on-ink" (con borde).'
        >
          <div className="flex flex-wrap items-center gap-3 rounded-[28px] bg-ink p-8">
            <button type="button" className="btn btn-on-ink-solid btn-lg">
              Sumá un proyecto
            </button>
            <button type="button" className="btn btn-on-ink">
              Ver cómo funciona
            </button>
            <button type="button" className="btn btn-on-ink" disabled>
              Deshabilitado
            </button>
          </div>
        </Section>

        <Section
          title="Opciones que se prenden"
          intro='"btn btn-toggle" (en general con "btn-sm"). Encendida con aria-pressed="true", data-on="true" o con un checkbox marcado adentro.'
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              className="btn btn-toggle btn-sm"
              aria-pressed="false"
            >
              Programación
            </button>
            <button
              type="button"
              className="btn btn-toggle btn-sm"
              aria-pressed="true"
            >
              Diseño
            </button>
            <label className="btn btn-toggle btn-sm">
              <input type="checkbox" className="sr-only-input" defaultChecked />
              Datos (checkbox)
            </label>
            <label className="btn btn-toggle btn-sm">
              <input type="checkbox" className="sr-only-input" />
              Difusión (checkbox)
            </label>
            <button type="button" className="btn btn-toggle btn-sm" disabled>
              Deshabilitada
            </button>
          </div>
          <p className="mt-6 mb-3 text-sm text-muted">
            Variante suave, encendida en azul claro:{" "}
            <Code>btn btn-toggle btn-toggle-soft</Code>
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              className="btn btn-toggle btn-toggle-soft btn-sm"
              aria-pressed="false"
            >
              Testeo
            </button>
            <button
              type="button"
              className="btn btn-toggle btn-toggle-soft btn-sm"
              aria-pressed="true"
            >
              Financiamiento
            </button>
          </div>
        </Section>

        <Section
          title="Campos"
          intro='"field" para input, textarea y select, dentro de un "label". Al pasar el mouse se oscurece el borde, con foco se pone azul con un anillo, con aria-invalid="true" se pone rojo y deshabilitado queda gris.'
        >
          <div className="grid max-w-180 gap-5 min-[700px]:grid-cols-2">
            <label className="label">
              Normal
              <input className="field" placeholder="vos@mail.com" />
            </label>
            <label className="label">
              Con valor
              <input className="field" defaultValue="Cota Cero" />
            </label>
            <label className="label">
              Con error
              <input
                className="field"
                defaultValue="mail-sin-arroba"
                aria-invalid="true"
                aria-describedby="err-demo"
              />
              <span id="err-demo" className="field-error">
                Revisá el email.
              </span>
            </label>
            <label className="label">
              Deshabilitado
              <input
                className="field"
                defaultValue="No se puede editar"
                disabled
              />
            </label>
            <label className="label">
              Select
              <select className="field" defaultValue="cordoba">
                <option value="cordoba">Córdoba</option>
                <option value="santa-fe">Santa Fe</option>
              </select>
            </label>
            <label className="label min-[700px]:col-span-2">
              Texto largo
              <textarea
                className="field"
                rows={3}
                placeholder="Una o dos líneas, en criollo."
              />
            </label>
            <label className="flex items-center gap-2.5 text-[15px] text-body">
              <input type="checkbox" className="size-4.5" defaultChecked />
              Checkbox con el color de acento
            </label>
          </div>
        </Section>

        <Section
          title="Links"
          intro='Los links del menú y del footer usan el estilo de base: heredan el color y se ponen azules al pasar. Para links sueltos o dentro de un texto, "link"; para links de menos peso, "link-quiet".'
        >
          <div className="grid gap-5 text-[17px]">
            <p className="m-0 max-w-[60ch] leading-[1.65] text-body">
              Un párrafo con un{" "}
              <a href="#links" className="link">
                link dentro del texto
              </a>
              , que se nota sin depender solo del color.
            </p>
            <p className="m-0">
              <a href="#links" className="link arrow-link">
                Sumá un proyecto
                <Arrow />
              </a>
            </p>
            <p className="m-0">
              <a href="#links" className="link-quiet text-[15px]">
                Elegir qué cookies aceptar
              </a>
            </p>
            <p className="m-0">
              <a href="#links" className="text-[15px]">
                Link de navegación (estilo de base)
              </a>
            </p>
          </div>
        </Section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
