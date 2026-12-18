import { getOrganizations, getProjects, getProvinces } from "@/lib/data";
import { orgsByProject } from "@/lib/organizations";
import {
  DATA_LICENSE,
  directoryRows,
  readDirectoryFilter,
  toCsv,
} from "@/lib/directory-export";

/**
 * El directorio en CSV, para abrir en una planilla: GET /api/proyectos.csv (next.config.ts lo
 * reescribe acá). Mismas columnas y mismos filtros que /api/proyectos (?provincia=, ?tema=, ?estado=).
 */
export async function GET(request: Request) {
  const filter = readDirectoryFilter(new URL(request.url));
  const [projects, provinces, orgs] = await Promise.all([
    getProjects(),
    getProvinces(),
    getOrganizations(),
  ]);
  const day = new Date().toISOString().slice(0, 10);
  return new Response(
    toCsv(directoryRows(projects, provinces, filter, orgsByProject(orgs))),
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
