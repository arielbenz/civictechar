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

/** Escapa texto para meterlo en HTML. */
export const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

/** Solo links http(s): un dato raro en la base no puede convertirse en un javascript: en el mail. */
const safeUrl = (u: string | null) => (u && /^https?:\/\//i.test(u) ? u : null);

// Colores de la marca (los de globals.css). El mail no puede usar las variables del sitio.
const C = {
  ink: "#111827",
  muted: "#4b5563",
  line: "#e3e6ea",
  soft: "#f5f6f8",
  accent: "#1d4ed8",
  accentSoft: "#eef3ff",
};
const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

/**
 * La versión HTML: tablas y estilos en línea, que es lo que entienden todos los clientes de mail.
 * La cabecera es la imagen Open Graph de la ficha, que el sitio ya genera para cada proyecto.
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
  const image = `${site}/${lang}/proyecto/${p.slug}/opengraph-image`;
  const url = safeUrl(p.url);
  const intro = issue.intro?.trim();
  const para = (t: string) => esc(t).replace(/\n/g, "<br>");
  const help = p.help_wanted.map((h) => helpLabel(lang, h).toLowerCase());
  const home = `${site}${lp(lang, "/")}`;

  const button = (href: string, label: string, primary: boolean) =>
    `<a href="${esc(href)}" style="display:inline-block;padding:12px 20px;border-radius:999px;font-weight:600;font-size:15px;text-decoration:none;${
      primary
        ? `background:${C.ink};color:#ffffff;`
        : `background:#ffffff;color:${C.ink};border:1px solid ${C.line};`
    }">${esc(label)}</a>`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(w.subject(month, p.name))}</title>
</head>
<body style="margin:0;padding:0;background:${C.soft};">
<div style="display:none;max-height:0;overflow:hidden;">${esc(w.hello(p.name, issue.where))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.soft};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:24px;overflow:hidden;font-family:${FONT};color:${C.ink};">
<tr><td><a href="${esc(card)}"><img src="${esc(image)}" width="600" alt="${esc(w.imageAlt(p.name))}" style="display:block;width:100%;height:auto;border:0;"></a></td></tr>
<tr><td style="padding:28px 28px 8px;">
${intro ? `<p style="margin:0 0 20px;font-size:16px;line-height:1.55;">${para(intro)}</p>` : ""}
<p style="margin:0 0 8px;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;color:${C.accent};">${esc(w.kicker(month))}</p>
<h1 style="margin:0 0 6px;font-size:28px;line-height:1.15;letter-spacing:-0.02em;">${esc(p.name)}</h1>
<p style="margin:0 0 18px;font-size:15px;color:${C.muted};">${esc(issue.where)}${p.maker ? ` · ${esc(p.maker)}` : ""}</p>
${desc.text ? `<p style="margin:0 0 22px;font-size:16px;line-height:1.55;">${esc(desc.text)}${desc.fallback ? `<span style="color:${C.muted};">${esc(w.inSpanish)}</span>` : ""}</p>` : ""}
<p style="margin:0 0 24px;">${button(card, w.cta, true)}${url ? `&nbsp;&nbsp;${button(url, w.visit, false)}` : ""}</p>
${
  help.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;"><tr><td style="background:${C.accentSoft};border-radius:16px;padding:16px 18px;font-size:15px;line-height:1.5;"><strong>${esc(w.help)}:</strong> ${esc(help.join(", "))}. ${esc(w.helpCta)}</td></tr></table>`
    : ""
}
</td></tr>
<tr><td style="padding:20px 28px;border-top:1px solid ${C.line};font-size:15px;">
${esc(w.suggestHtml)} <a href="${esc(`${site}${lp(lang, "/sumar")}`)}" style="color:${C.accent};font-weight:600;">${esc(w.suggestLink)}</a>
</td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:${FONT};">
<tr><td style="padding:20px 28px;font-size:13px;line-height:1.5;color:${C.muted};text-align:center;">
<a href="${esc(home)}" style="color:${C.muted};font-weight:600;text-decoration:none;">civictech.ar</a> · ${esc(w.tagline)}<br>
${esc(w.byeHtml)} <a href="${esc(unsubscribeUrl(site, lang, token))}" style="color:${C.muted};">${esc(w.byeLink)}</a>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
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
