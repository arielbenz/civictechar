import type { Metadata } from "next";
import { Suspense } from "react";
import { getOrganizations, getProjects, getProvinces } from "@/lib/data";
import type { OrgOption } from "../org-picker";
import Link from "next/link";
import { AI_ENABLED } from "@/lib/ai";
import { currentAdmin } from "@/lib/auth";
import { DEMO, db } from "@/lib/db";
import { EMAIL_ENABLED } from "@/lib/email";
import { normalize } from "@/lib/types";
import type { LogEntry, QueueItem } from "@/lib/moderation";
import { ModerationPanel } from "./panel";

// El asistente de IA lee el sitio del proyecto: puede tardar más que una acción común.
export const maxDuration = 120;

export const metadata: Metadata = {
  title: "Moderación",
  robots: { index: false },
};

const DEMO_QUEUE: QueueItem[] = [
  {
    entity: "project",
    id: "d1",
    title: "Mapa de Arbolado",
    url: "arboladocba.ar",
    description:
      "Cada árbol de la ciudad en un mapa: especie, estado y pedidos de poda.",
    description_en: "",
    province_id: "cordoba",
    city: "Córdoba",
    tema: "Ambiente",
    tipo: "Vecinos",
    status: "Prototipo",
    repo_url: "",
    maker: "",
    maker_url: "",
    open_data: true,
    help_wanted: ["Diseño"],
    email: "lu@mail.com",
    submitter_name: "Lucía",
    role: "autor",
    created_at: new Date(Date.now() - 2 * 36e5).toISOString(),
    dupOf: null,
  },
  {
    entity: "project",
    id: "d2",
    title: "Colectivos Paraná",
    url: "colectivos-parana.vercel.app",
    description:
      "Dónde viene tu colectivo y cuánto falta, con los recorridos de todas las líneas en un mapa.",
    description_en: "",
    province_id: "entre-rios",
    city: "Paraná",
    tema: "Transporte",
    tipo: "Vecinos",
    status: "Activo",
    repo_url: "",
    maker: "",
    maker_url: "",
    open_data: false,
    help_wanted: [],
    email: "nico@mail.com",
    submitter_name: null,
    role: "autor",
    created_at: new Date(Date.now() - 26 * 36e5).toISOString(),
    dupOf: null,
  },
  {
    entity: "problem",
    id: "d3",
    title: "Horarios del interurbano",
    url: "",
    description:
      "No hay forma de saber cuándo pasa el colectivo a Chilecito. Esperás una hora al sol.",
    description_en: "",
    province_id: "la-rioja",
    city: "Chilecito",
    tema: "Transporte",
    tipo: null,
    status: "Sin revisar",
    repo_url: "",
    maker: "",
    maker_url: "",
    open_data: false,
    help_wanted: [],
    email: null,
    submitter_name: null,
    role: null,
    created_at: new Date(Date.now() - 5 * 36e5).toISOString(),
    dupOf: null,
  },
];

/** Busca proyectos publicados con nombre parecido, para avisar posibles repetidos. */
function findDup(title: string, published: string[]) {
  const t = normalize(title)
    .replace(/[^a-z0-9 ]/g, "")
    .trim();
  if (t.length < 4) return null;
  return (
    published.find((n) => {
      const p = normalize(n)
        .replace(/[^a-z0-9 ]/g, "")
        .trim();
      return (
        p.length >= 4 &&
        (t === p || t.startsWith(p + " ") || p.startsWith(t + " "))
      );
    }) ?? null
  );
}

