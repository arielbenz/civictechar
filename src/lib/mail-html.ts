/**
 * Piezas para los mails en HTML (newsletter y avisos a quien sumó un proyecto): tablas y estilos en
 * línea, que es lo que entienden todos los clientes de mail. Todo texto que entra se escapa acá.
 */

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
export const safeUrl = (u: string | null | undefined) =>
  u && /^https?:\/\//i.test(u) ? u : null;

// Colores de la marca (los de globals.css). El mail no puede usar las variables del sitio.
export const C = {
  ink: "#111827",
  muted: "#4b5563",
  line: "#e3e6ea",
  soft: "#f5f6f8",
  accent: "#1d4ed8",
  accentSoft: "#eef3ff",
};
export const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

/** Texto con saltos de línea, escapado. */
export const para = (t: string) => esc(t).replace(/\n/g, "<br>");

export const button = (href: string, label: string, primary: boolean) =>
  `<a href="${esc(href)}" style="display:inline-block;padding:12px 20px;border-radius:999px;font-weight:600;font-size:15px;text-decoration:none;${
    primary
      ? `background:${C.ink};color:#ffffff;`
      : `background:#ffffff;color:${C.ink};border:1px solid ${C.line};`
  }">${esc(label)}</a>`;

/** La línea chica en azul arriba del título. */
export const kicker = (t: string) =>
  `<p style="margin:0 0 8px;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;color:${C.accent};">${esc(t)}</p>`;

export const h1 = (t: string) =>
  `<h1 style="margin:0 0 6px;font-size:28px;line-height:1.15;letter-spacing:-0.02em;">${esc(t)}</h1>`;

/** Un párrafo; `html` ya tiene que venir escapado. */
export const p = (html: string, color = C.ink) =>
  `<p style="margin:0 0 18px;font-size:16px;line-height:1.55;color:${color};">${html}</p>`;

/** Un recuadro celeste; `html` ya tiene que venir escapado. */
export const box = (html: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;"><tr><td style="background:${C.accentSoft};border-radius:16px;padding:16px 18px;font-size:15px;line-height:1.5;color:${C.ink};">${html}</td></tr></table>`;

export const link = (href: string, label: string) =>
  `<a href="${esc(href)}" style="color:${C.accent};font-weight:600;">${esc(label)}</a>`;

/**
 * El marco del mail: tarjeta blanca de 600 px sobre fondo gris, con una imagen de cabecera opcional
 * (la imagen Open Graph de la ficha), el cuerpo, una franja de abajo opcional y el pie.
 * `body`, `bottom` y `footer` ya tienen que venir escapados.
 */
export function shell(o: {
  lang: string;
  title: string;
  /** El texto que los clientes muestran al lado del asunto. */
  preheader: string;
  header?: { image: string; href: string; alt: string };
  body: string;
  bottom?: string;
  footer: string;
}): string {
  return `<!DOCTYPE html>
<html lang="${esc(o.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(o.title)}</title>
</head>
<body style="margin:0;padding:0;background:${C.soft};">
<div style="display:none;max-height:0;overflow:hidden;">${esc(o.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.soft};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:24px;overflow:hidden;font-family:${FONT};color:${C.ink};">
${o.header ? `<tr><td><a href="${esc(o.header.href)}"><img src="${esc(o.header.image)}" width="600" alt="${esc(o.header.alt)}" style="display:block;width:100%;height:auto;border:0;"></a></td></tr>\n` : ""}<tr><td style="padding:28px 28px 8px;">
${o.body}
</td></tr>
${o.bottom ? `<tr><td style="padding:20px 28px;border-top:1px solid ${C.line};font-size:15px;line-height:1.5;">\n${o.bottom}\n</td></tr>\n` : ""}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:${FONT};">
<tr><td style="padding:20px 28px;font-size:13px;line-height:1.5;color:${C.muted};text-align:center;">
${o.footer}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

/** El pie con la marca: "civictech.ar · El mapa de…" y, si hay, una segunda línea. */
export const brandFooter = (home: string, tagline: string, extra = "") =>
  `<a href="${esc(home)}" style="color:${C.muted};font-weight:600;text-decoration:none;">civictech.ar</a> · ${esc(tagline)}${extra ? `<br>\n${extra}` : ""}`;

/** La imagen Open Graph de una ficha, que el sitio genera para cada proyecto. */
export const ogImage = (site: string, lang: string, slug: string) =>
  `${site}/${lang}/proyecto/${slug}/opengraph-image`;
