import { type Lang, descOf, helpLabel, longMonthL, lp } from "./i18n";
import {
  box,
  brandFooter,
  button,
  C,
  esc,
  h1,
  kicker,
  link,
  ogImage,
  p as para_,
  para,
  safeUrl,
  shell,
} from "./mail-html";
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
    kicker: (month: string) => `Proyecto del mes · ${month}`,
    cta: "Ver la ficha",
    visit: "Visitar el sitio",
    suggestHtml: "¿Conocés un proyecto que falte en el mapa?",
    suggestLink: "Sumalo",
    byeHtml: "Te llega porque te suscribiste en civictech.ar.",
    byeLink: "Darme de baja",
    tagline: "El mapa de la tecnología cívica argentina",
    imageAlt: (name: string) => `${name} en civictech.ar`,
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
    kicker: (month: string) => `Project of the month · ${month}`,
    cta: "See the project",
    visit: "Visit the website",
    suggestHtml: "Know a project that's missing from the map?",
    suggestLink: "Add it",
    byeHtml: "You're getting this because you subscribed on civictech.ar.",
    byeLink: "Unsubscribe",
    tagline: "The map of Argentina's civic tech",
    imageAlt: (name: string) => `${name} on civictech.ar`,
  },
} as const;

/** El mail del mes para un suscriptor: en HTML, con el texto plano de respaldo. */
export function issueMail(
  issue: Issue,
  lang: Lang,
  site: string,
  token: string,
): { subject: string; text: string; html: string } {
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

  return {
    subject: w.subject(month, p.name),
    text: lines.join("\n"),
    html: issueHtml(issue, lang, site, token),
  };
}

/**
 * La versión HTML, con el marco de mail-html.ts. La cabecera es la imagen Open Graph de la ficha,
 * que el sitio ya genera para cada proyecto.
 */
export function issueHtml(
  issue: Issue,
  lang: Lang,
  site: string,
  token: string,
): string {
  const w = words[lang];
  const p = issue.project;
  const month = longMonthL(lang, issue.month).replace(/ \d{4}$/, "");
  const desc = descOf(lang, p);
  const card = `${site}${lp(lang, `/proyecto/${p.slug}`)}`;
  const url = safeUrl(p.url);
  const intro = issue.intro?.trim();
  const help = p.help_wanted.map((h) => helpLabel(lang, h).toLowerCase());
  const home = `${site}${lp(lang, "/")}`;

  const body = [
    intro ? para_(para(intro)) : "",
    kicker(w.kicker(month)),
    h1(p.name),
    `<p style="margin:0 0 18px;font-size:15px;color:${C.muted};">${esc(issue.where)}${p.maker ? ` · ${esc(p.maker)}` : ""}</p>`,
    desc.text
      ? para_(
          esc(desc.text) +
            (desc.fallback
              ? `<span style="color:${C.muted};">${esc(w.inSpanish)}</span>`
              : ""),
        )
      : "",
    `<p style="margin:0 0 24px;">${button(card, w.cta, true)}${url ? `&nbsp;&nbsp;${button(url, w.visit, false)}` : ""}</p>`,
    help.length
      ? box(
          `<strong>${esc(w.help)}:</strong> ${esc(help.join(", "))}. ${esc(w.helpCta)}`,
        )
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  return shell({
    lang,
    title: w.subject(month, p.name),
    preheader: w.hello(p.name, issue.where),
    header: {
      image: ogImage(site, lang, p.slug),
      href: card,
      alt: w.imageAlt(p.name),
    },
    body,
    bottom: `${esc(w.suggestHtml)} ${link(`${site}${lp(lang, "/sumar")}`, w.suggestLink)}`,
    footer: brandFooter(
      home,
      w.tagline,
      `${esc(w.byeHtml)} <a href="${esc(unsubscribeUrl(site, lang, token))}" style="color:${C.muted};">${esc(w.byeLink)}</a>`,
    ),
  });
}

/** Lo que el robot sabe del mes en curso. */
export type MonthState = {
  month: string;
  /** El proyecto del mes, si ya se eligió. */
  featured: string | null;
  /** Si el envío ya empezó (aunque haya quedado alguno pendiente). */
  started: boolean;
  subscribers: number;
};

/**
 * El recordatorio para los admins, o null si está todo al día. El robot corre los días 1, 5 y 10:
 * primero hace falta elegir el proyecto del mes y después mandar el newsletter.
 */
export function reminderMail(
  s: MonthState,
  site: string,
): { subject: string; text: string } | null {
  const month = longMonthL("es", s.month).replace(/ \d{4}$/, "");
  const sign = `\n\n—\ncivictech.ar · El mapa de la tecnología cívica argentina\n${site}`;
  if (!s.featured)
    return {
      subject: `Falta elegir el proyecto del mes de ${month}`,
      text: `Hola. ${capitalizeFirst(month)} todavía no tiene proyecto del mes: la home sigue mostrando el anterior${s.subscribers ? ` y el newsletter no puede salir (hay ${s.subscribers} ${s.subscribers === 1 ? "suscriptor" : "suscriptores"} esperando)` : ""}.\n\nElegilo acá: ${site}/admin/proyecto-del-mes${sign}`,
    };
  if (!s.started && s.subscribers > 0)
    return {
      subject: `Falta mandar el newsletter de ${month}`,
      text: `Hola. El proyecto de ${month} es ${s.featured}, pero el newsletter todavía no salió. Hay ${s.subscribers} ${s.subscribers === 1 ? "suscriptor" : "suscriptores"} esperando.\n\nMandate una prueba y envialo desde acá: ${site}/admin/newsletter${sign}`,
    };
  return null;
}

const capitalizeFirst = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
