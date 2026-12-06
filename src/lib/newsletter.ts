import { type Lang, descOf, helpLabel, longMonthL, lp } from "./i18n";
import type { Project } from "./types";

/** Lo que el mail necesita del proyecto del mes. */
export type IssueProject = Pick<
  Project,
  | "slug"
  | "name"
  | "description"
  | "description_en"
  | "url"
  | "maker"
  | "help_wanted"
>;

export type Issue = {
  /** Primer día del mes: "2026-12-01". */
  month: string;
  project: IssueProject;
  /** "Rosario, Santa Fe" o "la Argentina", ya en el idioma del mail. */
  where: string;
  /** Unas líneas opcionales de quien lo manda, arriba de todo. */
  intro?: string;
};

/** El link de baja de cada suscriptor. */
export const unsubscribeUrl = (site: string, lang: Lang, token: string) =>
  `${site}${lp(lang, "/newsletter/baja")}?token=${encodeURIComponent(token)}`;

/** Para el encabezado List-Unsubscribe: la baja en un clic que ofrecen Gmail y otros. */
export const oneClickUrl = (site: string, token: string) =>
  `${site}/api/newsletter/baja?token=${encodeURIComponent(token)}`;

const words = {
  es: {
    subject: (month: string, name: string) =>
      `Proyecto del mes de ${month}: ${name}`,
    hello: (name: string, where: string) =>
      `Hola. Este mes te contamos de ${name}, de ${where}.`,
    maker: "Lo hace",
    site: "Sitio",
    card: "Ficha en civictech.ar",
    help: "Buscan ayuda con",
    helpCta: "Si podés dar una mano, escribiles desde su sitio.",
    suggest: (url: string) =>
      `¿Conocés un proyecto que falte en el mapa? Sumalo acá: ${url}`,
    bye: (url: string) => `Para darte de baja: ${url}`,
    sign: (site: string) =>
      `—\ncivictech.ar · El mapa de la tecnología cívica argentina\n${site}`,
    inSpanish: "",
  },
  en: {
    subject: (month: string, name: string) =>
      `Project of the month for ${month}: ${name}`,
    hello: (name: string, where: string) =>
      `Hi. This month we'd like you to meet ${name}, from ${where}.`,
    maker: "Made by",
    site: "Website",
    card: "On civictech.ar",
    help: "They're looking for help with",
    helpCta: "If you can lend a hand, reach out through their website.",
    suggest: (url: string) =>
      `Know a project that's missing from the map? Add it here: ${url}`,
    bye: (url: string) => `To unsubscribe: ${url}`,
    sign: (site: string) =>
      `—\ncivictech.ar · The map of Argentina's civic tech\n${site}/en`,
    inSpanish: " (in Spanish)",
  },
} as const;

/** El mail del mes para un suscriptor, en texto plano. */
export function issueMail(
  issue: Issue,
  lang: Lang,
  site: string,
  token: string,
): { subject: string; text: string } {
  const w = words[lang];
  const p = issue.project;
  const month = longMonthL(lang, issue.month).replace(/ \d{4}$/, "");
  const desc = descOf(lang, p);
  const lines: string[] = [];

  const intro = issue.intro?.trim();
  if (intro) lines.push(intro, "");
  lines.push(w.hello(p.name, issue.where));
  if (desc.text) lines.push("", desc.text + (desc.fallback ? w.inSpanish : ""));
  lines.push("");
  if (p.maker) lines.push(`${w.maker}: ${p.maker}`);
  if (p.url) lines.push(`${w.site}: ${p.url}`);
  lines.push(`${w.card}: ${site}${lp(lang, `/proyecto/${p.slug}`)}`);
  if (p.help_wanted.length) {
    const help = p.help_wanted.map((h) => helpLabel(lang, h).toLowerCase());
    lines.push("", `${w.help}: ${help.join(", ")}. ${w.helpCta}`);
  }
  lines.push(
    "",
    w.suggest(`${site}${lp(lang, "/sumar")}`),
    "",
    w.bye(unsubscribeUrl(site, lang, token)),
    "",
    w.sign(site),
  );

  return { subject: w.subject(month, p.name), text: lines.join("\n") };
}
