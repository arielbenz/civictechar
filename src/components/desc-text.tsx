import type { descOf } from "@/lib/i18n";

/**
 * Descripción de un proyecto. Si en inglés todavía no está traducida, va la de castellano
 * (marcada como tal para los lectores de pantalla) con una etiqueta "(ES)".
 */
export function DescText({
  d,
  note,
}: {
  d: ReturnType<typeof descOf>;
  /** Explicación de la etiqueta, en el idioma de la página. */
  note: string;
}) {
  if (!d.fallback) return d.text;
  return (
    <>
      <span lang="es">{d.text}</span>{" "}
      <abbr
        title={note}
        className="text-[0.8em] font-semibold whitespace-nowrap text-faint no-underline"
      >
        (ES)
      </abbr>
    </>
  );
}
