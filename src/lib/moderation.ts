/**
 * Moderación: lo que el panel arma a partir de un envío, sin React ni base, para poder testearlo.
 * El panel (src/app/admin/(panel)/moderacion) solo maneja el estado y lo muestra.
 */
import type { Suggestion } from "./ai-suggest";
import type { Estado, Tipo } from "./types";

/** Un envío pendiente, proyecto o problema. Los problemas dejan vacíos los campos de proyecto. */
export type QueueItem = {
  entity: "project" | "problem";
  id: string;
  title: string;
  url: string;
  description: string;
  /** Solo proyectos: la descripción en inglés. */
  description_en: string;
  province_id: string | null;
  city: string;
  tema: string;
  tipo: Tipo | null;
  status: Estado;
  repo_url: string;
  /** Solo proyectos: quién lo hace y su link, como los mandaron. */
  maker: string;
  maker_url: string;
  open_data: boolean;
  help_wanted: string[];
  email: string | null;
  submitter_name: string | null;
  role: "autor" | "conocido" | null;
  created_at: string;
  dupOf: string | null;
};

/** El envío mientras se edita en el panel: suma si quien modera lo chequeó. */
export type Draft = QueueItem & {
  checked: boolean;
  /** Slugs de las organizaciones que se le suman al publicar. */
  organizations: string[];
};

export type LogEntry = {
  id: string;
  entity: "project" | "problem";
  action: string;
  note: string;
  title: string;
  at: string;
};

/** Lo que se guarda al publicar un proyecto. */
export type ProjectEdit = {
  name: string;
  url: string;
  description: string;
  /** Traducción para /en; vacía, la página en inglés muestra la de castellano con "(ES)". */
  description_en: string;
  province_id: string | null;
  place: string;
  tema: string;
  tipo: Tipo;
  status: Estado;
  repo_url: string;
  maker: string;
  maker_url: string;
  open_data: boolean;
  checked: boolean;
  /** Slugs de sus organizaciones. */
  organizations: string[];
};

/** Lo que se guarda al publicar un problema. */
export type ProblemEdit = {
  title: string;
  description: string;
  province_id: string;
  city: string;
  tema: string;
};

/** Largo máximo de la descripción en el panel. */
export const maxDescription = (entity: QueueItem["entity"]) =>
  entity === "project" ? 280 : 600;

/** Motivos de rechazo para elegir con un clic. */
export const REASONS: Record<QueueItem["entity"], string[]> = {
  project: [
    "No es tecnología cívica",
    "Ya está en el mapa",
    "El link no funciona",
    "Falta información",
  ],
  problem: [
    "Ya existe una herramienta",
    "No es un problema público",
    "Repetido",
    "Falta información",
  ],
};

/** "hace 3 horas", "ayer", "hace 5 días". */
export function ago(iso: string, now = Date.now()) {
  const m = Math.round((now - new Date(iso).getTime()) / 60000);
  if (m < 60) return m <= 1 ? "recién" : `hace ${m} minutos`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? "hace 1 hora" : `hace ${h} horas`;
  const d = Math.round(h / 24);
  return d === 1 ? "ayer" : `hace ${d} días`;
}

/** Lo que se manda a guardar al publicar o rechazar, según sea proyecto o problema. */
export function editsFor(d: Draft): ProjectEdit | ProblemEdit {
  return d.entity === "project"
    ? {
        name: d.title,
        url: d.url,
        description: d.description,
        description_en: d.description_en,
        province_id: d.province_id,
        place: d.city,
        tema: d.tema,
        tipo: d.tipo ?? "Vecinos",
        status: d.status,
        repo_url: d.repo_url,
        maker: d.maker,
        maker_url: d.maker_url,
        open_data: d.open_data,
        checked: d.checked,
        organizations: d.organizations,
      }
    : {
        title: d.title,
        description: d.description,
        province_id: d.province_id!,
        city: d.city,
        tema: d.tema,
      };
}

/** Los campos de una ficha que puede completar la IA, con el lugar llamado `place`. */
export type SuggestFields = {
  description: string;
  description_en: string;
  province_id: string | null;
  place: string;
  tema: string;
  tipo: Tipo | null;
  status: Estado;
};

/**
 * Pasa la sugerencia de la IA a la ficha. Lo que la IA no supo (inglés, tema, tipo, estado) queda
 * como estaba; la descripción y el lugar se reemplazan siempre. Quien modera lo puede seguir editando.
 */
export function withSuggestion<T extends SuggestFields>(
  fields: T,
  s: Suggestion,
): T {
  return {
    ...fields,
    description: s.description,
    description_en: s.description_en || fields.description_en,
    province_id: s.province_id,
    place: s.place,
    tema: s.tema || fields.tema,
    tipo: s.tipo ?? fields.tipo,
    status: s.status ?? fields.status,
  };
}

/** El siguiente (step 1) o el anterior (step -1) de la lista, dando la vuelta. */
export function cycle<T>(list: T[], cur: T, step: 1 | -1): T | undefined {
  if (list.length === 0) return undefined;
  const i = list.indexOf(cur);
  return list[(i + step + list.length) % list.length];
}

/**
 * Link `mailto:` para avisarle a quien sumó el envío cuando el mail automático no salió
 * (sin Brevo, o si falló). Sin mail de contacto, no hay link.
 */
export function noticeMailto(
  d: Pick<Draft, "email" | "title" | "submitter_name">,
  action: "publicado" | "rechazado",
  opts: { note?: string; where: string; site: string },
) {
  if (!d.email) return undefined;
  const hi = `¡Hola${d.submitter_name ? " " + d.submitter_name : ""}!`;
  const [subject, body] =
    action === "publicado"
      ? [
          `Ya está ${d.title} en civictech.ar`,
          `${hi} Ya publicamos ${d.title} en el mapa de ${opts.where}. Gracias por sumarlo.\n\n${opts.site}`,
        ]
      : [
          `Sobre ${d.title} en civictech.ar`,
          `${hi} Gracias por sumar ${d.title}. Por ahora no lo publicamos: ${opts.note}.\n\nSi querés, respondé este mail y lo vemos.`,
        ];
  return `mailto:${d.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
