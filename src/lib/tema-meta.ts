import { type Lang, getDict, temaLabel } from "./i18n";
import { fitTitle } from "./seo-text";

/**
 * Título y texto de la página de un tema: los escritos a mano para los temas con página indexable
 * (dict `temas.pages`) o, para el resto, una versión genérica.
 */
export function temaCopy(lang: Lang, tema: string) {
  const t = getDict(lang).temas;
  const own = (t.pages as Record<string, { title: string; intro: string }>)[
    tema
  ];
  const label = temaLabel(lang, tema);
  return {
    label,
    h1: own?.title ?? t.genericTitle(label),
    title: fitTitle([own?.title ?? t.genericTitle(label)]),
    intro: own?.intro ?? t.genericIntro(label),
  };
}
