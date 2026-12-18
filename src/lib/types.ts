import type { CSSProperties } from "react";

export type Tipo =
  | "Vecinos"
  | "Emprendimiento"
  | "ONG"
  | "Universidad"
  | "Ciencia ciudadana"
  | "Gobierno"
  | "Espacio político";

/**
 * "Sin novedades": no sabemos si sigue (no hay señales recientes, pero tampoco de que terminó).
 * "Sin revisar": todavía nadie lo chequeó.
 */
export type Estado =
  | "Activo"
  | "Prototipo"
  | "Pausado"
  | "Sin novedades"
  | "Archivado"
  | "Sin revisar";

export type Project = {
  id: string;
  slug: string;
  name: string;
  province_id: string | null;
  place: string | null;
  is_national: boolean;
  tipo: Tipo | null;
  tema: string | null;
  description: string | null;
  /** La descripción en inglés, para /en. Si falta, se muestra la de castellano marcada "(ES)". */
  description_en: string | null;
  url: string | null;
  maker: string | null;
  /** Link de quien lo hace, cuando es una persona o un grupo sin organización (LinkedIn, su sitio). */
  maker_url?: string | null;
  logo_url: string | null;
  status: Estado;
  reviewed_on: string | null;
  repo_url: string | null;
  /** Su registro en el Civic Tech Field Guide, si tiene (no está en los datos de demo). */
  field_guide_url?: string | null;
  open_data: boolean;
  help_wanted: string[];
  featured_month: string | null;
  likes: number;
  /** Cuándo se publicó en el mapa (no está en los datos de demo). */
  published_at?: string | null;
};

export type Problem = {
  id: string;
  title: string;
  description: string;
  province_id: string;
  province_name: string;
  city: string | null;
  tema: string | null;
  votes: number;
  takers: number;
  published_at: string | null;
};

export type Province = { id: string; name: string };

/** Post de redes con #civictech elegido a mano para la home. */
export type Post = {
  id: string;
  url: string;
  author_name: string;
  handle: string | null;
  body: string;
  posted_on: string | null;
};
export type Portal = { province_id: string; name: string; url: string | null };

export const TIPOS: Record<Tipo, { ink: string; tint: string; dot: string }> = {
  Vecinos: { ink: "#9a3412", tint: "#ffedd5", dot: "#ea580c" },
  Emprendimiento: { ink: "#075985", tint: "#e0f2fe", dot: "#0284c7" },
  ONG: { ink: "#6d28d9", tint: "#ede9fe", dot: "#7c3aed" },
  Universidad: { ink: "#0f766e", tint: "#ccfbf1", dot: "#0d9488" },
  "Ciencia ciudadana": { ink: "#166534", tint: "#dcfce7", dot: "#16a34a" },
  Gobierno: { ink: "#334155", tint: "#e2e8f0", dot: "#64748b" },
  "Espacio político": { ink: "#9d174d", tint: "#fce7f3", dot: "#db2777" },
};

/**
 * Lo "recién sumado": publicado de a uno. Las cargas en bloque (más de 3 proyectos con el mismo minuto
 * de publicación; la carga inicial dejó 75 juntos) no cuentan como recién sumadas. Devuelve una función
 * que dice si un proyecto es de una carga en bloque. La usan "Recién sumado" del hero y el orden
 * "Recientes" del explorador, así los dos muestran lo mismo.
 */
export function bulkLoaded(projects: Pick<Project, "published_at">[]) {
  const perMinute = new Map<string, number>();
  for (const p of projects)
    if (p.published_at) {
      const m = p.published_at.slice(0, 16);
      perMinute.set(m, (perMinute.get(m) ?? 0) + 1);
    }
  return (p: Pick<Project, "published_at">) =>
    !p.published_at || (perMinute.get(p.published_at.slice(0, 16)) ?? 0) > 3;
}

/**
 * Si el proyecto cuenta en una provincia. Los nacionales no, aunque tengan base en una (en CABA, por
 * ejemplo): van en "En todo el país". Así las provincias suman lo mismo que los "locales" del inicio;
 * antes CABA sumaba 5 nacionales y las provincias daban 111 contra 106 locales.
 */
export const isLocal = (p: Pick<Project, "province_id" | "is_national">) =>
  !!p.province_id && !p.is_national;
export const inProvince = (
  p: Pick<Project, "province_id" | "is_national">,
  id: string,
) => isLocal(p) && p.province_id === id;

/**
 * Estados con un punto tan claro que sobre blanco casi no se ve (Sin revisar 1,4:1, Archivado 2,5:1):
 * llevan un borde fino para que el punto no desaparezca justo donde más importa la honestidad.
 */
export const FAINT_ESTADOS: readonly Estado[] = ["Sin revisar", "Archivado"];
export const statusDotRing = (s: Estado) =>
  FAINT_ESTADOS.includes(s) ? "ring-1 ring-inset ring-faint" : "";

/**
 * Las etiquetas de "quién lo hace" llevan sus colores en variables CSS (--tp-ink, --tp-tint, --tp-dot)
 * y la clase .tipo-chip (globals.css), que en modo oscuro los mezcla con el fondo en vez de dejarlos
 * en pastel claro.
 */
export const tipoVars = (tipo: Tipo | null) => {
  const c = tipo
    ? TIPOS[tipo]
    : { ink: "#374151", tint: "#f3f4f6", dot: "#9ca3af" };
  return {
    "--tp-ink": c.ink,
    "--tp-tint": c.tint,
    "--tp-dot": c.dot,
  } as CSSProperties;
};

export const ESTADOS: Record<Estado, string> = {
  Activo: "#16a34a",
  Prototipo: "#2563eb",
  Pausado: "#d97706",
  "Sin novedades": "#a78bfa",
  Archivado: "#9ca3af",
  "Sin revisar": "#d1d5db",
};

/** Qué puede avisar alguien sobre una ficha: cerró, cambió el link, hay un dato mal, sigue activo o tiene novedades. */
export const REPORT_KINDS = ["cerro", "link", "datos", "novedades"] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];

export const HELP_OPTIONS = [
  "Programación",
  "Diseño",
  "Datos",
  "Difusión",
  "Testeo",
  "Financiamiento",
] as const;

/**
 * Los temas que se ofrecen al sumar un proyecto y que usa la IA. Las fichas usan esta lista
 * (migración 0031): un tema nuevo se suma acá, en dict (etiqueta en inglés) y en tema-icons.
 */
export const TEMAS = [
  "Ambiente",
  "Animales",
  "Biodiversidad",
  "Conectividad",
  "Cultura",
  "Datos abiertos",
  "Desinformación",
  "Inclusión",
  "Inteligencia artificial",
  "Inundaciones",
  "Participación",
  "Patrimonio",
  "Reclamos",
  "Salud",
  "Seguridad",
  "Trabajo",
  "Trámites",
  "Transparencia",
  "Transporte",
  "Vivienda y barrios",
  "Otro",
];

const MESES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];
/** '2026-11-01' → 'nov 2026' */
export function shortMonth(iso: string) {
  const [y, m] = iso.split("-");
  return `${MESES[Number(m) - 1]} ${y}`;
}

export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Un id de la base (uuid): se valida antes de meterlo en una consulta con ::uuid. */
export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Un link con otro protocolo que no sea http(s) (javascript:, data:…). Sin protocolo está bien: la base le pone https://. */
export const badLink = (v: string) =>
  /^[a-z][a-z0-9+-]*:/i.test(v.trim()) && !/^https?:\/\//i.test(v.trim());

export function normalize(t: string | null | undefined) {
  return (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
