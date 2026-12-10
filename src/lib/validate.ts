/**
 * Qué se acepta en los formularios públicos (sumar un proyecto, avisar que una ficha cambió,
 * contar un problema, suscribirse). Funciones puras: las usan las server actions antes de tocar
 * la base y se testean sin base ni red. La base vuelve a chequear lo esencial (largos, estados).
 */
import type { getDict } from "./i18n";
import {
  badLink,
  EMAIL_RE,
  type Estado,
  HELP_OPTIONS,
  REPORT_KINDS,
  type ReportKind,
  type Tipo,
  TIPOS,
} from "./types";

type Errors = ReturnType<typeof getDict>["errors"];

/** El mensaje para mostrar y qué campos marcar (aria-invalid) y enfocar. */
export type Invalid = { error: string; fields?: string[] };

export type ProjectInput = {
  name: string;
  url: string;
  description: string;
  province_id: string | null; // null = todo el país
  place: string;
  tema: string;
  tipo: Tipo;
  status: Exclude<Estado, "Sin revisar" | "Sin novedades">;
  help_wanted: string[];
  open_data: boolean;
  repo_url: string;
  /** Quién lo hace (organización o personas) y su link, si lo dejan. */
  maker: string;
  maker_url: string;
  role: "autor" | "conocido";
  submitter_name: string;
  email: string;
};

/** Primero lo que falta (todo junto, en un solo mensaje), después lo que está mal. */
export function checkProject(input: ProjectInput, er: Errors): Invalid | null {
  const miss: [keyof ProjectInput, string][] = [];
  if (!input.name.trim()) miss.push(["name", er.fName]);
  if (!input.description.trim()) miss.push(["description", er.fProblem]);
  if (!input.url.trim()) miss.push(["url", er.fLink]);
  if (!EMAIL_RE.test(input.email.trim())) miss.push(["email", er.fEmail]);
  if (miss.length)
    return {
      error: er.missing(miss.map(([, label]) => label)),
      fields: miss.map(([k]) => k),
    };
  if (input.description.length > 160)
    return { error: er.descLong, fields: ["description"] };
  const badLinks = (["url", "repo_url", "maker_url"] as const).filter((k) =>
    badLink(input[k]),
  );
  if (badLinks.length) return { error: er.badLink, fields: [...badLinks] };
  if (!(input.tipo in TIPOS)) return { error: er.pickWho };
  if (
    input.help_wanted.some(
      (h) => !(HELP_OPTIONS as readonly string[]).includes(h),
    )
  )
    return { error: er.badHelp };
  return null;
}

export type ReportInput = {
  kind: ReportKind | "";
  message: string;
  email: string;
  is_member: boolean;
};

export function checkReport(input: ReportInput, er: Errors): Invalid | null {
  if (!(REPORT_KINDS as readonly string[]).includes(input.kind))
    return { error: er.reportKind, fields: ["kind"] };
  const message = input.message.trim();
  if (message.length < 5)
    return { error: er.reportMessage, fields: ["message"] };
  if (message.length > 600) return { error: er.tooLong, fields: ["message"] };
  const email = input.email.trim();
  if (email && !EMAIL_RE.test(email))
    return { error: er.email, fields: ["email"] };
  return null;
}

/** Se miden sin los espacios de las puntas: la base los saca al guardar. */
export function checkProblem(
  input: { title: string; description: string },
  er: Errors,
): Invalid | null {
  const title = input.title.trim();
  const description = input.description.trim();
  if (title.length < 5 || description.length < 10) return { error: er.tellUs };
  if (title.length > 80 || description.length > 200)
    return { error: er.tooLong };
  return null;
}

export function checkEmail(email: string, er: Errors): Invalid | null {
  return EMAIL_RE.test(email.trim()) ? null : { error: er.email };
}
