import "server-only";
import { SITE } from "./site";

const FROM = process.env.EMAIL_FROM || "civictech.ar <hola@civictech.ar>";

export const EMAIL_ENABLED = !!process.env.BREVO_API_KEY;

/** A quién le avisamos de lo que hay que moderar: fichas desactualizadas, proyectos y problemas nuevos. */
export const REPORTS_TO = process.env.REPORTS_TO || "hola@civictech.ar";

/** "civictech.ar <hola@civictech.ar>" → { name, email }, que es como lo pide Brevo. */
function parseFrom(from: string) {
  const m = from.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  return m
    ? { name: m[1].replace(/^"|"$/g, "") || undefined, email: m[2] }
    : { email: from.trim() };
}

/**
 * Manda un mail con la API transaccional de Brevo. Sin BREVO_API_KEY (en local) lo muestra en la terminal,
 * así podés copiar el link de login o ver el texto del aviso.
 */
export async function sendEmail(
  to: string,
  subject: string,
  text: string,
  opts: { html?: string; headers?: Record<string, string> } = {},
): Promise<boolean> {
  if (!EMAIL_ENABLED) {
    console.log(
      `\n──── mail (no se envía: falta BREVO_API_KEY) ────\nPara: ${to}\nAsunto: ${subject}\n\n${text}\n──────────────────────────────────────────────\n`,
    );
    return false;
  }
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY!,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: parseFrom(FROM),
        to: [{ email: to }],
        subject,
        textContent: text,
        ...(opts.html && { htmlContent: opts.html }),
        ...(opts.headers && { headers: opts.headers }),
      }),
    });
    if (!res.ok) console.error("Brevo:", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("Brevo:", e);
    return false;
  }
}

const firma = {
  es: `\n\n—\ncivictech.ar · El mapa de la tecnología cívica argentina\n${SITE}`,
  en: `\n\n—\ncivictech.ar · The map of Argentina's civic tech\n${SITE}/en`,
};

type L = "es" | "en";

