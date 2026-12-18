/**
 * Títulos y descripciones para buscadores. Google corta los títulos de más de ~60 caracteres y las
 * descripciones de más de ~155: acá se arman para que entren, con lo que más sirve adelante.
 */

/** Lo que agrega el template del layout ("%s · civictech.ar"). */
export const BRAND = " · civictech.ar";
export const TITLE_MAX = 60;
export const DESC_MAX = 155;

/**
 * Prueba cada candidato, del más completo al más corto: primero con la marca y, si no entra, sin
 * ella (Google ya muestra el nombre del sitio arriba del resultado, así que vale más el tema y el
 * lugar que la marca). Devuelve `absolute` cuando va sin marca (el template no se aplica).
 */
export function fitTitle(candidates: string[]): string | { absolute: string } {
  for (const c of candidates) {
    if ((c + BRAND).length <= TITLE_MAX) return c;
    if (c.length <= TITLE_MAX) return { absolute: c };
  }
  const last = candidates[candidates.length - 1];
  return { absolute: clipWords(last, TITLE_MAX) };
}

/** Corta en la última palabra entera que entra, con "…". */
export function clipWords(t: string, n: number) {
  if (t.length <= n) return t;
  return `${t.slice(0, n - 1).replace(/[\s,;:·–-]+\S*$/, "")}…`;
}

/**
 * En los títulos, la Ciudad de Buenos Aires va como "CABA" (es como se la busca y ahorra lugar) y una
 * provincia va sin "Provincia de": "en Misiones", no "en Provincia de Misiones".
 */
export const shortPlace = (where: string) =>
  where === "Ciudad de Buenos Aires"
    ? "CABA"
    : where.replace(/^Provincia del? /, "");

/** Sin tildes y en minúsculas, para comparar nombres. */
const plain = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/**
 * Si el nombre ya dice el lugar ("Presupuesto participativo de Posadas", "Desiertos de noticias en la
 * Argentina"), repetirlo da "… de Posadas en Posadas".
 */
const namesPlace = (name: string, where: string) =>
  plain(name).includes(plain(where.replace(/^(la|the) /i, "")));

/** Temas que no dicen nada en un título ("Otro en Rosario"). */
const VAGUE_TEMAS = new Set(["Otro", "Other"]);

type L = "es" | "en";

/** Título de una ficha: "Boti · Trámites en CABA". */
export function projectTitle(
  lang: L,
  name: string,
  tema: string | null,
  where: string,
) {
  const w = shortPlace(where);
  const t = tema && !VAGUE_TEMAS.has(tema) ? tema : null;
  const place = namesPlace(name, w)
    ? ""
    : ` ${lang === "en" ? "in" : "en"} ${w}`;
  return fitTitle([
    ...(t ? [`${name} · ${t}${place}`] : []),
    ...(place ? [`${name}${place}`] : []),
    name,
  ]);
}

/**
 * Corta un texto largo en la última oración que entra. Si la primera ya no entra, corta en la
 * última palabra con "…": una descripción que termina a mitad de frase se lee peor que una oración menos.
 */
export function clipSentences(t: string, n: number) {
  if (t.length <= n) return t;
  const head = t.slice(0, n);
  const end = Math.max(
    head.lastIndexOf(". "),
    head.lastIndexOf("? "),
    head.lastIndexOf("! "),
    /[.!?]$/.test(head) ? head.length - 1 : -1,
  );
  return end >= 60 ? head.slice(0, end + 1) : clipWords(t, n);
}

/**
 * Descripción de una ficha: la del proyecto y, si queda corta, quién lo hace y dónde. Una
 * descripción de 40 caracteres desperdicia el espacio del resultado.
 */
export function projectDescription(
  lang: L,
  desc: string,
  maker: string | null,
  where: string,
) {
  const base = desc.trim().replace(/\s*$/, "");
  if (base.length >= 110) return clipSentences(base, DESC_MAX);
  const end = /[.!?]$/.test(base) ? base : `${base}.`;
  const extra =
    lang === "en"
      ? maker
        ? ` Made by ${maker}, in ${where}.`
        : ` A civic tech project in ${where}.`
      : maker
        ? ` Lo hace ${maker}, en ${where}.`
        : ` Un proyecto de tecnología cívica en ${where}.`;
  return clipWords(end + extra, DESC_MAX);
}

/** Título de una provincia: "Tecnología cívica en Córdoba: 4 proyectos". */
export function provinceTitle(lang: L, name: string, n: number) {
  const base =
    lang === "en" ? `Civic tech in ${name}` : `Tecnología cívica en ${name}`;
  const count =
    lang === "en"
      ? `${n} ${n === 1 ? "project" : "projects"}`
      : `${n} ${n === 1 ? "proyecto" : "proyectos"}`;
  return fitTitle(n > 0 ? [`${base}: ${count}`, base] : [base]);
}

/**
 * Descripción de una provincia, con algunos proyectos por nombre: así aparece también cuando
 * alguien busca uno de ellos junto con la provincia.
 */
export function provinceDescription(
  lang: L,
  name: string,
  projectNames: string[],
) {
  const n = projectNames.length;
  if (n === 0)
    return lang === "en"
      ? `There are no civic tech projects from ${name} on the map yet. Add the first one.`
      : `Todavía no hay proyectos de tecnología cívica de ${name} en el mapa. Sumá el primero.`;
  const some = projectNames.slice(0, 3);
  const list =
    some.length === 1
      ? some[0]
      : `${some.slice(0, -1).join(", ")} ${lang === "en" ? "and" : "y"} ${some.at(-1)}`;
  const head =
    lang === "en"
      ? `${n} civic tech ${n === 1 ? "project" : "projects"} in ${name}${n > 1 ? `, like ${list}` : `: ${list}`}.`
      : `${n} ${n === 1 ? "proyecto" : "proyectos"} de tecnología cívica en ${name}${n > 1 ? `, como ${list}` : `: ${list}`}.`;
  const tail =
    lang === "en"
      ? " Maps, alerts and tools built by residents, organizations and governments."
      : " Mapas, alertas y herramientas de vecinos, organizaciones y gobiernos.";
  // La segunda oración va entera o no va: cortada a la mitad se lee mal.
  return (head + tail).length <= DESC_MAX
    ? head + tail
    : clipWords(head, DESC_MAX);
}
