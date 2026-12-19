import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { DEMO, db } from "./db";
import { PROVINCE_SHAPES } from "./geo";
import { ogVersion } from "./seo";
import demoProjects from "./demo-projects.json";
import demoOrganizations from "./demo-organizations.json";
import type { Organization } from "./organizations";
import type { Portal, Post, Problem, Project, Province } from "./types";

const DEMO_PROBLEMS: Problem[] = [
  {
    id: "p1",
    title: "Saber cuándo pasa el recolector",
    description:
      "Que cada barrio sepa a qué hora pasa el camión de residuos, para no sacar la bolsa antes de tiempo.",
    province_id: "santiago-del-estero",
    province_name: "Santiago del Estero",
    city: "Santiago del Estero",
    tema: "Residuos",
    votes: 41,
    takers: 0,
    published_at: "2026-11-20",
  },
  {
    id: "p2",
    title: "Alertas de anegamiento por barrio",
    description:
      "Cuando llueve fuerte, avisar qué calles se inundan primero y por dónde conviene salir.",
    province_id: "santa-cruz",
    province_name: "Santa Cruz",
    city: "Río Gallegos",
    tema: "Inundaciones",
    votes: 33,
    takers: 1,
    published_at: "2026-11-21",
  },
  {
    id: "p3",
    title: "Agua segura en parajes rurales",
    description:
      "Un mapa de dónde hay agua apta para consumo y cuándo llega el camión cisterna.",
    province_id: "formosa",
    province_name: "Formosa",
    city: "Zona rural",
    tema: "Agua",
    votes: 27,
    takers: 0,
    published_at: "2026-11-22",
  },
  {
    id: "p4",
    title: "Horarios reales de colectivos interurbanos",
    description:
      "Los horarios publicados no coinciden con los reales. Que los pasajeros puedan reportar en vivo.",
    province_id: "la-rioja",
    province_name: "La Rioja",
    city: "La Rioja",
    tema: "Transporte",
    votes: 22,
    takers: 0,
    published_at: "2026-11-23",
  },
  {
    id: "p5",
    title: "Estado de los caminos rurales después de la lluvia",
    description:
      "Saber si un camino de tierra está transitable antes de salir, con reportes de quienes pasaron.",
    province_id: "santa-fe",
    province_name: "Santa Fe",
    city: "Departamento San Javier",
    tema: "Caminos",
    votes: 18,
    takers: 2,
    published_at: "2026-11-24",
  },
  {
    id: "p6",
    title: "Farmacias de turno, de verdad",
    description:
      "Un listado actualizado y en mapa de qué farmacia está de turno hoy y hasta qué hora.",
    province_id: "corrientes",
    province_name: "Corrientes",
    city: "Corrientes",
    tema: "Salud",
    votes: 15,
    takers: 0,
    published_at: "2026-11-25",
  },
];

const DEMO_PORTALS: Portal[] = [
  {
    province_id: "caba",
    name: "Buenos Aires Data",
    url: "https://data.buenosaires.gob.ar",
  },
  { province_id: "la-pampa", name: "IDE Santa Rosa", url: null },
];

/** Solo en modo demo (sin base): posts de ejemplo para ver la barra de #civictech. */
const DEMO_POSTS: Post[] = [
  [
    "Vecina de Rosario",
    "@vecina_rsf",
    "Subí el problema de la plaza de mi barrio y al otro día ya tenía 12 votos.",
  ],
  [
    "Dev en Neuquén",
    "@nqn_dev",
    "Armamos un bot que avisa cuándo sube el río. Lo sumamos al mapa y nos escribieron de dos municipios.",
  ],
  [
    "Profe de Salta",
    "@profe_datos",
    "Usé la API abierta en clase: cada grupo eligió un proyecto de su provincia y lo analizó.",
  ],
  [
    "Club de datos Córdoba",
    "@datoscba",
    "Este finde hackatón: elegimos tres problemas de la sección Problemas sin resolver para encarar.",
  ],
  [
    "Periodista en Jujuy",
    "@jujuy_datos",
    "Jujuy tiene 2 proyectos cívicos en el mapa. Tenemos que ser más. ¿Quién se suma?",
  ],
  [
    "Estudiante UNL",
    "@sofi_unl",
    "Nuestro relevamiento de casas abandonadas llegó al proyecto del mes.",
  ],
  [
    "ONG de Corrientes",
    "@ong_ctes",
    "Las farmacias de turno siguen siendo un misterio. Votá el problema y ayudanos a que alguien lo resuelva.",
  ],
  [
    "Diseñadora en Ushuaia",
    "@tdf_design",
    "Tierra del Fuego primera en proyectos por habitante. Chiquitos pero picantes.",
  ],
].map(([author_name, handle, body], i) => ({
  id: `demo-${i}`,
  url: "https://x.com/search?q=%23civictech",
  author_name,
  handle,
  body,
  posted_on: null,
}));

