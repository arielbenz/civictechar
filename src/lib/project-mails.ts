import { type Lang, lp } from "./i18n";
import {
  box,
  brandFooter,
  button,
  esc,
  h1,
  kicker,
  link,
  ogImage,
  p,
  shell,
} from "./mail-html";

/** Lo que sabemos de quien sumó el proyecto y del proyecto, para avisarle cómo terminó. */
export type Submission = {
  /** El nombre que dejó, si lo dejó. */
  name: string | null;
  project: string;
  slug: string;
  /** "Santa Fe" o "todo el país" / "all of Argentina", ya en su idioma. */
  place: string;
  /** Si dijo que es parte del proyecto o que lo conoce. */
  role: "autor" | "conocido";
};

type Mail = { subject: string; text: string; html: string };

const words = {
  es: {
    hi: (name: string | null) => `¡Hola${name ? " " + name : ""}!`,
    pubSubject: (project: string) => `Ya está ${project} en civictech.ar`,
    pubKicker: "Nuevo en el mapa",
    pubTitle: (project: string) => `${project} ya está publicado`,
    pubText: (project: string, place: string) =>
      `Ya publicamos ${project} en el mapa de ${place}. Gracias por sumarlo: así más gente lo encuentra.`,
    card: "Ver la ficha",
    share: "Compartir en X",
    shareText: (project: string) =>
      `${project} está en civictech.ar, el mapa de la tecnología cívica argentina`,
    badgeAutor:
      "<strong>¿Querés mostrarlo en tu sitio?</strong> En la ficha está la insignia “Estamos en civictech.ar”, con el código para pegar en tu web o en el README.",
    badgeConocido:
      "<strong>¿Conocés a quienes lo hacen?</strong> Contales que está en el mapa: en la ficha tienen la insignia “Estamos en civictech.ar” para mostrar en su sitio.",
    badgeLink: "Ver la insignia",
    fix: "Si hay algún dato para corregir, respondé este mail.",
    rejSubject: (project: string) => `Sobre ${project} en civictech.ar`,
    rejTitle: (project: string) => `Sobre ${project}`,
    rejText: (project: string) =>
      `Gracias por sumar ${project}. Por ahora no lo publicamos:`,
    rejReason: (reason: string) => reason,
    rejAgain:
      "Si te parece que es un error o querés agregar información, respondé este mail y lo vemos.",
    recSubject: (project: string) => `Recibimos ${project}`,
    recTitle: (project: string) => `Recibimos ${project}`,
    recText: (project: string) =>
      `Gracias por sumar ${project} a civictech.ar. Lo revisamos a mano antes de publicarlo y te escribimos cuando esté en el mapa (o si tenemos alguna duda).`,
    recFix:
      "Si te olvidaste de algo o hay un dato para corregir, respondé este mail.",
    recNotYou: "Si no lo sumaste vos, ignorá este mail.",
    tagline: "El mapa de la tecnología cívica argentina",
    imageAlt: (project: string) => `${project} en civictech.ar`,
  },
  en: {
    hi: (name: string | null) => `Hi${name ? " " + name : ""}!`,
    pubSubject: (project: string) => `${project} is now on civictech.ar`,
    pubKicker: "New on the map",
    pubTitle: (project: string) => `${project} is now live`,
    pubText: (project: string, place: string) =>
      `We just published ${project} on the map of ${place}. Thanks for adding it: now more people can find it.`,
    card: "See the project",
    share: "Share on X",
    shareText: (project: string) =>
      `${project} is on civictech.ar, the map of Argentina's civic tech`,
    badgeAutor:
      "<strong>Want to show it on your website?</strong> The project page has the “We're on civictech.ar” badge, with the code to paste on your site or README.",
    badgeConocido:
      "<strong>Do you know the people behind it?</strong> Let them know it's on the map: the project page has the “We're on civictech.ar” badge to show on their website.",
    badgeLink: "See the badge",
    fix: "If anything needs fixing, just reply to this email.",
    rejSubject: (project: string) => `About ${project} on civictech.ar`,
    rejTitle: (project: string) => `About ${project}`,
    rejText: (project: string) =>
      `Thanks for adding ${project}. We're not publishing it for now:`,
    rejReason: (reason: string) => `${reason} (in Spanish)`,
    rejAgain:
      "If you think this is a mistake or want to add more information, reply to this email and we'll take another look.",
    recSubject: (project: string) => `We got ${project}`,
    recTitle: (project: string) => `We got ${project}`,
    recText: (project: string) =>
      `Thanks for adding ${project} to civictech.ar. We review every project by hand before publishing it, and we'll write to you once it's on the map (or if we have any questions).`,
    recFix:
      "If you forgot something or anything needs fixing, just reply to this email.",
    recNotYou: "If you didn't add it, ignore this email.",
    tagline: "The map of Argentina's civic tech",
    imageAlt: (project: string) => `${project} on civictech.ar`,
  },
} as const;