export const mails = {
  // El login es solo para el panel, que está en castellano.
  login: (link: string) => ({
    subject: "Tu link para entrar al panel de civictech.ar",
    text: `Hola. Entrá al panel con este link:\n\n${link}\n\nVale 15 minutos, sirve una sola vez y solo en el navegador donde lo pediste.\n\nSi no lo pediste vos, ignorá este mail.${firma.es}`,
  }),
  adminInvite: (name: string, by: string) => ({
    subject: "Te sumaron al panel de civictech.ar",
    text: `Hola${name ? " " + name : ""}. ${by} te sumó como admin de civictech.ar: vas a poder revisar los proyectos que llegan, editar las fichas y moderar.\n\nPara entrar, andá a ${SITE}/admin/login, poné este mail y abrí el link que te llega en el mismo navegador. No hay contraseña.${firma.es}`,
  }),
  newLogin: (
    name: string,
    device: string,
    country: string | null,
    when: string,
  ) => ({
    subject: "Entraste al panel de civictech.ar",
    text: `Hola${name ? " " + name : ""}. Alguien entró al panel con tu cuenta:\n\n${device}${country ? ` · ${country}` : ""}\n${when}\n\nSi fuiste vos, no hace falta hacer nada. Si no, entrá a ${SITE}/admin/sesiones, cerrá las sesiones que no reconozcas y avisanos.${firma.es}`,
  }),
  // Va para nosotros: siempre en castellano.
  reportReceived: (
    slug: string,
    kind: string,
    message: string,
    member: boolean,
  ) => ({
    subject: `Aviso sobre la ficha ${slug}`,
    text: `Llegó un aviso${member ? " de alguien que dice ser parte del proyecto" : ""} (${kind}):\n\n${message}\n\nFicha: ${SITE}/proyecto/${slug}\nRevisalo en ${SITE}/admin/reportes${firma.es}`,
  }),
  // Va para nosotros: llegó un proyecto para revisar.
  projectReceived: (p: {
    name: string;
    url: string;
    description: string;
    place: string;
    role: "autor" | "conocido";
  }) => ({
    subject: `Proyecto nuevo para revisar: ${p.name}`,
    text: `Llegó un proyecto${p.role === "autor" ? " de alguien que dice ser parte" : ""}:\n\n${p.name} (${p.place})\n${p.url}\n${p.description}\n\nRevisalo en ${SITE}/admin/moderacion${firma.es}`,
  }),
  // Va para nosotros: llegó un problema para revisar.
  problemReceived: (p: {
    title: string;
    description: string;
    place: string;
  }) => ({
    subject: `Problema nuevo para revisar: ${p.title}`,
    text: `Llegó un problema sin resolver (${p.place}):\n\n${p.title}\n${p.description}\n\nRevisalo en ${SITE}/admin/moderacion${firma.es}`,
  }),
  // Va para nosotros: el robot de links encontró links que ahora terminan en otro sitio.
  linksMoved: (items: { slug: string; url: string; to: string }[]) => ({
    subject:
      items.length === 1
        ? `El link de ${items[0].slug} ahora lleva a otro sitio`
        : `${items.length} links ahora llevan a otro sitio`,
    text: `El robot semanal encontró links que redirigen a otro dominio. Puede ser una mudanza (actualizá el link) o un dominio vencido que ahora manda a cualquier lado (sacalo cuanto antes):\n\n${items
      .map(
        (i) =>
          `· ${i.slug}\n  ${i.url}\n  → ${i.to}\n  ${SITE}/proyecto/${i.slug}`,
      )
      .join(
        "\n\n",
      )}\n\nNo te vamos a volver a avisar por estos mismos destinos.${firma.es}`,
  }),
  // Va para nosotros: links de proyectos en "Sin novedades" que volvieron a responder.
  linksBack: (items: { slug: string; url: string }[]) => ({
    subject:
      items.length === 1
        ? `Volvió a responder el link de ${items[0].slug}`
        : `Volvieron a responder ${items.length} links`,
    text: `El robot semanal había pasado ${items.length === 1 ? "este proyecto" : "estos proyectos"} a "Sin novedades" porque el link fallaba, y ahora responde. Fijate si ${items.length === 1 ? "sigue y, si es así, pasalo" : "siguen y, si es así, pasalos"} a Activo desde el panel:\n\n${items
      .map((i) => `· ${i.slug}\n  ${i.url}\n  ${SITE}/proyecto/${i.slug}`)
      .join("\n\n")}\n\nEditar: ${SITE}/admin/proyectos${firma.es}`,
  }),
  confirm: (token: string, lang: L = "es") =>
    lang === "en"
      ? {
          subject: "Confirm your subscription to civictech.ar",
          text: `Hi! Someone (hopefully you) subscribed this email to civictech.ar: once a month, a civic tech project from somewhere in Argentina.\n\nTo confirm, open this link and press the button:\n${SITE}/en/newsletter/confirmar?token=${token}\n\nIf it wasn't you, ignore this email: we won't send you anything else.${firma.en}`,
        }
      : {
          subject: "Confirmá tu suscripción a civictech.ar",
          text: `¡Hola! Alguien (esperamos que vos) suscribió este mail a civictech.ar: una vez por mes, un proyecto de tecnología cívica de algún lugar del país.\n\nPara confirmar, abrí este link y apretá el botón:\n${SITE}/newsletter/confirmar?token=${token}\n\nSi no fuiste vos, ignorá este mail: no te vamos a mandar nada más.${firma.es}`,
        },
  welcome: (token: string, lang: L = "es") =>
    lang === "en"
      ? {
          subject: "You're subscribed to civictech.ar",
          text: `Thanks for subscribing! Once a month we'll send you a civic tech project from somewhere in Argentina.\n\nTo unsubscribe: ${SITE}/en/newsletter/baja?token=${token}${firma.en}`,
        }
      : {
          subject: "Ya estás suscripto a civictech.ar",
          text: `¡Gracias por suscribirte! Una vez por mes te mandamos un proyecto de tecnología cívica de algún lugar del país.\n\nPara darte de baja: ${SITE}/newsletter/baja?token=${token}${firma.es}`,
        },
};
