/**
 * Reglas del panel para saber qué fichas publicadas necesitan atención.
 * Las usan el inicio del admin y el editor de proyectos, así cuentan lo mismo.
 */

/** Pasado este tiempo desde la última verificación, una ficha queda "para revisar". */
export const STALE_DAYS = 183;

type Checkable = {
  reviewed_on: string | null;
  link_failures: number;
  link_moved_to: string | null;
};

/** El robot de links detectó fallas o una redirección a otro sitio. */
export const hasLinkProblem = (p: Checkable) =>
  p.link_failures > 0 || !!p.link_moved_to;

/** Nunca verificada, verificada hace más de 6 meses o con problemas de link. `today` es YYYY-MM-DD. */
export function needsReview(p: Checkable, today: string) {
  if (hasLinkProblem(p) || !p.reviewed_on) return true;
  const days =
    (Date.parse(today) - Date.parse(p.reviewed_on.slice(0, 10))) / 86_400_000;
  return days > STALE_DAYS;
}

/** Sin descripción en inglés: /en muestra la de castellano con "(ES)". */
export const missingEnglish = (p: { description_en: string | null }) =>
  !p.description_en?.trim();

/** "2027-01-01" → "enero de 2027". */
export function monthLabel(month: string) {
  const [y, m] = month.slice(0, 7).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("es-AR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "enero de 2027" → "Enero de 2027", para títulos. */
export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** El primer día del mes siguiente: "2026-12-01" → "2027-01-01". */
export function nextMonth(month: string) {
  const [y, m] = month.slice(0, 7).split("-").map(Number);
  return m === 12
    ? `${y + 1}-01-01`
    : `${y}-${String(m + 1).padStart(2, "0")}-01`;
}