async function Admin() {
  const [projects, provinces] = await Promise.all([
    getProjects(),
    getProvinces(),
  ]);
  const names = projects.map((p) => p.name);

  if (DEMO) {
    const queue = DEMO_QUEUE.map((q) => ({
      ...q,
      dupOf: q.entity === "project" ? findDup(q.title, names) : null,
    }));
    return (
      <>
        <ModerationPanel
          queue={queue}
          log={[]}
          provinces={provinces}
          demo
          aiEnabled={AI_ENABLED}
          orgOptions={(await getOrganizations()).map(
            ({ slug, name, kind }) => ({
              slug,
              name,
              kind,
            }),
          )}
        />
      </>
    );
  }

  const admin = await currentAdmin();
  if (!admin) {
    return (
      <main className="grid min-h-[60vh] place-items-center px-6">
        <div className="max-w-105 rounded-3xl bg-white p-8">
          <h1 className="font-display text-2xl font-bold">Tu sesión venció</h1>
          <p className="mt-2 text-[15px] text-muted">
            Pedí un link nuevo para entrar.
          </p>
          <Link href="/admin/login" className="btn btn-primary mt-5">
            Entrar
          </Link>
        </div>
      </main>
    );
  }

  const sql = db();
  type Row = {
    id: string;
    name: string;
    url: string | null;
    description: string | null;
    description_en: string | null;
    province_id: string | null;
    place: string | null;
    tema: string | null;
    tipo: QueueItem["tipo"];
    status: QueueItem["status"];
    repo_url: string | null;
    maker: string | null;
    maker_url: string | null;
    open_data: boolean;
    help_wanted: string[];
    created_at: string;
    email: string | null;
    submitter_name: string | null;
    role: QueueItem["role"];
  };
  const orgOptions = await sql<OrgOption[]>`
    select slug, name, kind from organizations order by name`;
  const [pp, pb, lg] = await Promise.all([
    sql<Row[]>`
      select p.id, p.name, p.url, p.description, p.description_en, p.province_id, p.place, p.tema, p.tipo, p.status, p.repo_url,
             p.maker, p.maker_url, p.open_data, p.help_wanted, p.created_at, s.email::text as email, s.name as submitter_name, s.role
      from projects p left join project_submissions s on s.project_id = p.id
      where p.review = 'pendiente' order by p.created_at`,
    sql<
      {
        id: string;
        title: string;
        description: string;
        province_id: string;
        city: string | null;
        tema: string | null;
        created_at: string;
      }[]
    >`
      select id, title, description, province_id, city, tema, created_at
      from problems where review = 'pendiente' order by created_at`,
    sql<
      {
        id: string;
        entity: "project" | "problem";
        action: string;
        note: string | null;
        at: string;
        title: string | null;
      }[]
    >`
      select l.id::text, l.entity, l.action, l.note, l.created_at as at, coalesce(p.name, pb.title) as title
      from moderation_log l
      left join projects p on l.entity = 'project' and p.id = l.entity_id
      left join problems pb on l.entity = 'problem' and pb.id = l.entity_id
      order by l.created_at desc limit 50`,
  ]);

  const queue: QueueItem[] = [
    ...pp.map((p) => ({
      entity: "project" as const,
      id: p.id,
      title: p.name,
      url: p.url ?? "",
      description: p.description ?? "",
      description_en: p.description_en ?? "",
      province_id: p.province_id,
      city: p.place ?? "",
      tema: p.tema ?? "",
      tipo: p.tipo,
      status: p.status,
      repo_url: p.repo_url ?? "",
      maker: p.maker ?? "",
      maker_url: p.maker_url ?? "",
      open_data: p.open_data,
      help_wanted: p.help_wanted ?? [],
      email: p.email,
      submitter_name: p.submitter_name,
      role: p.role,
      created_at: p.created_at,
      dupOf: findDup(p.name, names),
    })),
    ...pb.map((p) => ({
      entity: "problem" as const,
      id: p.id,
      title: p.title,
      url: "",
      description: p.description,
      description_en: "",
      province_id: p.province_id,
      city: p.city ?? "",
      tema: p.tema ?? "",
      tipo: null,
      status: "Sin revisar" as const,
      repo_url: "",
      maker: "",
      maker_url: "",
      open_data: false,
      help_wanted: [],
      email: null,
      submitter_name: null,
      role: null,
      created_at: p.created_at,
      dupOf: null,
    })),
  ];
  const log: LogEntry[] = lg.map((l) => ({
    id: l.id,
    entity: l.entity,
    action: l.action,
    note: l.note ?? "",
    title: l.title ?? "(borrado)",
    at: l.at,
  }));

  return (
    <>
      <ModerationPanel
        queue={queue}
        log={log}
        provinces={provinces}
        emailEnabled={EMAIL_ENABLED}
        aiEnabled={AI_ENABLED}
        orgOptions={orgOptions}
      />
    </>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[60vh] place-items-center text-muted">
          Cargando el panel…
        </main>
      }
    >
      <Admin />
    </Suspense>
  );
}
