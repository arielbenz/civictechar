import { getOrganizations, getProjects, getProvinces } from "@/lib/data";
import { orgsByProject } from "@/lib/organizations";
import {
  DATA_LICENSE,
  directoryRows,
  readDirectoryFilter,
} from "@/lib/directory-export";

/**
 * API pública: GET /api/proyectos (también /api/proyectos.json). En CSV: /api/proyectos.csv.
 * Filtros opcionales, que se combinan: ?provincia=santa-fe, ?tema=inundaciones, ?estado=activo.
 */
export async function GET(request: Request) {
  const filter = readDirectoryFilter(new URL(request.url));
  const [projects, provinces, orgs] = await Promise.all([
    getProjects(),
    getProvinces(),
    getOrganizations(),
  ]);
  return Response.json(
    directoryRows(projects, provinces, filter, orgsByProject(orgs)),
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "X-License": DATA_LICENSE,
      },
    },
  );
}
