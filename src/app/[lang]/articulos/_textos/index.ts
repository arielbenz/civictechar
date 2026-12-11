import type { ArticuloSlug } from "@/lib/articulos";
import type { Lang } from "@/lib/i18n";
import type { ArticuloProps } from "./parts";
import { QueEsLaCivicTechEn } from "./que-es-la-civic-tech-en";
import { QueEsLaCivicTechEs } from "./que-es-la-civic-tech-es";

/** El texto de cada artículo en cada idioma. TypeScript avisa si un artículo del registro no tiene texto. */
export const TEXTOS: Record<
  ArticuloSlug,
  Record<Lang, (props: ArticuloProps) => React.ReactNode>
> = {
  "que-es-la-civic-tech": { es: QueEsLaCivicTechEs, en: QueEsLaCivicTechEn },
};