/** Las filas de postgres.js traen metadatos extra: las paso a objetos planos para la caché. */
const plain = <T>(rows: readonly T[]): T[] => rows.map((r) => ({ ...r }));

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "es");

/**
 * Primer día del mes actual en Argentina ("2026-11-01"), para elegir el Proyecto del mes.
 * Se cachea una hora: el cambio de mes llega a la home a más tardar una hora después de la medianoche.
 */
export async function getCurrentMonth(): Promise<string> {
  "use cache";
  cacheLife("hours");
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${part("year")}-${part("month")}-01`;
}

/** El día de hoy en Argentina ("2026-12-18"), para la curva de crecimiento. Mismo cacheo que el mes. */
export async function getToday(): Promise<string> {
  "use cache";
  cacheLife("hours");
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date());
}

export async function getProvinces(): Promise<Province[]> {
  "use cache";
  cacheLife("days");
  return PROVINCE_SHAPES.map(({ id, name }) => ({ id, name })).sort(byName);
}

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("projects");
  if (DEMO) return demoProjects as Project[];
  return plain(
    await db()<Project[]>`
    select id, slug, name, province_id, place, is_national, tipo, tema, description, description_en, url, maker, maker_url, logo_url,
           status, reviewed_on, repo_url, field_guide_url, open_data, help_wanted, featured_month, likes,
           published_at::text as published_at
    from public_projects order by name`,
  );
}

/**
 * Las organizaciones con los slugs de sus proyectos publicados (migración 0033). Mismo tag que los
 * proyectos: se invalida cuando se modera o se edita uno.
 */
export async function getOrganizations(): Promise<Organization[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("projects");
  if (DEMO) return demoOrganizations as Organization[];
  return plain(
    await db()<Organization[]>`
    select o.slug, o.name, o.kind, o.url, o.description,
           array_agg(p.slug order by p.name) as projects
    from organizations o
    join project_organizations po on po.organization_id = o.id
    join projects p on p.id = po.project_id and p.review = 'publicado'
    group by o.id
    order by o.name`,
  );
}

/** Versión de la imagen Open Graph principal: cambia cuando cambian los totales que muestra. */
export async function getOgVersion(): Promise<string> {
  return ogVersion(await getProjects());
}

/** Cómo están los links de los proyectos publicados, según el robot semanal (para /estadisticas). */
export type LinkHealth = {
  /** Proyectos publicados con link. */
  withUrl: number;
  /** Los que el robot ya revisó al menos una vez (los recién publicados esperan a su próxima pasada). */
  checked: number;
  /** Los revisados que fallaron en la última pasada (o en varias seguidas). */
  failing: number;
  /** El día de la última pasada (AAAA-MM-DD), o null si todavía no corrió. */
  lastChecked: string | null;
};

/** Solo totales: ni links ni nombres, así se puede mostrar en una página pública. */
export async function getLinkHealth(): Promise<LinkHealth> {
  "use cache";
  cacheLife("hours");
  cacheTag("projects");
  if (DEMO) {
    const withUrl = (demoProjects as Project[]).filter((p) => p.url).length;
    return { withUrl, checked: withUrl, failing: 0, lastChecked: null };
  }
  const [row] = await db()<LinkHealth[]>`
    select count(*)::int as "withUrl",
           count(*) filter (where link_checked_at is not null)::int as checked,
           count(*) filter (where link_checked_at is not null and link_failures > 0)::int as failing,
           max(link_checked_at)::date::text as "lastChecked"
    from projects where review = 'publicado' and url is not null`;
  return { ...row };
}

export async function getProblems(): Promise<Problem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("problems");
  if (DEMO) return DEMO_PROBLEMS;
  return plain(
    await db()<Problem[]>`
    select id, title, description, province_id, province_name, city, tema, votes, takers, published_at
    from public_problems order by votes desc, published_at desc`,
  );
}

export async function getPortals(): Promise<Portal[]> {
  "use cache";
  cacheLife("days");
  cacheTag("portals");
  if (DEMO) return DEMO_PORTALS;
  return plain(
    await db()<
      Portal[]
    >`select province_id, name, url from open_data_portals order by name`,
  );
}

/** Posts con #civictech que se muestran en la home (los elige un admin en /admin/posts). */
export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  if (DEMO) return DEMO_POSTS;
  return plain(
    await db()<Post[]>`
    select id, url, author_name, handle, body, posted_on::text
    from posts where visible order by posted_on desc nulls last, created_at desc limit 20`,
  );
}
