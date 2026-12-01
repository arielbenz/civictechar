/** Piezas comunes del texto legal en los dos idiomas. */

/** Cookie de sesión de GA4: _ga_ seguido del ID de la propiedad (G-TDY3C4L6N2) sin el "G-". */
export const GA_SESSION_COOKIE = "_ga_TDY3C4L6N2";

export function LegalSection({
  id,
  title,
  first = false,
  children,
}: {
  id: string;
  title: string;
  first?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`h-${id}`}
      className={first ? undefined : "mt-28 border-t border-line-soft pt-28"}
    >
      <h2
        id={`h-${id}`}
        className="m-0 font-display text-[40px] leading-[1.05] font-bold tracking-[-0.03em]"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Primer párrafo de cada sección, un poco más separado del título. */
export function Lead({ children }: { children: React.ReactNode }) {
  return <p className="mt-5">{children}</p>;
}

/** Recuadro gris para el texto que la ley pide transcribir. */
export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-5 mb-2 max-w-[68ch] rounded-[18px] bg-soft px-6 py-5 text-[15px] leading-[1.65] text-body">
      {children}
    </div>
  );
}