const sign = (lang: Lang, site: string) =>
  `\n\n—\ncivictech.ar · ${words[lang].tagline}\n${site}${lp(lang, "/")}`.replace(
    /\/$/,
    "",
  );

/** El aviso de que el proyecto ya está publicado, con la imagen de la ficha de cabecera. */
export function publishedMail(s: Submission, lang: Lang, site: string): Mail {
  const w = words[lang];
  const card = `${site}${lp(lang, `/proyecto/${s.slug}`)}`;
  const share = `https://x.com/intent/post?text=${encodeURIComponent(w.shareText(s.project))}&url=${encodeURIComponent(card)}`;
  const badge = s.role === "autor" ? w.badgeAutor : w.badgeConocido;

  const text = `${w.hi(s.name)}\n\n${w.pubText(s.project, s.place)}\n\n${w.card}: ${card}\n\n${badge.replace(/<\/?strong>/g, "")}\n${card}#insignia\n\n${w.fix}${sign(lang, site)}`;

  const html = shell({
    lang,
    title: w.pubSubject(s.project),
    preheader: w.pubText(s.project, s.place),
    header: {
      image: ogImage(site, lang, s.slug),
      href: card,
      alt: w.imageAlt(s.project),
    },
    body: [
      kicker(w.pubKicker),
      h1(w.pubTitle(s.project)),
      `<div style="height:12px;"></div>`,
      p(`${esc(w.hi(s.name))} ${esc(w.pubText(s.project, s.place))}`),
      `<p style="margin:0 0 24px;">${button(card, w.card, true)}&nbsp;&nbsp;${button(share, w.share, false)}</p>`,
      box(`${badge} ${link(`${card}#insignia`, w.badgeLink)}`),
    ].join("\n"),
    bottom: esc(w.fix),
    footer: brandFooter(`${site}${lp(lang, "/")}`, w.tagline),
  });

  return { subject: w.pubSubject(s.project), text, html };
}

/** El aviso de que por ahora no lo publicamos, con el motivo. */
export function rejectedMail(
  s: Pick<Submission, "name" | "project">,
  reason: string,
  lang: Lang,
  site: string,
): Mail {
  const w = words[lang];
  const text = `${w.hi(s.name)}\n\n${w.rejText(s.project)} ${w.rejReason(reason)}.\n\n${w.rejAgain}${sign(lang, site)}`;
  const html = shell({
    lang,
    title: w.rejSubject(s.project),
    preheader: w.rejText(s.project),
    body: [
      h1(w.rejTitle(s.project)),
      `<div style="height:12px;"></div>`,
      p(`${esc(w.hi(s.name))} ${esc(w.rejText(s.project))}`),
      // El motivo lo escribe quien modera, a veces en minúscula: en el recuadro va con mayúscula.
      box(esc(w.rejReason(reason.charAt(0).toUpperCase() + reason.slice(1)))),
      p(esc(w.rejAgain)),
    ].join("\n"),
    footer: brandFooter(`${site}${lp(lang, "/")}`, w.tagline),
  });
  return { subject: w.rejSubject(s.project), text, html };
}

/** La confirmación de que llegó el proyecto: sale apenas lo suma, antes de que alguien lo revise. */
export function receivedMail(
  s: Pick<Submission, "name" | "project">,
  lang: Lang,
  site: string,
): Mail {
  const w = words[lang];
  const text = `${w.hi(s.name)}\n\n${w.recText(s.project)}\n\n${w.recFix}\n\n${w.recNotYou}${sign(lang, site)}`;
  const html = shell({
    lang,
    title: w.recSubject(s.project),
    preheader: w.recText(s.project),
    body: [
      h1(w.recTitle(s.project)),
      `<div style="height:12px;"></div>`,
      p(`${esc(w.hi(s.name))} ${esc(w.recText(s.project))}`),
      p(esc(w.recFix)),
    ].join("\n"),
    bottom: esc(w.recNotYou),
    footer: brandFooter(`${site}${lp(lang, "/")}`, w.tagline),
  });
  return { subject: w.recSubject(s.project), text, html };
}
