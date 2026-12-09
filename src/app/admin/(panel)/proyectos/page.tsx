import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AI_ENABLED } from "@/lib/ai";
import { currentAdmin } from "@/lib/auth";
import { getOrganizations, getProjects, getProvinces } from "@/lib/data";
import { orgsByProject } from "@/lib/organizations";
import type { OrgOption } from "../org-picker";
import { DEMO, db } from "@/lib/db";
import {
  type Filter,
  type PublishedItem,
  PublishedEditor,
} from "./published-editor";

// "Revisar con IA" lee el sitio del proyecto: puede tardar más que una acción común.
export const maxDuration = 120;

export const metadata: Metadata = {
  title: "Proyectos publicados",
  robots: { index: false },
};

const FILTERS: Filter[] = ["todas", "revisar", "links", "sin-ingles"];

async function Published({ searchParams }: PageProps<"/admin/proyectos">) {
  const f = (await searchParams).filtro;
  const initialFilter = FILTERS.find((x) => x === f) ?? "todas";
  // La fecha de hoy se calcula por pedido (no en el prerender) y se le pasa al editor.
  await connection();
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
  });
  const provinces = await getProvinces();
  let items: PublishedItem[];
  let orgOptions: OrgOption[];

  if (DEMO) {
    const orgs = await getOrganizations();
    const byProject = orgsByProject(orgs);
    orgOptions = orgs.map(({ slug, name, kind }) => ({ slug, name, kind }));
    items = (await getProjects()).map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      url: p.url ?? "",
      description: p.description ?? "",
      description_en: p.description_en ?? "",
      province_id: p.province_id,
      place: p.place ?? "",
      tema: p.tema ?? "",
      tipo: p.tipo ?? "Vecinos",
      status: p.status,
      maker: p.maker ?? "",
      maker_url: p.maker_url ?? "",
      repo_url: p.repo_url ?? "",
      open_data: p.open_data,
      help_wanted: p.help_wanted ?? [],
      organizations: (byProject[p.slug] ?? []).map((o) => o.slug),
      reviewed_on: p.reviewed_on,
      link_moved_to: null,
      link_failures: 0,
    }));
  } else {
    if (!(await currentAdmin())) {
      return (
        <main className="grid min-h-[60vh] place-items-center px-6">
          <Link href="/admin/login" className="font-semibold">
            Tu sesión venció: pedí un link nuevo
          </Link>
        </main>
      );
    }
    type Row = Omit<
      PublishedItem,
      | "url"
      | "description"
      | "description_en"
      | "place"
      | "tema"
      | "maker"
      | "maker_url"
      | "repo_url"
      | "tipo"
      | "help_wanted"
      | "organizations"
    > & {
      url: string | null;
      description: string | null;
      description_en: string | null;
      place: string | null;
      tema: string | null;
      maker: string | null;
      maker_url: string | null;
      repo_url: string | null;
      tipo: PublishedItem["tipo"] | null;
      help_wanted: string[] | null;
      organizations: string[] | null;
    };
    const [rows, options] = await Promise.all([
      db()<Row[]>`
      select id, slug, name, url, description, description_en, province_id, place, tema, tipo, status,
             maker, maker_url, repo_url, open_data, help_wanted, reviewed_on::text as reviewed_on,
             link_moved_to, link_failures,
             (select array_agg(o.slug order by o.name) from project_organizations po
                join organizations o on o.id = po.organization_id
               where po.project_id = projects.id) as organizations
      from projects where review = 'publicado' order by name`,
      db()<
        OrgOption[]
      >`select slug, name, kind from organizations order by name`,
    ]);
    orgOptions = options;
    items = rows.map((r) => ({
      ...r,
      url: r.url ?? "",
      description: r.description ?? "",
      description_en: r.description_en ?? "",
      place: r.place ?? "",
      tema: r.tema ?? "",
      maker: r.maker ?? "",
      maker_url: r.maker_url ?? "",
      repo_url: r.repo_url ?? "",
      tipo: r.tipo ?? "Vecinos",
      help_wanted: r.help_wanted ?? [],
      organizations: r.organizations ?? [],
    }));
  }

  return (
    <>
      <PublishedEditor
        items={items}
        provinces={provinces}
        demo={DEMO}
        aiEnabled={AI_ENABLED}
        today={today}
        initialFilter={initialFilter}
        orgOptions={orgOptions}
      />
    </>
  );
}

export default function Page(props: PageProps<"/admin/proyectos">) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[60vh] place-items-center text-muted">
          Cargando los proyectos…
        </main>
      }
    >
      <Published {...props} />
    </Suspense>
  );
}
