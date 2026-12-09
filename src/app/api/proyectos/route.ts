import { getOrganizations, getProjects, getProvinces } from "@/lib/data";
import { orgsByProject } from "@/lib/organizations";
import { DATA_LICENSE, directoryRows } from "@/lib/directory-export";

/**
 * API pública: GET /api/proyectos (también /api/proyectos.json). En CSV: /api/proyectos.csv.
 * Filtro opcional: ?provincia=santa-fe
 */
export async function GET(request: Request) {
  const prov = new URL(request.url).searchParams.get("provincia");
  const [projects, provinces, orgs] = await Promise.all([
    getProjects(),
    getProvinces(),
    getOrganizations(),
  ]);
  return Response.json(
    directoryRows(projects, provinces, prov, orgsByProject(orgs)),
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "X-License": DATA_LICENSE,
      },
    },
  );
}
