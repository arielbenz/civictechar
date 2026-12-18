import type { ArticuloSlug } from "@/lib/articulos";
import type { Lang } from "@/lib/i18n";
import { AntesDeHacerTuAppEn } from "./antes-de-hacer-tu-app-en";
import { AntesDeHacerTuAppEs } from "./antes-de-hacer-tu-app-es";
import { Informe2026En } from "./informe-2026-en";
import { Informe2026Es } from "./informe-2026-es";
import type { ArticuloProps } from "./parts";
import { QueEsLaCivicTechEn } from "./que-es-la-civic-tech-en";
import { QueEsLaCivicTechEs } from "./que-es-la-civic-tech-es";

/** El texto de cada artículo en cada idioma. TypeScript avisa si un artículo del registro no tiene texto. */
export const TEXTOS: Record<
  ArticuloSlug,
  Record<Lang, (props: ArticuloProps) => React.ReactNode>
> = {
  "antes-de-hacer-tu-app": { es: AntesDeHacerTuAppEs, en: AntesDeHacerTuAppEn },
  "que-es-la-civic-tech": { es: QueEsLaCivicTechEs, en: QueEsLaCivicTechEn },
  "tecnologia-civica-argentina-2026": { es: Informe2026Es, en: Informe2026En },
};
