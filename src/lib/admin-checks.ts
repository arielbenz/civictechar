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

/**
 * El robot de links corre los lunes (vercel.json). Si su último chequeo tiene más de 8 días, se
 * saltó una corrida: con él se frenan también la limpieza de datos y los avisos de links caídos.
 */
export const ROBOT_LATE_DAYS = 8;

/** Días desde el último chequeo del robot, o null si nunca corrió. */
export function robotDays(lastCheck: string | null, now = Date.now()) {
  if (!lastCheck) return null;
  return Math.floor((now - Date.parse(lastCheck)) / 86_400_000);
}

/** El robot no corre hace más de una semana (o nunca corrió). */
export const robotLate = (days: number | null) =>
  days === null || days > ROBOT_LATE_DAYS;

/** Un tiempo de espera en palabras: "menos de una hora", "5 horas", "3 días". */
export function waitLabel(hours: number) {
  if (hours < 1) return "menos de una hora";
  if (hours < 36) {
    const h = Math.round(hours);
    return h === 1 ? "1 hora" : `${h} horas`;
  }
  const d = Math.round(hours / 24);
  return `${d} días`;
}
