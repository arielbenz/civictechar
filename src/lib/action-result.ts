import "server-only";
import { DEMO } from "./db";
import { getDict, isLang } from "./i18n";
import type { Invalid } from "./validate";

/** Lo que devuelven las server actions públicas (src/app/actions). */
/** `fields`: qué campos tienen el problema, para marcarlos en el formulario (aria-invalid) y llevar el foco ahí. */
export type Result =
  | { ok: true; demo?: boolean }
  | { ok: false; error: string; fields?: string[] };

/** Conteo de un voto ya guardado: lo muestra el navegador mientras la página siga con la caché de antes. */
export type CountResult = Result & { count?: number };

export const fail = (error: string, fields?: string[]): Result => ({
  ok: false,
  error,
  fields,
});
export const invalid = (i: Invalid): Result => fail(i.error, i.fields);
export const ok = (): Result =>
  DEMO ? { ok: true, demo: true } : { ok: true };

/** Los mensajes de error salen en el idioma de la página. */
export const errs = (lang: unknown) =>
  getDict(isLang(lang) ? lang : "es").errors;
