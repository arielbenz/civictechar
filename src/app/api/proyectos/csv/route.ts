import { getOrganizations, getProjects, getProvinces } from "@/lib/data";
import { orgsByProject } from "@/lib/organizations";
import { DATA_LICENSE, directoryRows, toCsv } from "@/lib/directory-export";

/**
 * El directorio en CSV, para abrir en una planilla: GET /api/proyectos.csv (next.config.ts lo
 * reescribe acá). Mismas columnas y mismo filtro que /api/proyectos (?provincia=santa-fe).
 */
export async function GET(request: Request) {
  const prov = new URL(request.url).searchParams.get("provincia");
  const [projects, provinces, orgs] = await Promise.all([
    getProjects(),
    getProvinces(),
    getOrganizations(),
  ]);
  const day = new Date().toISOString().slice(0, 10);
  return new Response(
    toCsv(directoryRows(projects, provinces, prov, orgsByProject(orgs))),
    {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="civictech-ar-proyectos-${day}.csv"`,
        "Access-Control-Allow-Origin": "*",
        "X-License": DATA_LICENSE,
      },
    },
  );
}
